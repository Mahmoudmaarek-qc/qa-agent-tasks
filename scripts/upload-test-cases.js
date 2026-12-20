#!/usr/bin/env node
/**
 * Upload test cases from a CSV file to Azure DevOps as Test Case work items that are
 * CHILDREN of a user story (System.LinkTypes.Hierarchy-Reverse, not "Tested By").
 *
 * Usage:
 *   node scripts/upload-test-cases.js <USER_STORY_ID> <path/to/testcases.csv>            (dry run, creates nothing)
 *   node scripts/upload-test-cases.js <USER_STORY_ID> <path/to/testcases.csv> --apply    (creates work items)
 *
 * Env: AZURE_DEVOPS_PAT (required, never printed), ADO_ORG (default tilde-technology).
 * Project, area path and iteration path are copied from the user story.
 * Rows whose title already exists as a child Test Case of the story are skipped, so re-runs do not duplicate.
 * Created ids are written to generated/ado-upload-<STORY_ID>.json.
 */
const fs = require('fs');
const path = require('path');

const [storyId, csvPath, ...flags] = process.argv.slice(2);
const apply = flags.includes('--apply');
const org = process.env.ADO_ORG || 'tilde-technology';
const pat = process.env.AZURE_DEVOPS_PAT;

if (!storyId || !/^\d+$/.test(storyId) || !csvPath) {
  console.error('Usage: node scripts/upload-test-cases.js <USER_STORY_ID> <testcases.csv> [--apply]');
  process.exit(1);
}
if (!pat) { console.error('Missing AZURE_DEVOPS_PAT environment variable.'); process.exit(1); }
if (!fs.existsSync(csvPath)) { console.error(`CSV not found: ${csvPath}`); process.exit(1); }

const auth = { Authorization: `Basic ${Buffer.from(`:${pat}`).toString('base64')}` };

// ---- minimal RFC 4180 CSV parser (no dependencies) ----
function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); if (row.some((x) => x !== '')) rows.push(row); }
  return rows;
}

const records = (() => {
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const head = rows.shift().map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
})();

// first non-empty value among candidate column names (case-insensitive)
const pick = (rec, names) => {
  for (const n of names) {
    const k = Object.keys(rec).find((x) => x.toLowerCase() === n.toLowerCase());
    if (k && rec[k]) return rec[k];
  }
  return '';
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const priority = (p) => ({ high: 1, critical: 1, medium: 2, low: 3 }[String(p).toLowerCase()] || (/^[1-4]$/.test(p) ? Number(p) : 2));

function stepsXml(stepsText, expected) {
  const parts = stepsText.split(/\s(?=\d+\.\s)/).map((s) => s.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  if (!parts.length) parts.push(stepsText || 'See description');
  let id = 1;
  const body = parts.map((p, i) =>
    `<step id="${++id}" type="ValidateStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${esc(p)}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>` +
    `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${i === parts.length - 1 ? esc(expected) : ''}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step>`).join('');
  return `<steps id="0" last="${id}">${body}</steps>`;
}

function toWorkItem(rec) {
  const title = pick(rec, ['Title', 'Test Case Title', 'Name']);
  const steps = pick(rec, ['Steps / Endpoint Chain', 'Steps', 'Test Steps']);
  const expected = pick(rec, ['Expected Result', 'Expected']);
  const data = pick(rec, ['Test Data', 'Capabilities / Test Data']);
  const pre = pick(rec, ['Preconditions', 'Precondition']);
  const notes = pick(rec, ['Observed During 64080 Execution', 'Notes']);
  const spec = pick(rec, ['SpecReference', 'Spec Reference']);
  const srcId = pick(rec, ['ID', 'Test Case ID']);
  const desc = '<div>' +
    (data ? `<b>Test data:</b> ${esc(data)}<br>` : '') +
    (pre ? `<b>Preconditions:</b> ${esc(pre)}<br>` : '') +
    (spec ? `<b>Spec reference:</b> ${esc(spec)}<br>` : '') +
    (notes ? `<b>Notes:</b> ${esc(notes)}<br>` : '') +
    `<i>Source: ${esc(path.basename(csvPath))}${srcId ? ` (${esc(srcId)})` : ''}</i></div>`;
  return { title, srcId, priority: priority(pick(rec, ['Priority'])), steps: stepsXml(steps, expected), desc, hasSteps: !!steps, hasExpected: !!expected };
}

async function ado(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { ...auth, Accept: 'application/json', ...(opts.headers || {}) } });
  const text = await res.text();
  if (!res.ok) throw new Error(`Azure DevOps ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

(async () => {
  const base = `https://dev.azure.com/${org}`;
  const story = await ado(`${base}/_apis/wit/workitems/${storyId}?$expand=relations&api-version=7.1`);
  const f = story.fields;
  const project = f['System.TeamProject'];
  console.log(`Story ${storyId}: [${f['System.WorkItemType']}] ${f['System.Title']} (state ${f['System.State']})`);
  console.log(`Project: ${project} | Area: ${f['System.AreaPath']} | Iteration: ${f['System.IterationPath']}`);

  // existing child test cases (for duplicate detection)
  const childIds = (story.relations || []).filter((r) => r.rel === 'System.LinkTypes.Hierarchy-Forward').map((r) => r.url.split('/').pop());
  const existing = new Map();
  if (childIds.length) {
    const kids = await ado(`${base}/_apis/wit/workitems?ids=${childIds.join(',')}&fields=System.Title,System.WorkItemType&api-version=7.1`);
    for (const k of kids.value) if (k.fields['System.WorkItemType'] === 'Test Case') existing.set(k.fields['System.Title'].trim().toLowerCase(), k.id);
  }

  const items = records.map(toWorkItem);
  const problems = [];
  const plan = items.map((it, i) => {
    const row = i + 2;
    if (!it.title) { problems.push(`row ${row}: no Title`); return { it, action: 'invalid' }; }
    if (!it.hasSteps) problems.push(`row ${row} (${it.title.slice(0, 40)}): no steps column value`);
    if (!it.hasExpected) problems.push(`row ${row} (${it.title.slice(0, 40)}): no expected result`);
    const dup = existing.get(it.title.trim().toLowerCase());
    return { it, action: dup ? 'skip' : 'create', dup };
  });

  console.log(`\nCSV rows: ${items.length} | to create: ${plan.filter((p) => p.action === 'create').length} | already children (skipped): ${plan.filter((p) => p.action === 'skip').length} | invalid: ${plan.filter((p) => p.action === 'invalid').length}`);
  for (const p of plan) console.log(`  ${p.action.toUpperCase().padEnd(7)} P${p.it.priority} ${p.it.srcId || ''} ${p.it.title.slice(0, 90)}${p.dup ? ` (exists as ${p.dup})` : ''}`);
  if (problems.length) console.log('\nWarnings:\n  ' + problems.join('\n  '));

  if (!apply) { console.log('\nDry run only. Nothing was created. Re-run with --apply to create the work items.'); return; }
  if (plan.some((p) => p.action === 'invalid')) { console.error('\nStopping: fix the invalid rows first.'); process.exit(2); }

  const outFile = path.join('generated', `ado-upload-${storyId}.json`);
  const done = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
  for (const p of plan) {
    if (p.action !== 'create') continue;
    const ops = [
      { op: 'add', path: '/fields/System.Title', value: p.it.title },
      { op: 'add', path: '/fields/System.AreaPath', value: f['System.AreaPath'] },
      { op: 'add', path: '/fields/System.IterationPath', value: f['System.IterationPath'] },
      { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: p.it.steps },
      { op: 'add', path: '/fields/System.Description', value: p.it.desc },
      { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: p.it.priority },
      { op: 'add', path: '/relations/-', value: { rel: 'System.LinkTypes.Hierarchy-Reverse', url: `${base}/_apis/wit/workItems/${storyId}`, attributes: { comment: `Child of user story ${storyId}` } } },
    ];
    try {
      const wi = await ado(`${base}/${encodeURIComponent(project)}/_apis/wit/workitems/$Test%20Case?api-version=7.1`, { method: 'POST', headers: { 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify(ops) });
      done[p.it.srcId || p.it.title] = wi.id;
      fs.mkdirSync('generated', { recursive: true });
      fs.writeFileSync(outFile, JSON.stringify(done, null, 1));
      console.log(`created ${wi.id}  ${p.it.title.slice(0, 80)}`);
    } catch (e) { console.error(`FAILED  ${p.it.title.slice(0, 60)}: ${e.message}`); process.exit(3); }
  }
  console.log(`\nDone. Ids saved to ${outFile}.`);
})().catch((e) => { console.error(e.message); process.exit(1); });

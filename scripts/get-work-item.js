const fs = require('fs');
const path = require('path');

const id = process.argv[2];
const org = process.env.ADO_ORG || 'tilde-technology';
const project = process.env.ADO_PROJECT;
const pat = process.env.AZURE_DEVOPS_PAT;

if (!id) {
  console.error('Usage: node scripts/get-work-item.js <WORK_ITEM_ID>');
  process.exit(1);
}

if (!pat) {
  console.error('Missing AZURE_DEVOPS_PAT environment variable.');
  process.exit(1);
}

const authHeader = `Basic ${Buffer.from(`:${pat}`).toString('base64')}`;

async function downloadAttachment(url, filename, destDir) {
  try {
    const res = await fetch(url, { headers: { Authorization: authHeader } });
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(destDir, { recursive: true });
    const filePath = path.join(destDir, filename);
    fs.writeFileSync(filePath, buffer);
    return filePath;
  } catch {
    return null;
  }
}

async function run() {
  // Adding $expand=all to include relations (attachments, linked items)
  const baseUrl = project
    ? `https://dev.azure.com/${org}/${encodeURIComponent(project)}/_apis/wit/workitems/${id}?$expand=all&api-version=7.1`
    : `https://dev.azure.com/${org}/_apis/wit/workitems/${id}?$expand=all&api-version=7.1`;

  const res = await fetch(baseUrl, {
    headers: {
      Authorization: authHeader,
      Accept: 'application/json'
    }
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Azure DevOps API Error ${res.status}: ${body}`);
  }

  const data = await res.json();
  const fields = data.fields || {};
  const relations = data.relations || [];

  const description = fields['System.Description'] || '';
  const acceptanceCriteria = fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '';
  const reproSteps = fields['Microsoft.VSTS.TCM.ReproSteps'] || '';

  const attachmentsDir = path.join(__dirname, '..', 'generated', 'attachments', String(id));
  const attachments = [];

  // 1. Extract formal attachments from relations
  for (const rel of relations) {
    if (rel.rel === 'AttachedFile' && rel.url) {
      const name = (rel.attributes && rel.attributes.name) || `attachment_${attachments.length + 1}`;
      const localPath = await downloadAttachment(rel.url, name, attachmentsDir);
      attachments.push({
        source: 'AttachedFile',
        name,
        url: rel.url,
        localPath: localPath ? path.relative(path.join(__dirname, '..'), localPath) : null
      });
    }
  }

  // 2. Extract inline images embedded inside HTML fields (Description / ReproSteps)
  const combinedHtml = `${description}\n${reproSteps}\n${acceptanceCriteria}`;
  const imgRegex = /<img[^>]+src="([^">]+)"/gi;
  let match;
  let inlineIdx = 1;

  while ((match = imgRegex.exec(combinedHtml)) !== null) {
    const imgUrl = match[1];
    const alreadyAdded = attachments.some((a) => a.url === imgUrl);
    if (!alreadyAdded) {
      const filename = `inline_image_${inlineIdx++}.png`;
      const localPath = await downloadAttachment(imgUrl, filename, attachmentsDir);
      attachments.push({
        source: 'InlineHTML',
        name: filename,
        url: imgUrl,
        localPath: localPath ? path.relative(path.join(__dirname, '..'), localPath) : null
      });
    }
  }

  const output = {
    id: data.id,
    type: fields['System.WorkItemType'],
    title: fields['System.Title'],
    state: fields['System.State'],
    description,
    acceptanceCriteria,
    reproSteps,
    attachments
  };

  console.log(JSON.stringify(output, null, 2));
}

run().catch((err) => {
  console.error('❌ Failed:', err.message);
  process.exit(1);
});
const fs = require("fs");
const files = fs.readdirSync(".").filter((f) => /^log(-.*)?\.json$/.test(f));
const rereads = { X7PGUZ: "VoidNotAllowed (was None on 2026-12-01)", "73UF59": "VoidNotAllowed (was None on 2026-12-01)", "73KMQM": "VoidNotAllowed (was FullVoidOnlyAllowed on 2026-12-01)", TOLNOC: "None (unchanged)" };
const out = [];
for (const f of files) {
  const L = JSON.parse(fs.readFileSync(f, "utf8"));
  const books = L.filter((x) => x.name === "book");
  if (!books.length) { const s = L.find((x) => x.name === "search"); if (s && s.status !== 200) out.push({ file: f, supplier: s.requestBody.supplier, selector: JSON.stringify(s.requestBody.credentialsSelector), env: /-2\./.test(s.url) ? "STG 2" : "STG 1", route: "-", carrier: "-", date: s.at.slice(0, 10), book: `Search failed HTTP ${s.status}`, retrieve: "-", note: "empty credentialsSelector rejected" }); continue; }
  const b = books[books.length - 1];
  const s = L.find((x) => x.name === "search") || {};
  const sc = (s.requestBody && s.requestBody.searchCriteria && s.requestBody.searchCriteria[0]) || {};
  const rt = [...L].reverse().find((x) => x.name.startsWith("retrieve") && x.status === 200 && !x.name.startsWith("recheck"));
  const lastRt = [...L].reverse().find((x) => x.name.startsWith("retrieve"));
  const ok = b.status === 200;
  const tk = ok ? [...new Set(Object.values(b.response.tickets || {}).map((t) => t.carrierCode))].join(",") : "";
  const ctx = !ok && b.response ? (b.response.Context || b.response.context || []).map((c) => c.Value || c.value).join(" ").replace(/\s+/g, " ").slice(0, 110) : "";
  out.push({ file: f, supplier: b.requestBody.supplier, selector: b.requestBody.credentialsSelector, env: /-2\./.test(b.url) ? "STG 2" : "STG 1", route: `${sc.origin || "?"}-${sc.destination || "?"}`, travel: sc.date, carrier: tk, date: b.at.slice(0, 10), pnr: ok ? b.response.pnr : "", book: ok ? b.response.voidCapability : `Failed HTTP ${b.status}: ${ctx}`, retrieve: ok ? (rt ? rt.response.voidCapability : `Retrieve failed HTTP ${lastRt && lastRt.status}`) : "-", attempts: books.length, reread: ok && rereads[b.response.pnr] || "" });
}
fs.writeFileSync("../sheet-rows.json", JSON.stringify(out, null, 1));
console.log(out.map((r) => [r.file, r.supplier, r.selector, r.env, r.route, r.carrier, r.date, r.pnr, r.book, r.retrieve, r.reread].join(" | ")).join("\n"));

const fs = require("fs");
const BASE = process.env.BASE || "https://ndc-integration-stg-ne.azurewebsites.net/";
const col = JSON.parse(fs.readFileSync("c:/Users/SH-24/Downloads/qa-agent/collections/NDC Integrations Caching - V2- Ancillaries.postman_collection", "utf8"));
const KEY = (col.variable.find((v) => v.key === (process.env.KEYVAR || "Head1")) || {}).value;
if (!KEY) throw new Error("no key");
const LOG = [];
const redact = (s) => (typeof s === "string" ? s.split(KEY).join("<REDACTED>") : s);

async function call(name, path, body, method = "POST", mod) {
  const t0 = Date.now();
  const headers = { "Content-Type": "application/json", "x-api-key": KEY, "Client-Id": "NDC-Core", CorrelationId: require("crypto").randomUUID() };
  if (mod) mod(headers);
  let status = 0, text = "", err = null;
  try {
    const r = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(120000) });
    status = r.status; text = await r.text();
  } catch (e) { err = String(e); }
  let json = null; try { json = JSON.parse(text); } catch (e) {}
  const entry = { name, method, url: BASE + path, correlationId: headers.CorrelationId, requestBody: body, status, ms: Date.now() - t0, response: json || text, error: err, at: new Date().toISOString() };
  LOG.push(entry);
  return { status, json, text, ms: entry.ms, entry };
}
function save(file) { fs.writeFileSync(file, redact(JSON.stringify(LOG, null, 2))); }
module.exports = { call, save, LOG, BASE };

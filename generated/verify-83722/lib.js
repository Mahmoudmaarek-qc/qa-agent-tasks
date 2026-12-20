const fs = require("fs");
const crypto = require("crypto");
const BASE = process.env.BASE || "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/";
const LOCAL = "C:/Users/SH-24/Downloads/qa-agent/collections/NDC Integrations Caching - V2- Ancillaries.postman_collection";
const COLL = fs.existsSync("C:/Users/M_m3arek/Downloads/NDC Integrations Caching - V2.postman_collection.json") ? "C:/Users/M_m3arek/Downloads/NDC Integrations Caching - V2.postman_collection.json" : LOCAL;
const col = JSON.parse(fs.readFileSync(COLL, "utf8"));
const KEY = (col.variable.find((v) => v.key === "Head1") || {}).value;
if (!KEY) throw new Error("no api key in collection");
const LOG = [];
const redact = (s) => s.split(KEY).join("<REDACTED>");
async function call(name, path, body) {
  const headers = { "Content-Type": "application/json", "x-api-key": KEY, "Client-Id": "NDC-Core", CorrelationId: crypto.randomUUID() };
  const t0 = Date.now(); let status = 0, text = "", err = null;
  try {
    const r = await fetch(BASE + path, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
    status = r.status; text = await r.text();
  } catch (e) { err = String(e); }
  let json = null; try { json = JSON.parse(text); } catch (e) {}
  const entry = { name, url: BASE + path, correlationId: headers.CorrelationId, requestBody: body, status, ms: Date.now() - t0, response: json || text, error: err, at: new Date().toISOString() };
  LOG.push(entry);
  return { status, json, text, entry };
}
const save = (f) => fs.writeFileSync(f, redact(JSON.stringify(LOG, null, 2)));
module.exports = { call, save, LOG, BASE, col };

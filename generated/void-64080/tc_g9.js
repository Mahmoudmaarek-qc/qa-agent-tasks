const T = require("./tclib");
(async () => {
  const idx = await T.call("val07 index", "swagger/index.html", null, "GET");
  const urls = [...(idx.text || "").matchAll(/(?:url|href|src)\s*[:=]\s*["']([^"']*(?:json|yaml)[^"']*)["']/gi)].map((m) => m[1]);
  console.log("index len", (idx.text || "").length, "spec urls", JSON.stringify(urls));
  const out = { index: { status: idx.status, specUrls: urls }, specs: [] };
  for (const u of [...new Set([...urls, "swagger/v2/swagger.json", "swagger/V2/swagger.json", "swagger/v1/swagger.json"])]) {
    const p = u.replace(/^\//, "").replace(/^\.\//, "");
    const r = await T.call("val07 spec " + p, p, null, "GET");
    const t = r.text || ""; const m = t.match(/.{0,160}voidCapability.{0,260}/i);
    out.specs.push({ path: p, status: r.status, length: t.length, mentionsVoidCapability: !!m, snippet: m ? m[0].replace(/\s+/g, " ") : "" });
    console.log(p, r.status, t.length, !!m, m ? m[0].replace(/\s+/g, " ").slice(0, 300) : "");
  }
  T.saveGroup("g9", out);
})();

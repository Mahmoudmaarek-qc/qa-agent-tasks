const F = require("./f83675"); const fs = require("fs");
(async () => {
  const st = await F.prep({ needHold: true }); const ga = await st.a.getAnc(st.ap); const g = ga.json;
  const cnt = (d) => Object.fromEntries(Object.entries(d || {}).map(([k, a]) => [k, a.reduce((m, x) => { m[x.ancillaryCategory] = (m[x.ancillaryCategory] || 0) + 1; return m; }, {})]));
  const names = (cat) => [...new Set(Object.values(g.journeysAncillariesDetails || {}).concat(Object.values(g.segmentsAncillariesDetails || {})).flat().filter((a) => a.ancillaryCategory === cat).map((a) => a.serviceCode + ":" + a.name))].slice(0, 12);
  const res = { status: ga.status, corr: ga.entry.correlationId, seg: cnt(g.segmentsAncillariesDetails), jr: cnt(g.journeysAncillariesDetails), baggage: names("Baggage"), meal: names("Meal"), other: names("Other") };
  console.log(JSON.stringify(res, null, 1)); fs.writeFileSync("generated/batch/r83674.json", JSON.stringify(res, null, 1)); F.save("generated/batch/log83674.json");
})().catch((e) => console.log("ERR", e.message));

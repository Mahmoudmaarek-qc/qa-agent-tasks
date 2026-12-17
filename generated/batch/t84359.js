const { mk, save, body } = require("./h");
const A = mk("GulfAir", "EGY"); const out = { cases: [] };
const setNames = (names) => (b) => { // names: {0:[first,last],1:[..],2:[..]} by passenger key
  for (const [k, [f, l]] of Object.entries(names)) { const p = b.passengersList[k]; p.name = { first: f, middle: "", last: l }; p.travelDocument.name = { first: f, middle: "", last: l }; }
};
const fin = () => { require("fs").writeFileSync("generated/batch/r84359.json", JSON.stringify(out, null, 1)); save("generated/batch/log84359.json"); };
(async () => {
  const s = await A.search([{ origin: "CAI", destination: "DXB", date: "2026-12-29" }], { ADT: 1, CHD: 1, INF: 1 });
  console.log("search", s.status, s.json && s.json.offers && s.json.offers.length); out.search = { status: s.status, corr: s.entry.correlationId };
  if (!s.json || !s.json.offers) { console.log(JSON.stringify(body(s)).slice(0, 300)); return fin(); }
  const offer = s.json.offers.find((o) => o.canBeHeld) || s.json.offers[0];
  const fc = await A.fareConfirm(s, offer); out.fareConfirm = { status: fc.status, corr: fc.entry.correlationId }; console.log("fc", fc.status); if (fc.status !== 200) return fin();
  // order in paxBody: 0=ADT, 1=CHD, 2=INF
  const cases = [
    ["A. Bug names: ADT Omar Farouk + INF Ayman Zaki (63 chars per bug)", { 0: ["Omar", "Farouk"], 1: ["Ayman", "Hegazy"], 2: ["Ayman", "Zaki"] }],
    ["B. Regression: short names, ADT Ali Sam + INF Ali Sam", { 0: ["Ali", "Sam"], 1: ["Omar", "Sam"], 2: ["Eva", "Sam"] }],
  ];
  for (const [label, names] of cases) {
    const ap = await A.addPax(fc, { ADT: 1, CHD: 1, INF: 1 }, setNames(names));
    const row = { label, names, status: ap.status, corr: ap.entry.correlationId, resp: ap.status === 200 ? { offerId: "<abbrev>", responseId: ap.json.responseId } : body(ap) };
    out.cases.push(row); console.log(label, "->", ap.status, ap.status === 200 ? "" : JSON.stringify(ap.json && ap.json.Context));
  }
  fin();
})();

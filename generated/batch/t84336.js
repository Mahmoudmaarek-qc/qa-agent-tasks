const { mk, save, body } = require("./h");
const A = mk("TKConnect", "EGY"); const out = { steps: {}, attempts: [] };
const fin = () => { require("fs").writeFileSync("generated/batch/r84336.json", JSON.stringify(out, null, 1)); save("generated/batch/log84336.json"); };
(async () => {
  const s = await A.search([{ origin: "CAI", destination: "IST", date: "2026-12-29" }], { ADT: 1 });
  out.steps.search = { status: s.status, corr: s.entry.correlationId, offers: s.json && s.json.offers && s.json.offers.length }; console.log("search", s.status, out.steps.search.offers);
  if (!s.json || !s.json.offers) { console.log(JSON.stringify(body(s)).slice(0, 400)); return fin(); }
  const cands = s.json.offers.filter((o) => o.offerHasSeat).slice(0, 3); console.log("offers with seat", s.json.offers.filter((o) => o.offerHasSeat).length, "of", s.json.offers.length);
  for (const offer of (cands.length ? cands : s.json.offers.slice(0, 2))) {
    const att = { offerHasSeat: offer.offerHasSeat, offerHasAncillary: offer.offerHasAncillary }; out.attempts.push(att);
    const fc = await A.fareConfirm(s, offer); att.fareConfirm = { status: fc.status, corr: fc.entry.correlationId }; if (fc.status !== 200) { att.err = JSON.stringify(body(fc)).slice(0, 300); console.log("fc", fc.status); continue; }
    const ap = await A.addPax(fc, { ADT: 1 }); att.addPax = { status: ap.status, corr: ap.entry.correlationId }; if (ap.status !== 200) { att.err = JSON.stringify(body(ap)).slice(0, 400); console.log("addPax", ap.status, att.err); continue; }
    const ga = await A.getAnc(ap); att.getAncillary = { status: ga.status, corr: ga.entry.correlationId }; console.log("getAnc", ga.status);
    const x = ga.status === 200 ? ga : ap; // seat map is called with the GetAncillary offer when available
    const sm = await A.seat(x); att.seatMap = { status: sm.status, corr: sm.entry.correlationId, usedOffer: ga.status === 200 ? "GetAncillary" : "AddPassenger" };
    if (sm.status === 200) { att.seatMap.keys = Object.keys(sm.json); att.seatMap.maps = Object.keys(sm.json.seatMapDetails || sm.json.segmentSeatMapDetails || {}).length; }
    else { att.seatMap.ctx = sm.json && sm.json.Context; att.seatMap.error = sm.json && sm.json.ErrorCode; att.seatMap.supplierRS = sm.json && sm.json.OriginalSupplierResponse && String(sm.json.OriginalSupplierResponse).slice(0, 600); }
    console.log("seatMap", sm.status, sm.status === 200 ? "maps=" + att.seatMap.maps : JSON.stringify(att.seatMap.ctx));
    if (sm.status === 200) break;
  }
  fin();
})();

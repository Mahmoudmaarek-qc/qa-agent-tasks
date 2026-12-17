const { mk, save, body } = require("./h");
const A = mk("AirBlue", process.env.CS || "EGY"); const TAG = (process.env.CS || "EGY") + (process.env.ROUTE ? "-" + process.env.ROUTE : "");
(async () => {
  const out = { steps: {} };
  const s = await A.search([{ origin: (process.env.ROUTE || "KHI-LHE").split("-")[0], destination: (process.env.ROUTE || "KHI-LHE").split("-")[1], date: process.env.DATE || "2027-01-25" }], { ADT: 1 });
  out.steps.search = { status: s.status, corr: s.entry.correlationId, offers: s.json && s.json.offers && s.json.offers.length };
  if (!s.json || !s.json.offers) { console.log("search", s.status, JSON.stringify(body(s)).slice(0, 300)); require("fs").writeFileSync("generated/batch/r84524-" + TAG + ".json", JSON.stringify(out, null, 1)); save("generated/batch/log84524-" + TAG + ".json"); return; }
  const cands = s.json.offers.filter((o) => o.offerHasAncillary);
  console.log("offers", s.json.offers.length, "withAncillary", cands.length);
  const offer = cands[0] || s.json.offers[0];
  const fc = await A.fareConfirm(s, offer); out.steps.fareConfirm = { status: fc.status, corr: fc.entry.correlationId };
  if (fc.status !== 200) { console.log("fc", fc.status, JSON.stringify(body(fc)).slice(0, 300)); }
  else {
    const ap = await A.addPax(fc, { ADT: 1 }); out.steps.addPassenger = { status: ap.status, corr: ap.entry.correlationId };
    if (ap.status !== 200) console.log("addPax", ap.status, JSON.stringify(body(ap)).slice(0, 400));
    else {
      const ga = await A.getAnc(ap); out.steps.getAncillary = { status: ga.status, corr: ga.entry.correlationId };
      if (ga.status !== 200) console.log("ga", ga.status, JSON.stringify(body(ga)).slice(0, 400));
      else {
        const g = ga.json; const seg = g.segmentsAncillariesDetails || {}, jr = g.journeysAncillariesDetails || {};
        const sum = (d) => Object.fromEntries(Object.entries(d).map(([k, arr]) => [k, arr.reduce((m, a) => { const c = a.ancillaryCategory; m[c] = m[c] || { n: 0, nullCount: 0 }; m[c].n++; if (a.availableCount === null || a.availableCount === undefined) m[c].nullCount++; return m; }, {})]));
        out.segmentsDetails = sum(seg); out.journeysDetails = sum(jr);
        out.journeys = g.journeys; out.segmentKeys = Object.keys(g.flightSegments || {});
        out.sampleBaggage = Object.values(seg).flat().filter((a) => a.ancillaryCategory === "Baggage").slice(0, 2);
        out.paxAvail = Object.fromEntries(Object.entries(g.passengersAncillariesAvailabilty || {}).map(([t, p]) => [t, { seg: Object.fromEntries(Object.entries(p.segmentAncillariesAvailability || {}).map(([k, v]) => [k, v.length])), journey: Object.fromEntries(Object.entries(p.journeyAncillariesAvailability || {}).map(([k, v]) => [k, v.length])) }]));
        console.log(JSON.stringify({ segmentsDetails: out.segmentsDetails, journeysDetails: out.journeysDetails, paxAvail: out.paxAvail, sample: out.sampleBaggage }, null, 1));
      }
    }
  }
  require("fs").writeFileSync("generated/batch/r84524-" + TAG + ".json", JSON.stringify(out, null, 1)); save("generated/batch/log84524-" + TAG + ".json");
})();

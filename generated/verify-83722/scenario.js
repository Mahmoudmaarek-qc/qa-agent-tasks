const { call, save, LOG, SC, SUP, upToAncillary } = require("./flow");
const fs = require("fs");

function selection(ga, { bag, meal }) {
  const g = ga.json, out = {}, picked = {};
  const jDet = g.journeysAncillariesDetails, sDet = g.segmentsAncillariesDetails;
  for (const [tid, p] of Object.entries(g.passengersAncillariesAvailabilty)) {
    if (p.passengerTypeCode === "INF") continue; // infants carry no ancillaries
    const sel = { SetSegmentsAncillaries: {}, SetJourneysAncillaries: {} };
    if (bag) for (const [jk, codes] of Object.entries(p.journeyAncillariesAvailability || {})) {
      const items = (jDet[jk] || []).filter((a) => a.ancillaryCategory === "Baggage" && codes.includes(a.code));
      const it = items.find((a) => a.serviceCode === "BULK") || items.find((a) => a.serviceCode === "FBAG") || items[0];
      if (it) { sel.SetJourneysAncillaries[jk] = [{ AdditionalServiceCategory: "Baggage", AncillaryCode: it.code, Quantity: "1" }]; picked[tid + ":bag"] = { journey: jk, code: it.code, serviceCode: it.serviceCode, name: it.name }; }
    }
    if (meal) { const sk = Object.keys(p.segmentAncillariesAvailability || {})[0];
      const it = (sDet[sk] || []).find((a) => a.ancillaryCategory === "Meal" && p.segmentAncillariesAvailability[sk].includes(a.code));
      if (it) { sel.SetSegmentsAncillaries[sk] = [{ AdditionalServiceCategory: "Meal", AncillaryCode: it.code, Quantity: "1" }]; picked[tid + ":meal"] = { segment: sk, code: it.code, serviceCode: it.serviceCode }; } }
    out[tid] = sel;
  }
  return { sel: out, picked };
}
const lower = (sel) => Object.fromEntries(Object.entries(sel).map(([t, v]) => [t, { setSegmentsAncillaries: v.SetSegmentsAncillaries, setJourneysAncillaries: v.SetJourneysAncillaries }]));

async function run(label, counts, opts, pick = 0, route) {
  const R = { label, counts, opts };
  try {
    const r = await upToAncillary(counts, pick, route);
    const g = r.ga.json; R.journeys = g.journeys; R.getAncCorrelationId = r.ga.entry.correlationId;
    const { sel, picked } = selection(r.ga, opts); R.picked = picked;
    if ((opts.bag || opts.meal) && !Object.keys(picked).length) { R.error = "no ancillary could be selected"; return R; }
    let holdResp = g.responseId, holdOffer = g.offerId, seats;
    if (opts.seat) {
      const sm = await call(label + "_seatMap", "api/v2/SeatMap/Seat", { ...SC, responseId: g.responseId, selectedOfferId: g.offerId });
      if (sm.status !== 200) { R.error = "seatmap " + sm.status; return R; }
      holdResp = sm.json.responseId; holdOffer = sm.json.offerId; seats = {}; R.seats = {};
      const used = new Set();
      for (const [tid, p] of Object.entries(sm.json.passengersDetails)) {
        if (p.passengerTypeCode === "INF") continue; seats[tid] = { setSegmentsSeats: {} };
        for (const [sk, cabins] of Object.entries(p.passengersSeatMapAvailability || {})) {
          const rows = sm.json.seatMapDetails[sk].rows; let found, foundRow;
          for (const row of rows) { for (const c of row.cells) { const d = c.cellDetails; if (d && d.cellID && /^Available/.test(d.cellAvailability || "") && !used.has(sk + row.rowNumber) && Object.values(cabins).flat().includes(d.cellCode)) { found = d; foundRow = row.rowNumber; break; } } if (found) break; }
          if (found) { used.add(sk + foundRow); seats[tid].setSegmentsSeats[sk] = { cellCode: found.cellCode, cellId: found.cellID }; R.seats[tid + ":" + sk] = found.cellCode; }
        }
      }
    }
    const fcRes = (opts.bag || opts.meal) ? await call(label + "_fareCheck", "api/v2/Ancillary/FareCheck", { ...SC, responseId: g.responseId, selectedOfferId: g.offerId, selectedBundles: [], bspCommissionType: null, PassengersSelectedAncillaries: lower(sel) }) : { status: "n/a", entry: {}, text: "" };
    R.fareCheck = fcRes.status === "n/a" ? "not applicable" : { status: fcRes.status, correlationId: fcRes.entry.correlationId, body: fcRes.status === 200 ? "(200 OK)" : String(fcRes.text).slice(0, 500) };
    const hold = await call(label + "_hold", "api/V2/FlightBooking/Hold", { fareConfirmResponseId: holdResp, SelectedOfferId: holdOffer, supplier: SUP, credentialsSelector: "EGY", selectedBundles: [], PassengersSelectedAncillaries: (opts.bag || opts.meal) ? sel : {}, ...(seats ? { passengersSelectedSeats: seats } : {}) });
    R.hold = { status: hold.status, correlationId: hold.entry.correlationId, pnr: hold.json && hold.json.pnr, resp: hold.status === 200 ? { pnr: hold.json.pnr, gdsPNR: hold.json.gdsPNR } : String(hold.text).slice(0, 600) };
    if (hold.status === 200 && hold.json.pnr) {
      const c = await call(label + "_cancel", "api/V2/FlightBooking/CancelAfterHold", { supplier: SUP, credentialsSelector: "EGY", surname: "Tester", pnr: hold.json.pnr });
      R.cancel = { status: c.status, text: String(c.text).slice(0, 200) };
    }
  } catch (e) { R.error = e.message; }
  return R;
}
module.exports = { run, save, LOG };
if (require.main === module) (async () => {
  const which = process.argv[2];
  const A={ADT:2,CHD:2,INF:2};const defs = { bag1:["S1_1ADT_bag",{ADT:1},{bag:true}], mealbag1:["S2_1ADT_meal_bag",{ADT:1},{bag:true,meal:true}],
    mealbagseat1:["S3_1ADT_meal_bag_seat",{ADT:1},{bag:true,meal:true,seat:true}], bag222:["S5_222_bag",A,{bag:true}], mealbag222:["S6_222_meal_bag",A,{bag:true,meal:true}],
    mealbagseat222:["S7_222_meal_bag_seat",A,{bag:true,meal:true,seat:true}], noanc1:["R1_1ADT_no_ancillary",{ADT:1},{}], seatonly1:["R2_1ADT_seat_only",{ADT:1},{seat:true}],
    direct_bag1:["R3_direct_CAI_ATH_bag",{ADT:1},{bag:true},0,["CAI","ATH"]] };
  const d = defs[which]; const R = await run(...d); R.route = d[4] || ["CAI","LHR"];
  console.log(JSON.stringify(R, null, 1)); save(`generated/verify-83722/run-${which}.json`);
})();

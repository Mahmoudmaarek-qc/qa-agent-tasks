const { call, save, LOG } = require("../verify-83722/lib");
const { paxBody } = require("../verify-83722/flow");
const SUP = "AegeanV21", CS = "UAE", SC = { supplier: SUP, credentialsSelector: CS };
const MODE = process.env.MODE || "main";
const M = { main: { c: { ADT: 2, CHD: 2, INF: 2 }, rt: true, bulk: true, seat: true }, oneway_seats: { c: { ADT: 1 }, rt: false, bulk: false, seat: true }, rt_plain: { c: { ADT: 1 }, rt: true, bulk: false, seat: false } }[MODE];
const counts = M.c; const LOGF = MODE === "main" ? LOGF : "generated/verify-83666/log-" + MODE + ".json";
(async () => {
  const R = { steps: {} };
  const s = await call("1_search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "ATH", date: "2026-12-28" }, ...(M.rt ? [{ origin: "ATH", destination: "CAI", date: "2027-01-04" }] : [])], passengers: Object.entries(counts).map(([t, n]) => ({ passengerTypeCode: t, count: n })) });
  R.steps.search = s.status; if (!s.json || !s.json.offers) { console.log("search fail", s.status, String(s.text).slice(0, 400)); save(LOGF); return; }
  const offer = s.json.offers.filter((o) => o.canBeHeld && o.offerHasAncillary && o.offerHasSeat)[0] || s.json.offers.filter((o) => o.canBeHeld)[0];
  const fc = await call("2_fareConfirm", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: offer.offerId });
  const pb = { ...paxBody(fc.json.responseId, fc.json.selectedOffer.offerId, counts), credentialsSelector: CS };
  const ap = await call("3_addPassenger", "api/v2/Passenger/AddPassengerDetails", pb);
  if (ap.status !== 200) { console.log("addPax", ap.status, String(ap.text).slice(0, 400)); save(LOGF); return; }
  const ga = await call("4_getAncillary", "api/V2/Ancillary/GetAncillary", { ...SC, selectedOfferId: ap.json.offerId, responseId: ap.json.responseId, selectedBundles: [] });
  const g = ga.json; console.log("journeys", JSON.stringify(g.journeys));
  const sm = await call("5_seatMap", "api/v2/SeatMap/Seat", { ...SC, responseId: g.responseId, selectedOfferId: g.offerId });
  if (sm.status !== 200) { console.log("seatmap", sm.status, String(sm.text).slice(0, 300)); save(LOGF); return; }
  const anc = {}, seats = {}, plan = {}, used = new Set();
  for (const [tid, p] of Object.entries(g.passengersAncillariesAvailabilty)) {
    if (p.passengerTypeCode === "INF") continue;
    anc[tid] = { SetSegmentsAncillaries: {}, SetJourneysAncillaries: {} }; seats[tid] = { setSegmentsSeats: {} }; plan[tid] = { type: p.passengerTypeCode, bulk: {}, seats: {} };
    for (const [jk, codes] of Object.entries(p.journeyAncillariesAvailability || {})) {
      const it = (g.journeysAncillariesDetails[jk] || []).find((a) => a.serviceCode === "BULK" && codes.includes(a.code));
      if (it && M.bulk) { anc[tid].SetJourneysAncillaries[jk] = [{ AdditionalServiceCategory: "Baggage", AncillaryCode: it.code, Quantity: "1" }]; plan[tid].bulk[jk] = it.code; }
    }
    const pd = sm.json.passengersDetails[tid];
    for (const [sk, cabins] of Object.entries(pd.passengersSeatMapAvailability || {})) {
      let found, fr; for (const row of sm.json.seatMapDetails[sk].rows) { for (const c of row.cells) { const d = c.cellDetails; if (d && d.cellID && /^Available/.test(d.cellAvailability || "") && !used.has(sk + row.rowNumber) && Object.values(cabins).flat().includes(d.cellCode)) { found = d; fr = row.rowNumber; break; } } if (found) break; }
      if (found && M.seat) { used.add(sk + fr); seats[tid].setSegmentsSeats[sk] = { cellCode: found.cellCode, cellId: found.cellID }; plan[tid].seats[sk] = found.cellCode; }
    }
  }
  R.plan = plan; R.pax = Object.fromEntries(Object.entries(g.passengersAncillariesAvailabilty).map(([t, p]) => [t, p.passengerTypeCode + " " + p.name.first]));
  console.log("plan", JSON.stringify(plan));
  const hold = await call("6_hold", "api/V2/FlightBooking/Hold", { fareConfirmResponseId: sm.json.responseId, SelectedOfferId: sm.json.offerId, supplier: SUP, credentialsSelector: CS, selectedBundles: [], PassengersSelectedAncillaries: M.bulk ? anc : {}, ...(M.seat ? { passengersSelectedSeats: seats } : {}) });
  console.log("hold", hold.status, hold.status === 200 ? JSON.stringify({ pnr: hold.json.pnr, gds: hold.json.gdsPNR }) : String(hold.text).slice(0, 600));
  R.plan_ = plan; require("fs").writeFileSync("generated/verify-83666/plan-" + MODE + ".json", JSON.stringify(R, null, 1));
  if (hold.status === 200) {
    const k = { supplier: SUP, credentialsSelector: CS, pnr: hold.json.pnr, gdsPNR: hold.json.gdsPNR, bookingToken: hold.json.bookingToken };
    const rt = await call("7_retrieve", "api/V2/FlightBooking/Retrieve", k); console.log("retrieve", rt.status);
    const rp = await call("8_pnrReprice", "api/V2/FlightBooking/PnrReprice", k); console.log("reprice", rp.status, rp.status === 200 ? "" : String(rp.text).slice(0, 500));
    const c = await call("9_cancel", "api/V2/FlightBooking/CancelAfterHold", { supplier: SUP, credentialsSelector: CS, surname: "Tester", pnr: hold.json.pnr }); console.log("cancel", c.status);
  }
  save(LOGF);
})();

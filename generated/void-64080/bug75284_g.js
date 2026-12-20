// Bug 75284 step G: full repro on STG1 (V2 as V3): TKConnect/EGY CAI-IST 2026-12-16 TK695, paid seat 7A + free meal GFML -> Hold -> Retrieve x3 -> PnrReprice
const fs = require("fs");
const lib = require("./lib");
const { strip, findReq } = require("./flow");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
const letters = (n = 7) => Array.from({ length: n }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 300) || JSON.stringify(r.json || r.text).slice(0, 300);
const cancel = (j) => lib.call("cancel " + j.pnr, "api/V2/FlightBooking/CancelAfterHold", { ...SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken });
const amt = (o) => (o && o.amount !== undefined ? o.amount : o);
function pax() {
  const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw));
  const p = b.passengersList.PAX0; const fn = letters();
  p.name.first = fn; p.name.last = "Tester"; p.name.middle = "";
  p.travelDocument.name = { first: fn, last: "Tester", middle: "" };
  p.passengerTypeCode = "ADT"; p.birthDate = "1990-05-10T00:00:00.000Z"; p.travelDocument.birthDate = p.birthDate; p.travelDocument.documentNumber = "P" + (9300000 + Math.floor(Math.random() * 99999));
  b.passengersList = { PAX0: p };
  for (const c of Object.values(b.contactsList)) { c.phone.countryDialingCode = "+90"; c.phone.phoneNumber = "5324817306"; }
  return b;
}
async function chain() {
  const s = await lib.call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "IST", date: "2026-12-16T00:00:00" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const o = s.json.offers.find((o) => s.json.journeys[o.offerJourneys[0]].segmentRefIds.some((r) => s.json.flightSegments[r].operatingFlightNumber == 695));
  const fc = await lib.call("fareconfirm", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: o.offerId });
  const b = pax(); Object.assign(b, SC, { responseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
  const ap = await lib.call("addpax", "api/v2/Passenger/AddPassengerDetails", b);
  const an = await lib.call("getancillary", "api/V2/Ancillary/GetAncillary", { ...SC, selectedOfferId: ap.json.offerId, responseId: ap.json.responseId, selectedBundles: [] });
  const sm = await lib.call("seatmap", "api/v2/SeatMap/Seat", { ...SC, responseId: an.json.responseId, selectedOfferId: an.json.offerId });
  return { fc, an, sm, baseTotal: fc.json.selectedOffer.priceDetails.totalAmount.amount };
}
(async () => {
  const mealCodes = (process.env.MEALS||"GFML,AncillaryService19").split(",");
  const log = { attempts: [] };
  for (const mealCode of mealCodes) {
    const c = await chain();
    const cell = c.sm.json.seatMapDetails.SEG_M_1.rows.find((r) => r.rowNumber == 7).cells.find((x) => x.column === "A").cellDetails;
    const seatPrice = cell.seatPriceDetailsByPassenger.PAX_1.totalPrice.amount;
    const mc = mealCode === "GFML" ? (c.an.json.segmentsAncillariesDetails.SEG_M_1.find((a) => a.serviceCode === "GFML") || {}).code : mealCode;
    const body = { fareConfirmResponseId: c.sm.json.responseId, SelectedOfferId: c.sm.json.offerId, ...SC, selectedBundles: [],
      PassengersSelectedAncillaries: mealCode==="NONE" ? {} : { PAX_1: { SetSegmentsAncillaries: { SEG_M_1: [{ AdditionalServiceCategory: "Meal", AncillaryCode: mc, Quantity: "1" }] }, SetJourneysAncillaries: {} } },
      PassengersSelectedSeats: { PAX_1: { SetSegmentsSeats: { SEG_M_1: { CellCode: cell.cellCode, CellId: cell.cellID } } } } };
    const h = await lib.call("HOLD with seat 7A + meal " + mealCode, "api/V2/FlightBooking/Hold", body);
    const j = h.json || {};
    const seatsApplied = !!(j.passengersSelectedSeats && Object.keys(j.passengersSelectedSeats).length), ancApplied = !!(j.passengersSelectedAncillaries && Object.keys(j.passengersSelectedAncillaries).length);
    const pd = j.selectedOffer && j.selectedOffer.priceDetails;
    const at = { mealCode, baseTotal: c.baseTotal, seatPrice, expectedTotal: c.baseTotal + seatPrice, holdStatus: h.status, pnr: j.pnr, holdTotal: pd && amt(pd.totalAmount), holdSeatsAmount: pd && amt(pd.totalSelectedSeatsAmount), seatsApplied, ancApplied, holdExpiration: j.holdExpirationDate, holdCorrelationId: h.entry.correlationId, err: h.status === 200 ? "" : ctx(h) };
    console.log(JSON.stringify(at));
    log.attempts.push(at);
    if (h.status !== 200) continue;
    fs.writeFileSync(OUT + `/g-hold-${mealCode}.json`, JSON.stringify({ request: body, response: j }, null, 1));
    if (!(seatsApplied)) { const cc = await cancel(j); console.log("  seat not applied -> cancelled", j.pnr, cc.status); continue; }
    // Retrieve x3 + PnrReprice
    const ref = { ...SC, pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken };
    log.retrieves = [];
    for (let i = 1; i <= 3; i++) {
      const r = await lib.call("retrieve #" + i, "api/V2/FlightBooking/Retrieve", { ...ref, SurName: "Tester" });
      const rp = r.json && r.json.selectedOffer && r.json.selectedOffer.priceDetails;
      const e = { n: i, status: r.status, correlationId: r.entry.correlationId, total: rp && amt(rp.totalAmount), seatsAmount: rp && amt(rp.totalSelectedSeatsAmount), msg: r.status === 200 ? "" : ctx(r) };
      log.retrieves.push(e); console.log("  retrieve", JSON.stringify(e));
      fs.writeFileSync(OUT + `/g-retrieve-${i}.json`, JSON.stringify(r.json || r.text, null, 1));
    }
    const rr = await lib.call("pnrreprice (FareConfirmAfterHold)", "api/V2/FlightBooking/PnrReprice", { ...SC, pnr: j.pnr, gdsPNR: j.gdsPNR || "" });
    const rrp = rr.json && rr.json.selectedOffer && rr.json.selectedOffer.priceDetails;
    log.reprice = { status: rr.status, correlationId: rr.entry.correlationId, total: rrp && amt(rrp.totalAmount), seatsAmount: rrp && amt(rrp.totalSelectedSeatsAmount), msg: rr.status === 200 ? "" : ctx(rr) };
    console.log("  pnrreprice", JSON.stringify(log.reprice));
    fs.writeFileSync(OUT + "/g-reprice.json", JSON.stringify(rr.json || rr.text, null, 1));
    log.pnr = j.pnr; log.ref = ref;
    break;
  }
  fs.writeFileSync(OUT + "/g-summary.json", JSON.stringify(log, null, 1));
  fs.writeFileSync(OUT + "/g-calls.json", JSON.stringify(lib.LOG.map((e) => ({ name: e.name, method: e.method, url: e.url, status: e.status, ms: e.ms, correlationId: e.correlationId, at: e.at, response: e.status === 200 ? "(200, see g-*.json)" : e.response })), null, 1));
})();

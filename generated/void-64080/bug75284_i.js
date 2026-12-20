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
  const c = await chain();
  const rows = c.sm.json.seatMapDetails.SEG_M_1.rows;
  const cell = rows.find((r) => r.rowNumber == 7).cells.find((x) => x.column === 'A').cellDetails;
  let free; for (const r of rows) for (const x of r.cells) if (x.cellDetails && x.cellDetails.cellAvailability === 'AvailableFree' && !free) free = { r: r.rowNumber, d: x.cellDetails };
  console.log('free seat', free && free.d.cellCode, 'paid 7A availability', cell.cellAvailability);
  const S = (d) => ({ PAX_1: { SetSegmentsSeats: { SEG_M_1: { CellCode: d.cellCode, CellId: d.cellID } } } });
  const M = (code) => ({ PAX_1: { SetSegmentsAncaillaries: { SEG_M_1: [{ AdditionalServiceCategory: 'Meal', AncillaryCode: code, Quantity: '1' }] }, SetJourneysAncaillaries: {} } });
  const variants = [
    ['meal GFML only', null, M('GFML')],
    ['meal AncillaryService19 only', null, M('AncillaryService19')],
    ['free seat only', free && S(free.d), null],
  ];
  for (const [label, seats, anc] of variants) {
    const body = { fareConfirmResponseId: c.an.json.responseId, SelectedOfferId: c.an.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: anc || {}, PassengersSelectedSeats: seats || {} };
    const h = await lib.call('HOLD ' + label, 'api/V2/FlightBooking/Hold', body);
    const j = h.json || {};
    console.log(label, '->', h.status, h.status === 200 ? 'pnr ' + j.pnr + ' seats=' + JSON.stringify(j.passengersSelectedSeats).slice(0,150) + ' total=' + amt(j.selectedOffer.priceDetails.totalAmount) : ctx(h).slice(0,200));
    if (h.status === 200) { console.log('   anc applied:', JSON.stringify(j.passengersSelectedAncillaries).slice(0,200)); await cancel(j); }
    if (false) { fs.writeFileSync(OUT + '/h-hold.json', JSON.stringify({ label, request: body, response: j, base: c.baseTotal, seatPrice: cell.seatPriceDetailsByPassenger.PAX_1.totalPrice.amount }, null, 1)); }
  }
})();
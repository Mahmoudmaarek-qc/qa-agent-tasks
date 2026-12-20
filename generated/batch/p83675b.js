const { mk, save, body } = require("./h");
const A = mk("AirBlue", "EGY");
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").slice(0, 300) || JSON.stringify(r.json || r.text).slice(0, 300);
(async () => {
  const s = await A.search([{ origin: "KHI", destination: "LHE", date: "2027-01-25" }], { ADT: 1 });
  const fc = await A.fareConfirm(s, s.json.offers[0]);
  const ap = await A.addPax(fc, { ADT: 1 });
  const sm = await A.seat(ap);
  const seg = Object.keys(sm.json.flightSegments)[0];
  const cell = sm.json.seatMapDetails[seg].rows[4].cells.find((c) => c.cellCategory === "Seat" && c.cellDetails && /Available/.test(c.cellDetails.cellAvailability)).cellDetails;
  console.log("seg", seg, "cell", cell.cellCode, cell.cellID, cell.cellAvailability);
  const base = { fareConfirmResponseId: sm.json.responseId, SelectedOfferId: sm.json.offerId, supplier: "AirBlue", credentialsSelector: "EGY", selectedBundles: [] };
  const seatAnc = (code) => ({ "0": { SetSegmentsAncaillaries: { [seg]: [{ AdditionalServiceCategory: "Seat", AncillaryCode: code, Quantity: "1" }] }, SetJourneysAncaillaries: {} } });
  const V = [
    ["C anc Seat by code", { PassengersSelectedAncillaries: seatAnc(cell.cellCode) }],
    ["D anc Seat by cellID", { PassengersSelectedAncillaries: seatAnc(cell.cellID) }],
    ["E selectedSeats object", { PassengersSelectedAncillaries: {}, PassengersSelectedSeats: { "0": { [seg]: { cellCode: cell.cellCode, cellID: cell.cellID } } } }],
    ["F seats per pax Pax0", { PassengersSelectedAncillaries: {}, PassengersSelectedSeats: { Pax0: { [seg]: cell.cellCode } } }],
    ["G lower passengersSelectedSeats", { PassengersSelectedAncillaries: {}, passengersSelectedSeats: { "0": { [seg]: cell.cellCode } } }],
    ["H seat array", { PassengersSelectedAncillaries: {}, PassengersSelectedSeats: { "0": [{ SegmentRefId: seg, CellCode: cell.cellCode, CellID: cell.cellID }] } }],
  ];
  for (const [l, x] of V) {
    const r = await A.call("book " + l, "api/V2/FlightBooking/Book", { ...base, ...x });
    console.log(l, r.status, r.status === 200 ? JSON.stringify(r.json).slice(0, 500) : ctx(r));
    if (r.status === 200) break;
  }
  save("generated/batch/log83675-probe.json");
})();

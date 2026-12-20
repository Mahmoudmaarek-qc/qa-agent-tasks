// Bug 75284 step E: cancel stray hold TNDP42, then probe request shapes until Hold response shows the seat + meal applied
const fs = require("fs");
const lib = require("./lib");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 300) || JSON.stringify(r.json || r.text).slice(0, 300);
const cancel = (j) => lib.call("cancel " + j.pnr, "api/V2/FlightBooking/CancelAfterHold", { ...SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken });
(async () => {
  const prev = JSON.parse(fs.readFileSync(OUT + "/d-hold.json", "utf8")).response;
  const c0 = await cancel(prev); console.log("cancel TNDP42", c0.status, c0.status === 200 ? "" : ctx(c0));
  const st = JSON.parse(fs.readFileSync(OUT + "/b-state.json", "utf8"));
  const sm = JSON.parse(fs.readFileSync(OUT + "/c-seatmap.json", "utf8"));
  const cell = sm.seatMapDetails.SEG_M_1.rows.find((r) => r.rowNumber == 7).cells.find((c) => c.column === "A").cellDetails;
  const base = { fareConfirmResponseId: st.ancResponseId, SelectedOfferId: st.ancOfferId, ...SC, selectedBundles: [] };
  const keys = ["PAX_1", "PAX0", "Pax0", "PAX1"];
  const attempts = [];
  for (const pk of keys) {
    attempts.push([`${pk} seat{SEG_M_1:{seatCode:7A}}`, { PassengersSelectedSeats: { [pk]: { SEG_M_1: { SeatCode: "7A", CellID: cell.cellID } } } }]);
    attempts.push([`${pk} seat[{...}]`, { PassengersSelectedSeats: { [pk]: [{ SegmentRefId: "SEG_M_1", SeatNumber: "7A", CellID: cell.cellID }] } }]);
    attempts.push([`${pk} seat string "7A" + SetSegmentsAncaillaries meal`, { PassengersSelectedSeats: { [pk]: { SEG_M_1: "7A" } }, PassengersSelectedAncillaries: { [pk]: { SetSegmentsAncaillaries: { SEG_M_1: [{ AdditionalServiceCategory: "Meal", AncillaryCode: "GFML", Quantity: "1" }] }, SetJourneysAncaillaries: {} } } }]);
  }
  for (const [label, extra] of attempts) {
    const r = await lib.call("hold " + label, "api/V2/FlightBooking/Hold", { ...base, ...extra });
    const j = r.json || {};
    const seats = j.passengersSelectedSeats && Object.keys(j.passengersSelectedSeats).length, anc = j.passengersSelectedAncillaries && Object.keys(j.passengersSelectedAncillaries).length;
    console.log(label, "->", r.status, r.status === 200 ? `pnr ${j.pnr} seats=${seats} anc=${anc} total=${j.selectedOffer && j.selectedOffer.priceDetails.totalAmount.amount}` : ctx(r));
    if (r.status === 200 && (seats || anc)) { fs.writeFileSync(OUT + "/e-hold.json", JSON.stringify({ label, request: { ...base, ...extra }, response: j }, null, 1)); break; }
    if (r.status === 200) { const c = await cancel(j); console.log("  cancelled", j.pnr, c.status); }
  }
})();

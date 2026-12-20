// Bug 75284 step D: try Hold with paid seat 7A + free meal GFML; probe request formats; stop on first 200
const fs = require("fs");
const lib = require("./lib");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 300) || JSON.stringify(r.json || r.text).slice(0, 300);
(async () => {
  const st = JSON.parse(fs.readFileSync(OUT + "/b-state.json", "utf8"));
  const sm = JSON.parse(fs.readFileSync(OUT + "/c-seatmap.json", "utf8"));
  const cell = sm.seatMapDetails.SEG_M_1.rows.find((r) => r.rowNumber == 7).cells.find((c) => c.column === "A").cellDetails;
  const base = { fareConfirmResponseId: st.ancResponseId, SelectedOfferId: st.ancOfferId, ...SC, selectedBundles: [] };
  const meal = (pk) => ({ [pk]: { SetSegmentsAncaillaries: { SEG_M_1: [{ AdditionalServiceCategory: "Meal", AncillaryCode: "GFML", Quantity: "1" }] }, SetJourneysAncaillaries: {} } });
  const variants = [
    ["seat A: PassengersSelectedSeats PAX_1/SEG_M_1=7A", { PassengersSelectedSeats: { PAX_1: { SEG_M_1: "7A" } } }],
    ["seat B: passengersSelectedSeats PAX_1/SEG_M_1={cellCode}", { passengersSelectedSeats: { PAX_1: { SEG_M_1: { cellCode: "7A", cellID: cell.cellID } } } }],
    ["seat C: PassengersSelectedSeats PAX_1/SEG_M_1=cellID", { PassengersSelectedSeats: { PAX_1: { SEG_M_1: cell.cellID } } }],
    ["seat D: PassengersSelectedSeats PAX_1 -> [ {segment, seat} ]", { PassengersSelectedSeats: { PAX_1: [{ SegmentRefId: "SEG_M_1", CellCode: "7A", CellID: cell.cellID }] } }],
  ];
  for (const [label, seat] of variants) {
    const body = { ...base, PassengersSelectedAncillaries: meal("PAX_1"), ...seat };
    const r = await lib.call("hold " + label, "api/V2/FlightBooking/Hold", body);
    console.log(label, "->", r.status, r.ms + "ms", r.status === 200 ? "pnr " + r.json.pnr : ctx(r));
    if (r.status === 200) { fs.writeFileSync(OUT + "/d-hold.json", JSON.stringify({ label, request: body, response: r.json }, null, 1)); break; }
  }
  fs.writeFileSync(OUT + "/d-calls.json", JSON.stringify(lib.LOG.map((e) => ({ name: e.name, status: e.status, correlationId: e.correlationId, response: e.status === 200 ? "(200)" : e.response })), null, 1));
})();

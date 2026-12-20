// Bug 75284 step F: discover SetPassengerSeatSelection property names via binding errors. Fake ids => no booking can be created.
const lib = require("./lib");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 260) || JSON.stringify(r.json || r.text).slice(0, 260);
const names = ["SeatCode","CellCode","CellId","CellID","SeatNumber","SeatId","SeatID","Code","Id","Number","SeatRefId","SeatNo","Seat","Row","Column","Price","Amount"];
(async () => {
  const fake = "00000000-0000-0000-0000-000000000000";
  for (const n of names) {
    const r = await lib.call("probe " + n, "api/V2/FlightBooking/Hold", { fareConfirmResponseId: fake, SelectedOfferId: "x", ...SC, selectedBundles: [], PassengersSelectedAncillaries: {}, PassengersSelectedSeats: { PAX_1: { SetSegmentsSeats: { SEG_M_1: { [n]: {} } } } } });
    console.log(n.padEnd(26), r.status, ctx(r).slice(0, 230));
  }
})();

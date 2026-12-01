const { prepare, SC, call, save } = require("./prep");
(async () => {
  const c = await prepare(["ADT"], { tag: "Base", label: "baseline", needBaggage: false });
  if (c.error) return console.log(c.error);
  const body = { fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: {} };
  const r = await call("baseline hold (no ancillaries)", "api/V2/FlightBooking/Hold", body);
  console.log("Hold baseline:", r.status, r.ms + "ms", r.status === 200 ? JSON.stringify({ pnr: r.json.pnr, gds: r.json.gdsPNR, keys: Object.keys(r.json) }) : r.text.slice(0, 600));
  if (r.status === 200) {
    const rt = await call("baseline retrieve", "api/V2/FlightBooking/Retrieve", { ...SC, pnr: r.json.pnr, gdsPNR: r.json.gdsPNR, bookingToken: r.json.bookingToken });
    console.log("Retrieve:", rt.status, rt.ms + "ms", rt.status === 200 ? Object.keys(rt.json).join(",") : rt.text.slice(0, 300));
  }
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/baseline-log.json");
})();

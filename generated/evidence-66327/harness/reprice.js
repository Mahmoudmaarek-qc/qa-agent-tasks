const { SC, call, save } = require("./flow");
const l = require("c:/Users/SH-24/Downloads/qa-agent/generated/evidence-66327-TravelportNDC.json");
(async () => {
  const h = l.find((x) => x.name.startsWith("L hold") && x.status === 200);
  const body = { ...SC, pnr: h.response.pnr, gdsPNR: h.response.gdsPNR, bookingToken: h.response.bookingToken };
  const r = await call("reprice FareCheck with bookingToken", "api/V2/FlightBooking/PnrReprice", body);
  console.log("PnrReprice:", r.status, r.ms + "ms", r.status === 200 ? JSON.stringify(Object.keys(r.json)) + " anc=" + JSON.stringify(r.json.passengersSelectedAncillaries) : r.text.slice(0, 400));
  const rt = await call("reprice retrieve again", "api/V2/FlightBooking/Retrieve", body);
  console.log("Retrieve:", rt.status, rt.ms + "ms", "bookingStatus=" + (rt.json && rt.json.bookingStatus), "anc=" + JSON.stringify(rt.json && rt.json.passengersSelectedAncillaries));
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/reprice-log.json");
})();

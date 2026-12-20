const fs = require("fs"); const { mk } = require("./h");
const log = JSON.parse(fs.readFileSync("generated/batch/log83675-run.json", "utf8"));
const holds = log.filter((e) => e.name === "hold" && e.status === 200).map((e) => ({ pnr: e.response.pnr, tok: e.response.bookingToken, cs: e.requestBody.credentialsSelector }));
(async () => { for (const h of holds) { const a = mk("AirBlue", h.cs); const c = await a.call("cancelAfterHold", "api/V2/FlightBooking/CancelAfterHold", { supplier: "AirBlue", credentialsSelector: h.cs, surname: "Tester", pnr: h.pnr, bookingToken: h.tok });
  const r = await a.call("retrieve", "api/V2/FlightBooking/Retrieve", { supplier: "AirBlue", credentialsSelector: h.cs, pnr: h.pnr, bookingToken: h.tok });
  console.log(h.pnr, h.cs, "cancel", c.status, "now", r.json && r.json.bookingStatus); } })();

const fs = require("fs");
const { call } = require("./lib");
(async () => {
  const out = [];
  const old = require("./log-EgyptAir.json").find((x) => x.name === "retrieve").requestBody; // STG1 booking X7PGUZ (2026-12-01)
  const nw = require("./log-EgyptAir-stg1-d3.json"); const nb = nw.find((x) => x.name === "book").response;
  const reqs = { "X7PGUZ (old, 2026-12-29 travel)": old, "XJ72WE (new, 2027-01-15 travel)": { supplier: "EgyptAir", credentialsSelector: "EGY", pnr: nb.pnr, gdsPNR: "", bookingToken: nb.bookingToken, SurName: "Tester" } };
  for (const [k, b] of Object.entries(reqs)) { b.SurName = "Tester"; const r = await call("recheck " + k, "api/V2/FlightBooking/Retrieve", b); out.push({ booking: k, at: new Date().toISOString(), status: r.status, voidCapability: r.json && r.json.voidCapability, bookingStatus: r.json && r.json.bookingStatus, ticket: r.json && JSON.stringify(r.json.tickets) }); }
  console.log(JSON.stringify(out, null, 1)); fs.writeFileSync("egyptair-stg1-recheck-d3.json", JSON.stringify(out, null, 2));
})();

const fs = require("fs");
const { call, save } = require("./lib");
const f = "log-TKConnect-stg2.json";
const L = require("./" + f);
const bk = L.find((x) => x.name === "book");
(async () => {
  const r = await call("retrieve-with-surname", "api/V2/FlightBooking/Retrieve", { supplier: "TKConnect", credentialsSelector: "EGY", pnr: bk.response.pnr, gdsPNR: "", bookingToken: bk.response.bookingToken, SurName: "Tester" });
  console.log(r.status, r.json && r.json.voidCapability);
  L.push(r.entry); fs.writeFileSync(f, JSON.stringify(L, null, 2));
})();

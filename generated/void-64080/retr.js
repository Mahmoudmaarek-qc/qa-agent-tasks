const fs = require("fs");
const { call, save } = require("./lib");
const prev = require("./log.json");
const bk = prev.find((x) => x.name === "book");
(async () => {
  const r = await call("retrieve", "api/V2/FlightBooking/Retrieve", { supplier: "TKConnect", credentialsSelector: "EGY", pnr: bk.response.pnr, gdsPNR: "", bookingToken: bk.response.bookingToken, SurName: "Tester" });
  console.log(r.status, r.status === 200 ? "voidCapability=" + r.json.voidCapability : r.text.slice(0, 300));
  fs.writeFileSync("retrieve-log.json", JSON.stringify(r.entry, null, 2).split(require("./lib").LOG.length ? "" : "").join(""));
  save("retrieve-all.json");
})();

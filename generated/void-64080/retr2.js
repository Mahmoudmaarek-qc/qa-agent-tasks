const fs = require("fs");
const { call } = require("./lib");
const L = require("./log-EgyptAir.json");
const bk = L.find((x) => x.name === "book"), rt = L.find((x) => x.name === "retrieve");
(async () => {
  const out = [];
  for (let i = 0; i < 2; i++) {
    const r = await call("retrieve2-" + i, "api/V2/FlightBooking/Retrieve", rt.requestBody);
    out.push({ at: new Date().toISOString(), status: r.status, voidCapability: r.json && r.json.voidCapability });
  }
  const bkKeys = Object.keys(bk.response), rtKeys = Object.keys(rt.response);
  const same = (k) => JSON.stringify(bk.response[k]) === JSON.stringify(rt.response[k]);
  console.log(JSON.stringify(out));
  console.log("onlyBook", bkKeys.filter((k) => !rtKeys.includes(k)), "onlyRetrieve", rtKeys.filter((k) => !bkKeys.includes(k)));
  console.log("differing common keys", bkKeys.filter((k) => rtKeys.includes(k) && !same(k)));
  fs.writeFileSync("egyptair-recheck.json", JSON.stringify(out, null, 2));
})();

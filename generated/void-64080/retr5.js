const { call } = require("./lib");
(async () => {
  const old = require("./log-AirCairo.json").find((x) => x.name === "retrieve").requestBody; old.SurName = "Tester";
  const r = await call("recheck old AirCairo", "api/V2/FlightBooking/Retrieve", old);
  const o = { booking: "73UF59", at: new Date().toISOString(), status: r.status, voidCapability: r.json && r.json.voidCapability, bookingStatus: r.json && r.json.bookingStatus };
  console.log(JSON.stringify(o)); require("fs").writeFileSync("aircairo-stg1-recheck-d3.json", JSON.stringify(o, null, 2));
})();

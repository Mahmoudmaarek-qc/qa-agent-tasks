const { call } = require("./lib");
(async () => {
  const old = require("./log-GulfAir-stg2.json").find((x) => x.name === "retrieve").requestBody; old.SurName = "Tester";
  const r = await call("recheck old GulfAir STG2 TOLNOC", "api/V2/FlightBooking/Retrieve", old);
  const o = { booking: "TOLNOC (STG2)", at: new Date().toISOString(), status: r.status, voidCapability: r.json && r.json.voidCapability };
  console.log(JSON.stringify(o));
})();

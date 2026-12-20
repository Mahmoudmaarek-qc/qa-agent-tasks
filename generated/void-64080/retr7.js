const { call } = require("./lib");
(async () => {
  const b = require("./log-AmadeusNDC.json").find((x) => x.name === "book").response;
  const r = await call("recheck old AmadeusNDC", "api/V2/FlightBooking/Retrieve", { supplier: "AmadeusNDC", credentialsSelector: "EGY", pnr: b.pnr, gdsPNR: b.gdsPNR, bookingToken: b.bookingToken, SurName: "Tester" });
  const o = { booking: b.pnr, at: new Date().toISOString(), status: r.status, voidCapability: r.json && r.json.voidCapability };
  console.log(JSON.stringify(o)); require("fs").writeFileSync("amadeusndc-stg1-recheck-d3.json", JSON.stringify(o));
})();

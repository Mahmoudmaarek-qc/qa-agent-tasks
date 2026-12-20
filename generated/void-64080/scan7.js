const { call } = require("./lib");
const SC = { supplier: "Flyadeal", credentialsSelector: "EGY" };
(async () => {
  for (const [o, d, dt] of [["RUH","JED","2026-12-15"],["RUH","JED","2026-12-29"],["JED","RUH","2027-01-15"],["RUH","DMM","2027-01-15"],["JED","DMM","2027-01-15"],["RUH","CAI","2027-01-15"],["JED","CAI","2027-01-15"],["CAI","JED","2027-01-15"],["CAI","RUH","2027-01-15"],["DMM","RUH","2027-01-15"]]) {
    const s = await call("scan", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: o, destination: d, date: dt }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const n = ((s.json && s.json.offers) || []).length;
    console.log(o, d, dt, s.status, n, s.status !== 200 ? s.text.slice(0, 120) : "");
    if (n) break;
  }
})();

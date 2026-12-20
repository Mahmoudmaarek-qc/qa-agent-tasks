const { call } = require("./lib");
const SC = { supplier: "TravelportNDC", credentialsSelector: "EGY" };
(async () => {
  for (const d of ["JED","DXB","LHR","IST","CDG","FRA","DOH","RUH","KWI","AUH","BKK","JNB"]) {
    const s = await call("scan " + d, "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: d, date: "2027-01-15" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const fsg = s.json && s.json.flightSegments; const arr = fsg ? (Array.isArray(fsg) ? fsg : Object.values(fsg)) : [];
    const cs = {}; arr.forEach((x) => (cs[x.marketingCarrierCode] = (cs[x.marketingCarrierCode] || 0) + 1));
    console.log(d, s.status, ((s.json && s.json.offers) || []).length, JSON.stringify(cs), s.json && s.json.offers && s.json.offers[0] ? JSON.stringify(s.json.offers[0].offerJourneys).slice(0, 80) : "");
  }
})();

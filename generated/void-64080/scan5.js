const { call } = require("./lib");
const SC = { supplier: "AmadeusNDC", credentialsSelector: "EGY" };
(async () => {
  for (const d of ["DXB","FRA","CDG","IST","JED","RUH","MCT","KWI","BAH","AMM","ATH","FCO","MAD","ADD","NBO","CMN"]) {
    const s = await call("scan " + d, "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: d, date: "2027-01-15" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const arr = s.json && s.json.flightSegments ? (Array.isArray(s.json.flightSegments) ? s.json.flightSegments : Object.values(s.json.flightSegments)) : [];
    const cs = {}; arr.forEach((x) => (cs[x.marketingCarrierCode] = (cs[x.marketingCarrierCode] || 0) + 1));
    console.log(d, s.status, (s.json && s.json.offers || []).length, JSON.stringify(cs));
  }
})();

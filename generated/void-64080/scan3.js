const { call, save } = require("./lib");
const SC = { supplier: "AmadeusNDC", credentialsSelector: "EGY" };
(async () => {
  for (const [o, d] of [["CAI","IST"],["CAI","LHR"],["CAI","DOH"],["CAI","AUH"]]) {
    const s = await call(`scan ${o}-${d}`, "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: o, destination: d, date: "2027-01-15" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const offers = (s.json && s.json.offers) || [];
    const by = {};
    offers.forEach((x, i) => { const cs = [...new Set((JSON.stringify(x.offerJourneys).match(/-([A-Z0-9]{2})"/g)||[]).map((m) => m.slice(1, 3)))]; const k = cs.join("+"); (by[k] = by[k] || []).push(i); });
    console.log(`${o}-${d}: ${s.status} offers=${offers.length}`, JSON.stringify(Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length + " e.g. #" + v[0]]))));
  }
})();

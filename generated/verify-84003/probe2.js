const { call, save } = require("../verify-83722/lib");
const SC = { supplier: "AirArabiaPlus", credentialsSelector: "EGY" };
(async () => {
  const s = await call("1_search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "MCT", date: "2026-12-27" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }, { passengerTypeCode: "CHD", count: 1 }, { passengerTypeCode: "INF", count: 1 }] });
  const fc = await call("2_fc", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: s.json.offers[0].offerId });
  for (const [n, p] of [["GetAncillary", "api/V2/Ancillary/GetAncillary"], ["SeatMap", "api/v2/SeatMap/Seat"]]) {
    const r = await call("3_" + n, p, { ...SC, responseId: fc.json.responseId, selectedOfferId: fc.json.selectedOffer.offerId, selectedBundles: [] });
    console.log(n, r.status, r.status === 200 ? "keys=" + Object.keys(r.json).join(",") : JSON.stringify(r.json && r.json.Context || String(r.text).slice(0, 250)));
  }
  save("generated/verify-84003/probe2-log.json");
})();

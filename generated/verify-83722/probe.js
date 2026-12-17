const { call, save } = require("./lib");
(async () => {
  const s = await call("search", "api/V2/FlightSearch/Search", { supplier: "AegeanV21", credentialsSelector: "EGY",
    searchCriteria: [{ origin: "CAI", destination: "LHR", date: "2026-12-29" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  console.log("status", s.status, s.entry.ms + "ms");
  if (!s.json || !s.json.offers) { console.log("BODY:", String(s.text).slice(0, 600)); save("generated/verify-83722/probe-search.json"); return; }
  console.log("offers:", s.json.offers.length, "keys:", Object.keys(s.json.offers[0]).join(","));
  s.json.offers.slice(0, 8).forEach((o, i) => console.log(i, "held=" + o.canBeHeld, "anc=" + o.offerHasAncillary, "seat=" + o.offerHasSeat, "journeys=" + JSON.stringify(Object.keys(o.offerJourneys || {})), "segs=" + (JSON.stringify(o.offerJourneys).match(/"segmentKey"|"segmentId"/g) || []).length));
  save("generated/verify-83722/probe-search.json");
})();

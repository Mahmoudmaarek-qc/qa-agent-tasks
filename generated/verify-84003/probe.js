const { call, save } = require("../verify-83722/lib");
const { paxBody } = require("../verify-83722/flow");
const SUP = "AirArabiaPlus", CS = "EGY", SC = { supplier: SUP, credentialsSelector: CS };
async function trial(label, pax, searchPax, variant) {
  const s = await call(label + "_search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "MCT", date: "2026-12-27" }], passengers: searchPax });
  if (!s.json || !s.json.offers || !s.json.offers.length) { console.log(label, "search", s.status, String(s.text).slice(0, 200)); return; }
  const o = s.json.offers[0];
  const fc = await call(label + "_fc", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: o.offerId });
  const offerForPax = variant === "searchOffer" ? o.offerId : fc.json.selectedOffer.offerId;
  const ap = await call(label + "_addPax", "api/v2/Passenger/AddPassengerDetails", { ...paxBody(fc.json.responseId, offerForPax, pax), credentialsSelector: CS });
  console.log(label, "fc", fc.status, "addPax", ap.status, ap.status === 200 ? "OK" : JSON.stringify((ap.json || {}).Context || String(ap.text).slice(0, 200)), "| offer pax prefix:", Buffer.from(fc.json.selectedOffer.offerId.slice(0, 40), "latin1").toString().replace(/[^\x20-\x7e]/g, "").slice(0, 40));
  return { s, fc, ap };
}
(async () => {
  await trial("T1_adt_only", { ADT: 1 }, [{ passengerTypeCode: "ADT", count: 1 }]);
  await trial("T2_adt_chd", { ADT: 1, CHD: 1 }, [{ passengerTypeCode: "ADT", count: 1 }, { passengerTypeCode: "CHD", count: 1 }]);
  await trial("T3_full_searchOffer", { ADT: 1, CHD: 1, INF: 1 }, [{ passengerTypeCode: "ADT", count: 1 }, { passengerTypeCode: "CHD", count: 1 }, { passengerTypeCode: "INF", count: 1 }], "searchOffer");
  save("generated/verify-84003/probe-log.json");
})();

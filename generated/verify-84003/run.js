const { call, save } = require("../verify-83722/lib");
const { paxBody } = require("../verify-83722/flow");
const SUP = "AirArabiaPlus", CS = process.env.CS || "EGY", SC = { supplier: SUP, credentialsSelector: CS };
const ROUTE = (process.env.ROUTE || "CAI-MCT").split("-"), DATE = process.env.DATE || "2026-12-27", CARRIER = process.env.CARRIER || "E5";
const counts = { ADT: 1, CHD: 1, INF: 1 };
(async () => {
  const s = await call("1_search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: ROUTE[0], destination: ROUTE[1], date: DATE }], passengers: [{ passengerTypeCode: "ADT", count: 1 }, { passengerTypeCode: "CHD", count: 1 }, { passengerTypeCode: "INF", count: 1 }] });
  console.log("search", s.status, s.json && s.json.offers ? s.json.offers.length + " offers" : String(s.text).slice(0, 400));
  if (!s.json || !s.json.offers) { save("generated/verify-84003/log.json"); return; }
  const carrierOf = (o) => (JSON.stringify(o.offerJourneys).match(/"(?:marketingCarrierCode|operatingCarrierCode|carrierCode)":"(\w\w)"/) || [])[1];
    const segCar = (o) => { const jid = Array.isArray(o.offerJourneys) ? o.offerJourneys[0] : Object.keys(o.offerJourneys)[0]; const j = s.json.journeys[jid]; const sg = s.json.flightSegments[(j.segmentRefIds || [])[0]]; return sg && sg.marketingCarrierCode; };
  const cars = {}; s.json.offers.forEach((o) => { const c = segCar(o); cars[c] = (cars[c] || 0) + 1; }); console.log("carriers", JSON.stringify(cars));
  const offer = s.json.offers.find((o) => segCar(o) === CARRIER && o.canBeHeld) || s.json.offers.find((o) => segCar(o) === CARRIER);
  if (!offer) { console.log("no", CARRIER, "offer"); save("generated/verify-84003/log.json"); return; }
  console.log("offer flags", JSON.stringify({ anc: offer.offerHasAncillary, seat: offer.offerHasSeat, held: offer.canBeHeld }));
  const fc = await call("2_fareConfirm", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: offer.offerId });
  console.log("fareConfirm", fc.status); if (fc.status !== 200) { console.log(String(fc.text).slice(0, 400)); save("generated/verify-84003/log.json"); return; }
  const bd = await call("2b_getOfferBundles", "api/V2/bundles/GetOfferBundles", { ...SC, fareConfirmResponseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
  console.log("bundles", bd.status, bd.json ? JSON.stringify(Object.keys(bd.json)) : String(bd.text).slice(0, 300));
  if (bd.json) console.log("bundles body", JSON.stringify(bd.json, (k, v) => typeof v === "string" && v.length > 50 ? v.slice(0, 30) + ".." : v).slice(0, 1200));
  const pb = { ...paxBody(fc.json.responseId, fc.json.selectedOffer.offerId, counts), credentialsSelector: CS };
  const ap = await call("3_addPassenger", "api/v2/Passenger/AddPassengerDetails", pb); console.log("addPax", ap.status); if (ap.status !== 200) { console.log(String(ap.text).slice(0, 500)); save("generated/verify-84003/log.json"); return; }
  const ga = await call("4_getAncillary", "api/V2/Ancillary/GetAncillary", { ...SC, selectedOfferId: ap.json.offerId, responseId: ap.json.responseId, selectedBundles: [] });
  console.log("getAncillary", ga.status); if (ga.status !== 200) { console.log(String(ga.text).slice(0, 500)); save("generated/verify-84003/log.json"); return; }
  const g = ga.json;
  const sm = await call("5_seatMap", "api/v2/SeatMap/Seat", { ...SC, responseId: g.responseId, selectedOfferId: g.offerId });
  console.log("seatMap", sm.status); if (sm.status !== 200) console.log(String(sm.text).slice(0, 500));
  const S = sm.json || {};
  const keyset = {
    offer_journeys_segmentRefIds: Object.values(fc.json.journeys || {}).flatMap((j) => j.segmentRefIds || j.segmentReferenceIds || []),
    fareConfirm_flightSegments: Object.keys(fc.json.flightSegments || {}),
    getAnc_flightSegments: Object.keys(g.flightSegments || {}),
    getAnc_journeys_segmentRefIds: Object.values(g.journeys || {}).flatMap((j) => j.segmentRefIds || []),
    getAnc_segmentsAncillariesDetails: Object.keys(g.segmentsAncillariesDetails || {}),
    getAnc_pax_segmentAvail: [...new Set(Object.values(g.passengersAncillariesAvailabilty || {}).flatMap((p) => Object.keys(p.segmentAncillariesAvailability || {})))],
    seatMap_flightSegments: Object.keys(S.flightSegments || {}),
    seatMap_seatMapDetails: Object.entries(S.seatMapDetails || S.segmentSeatMapDetails || {}).map(([k, v]) => k + " rows=" + ((v.rows || v.seatRows || []).length)),
    seatMap_pax_avail: [...new Set(Object.values(S.passengersDetails || {}).flatMap((p) => Object.keys(p.passengersSeatMapAvailability || {})))],
  };
  console.log("KEYS", JSON.stringify(keyset, null, 1));
  require("fs").writeFileSync("generated/verify-84003/keys.json", JSON.stringify(keyset, null, 1));
  save("generated/verify-84003/log.json");
  global.__ctx = { g, S, ga, sm, SC };
})();

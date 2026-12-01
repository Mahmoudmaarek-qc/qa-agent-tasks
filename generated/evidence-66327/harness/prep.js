const { SC, addPaxBody, call, save, LOG } = require("./flow");
const DOB = { ADT: "1990-05-10T00:00:00.000Z", CHD: "2018-03-15T00:00:00.000Z", INF: "2026-03-01T00:00:00.000Z" };
let seed = Math.floor(Math.random() * 500);
const NAMES = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel", "India", "Juliet", "Kilo", "Lima"];
function paxList(types, tag) { return types.map((t, i) => ({ first: NAMES[(seed + i) % NAMES.length] + tag, type: t, dob: DOB[t], seed: seed++ })); }
const flat = (ga) => [
  ...Object.entries(ga.segmentsAncillariesDetails || {}).flatMap(([k, arr]) => arr.map((a) => ({ scope: "segment", ref: k, ...a }))),
  ...Object.entries(ga.journeysAncillariesDetails || {}).flatMap(([k, arr]) => arr.map((a) => ({ scope: "journey", ref: k, ...a }))),
];
async function prepare(types, { route = ["CAI", "DXB"], date = "2026-12-29", needBaggage = true, tag = "T", label = "" } = {}) {
  const counts = {}; types.forEach((t) => (counts[t] = (counts[t] || 0) + 1));
  const passengers = Object.entries(counts).map(([passengerTypeCode, count]) => ({ passengerTypeCode, count }));
  const s = await call(`${label} search`, "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: route[0], destination: route[1], date }], passengers });
  if (s.status !== 200) return { error: `search ${s.status} ${s.text.slice(0, 200)}` };
  const offers = s.json.offers || [];
  for (let i = 0; i < Math.min(offers.length, 14); i++) {
    const fc = await call(`${label} fareconfirm #${i}`, "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: offers[i].offerId });
    if (fc.status !== 200) continue;
    const ap = await call(`${label} addpax`, "api/v2/Passenger/AddPassengerDetails", addPaxBody(fc.json.responseId, fc.json.selectedOffer.offerId, paxList(types, tag)));
    if (ap.status !== 200) { if (i === 0) console.log("   addpax fail", ap.status, ap.text.slice(0, 300)); continue; }
    const ga = await call(`${label} getancillary`, "api/v2/Ancillary/GetAncillary", { ...SC, responseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, selectedBundles: [] });
    if (ga.status !== 200) continue;
    const items = flat(ga.json);
    const hasMeal = items.some((x) => x.ancillaryCategory === "Meal"), hasBag = items.some((x) => x.ancillaryCategory === "Baggage");
    if (hasMeal && (hasBag || !needBaggage)) return { s, fc, ap, ga, items, offerIndex: i, types };
  }
  return { error: "no offer with required ancillaries found" };
}
module.exports = { prepare, flat, SC, call, save, LOG };

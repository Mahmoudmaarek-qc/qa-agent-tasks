// Bug 75284 step B: pick TK695 offer, FareConfirm, AddPax, GetAncillary; dump structure
const fs = require("fs");
const lib = require("./lib");
const { strip, findReq } = require("./flow");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
const letters = (n = 7) => Array.from({ length: n }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
const shape = (o, d = 0) => (o && typeof o === "object" ? (Array.isArray(o) ? `[${o.length}]` + (o.length && d < 5 ? shape(o[0], d + 1) : "") : d > 4 ? "{...}" : "{" + Object.keys(o).slice(0, 30).map((k) => k + ":" + shape(o[k], d + 1)).join(",") + "}") : typeof o);
function pax() {
  const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw));
  const p = b.passengersList.PAX0; const fn = letters();
  p.name.first = fn; p.name.last = "Tester"; p.name.middle = "";
  p.travelDocument.name = { first: fn, last: "Tester", middle: "" };
  p.passengerTypeCode = "ADT"; p.birthDate = "1990-05-10T00:00:00.000Z"; p.travelDocument.birthDate = p.birthDate; p.travelDocument.documentNumber = "P" + (9300000 + Math.floor(Math.random() * 99999));
  b.passengersList = { PAX0: p };
  for (const c of Object.values(b.contactsList)) { c.phone.countryDialingCode = "+90"; c.phone.phoneNumber = "5324817306"; }
  return b;
}
(async () => {
  const s = JSON.parse(fs.readFileSync(OUT + "/a-search.json", "utf8"));
  const offer = s.offers.find((o) => o.offerJourneys[0] === "PJ_0_F_0");
  console.log("offer", offer.offerId.slice(0, 8), offer.priceDetails.totalAmount);
  // NB: search response must be fresh; re-search to get a live responseId
  const s2 = await lib.call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "IST", date: "2026-12-16T00:00:00" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const o2 = s2.json.offers.find((o) => o.offerJourneys[0] && s2.json.journeys[o.offerJourneys[0]].segmentRefIds.some((r) => s2.json.flightSegments[r].operatingFlightNumber == 695));
  const fc = await lib.call("fareconfirm", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s2.json.responseId, selectedOfferId: o2.offerId });
  console.log("fareconfirm", fc.status, fc.json && fc.json.selectedOffer && JSON.stringify(fc.json.selectedOffer.priceDetails.totalAmount));
  const b = pax(); Object.assign(b, SC, { responseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
  const ap = await lib.call("addpax", "api/v2/Passenger/AddPassengerDetails", b);
  console.log("addpax", ap.status, ap.json && Object.keys(ap.json).join(","));
  const an = await lib.call("getancillary", "api/V2/Ancillary/GetAncillary", { ...SC, selectedOfferId: ap.json.offerId, responseId: ap.json.responseId, selectedBundles: [] });
  console.log("ancillary", an.status, an.ms + "ms");
  fs.writeFileSync(OUT + "/b-ancillary.json", JSON.stringify(an.json, null, 1));
  fs.writeFileSync(OUT + "/b-state.json", JSON.stringify({ addpaxResponseId: ap.json.responseId, addpaxOfferId: ap.json.offerId, ancOfferId: an.json.offerId, ancResponseId: an.json.responseId, passengerName: b.passengersList.PAX0.name }, null, 1));
  console.log(shape(an.json).slice(0, 3000));
  console.log("ctx", an.status !== 200 ? JSON.stringify(an.json || an.text).slice(0, 400) : "");
})();

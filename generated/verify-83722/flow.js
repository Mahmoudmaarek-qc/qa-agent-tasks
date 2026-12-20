const { call, save, LOG, col } = require("./lib");
const strip = (s) => s.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*/g, (m, x) => x || "");
const findReq = (n) => col.item.find((i) => i.name === n);
const SUP = "AegeanV21", SC = { supplier: SUP, credentialsSelector: "EGY" };
const DOB = { ADT: "1990-01-28T00:00:00.000Z", CHD: "2018-01-28T00:00:00.000Z", INF: "2025-06-28T00:00:00.000Z" };

function paxBody(responseId, offerId, counts) {
  const b = JSON.parse(strip(findReq("CI_AddPassenger Copy").request.body.raw).replace(/,(\s*[}\]])/g, "$1"));
  const tmpl = b.passengersList["0"] || b.passengersList["1"] || Object.values(b.passengersList)[0];
  b.passengersList = {}; let n = 0;
  for (const type of ["ADT", "CHD", "INF"]) for (let i = 0; i < (counts[type] || 0); i++, n++) {
    const x = JSON.parse(JSON.stringify(tmpl)); const first = ({ ADT: "Adam", CHD: "Chris", INF: "Ivan" })[type] + "abcdefghij"[i];
    x.name = { first, middle: "", last: "Tester" }; x.travelDocument.name = { first, middle: "", last: "Tester" };
    x.passengerTypeCode = type; x.birthDate = DOB[type]; x.travelDocument.birthDate = DOB[type];
    x.travelDocument.documentNumber = "A" + (2000000 + n * 7 + Math.floor(Math.random() * 1e5));
    x.title = type === "ADT" ? "MR" : "MSTR"; x.gender = "Male"; x.travelDocument.gender = "Male";
    if (type === "INF") x.ParentPaxRefId = String(i); b.passengersList[String(n)] = x;
  }
  return { ...b, supplier: SUP, credentialsSelector: "EGY", ResponseId: responseId, SelectedOfferId: offerId };
}
async function upToAncillary(counts, pick = 0, route = ["CAI", "LHR"]) {
  const passengers = ["ADT", "CHD", "INF"].filter((t) => counts[t]).map((t) => ({ passengerTypeCode: t, count: counts[t] }));
  let s = await call("1_search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: route[0], destination: route[1], date: "2026-12-29" }], passengers });
  if (!s.json || !s.json.offers) throw new Error("search failed " + s.status + " " + String(s.text).slice(0, 300));
  const offer = s.json.offers.filter((o) => o.canBeHeld && o.offerHasAncillary)[pick];
  const fc = await call("2_fareConfirm", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: offer.offerId });
  if (fc.status !== 200) throw new Error("fareConfirm " + fc.status + " " + String(fc.text).slice(0, 300));
  const ap = await call("3_addPassenger", "api/v2/Passenger/AddPassengerDetails", paxBody(fc.json.responseId, fc.json.selectedOffer.offerId, counts));
  if (ap.status !== 200) throw new Error("addPax " + ap.status + " " + String(ap.text).slice(0, 400));
  const ga = await call("4_getAncillary", "api/V2/Ancillary/GetAncillary", { ...SC, selectedOfferId: ap.json.offerId, responseId: ap.json.responseId, selectedBundles: [] });
  if (ga.status !== 200) throw new Error("getAnc " + ga.status + " " + String(ga.text).slice(0, 400));
  return { s, fc, ap, ga, offer };
}
module.exports = { call, save, LOG, SC, SUP, upToAncillary, paxBody };

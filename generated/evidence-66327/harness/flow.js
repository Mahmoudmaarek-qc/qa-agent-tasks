const fs = require("fs");
const { call, save, LOG } = require("./lib");
const core = require("C:/Users/SH-24/Downloads/NDC Integrations_Ancillary_Flow - Core.postman_collection.json");
const strip = (s) => s.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*/g, (m, str) => str || "");
const findReq = (n) => { let r; (function w(i) { for (const x of i) { if (x.item) w(x.item); else if (x.name === n) r = x; } })(core.item); return r; };
const SUP = "TravelportNDC";
const SC = { supplier: SUP, credentialsSelector: "EGY" };

function addPaxBody(responseId, offerId, paxSpec) {
  const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw));
  const tmpl = b.passengersList.PAX0;
  b.passengersList = {};
  paxSpec.forEach((p, i) => {
    const x = JSON.parse(JSON.stringify(tmpl));
    x.name.first = p.first; x.name.last = "Tester"; x.travelDocument.name.first = p.first; x.travelDocument.name.last = "Tester";
    x.passengerTypeCode = p.type; x.birthDate = p.dob; x.travelDocument.birthDate = p.dob;
    x.travelDocument.documentNumber = "P" + (9000100 + i + (p.seed || 0));
    if (p.type === "INF") { x.contactRefId = tmpl.contactRefId; }
    b.passengersList["PAX" + i] = x;
  });
  for (const c of Object.values(b.contactsList)) c.address = { line1: "", line2: "", city: "", countryCode: "" }; // DTO requires Address object; TravelportNDC rejects non-empty address
  b.supplier = SUP; b.credentialsSelector = "EGY"; b.responseId = responseId; b.SelectedOfferId = offerId;
  return b;
}
module.exports = { SC, SUP, addPaxBody, call, save, LOG, findReq, strip };

if (require.main === module) (async () => {
  const s = await call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "DXB", date: "2026-12-29" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const offers = s.json.offers;
  const summ = offers.slice(0, 25).map((o, i) => `${i}: held=${o.canBeHeld} anc=${o.offerHasAncillary} ancReq=${o.isAncillaryRequired} seat=${o.offerHasSeat} bundles=${o.haveBundles} carrier=${(JSON.stringify(o.offerJourneys).match(/"(?:marketingCarrierCode|carrierCode|operatingCarrierCode)":"(\w\w)"/) || [])[1]} price=${o.priceDetails && (o.priceDetails.totalAmount || JSON.stringify(o.priceDetails).slice(0, 60))}`);
  console.log(summ.join("\n"));
  console.log("journey sample:", JSON.stringify(offers[0].offerJourneys).slice(0, 500));
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/flow-log.json");
})();

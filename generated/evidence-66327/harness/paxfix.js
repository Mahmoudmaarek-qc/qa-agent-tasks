const fs = require("fs");
const { SC, call, save } = require("./flow");
const { strip } = require("./flow");
const col = JSON.parse(fs.readFileSync("c:/Users/SH-24/Downloads/qa-agent/collections/NDC Integrations Caching - V2- Ancillaries.postman_collection", "utf8"));
const cacheAdd = JSON.parse(strip(col.item.find((i) => i.name === "CI_AddPassenger Copy").request.body.raw));
const mkBody = (variant, rid, oid, first) => {
  const b = JSON.parse(JSON.stringify(cacheAdd));
  b.supplier = "TravelportNDC"; b.credentialsSelector = "EGY"; b.ResponseId = rid; b.SelectedOfferId = oid;
  const p = b.passengersList["1"];
  p.name.first = first; p.travelDocument.name.first = first;
  b.contactsList && Object.values(b.contactsList).forEach((c) => (c.address = { line1: "", line2: "", city: "", countryCode: "" }));
  if (variant === "B") { // no middle name, cleaner dates
    p.name.middle = ""; p.travelDocument.name.middle = "";
    p.birthDate = "1990-05-10T00:00:00Z"; p.travelDocument.birthDate = "1990-05-10T00:00:00Z";
    p.travelDocument.expirationDate = "2031-03-01T00:00:00Z"; p.travelDocument.issuanceDate = "2021-01-02T00:00:00Z";
  }
  return b;
};
module.exports={mkBody};
if (require.main === module) (async () => {
  console.log("template keys:", Object.keys(cacheAdd), "pax keys:", Object.keys(cacheAdd.passengersList), "contacts:", JSON.stringify(cacheAdd.contactsList).slice(0, 200));
  for (const [variant, first] of [["A", "Mike"], ["B", "November"]]) {
    const s = await call("paxfix search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "DXB", date: "2026-12-29" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const fc = await call("paxfix fc", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: s.json.offers[0].offerId });
    const ap = await call("paxfix addpax " + variant, "api/v2/Passenger/AddPassengerDetails", mkBody(variant, fc.json.responseId, fc.json.selectedOffer.offerId, first));
    console.log(variant, "AddPax", ap.status, ap.status !== 200 ? ap.text.slice(0, 300) : "");
    if (ap.status !== 200) continue;
    const ga = await call("paxfix ga", "api/v2/Ancillary/GetAncillary", { ...SC, responseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, selectedBundles: [] });
    const h = await call("paxfix hold " + variant, "api/V2/FlightBooking/Hold", { fareConfirmResponseId: ga.json.responseId, SelectedOfferId: ga.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: {} });
    console.log(variant, "Hold", h.status, h.status === 200 ? JSON.stringify({ pnr: h.json.pnr, gds: h.json.gdsPNR, pax: h.json.passengersList }).slice(0, 700) : h.text.slice(0, 300));
  }
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/paxfix-log.json");
})();

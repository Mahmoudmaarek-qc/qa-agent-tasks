const { call } = require("./lib");
const { strip, findReq } = require("./flow");
const SC = { supplier: "FlyNas", credentialsSelector: "EGY" };
(async () => {
  const s = await call("s", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "JED", date: "2026-12-29" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const fc = await call("fc", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: s.json.offers[0].offerId });
  const bun = await call("b", "api/bundles/GetOfferBundles", { ...SC, fareConfirmResponseId: fc.json.responseId, selectedOfferId: fc.json.selectedOffer.offerId });
  const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw)); const t = b.passengersList.PAX0; t.name.first = "Alpha"; t.name.last = "Tester"; t.travelDocument.name = { first: "Alpha", last: "Tester" }; t.birthDate = t.travelDocument.birthDate = "1990-05-10T00:00:00.000Z"; t.travelDocument.documentNumber = "P9123456"; b.passengersList = { "0": t };
  for (const c of Object.values(b.contactsList)) { c.phone.countryDialingCode = "+90"; c.phone.phoneNumber = "5324817306"; }
  Object.assign(b, SC, { responseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
  const ap = await call("ap", "api/v2/Passenger/AddPassengerDetails", b);
  console.log("addpax", ap.status);
  const [fullKey, jv] = Object.entries(bun.json.offerJourneys)[0];
  const codes = jv.bundleReferences.map((r) => bun.json.bundleChoices[r].bundleCode);
  const keys = { full: fullKey, prefix: fullKey.split("&")[0], suffix: fullKey.split("&")[1] };
  const bodies = [];
  for (const [kn, k] of Object.entries(keys)) for (const c of codes.slice(0, 2)) bodies.push([kn + ":" + c, [{ journeyKey: k, selectedBundleCode: c }]]);
  for (const [n, sb] of bodies) {
    const r = await call("book " + n, "api/V2/FlightBooking/Book", { fareConfirmResponseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, ...SC, selectedBundles: sb, PassengersSelectedAncillaries: {} });
    const m = r.json && (r.json.Context || r.json.context || []).map((x) => x.Value || x.value).join("; ");
    console.log(n, r.status, r.status === 200 ? "pnr=" + r.json.pnr + " void=" + r.json.voidCapability : (m || r.text).slice(0, 200));
    if (r.status === 200) { require("fs").writeFileSync("fb-winner.json", JSON.stringify({ n, book: r.json, ap: ap.json, key: sb }, null, 1)); break; }
  }
})();

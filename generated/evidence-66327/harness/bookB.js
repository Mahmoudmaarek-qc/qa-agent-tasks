const { SC, call, save } = require("./flow");
const { mkBody } = require("./paxfix");
(async () => {
  const s = await call("bookB search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "DXB", date: "2026-12-29" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const fc = await call("bookB fc", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: s.json.offers[0].offerId });
  const ap = await call("bookB addpax", "api/v2/Passenger/AddPassengerDetails", mkBody("B", fc.json.responseId, fc.json.selectedOffer.offerId, "Oscar"));
  const ga = await call("bookB ga", "api/v2/Ancillary/GetAncillary", { ...SC, responseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, selectedBundles: [] });
  const b = await call("bookB book", "api/V2/FlightBooking/Book", { fareConfirmResponseId: ga.json.responseId, SelectedOfferId: ga.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: {} });
  console.log("Book B:", b.status, b.ms + "ms", b.status === 200 ? JSON.stringify({ pnr: b.json.pnr, gds: b.json.gdsPNR, tickets: b.json.tickets }).slice(0, 400) : b.text.slice(0, 500));
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/bookB-log.json");
})();

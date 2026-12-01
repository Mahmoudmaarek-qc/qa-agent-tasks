const { prepare, SC, call, save } = require("./prep");
(async () => {
  const c = await prepare(["ADT"], { tag: "Disc", label: "disc5" });
  const meal = c.items.find((x) => x.ancillaryCategory === "Meal" && x.ref === "QRs1");
  const base = { fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [] };
  const V = [
    ["qty int", { additionalServiceCategory: "Meal", ancillaryCode: meal.code, quantity: 1 }],
    ["category lower", { additionalServiceCategory: "meal", ancillaryCode: meal.code, quantity: "1" }],
    ["PascalCase props", { AdditionalServiceCategory: "Meal", AncillaryCode: meal.code, Quantity: "1" }],
    ["with name+serviceCode", { additionalServiceCategory: "Meal", ancillaryCode: meal.code, serviceCode: meal.serviceCode, name: meal.name, ancillaryId: meal.code, quantity: "1" }],
  ];
  for (const [l, item] of V) {
    const sel = { travelerRefId_1: { setSegmentsAncaillaries: { QRs1: [item] }, setJourneysAncaillaries: {} } };
    const r = await call("discover5 hold " + l, "api/V2/FlightBooking/Hold", { ...base, PassengersSelectedAncillaries: sel });
    const sup = r.json && (r.json.OriginalSupplierRequest || r.json.originalSupplierRequest);
    console.log(`[${l}] ${r.status} ${r.status === 200 ? "OK " + r.json.pnr : ""} sup=${sup ? sup.slice(0, 120) : (r.text || "").slice(0, 200)}`);
    if (r.status === 200) break;
  }
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/discover5-log.json");
})();

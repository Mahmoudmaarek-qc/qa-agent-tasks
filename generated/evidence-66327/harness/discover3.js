const { prepare, SC, call, save } = require("./prep");
(async () => {
  const c = await prepare(["ADT"], { tag: "Disc", label: "disc3" });
  if (c.error) return console.log(c.error);
  const meal = c.items.find((x) => x.ancillaryCategory === "Meal" && x.ref === "QRs1") || c.items.find((x) => x.ancillaryCategory === "Meal");
  const rawKeys = Object.keys(meal);
  console.log("meal item raw keys:", rawKeys.join(","));
  const combos = [
    ["ancillaryId=code, ancillaryCode=serviceCode", { ancillaryId: meal.code, ancillaryCode: meal.serviceCode }],
    ["ancillaryId=code only", { ancillaryId: meal.code }],
    ["ancillaryId=code, ancillaryCode=code", { ancillaryId: meal.code, ancillaryCode: meal.code }],
    ["ancillaryId=name", { ancillaryId: meal.name }],
  ];
  for (const [label, extra] of combos) {
    const sel = { travelerRefId_1: { setSegmentsAncaillaries: { [meal.ref]: [{ additionalServiceCategory: "Meal", ...extra, quantity: "1" }] }, setJourneysAncaillaries: {} } };
    const r = await call("discover3 hold " + label, "api/V2/FlightBooking/Hold", { fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: sel });
    const sup = r.json && (r.json.OriginalSupplierRequest || r.json.originalSupplierRequest);
    console.log(`[${label}] HTTP ${r.status} ${r.ms}ms ${r.status === 200 ? "OK" : (r.text || "").slice(0, 150)} sup=${sup ? sup.slice(0, 110) : ""}`);
    if (r.status === 200) { console.log(JSON.stringify(r.json.passengersSelectedAncillaries).slice(0, 900)); break; }
  }
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/discover3-log.json");
})();

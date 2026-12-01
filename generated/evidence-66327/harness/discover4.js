const { prepare, SC, call, save } = require("./prep");
(async () => {
  const c = await prepare(["ADT"], { tag: "Disc", label: "disc4" });
  if (c.error) return console.log(c.error);
  const meal = c.items.find((x) => x.ancillaryCategory === "Meal" && x.ref === "QRs1");
  const bag = c.items.find((x) => x.ancillaryCategory === "Baggage");
  const base = { fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [] };
  const show = (l, r) => { const sup = r.json && (r.json.OriginalSupplierRequest || r.json.originalSupplierRequest); console.log(`[${l}] HTTP ${r.status} ${r.ms}ms ${r.status === 200 ? "OK " + JSON.stringify({ pnr: r.json.pnr, gds: r.json.gdsPNR }) : (r.text || "").slice(0, 200)} sup=${sup ? sup.slice(0, 140) : ""}`); };
  // 1 baggage at journey scope on Hold
  const sel1 = { travelerRefId_1: { setSegmentsAncaillaries: {}, setJourneysAncaillaries: { [bag.ref]: [{ additionalServiceCategory: "Baggage", ancillaryCode: bag.code, quantity: "1" }] } } };
  const r1 = await call("discover4 hold baggage journey-scope", "api/V2/FlightBooking/Hold", { ...base, PassengersSelectedAncillaries: sel1 }); show("Hold baggage journey", r1);
  if (r1.status === 200) { console.log(JSON.stringify(r1.json.passengersSelectedAncillaries).slice(0, 800)); return save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/discover4-log.json"); }
  // 2 Book with meal (selling)
  const sel2 = { travelerRefId_1: { setSegmentsAncaillaries: { [meal.ref]: [{ additionalServiceCategory: "Meal", ancillaryCode: meal.code, quantity: "1" }] }, setJourneysAncaillaries: {} } };
  const r2 = await call("discover4 book meal", "api/V2/FlightBooking/Book", { ...base, PassengersSelectedAncillaries: sel2 }); show("Book meal", r2);
  if (r2.status === 200) console.log(JSON.stringify(r2.json.passengersSelectedAncillaries).slice(0, 800));
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/discover4-log.json");
})();

const { prepare, SC, call, save } = require("./prep");
(async () => {
  const c = await prepare(["ADT"], { tag: "Disc", label: "disc2" });
  if (c.error) return console.log(c.error);
  const mealSegs = c.items.filter((x) => x.ancillaryCategory === "Meal");
  const meal = mealSegs.find((m) => m.ref === "QRs1") || mealSegs[0];
  const bag = c.items.find((x) => x.ancillaryCategory === "Baggage");
  console.log("avail pax keys:", Object.keys(c.ga.json.passengersAncillariesAvailabilty), "journeys:", Object.keys(c.ga.json.journeys || {}));
  const tries = [];
  const mk = (pk, fn, mealCat, bagCat, useMeal, useBag) => {
    const sel = { setSegmentsAncaillaries: {}, setJourneysAncaillaries: {} };
    if (useMeal) sel.setSegmentsAncaillaries[meal.ref] = [{ additionalServiceCategory: mealCat, ancillaryCode: fn(meal), quantity: "1" }];
    if (useBag) sel.setJourneysAncaillaries[bag.ref] = [{ additionalServiceCategory: bagCat, ancillaryCode: fn(bag), quantity: "1" }];
    return { [pk]: sel };
  };
  const fns = { code: (x) => x.code, serviceCode: (x) => x.serviceCode, name: (x) => x.name };
  const variants = [];
  for (const pk of ["PAX0", "travelerRefId_1"]) for (const [fk, fn] of Object.entries(fns)) for (const cat of ["Meal", "MEAL"]) variants.push([pk, fk, fn, cat, "Baggage", true, false]);
  let ok = null;
  for (const [pk, fk, fn, cat, bcat, um, ub] of variants) {
    const body = { fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: mk(pk, fn, cat, bcat, um, ub) };
    const r = await call(`discover2 hold ${pk} ${fk} ${cat}`, "api/V2/FlightBooking/Hold", body);
    const sup = r.json && (r.json.OriginalSupplierRequest || r.json.originalSupplierRequest);
    console.log(`${pk} ${fk} ${cat}: HTTP ${r.status} ${r.ms}ms ${r.status === 200 ? "OK" : (r.json && (r.json.Context || r.json.context) ? JSON.stringify(r.json.Context || r.json.context).slice(0, 160) : r.text.slice(0, 160))} supReq=${sup ? sup.slice(0, 120) : ""}`);
    if (r.status === 200) { ok = { pk, fk, cat, r }; break; }
  }
  if (ok) { console.log("WORKING:", ok.pk, ok.fk, ok.cat); console.log(JSON.stringify(ok.r.json.passengersSelectedAncillaries).slice(0, 1000)); console.log(JSON.stringify({ pnr: ok.r.json.pnr, gds: ok.r.json.gdsPNR })); }
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/discover2-log.json");
})();

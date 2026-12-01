const { prepare, SC, call, save } = require("./prep");
(async () => {
  const c = await prepare(["ADT"], { tag: "Disc", label: "disc" });
  if (c.error) return console.log(c.error);
  console.log("offerIndex", c.offerIndex, "items", c.items.length);
  const bag = c.items.filter((x) => x.ancillaryCategory === "Baggage");
  console.log("baggage items:", JSON.stringify(bag.map((b) => ({ scope: b.scope, ref: b.ref, name: b.name, code: b.code, serviceCode: b.serviceCode, price: b.price, desc: (b.description || "").slice(0, 60), n: b.availableCount }))));
  const meal = c.items.find((x) => x.ancillaryCategory === "Meal" && x.scope === "segment");
  const b0 = bag[0];
  const paxKeys = ["PAX0", "travelerRefId_1", "1", "Pax0"];
  const codeKinds = [["code", (x) => x.code], ["serviceCode", (x) => x.serviceCode]];
  let ok = null;
  for (const pk of paxKeys) for (const [ck, fn] of codeKinds) {
    const sel = { [pk]: { setSegmentsAncaillaries: { [meal.ref]: [{ additionalServiceCategory: "Meal", ancillaryCode: fn(meal), quantity: "1" }] }, setJourneysAncaillaries: {} } };
    const body = { fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: sel };
    const r = await call(`discover hold meal pax=${pk} code=${ck}`, "api/V2/FlightBooking/Hold", body);
    console.log(`Hold meal pax=${pk} code=${ck}: HTTP ${r.status} ${r.ms}ms ${r.status !== 200 ? r.text.slice(0, 260) : "OK keys=" + Object.keys(r.json).join(",")}`);
    if (r.status === 200) { ok = { pk, ck, r }; break; }
    // each Hold may consume the offer; refresh not attempted here
  }
  if (ok) console.log(JSON.stringify(ok.r.json.passengersSelectedAncillaries || null).slice(0, 800));
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/discover-log.json");
})();

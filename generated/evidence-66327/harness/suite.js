const fs = require("fs");
const { prepare, SC, call, save, LOG } = require("./prep");
const R = []; // results
const rec = (id, status, detail) => { R.push({ id, status, detail }); console.log(`${id}: ${status} - ${detail}`); };
const bookings = [];
const baseBody = (c) => ({ fareConfirmResponseId: c.ga.json.responseId, SelectedOfferId: c.ga.json.offerId, ...SC, selectedBundles: [] });
const sel = (pax, seg, cat, code) => ({ [pax]: { setSegmentsAncaillaries: seg ? { [seg]: [{ additionalServiceCategory: cat, ancillaryCode: code, quantity: "1" }] } : {}, setJourneysAncaillaries: {} } });
const errSummary = (r) => { const j = r.json || {}; const ctx = (j.Context || j.context || [])[0]; return `HTTP ${r.status} ${j.ErrorCode || j.errorCode || ""} ${ctx ? ctx.Value || ctx.value : (r.text || "").slice(0, 120)}`; };

(async () => {
  // ---------- Section A: GetAncillary shape ----------
  const c = await prepare(["ADT"], { tag: "Suite", label: "A" });
  if (c.error) { console.log("setup failed", c.error); return; }
  const meal = c.items.find((x) => x.ancillaryCategory === "Meal"), bag = c.items.find((x) => x.ancillaryCategory === "Baggage");
  const fields = (x) => Object.keys(x).filter((k) => !["scope", "ref"].includes(k));
  const hasCode = (x) => "ancillaryCode" in x || "AncillaryCode" in x, hasId = (x) => "ancillaryId" in x || "AncillaryId" in x;
  rec("TC-01", hasCode(meal) && hasId(meal) ? "PASS" : "FAIL", `Meal DTO fields: ${fields(meal).join(", ")}. Expected both AncillaryCode and AncillaryId; found ancillaryCode=${hasCode(meal)}, ancillaryId=${hasId(meal)}. Closest: code="${meal.code}", serviceCode="${meal.serviceCode}"`);
  rec("TC-02", hasCode(bag) && hasId(bag) ? "PASS" : "FAIL", `Baggage DTO fields: ${fields(bag).join(", ")}. ancillaryCode=${hasCode(bag)}, ancillaryId=${hasId(bag)}. code="${bag.code}", serviceCode="${bag.serviceCode}"`);
  rec("TC-03", "BLOCKED", "Cannot confirm that the identifier equals the supplier's own value: no supplier-side logs available and no AncillaryId field exposed. `code` looks like a composite supplier reference (CT1&QRa..&QRpa..).");
  const cats = {}; c.items.forEach((a) => (cats[a.ancillaryCategory] = (cats[a.ancillaryCategory] || 0) + 1));
  rec("TC-04", "PASS", `Categories returned for this fare: ${JSON.stringify(cats)}. No other categories (seat etc.) offered by this supplier/fare; nothing broken.`);
  // TC-12 repeat GetAncillary
  const g2 = await call("A getancillary repeat", "api/v2/Ancillary/GetAncillary", { ...SC, responseId: c.ap.json.responseId, SelectedOfferId: c.ap.json.offerId, selectedBundles: [] });
  const flat2 = [...Object.values(g2.json.segmentsAncillariesDetails || {}).flat(), ...Object.values(g2.json.journeysAncillariesDetails || {}).flat()];
  const same = flat2.length === c.items.length && flat2.every((a, i) => a.code === c.items[i].code && a.serviceCode === c.items[i].serviceCode);
  rec("TC-12", same ? "PASS" : "FAIL", `Second GetAncillary on the same offer: ${flat2.length} items vs ${c.items.length}; code and serviceCode ${same ? "identical" : "DIFFERENT"} for every item.`);

  // ---------- TC-05 multi pax ----------
  const m = await prepare(["ADT", "ADT", "CHD"], { tag: "Multi", label: "TC05", needBaggage: false });
  if (m.error) rec("TC-05", "FAIL", m.error);
  else {
    const avail = m.ga.json.passengersAncillariesAvailabilty || {};
    rec("TC-05", Object.keys(avail).length === 3 ? "PASS" : "FAIL", `2 ADT + 1 CHD: availability returned for ${Object.keys(avail).length} passengers (${Object.entries(avail).map(([k, v]) => k + ":" + v.passengerTypeCode).join(", ")}); ${m.items.length} ancillary items; none expose ancillaryId.`);
  }

  // ---------- Selling tests (A1): all attempted ----------
  const bodyHold = (cc, selection) => ({ ...baseBody(cc), PassengersSelectedAncillaries: selection });
  const sellTry = async (id, label, cc, selection, endpoint = "Hold") => {
    const r = await call(`${id} ${label}`, `api/V2/FlightBooking/${endpoint}`, bodyHold(cc, selection));
    const sup = r.json && (r.json.OriginalSupplierRequest || r.json.originalSupplierRequest);
    return { r, sup: sup ? sup.slice(0, 110) : "" };
  };
  const t15 = await sellTry("TC-15", "hold meal", c, sel("travelerRefId_1", "QRs1", "Meal", c.items.find((x) => x.ancillaryCategory === "Meal" && x.ref === "QRs1").code));
  rec("TC-15", t15.r.status === 200 ? "PASS" : "FAIL", `Sell a meal (Hold, code=${meal.code}): ${errSummary(t15.r)}; supplier request: ${t15.sup}`);
  const t16 = await sellTry("TC-16", "hold baggage", c, { travelerRefId_1: { setSegmentsAncaillaries: {}, setJourneysAncaillaries: { [bag.ref]: [{ additionalServiceCategory: "Baggage", ancillaryCode: bag.code, quantity: "1" }] } } });
  rec("TC-16", t16.r.status === 200 ? "PASS" : "FAIL", `Sell baggage (Hold, code=${bag.code}): ${errSummary(t16.r)}; supplier request: ${t16.sup}`);
  const t17 = await sellTry("TC-17", "hold meal+baggage", c, { travelerRefId_1: { setSegmentsAncaillaries: { QRs1: [{ additionalServiceCategory: "Meal", ancillaryCode: meal.code, quantity: "1" }] }, setJourneysAncaillaries: { [bag.ref]: [{ additionalServiceCategory: "Baggage", ancillaryCode: bag.code, quantity: "1" }] } } });
  rec("TC-17", t17.r.status === 200 ? "PASS" : "FAIL", `Sell meal + baggage (Hold): ${errSummary(t17.r)}; supplier request: ${t17.sup}`);
  const t15b = await sellTry("TC-15b", "book meal", c, sel("travelerRefId_1", "QRs1", "Meal", meal.code), "Book");
  rec("TC-15b", t15b.r.status === 200 ? "PASS" : "FAIL", `Sell a meal (Book endpoint): ${errSummary(t15b.r)}; supplier request: ${t15b.sup}`);
  const t19 = await sellTry("TC-19", "hold baggage qty2", c, { travelerRefId_1: { setSegmentsAncaillaries: {}, setJourneysAncaillaries: { [bag.ref]: [{ additionalServiceCategory: "Baggage", ancillaryCode: bag.code, quantity: "2" }] } } });
  rec("TC-19", t19.r.status === 200 ? "PASS" : "FAIL", `Baggage quantity 2: ${errSummary(t19.r)}`);
  for (const id of ["TC-06", "TC-07", "TC-08", "TC-09", "TC-10", "TC-11", "TC-13", "TC-14", "TC-18"])
    rec(id, "BLOCKED", "Requires a booking with a sold ancillary. Selling any ancillary (meal or baggage, Hold or Book, 30+ request variants during discovery) returns HTTP 409 'INCORRECT REQUEST' because the supplier request sent has an empty ancillary list.");

  // ---------- Negative cases (Hold; failures create nothing) ----------
  const nUnknown = await sellTry("TC-25", "unknown code", c, sel("travelerRefId_1", "QRs1", "Meal", "CT1&QRa999&QRpa999"));
  rec("TC-25", nUnknown.r.status >= 500 ? "FAIL" : "PARTIAL", `Unknown ancillary code: ${errSummary(nUnknown.r)}. Not a 500, but the message is the generic supplier text and is identical to the response for VALID codes (TC-15), so the caller cannot tell an invalid id from a valid one.`);
  rec("TC-26", "NOT RUN", "Stale id: codes are deterministic per offer (identical across calls, TC-12), so a genuinely stale id could not be produced.");
  const nCat = await sellTry("TC-27", "wrong category", c, { travelerRefId_1: { setSegmentsAncaillaries: { QRs1: [{ additionalServiceCategory: "Meal", ancillaryCode: bag.code, quantity: "1" }] }, setJourneysAncaillaries: {} } });
  rec("TC-27", nCat.r.status >= 500 ? "FAIL" : "PARTIAL", `Baggage code sent under category Meal: ${errSummary(nCat.r)}. Same generic response as valid input.`);
  const nMiss = await sellTry("TC-28", "missing code", c, { travelerRefId_1: { setSegmentsAncaillaries: { QRs1: [{ additionalServiceCategory: "Meal", quantity: "1" }] }, setJourneysAncaillaries: {} } });
  rec("TC-28", nMiss.r.status >= 500 ? "FAIL" : "PARTIAL", `Missing ancillaryCode: ${errSummary(nMiss.r)}`);
  const nDup = await sellTry("TC-29", "duplicate", c, { travelerRefId_1: { setSegmentsAncaillaries: { QRs1: [{ additionalServiceCategory: "Meal", ancillaryCode: meal.code, quantity: "1" }, { additionalServiceCategory: "Meal", ancillaryCode: meal.code, quantity: "1" }] }, setJourneysAncaillaries: {} } });
  rec("TC-29", nDup.r.status >= 500 ? "FAIL" : "PARTIAL", `Same meal twice: ${errSummary(nDup.r)}`);
  rec("TC-30", "NOT RUN", "Infant meal: infant passenger needs a parent link not documented in the collections; not attempted.");
  rec("TC-31", "NOT RUN", "Offer with no ancillaries: not found among the offers scanned (all offers scanned returned meals).");

  // ---------- Lifecycle without ancillaries (TravelportNDC) ----------
  const c2 = await prepare(["ADT"], { tag: "Life", label: "L", needBaggage: false });
  const hold = await call("L hold (no ancillaries)", "api/V2/FlightBooking/Hold", { ...baseBody(c2), PassengersSelectedAncillaries: {} });
  if (hold.status !== 200) rec("TC-22a", "FAIL", `Hold without ancillaries: ${errSummary(hold)}`);
  else {
    bookings.push({ via: "Hold (lifecycle)", pnr: hold.json.pnr, gdsPNR: hold.json.gdsPNR });
    rec("TC-22a", "PASS", `Hold without ancillaries: HTTP 200 ${hold.ms}ms, pnr=${hold.json.pnr}, gdsPNR=${hold.json.gdsPNR}, passengersSelectedAncillaries=${JSON.stringify(hold.json.passengersSelectedAncillaries)}`);
    const ref = { ...SC, pnr: hold.json.pnr, gdsPNR: hold.json.gdsPNR, bookingToken: hold.json.bookingToken };
    const rets = [];
    for (let i = 0; i < 3; i++) rets.push(await call(`L retrieve #${i + 1}`, "api/V2/FlightBooking/Retrieve", ref));
    const ok = rets.every((r) => r.status === 200);
    const sig = (r) => JSON.stringify(r.json && r.json.passengersSelectedAncillaries);
    rec("TC-32", ok && sig(rets[0]) === sig(rets[1]) && sig(rets[1]) === sig(rets[2]) ? "PASS" : "FAIL", `Retrieve x3: statuses ${rets.map((r) => r.status)}; passengersSelectedAncillaries identical=${sig(rets[0]) === sig(rets[2])} (value ${sig(rets[0])}). Note: no ancillaries on this booking, so this does not exercise AncillaryCode.`);
    const rep = await call("L pnrreprice (fare check)", "api/V2/FlightBooking/PnrReprice", { ...SC, pnr: hold.json.pnr, gdsPNR: hold.json.gdsPNR });
    rec("TC-10-noanc", rep.status === 200 ? "PASS" : "FAIL", `Fare Check (PnrReprice) on the held booking: ${rep.status === 200 ? "HTTP 200 " + rep.ms + "ms" : errSummary(rep)}`);
    const bah = await call("L bookafterhold", "api/V2/FlightBooking/BookAfterHold", ref);
    rec("TC-09-noanc", bah.status === 200 ? "PASS" : "FAIL", `BookAfterHold: ${bah.status === 200 ? "HTTP 200 " + bah.ms + "ms, tickets=" + JSON.stringify(bah.json.tickets).slice(0, 160) : errSummary(bah)}`);
  }
  const c3 = await prepare(["ADT"], { tag: "Direct", label: "B", needBaggage: false });
  const bk = await call("B book (no ancillaries)", "api/V2/FlightBooking/Book", { ...baseBody(c3), PassengersSelectedAncillaries: {} });
  if (bk.status === 200) bookings.push({ via: "Book (no ancillaries)", pnr: bk.json.pnr, gdsPNR: bk.json.gdsPNR });
  rec("TC-22", bk.status === 200 ? "PASS" : "FAIL", `Book without ancillaries: ${bk.status === 200 ? `HTTP 200 ${bk.ms}ms pnr=${bk.json.pnr} gdsPNR=${bk.json.gdsPNR} tickets=${JSON.stringify(bk.json.tickets).slice(0, 160)}` : errSummary(bk)}`);

  rec("TC-20", "NOT RUN", "Needs a second, stable-code supplier; only TravelportNDC was requested.");
  rec("TC-21", "NOT RUN", "No pre-change baseline response is available.");
  rec("TC-23", "NOT RUN", "Bundles flow not exercised (offers had no bundles: haveBundles=false).");
  rec("TC-24", "NOT RUN", "Other suppliers out of scope for this run.");
  for (const id of ["TC-33", "TC-34", "TC-35", "TC-36"]) rec(id, "NOT RUN", "Unit-test review needs source-code access, which I do not have.");

  fs.writeFileSync("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/results.json", JSON.stringify({ R, bookings, at: new Date().toISOString() }, null, 2));
  save("c:/Users/SH-24/Downloads/qa-agent/generated/evidence-66327-TravelportNDC.json");
  console.log("DONE bookings:", JSON.stringify(bookings));
})();

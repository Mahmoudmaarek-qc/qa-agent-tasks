const { SC, addPaxBody, call, save } = require("./flow");
(async () => {
  const routes = [["CAI", "DXB", [0, 5, 12, 20]], ["CAI", "DOH", [0, 6]], ["DXB", "LHR", [0, 6]], ["CAI", "JED", [0, 6]]];
  for (const [o, d, idxs] of routes) {
    const s = await call(`scan search ${o}-${d}`, "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: o, destination: d, date: "2026-12-29" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const n = (s.json && s.json.offers || []).length;
    console.log(`${o}-${d}: HTTP ${s.status} offers=${n}`);
    for (const i of idxs) {
      if (i >= n) continue;
      const fc = await call("scan fc", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: s.json.offers[i].offerId });
      if (fc.status !== 200) { console.log("  ", i, "FC", fc.status); continue; }
      const ap = await call("scan ap", "api/v2/Passenger/AddPassengerDetails", addPaxBody(fc.json.responseId, fc.json.selectedOffer.offerId, [{ first: "Scan", type: "ADT", dob: "1990-05-10T00:00:00.000Z" }]));
      if (ap.status !== 200) { console.log("  ", i, "AP", ap.status); continue; }
      const ga = await call("scan ga", "api/v2/Ancillary/GetAncillary", { ...SC, responseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, selectedBundles: [] });
      if (ga.status !== 200) { console.log("  ", i, "GA", ga.status, (ga.text || "").slice(0, 120)); continue; }
      const all = [...Object.values(ga.json.segmentsAncillariesDetails || {}).flat(), ...Object.values(ga.json.journeysAncillariesDetails || {}).flat()];
      const cats = {}; all.forEach((a) => (cats[a.ancillaryCategory] = (cats[a.ancillaryCategory] || 0) + 1));
      const carriers = [...new Set(Object.values(fc.json.flightSegments).map((x) => x.marketingCarrierCode))];
      console.log(`  offer ${i}: carriers=${carriers} cats=${JSON.stringify(cats)} journeysAnc=${Object.keys(ga.json.journeysAncillariesDetails || {}).length}`);
    }
  }
  save("C:/Users/SH-24/AppData/Local/Temp/claude/a263b38356f701eb/30d8ecae-e4e9-4805-9287-401b98fbf148/scratchpad/scan-log.json");
})();

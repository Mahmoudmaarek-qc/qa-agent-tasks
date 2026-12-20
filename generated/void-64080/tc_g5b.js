const T = require("./tclib");
(async () => {
  const G = { tried: [] };
  for (const d of ["LHR", "JFK", "FRA", "DXB", "DOH", "KWI", "IST"]) {
    const s = await T.call("bnd04 search " + d, "api/V2/FlightSearch/Search", { ...T.SC, searchCriteria: [{ origin: "CAI", destination: d, date: "2027-01-20" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const offers = (s.json && s.json.offers) || [];
    const js = s.json && s.json.journeys || {};
    const conn = offers.findIndex((o) => (o.offerJourneys || []).some((k) => ((js[k] || {}).segmentRefIds || []).length > 1 || (js[k] || {}).numberOfStops > 0));
    G.tried.push({ d, status: s.status, offers: offers.length, connectingIdx: conn });
    console.log("search CAI-" + d, s.status, offers.length, "connecting offer idx", conn);
    if (conn < 0) continue;
    const fc = await T.call("bnd04 fareconfirm", "api/V2/FlightSearch/FareConfirm", { ...T.SC, ResponseId: s.json.responseId, selectedOfferId: offers[conn].offerId });
    if (fc.status !== 200) { console.log("fareconfirm fail", T.ctx(fc)); continue; }
    const b = await T.book({ ver: 2, fc, s });
    if (b.fail || b.r.status !== 200) { console.log("book fail", b.fail || T.ctx(b.r)); continue; }
    const rt = await T.retrieve(2, b.r.json);
    const segs = Object.keys(b.r.json.flightSegments || {}).length;
    G.result = { route: "CAI-" + d, segments: segs, pnr: b.r.json.pnr, book: T.brief(b.r), retrieve: T.brief(rt) };
    console.log("BND-04 connecting", JSON.stringify(G.result).slice(0, 400));
    break;
  }
  T.saveGroup("g5b", G);
})();

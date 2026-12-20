// Group 5: BND-03 (two fare types), BND-04 (round trip / connecting)
const T = require("./tclib");
const G = {};
(async () => {
  // BND-03
  const s = await T.call("bnd03 search", "api/V2/FlightSearch/Search", { ...T.SC, searchCriteria: [{ origin: "CAI", destination: "JED", date: "2027-01-20" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const offers = (s.json && s.json.offers) || [];
  const seen = {};
  for (let i = 0; i < Math.min(offers.length, 14) && Object.keys(seen).length < 2; i++) {
    const fc = await T.call("bnd03 fareconfirm #" + i, "api/V2/FlightSearch/FareConfirm", { ...T.SC, ResponseId: s.json.responseId, selectedOfferId: offers[i].offerId });
    if (fc.status !== 200) continue;
    const pc = Object.values(fc.json.priceClasses || {})[0] || {}; const name = pc.priceClassName || "?";
    if (seen[name]) continue;
    const b = await T.book({ ver: 2, fc, s });
    if (b.fail || b.r.status !== 200) { console.log("BND-03 book fail", name, b.fail || T.ctx(b.r)); continue; }
    const rt = await T.retrieve(2, b.r.json);
    seen[name] = { fareType: name, refundability: offers[i].refundability, pnr: b.r.json.pnr, book: T.brief(b.r), retrieve: T.brief(rt) };
    console.log("BND-03", name, "book", seen[name].book.voidCapability, "retrieve", seen[name].retrieve.voidCapability);
  }
  G.bnd03 = seen;
  // BND-04 round trip, then connecting (CAI -> other)
  G.bnd04 = [];
  for (const crit of [
    [{ origin: "CAI", destination: "JED", date: "2027-02-01" }, { origin: "JED", destination: "CAI", date: "2027-02-08" }],
    [{ origin: "CAI", destination: "DXB", date: "2027-01-20" }, { origin: "DXB", destination: "CAI", date: "2027-01-27" }],
  ]) {
    const c = await T.find({ ver: 2, dates: [crit[0].date], criteria: crit });
    const label = crit.map((x) => x.origin + "-" + x.destination).join(" / ");
    if (!c) { G.bnd04.push({ label, fail: "no offers" }); console.log("BND-04", label, "no offers"); continue; }
    const b = await T.book(c);
    if (b.fail || b.r.status !== 200) { G.bnd04.push({ label, fail: b.fail || T.ctx(b.r) }); console.log("BND-04", label, "book fail", b.fail || T.ctx(b.r)); continue; }
    const rt = await T.retrieve(2, b.r.json);
    G.bnd04.push({ label, pnr: b.r.json.pnr, book: T.brief(b.r), retrieve: T.brief(rt) });
    console.log("BND-04", label, b.r.json.voidCapability, T.VC(rt.json));
    break;
  }
  T.saveGroup("g5", G);
})();

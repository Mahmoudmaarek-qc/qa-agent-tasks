// Group 4: BIZ-05 partial void (2 ADT), BND-01 (9 pax), BND-02 (dates), BND-03 (fare types), BND-04 (round trip / itineraries)
const T = require("./tclib");
const G = {};
const vcOf = (b, rt) => ({ pnr: b.r.json && b.r.json.pnr, book: T.brief(b.r), retrieve: T.brief(rt), tickets: b.r.json && b.r.json.tickets });
async function bookRetrieve(ctx, types, label) {
  const b = await T.book(ctx, { types });
  if (b.fail || b.r.status !== 200) return { label, fail: b.fail || `Book HTTP ${b.r.status} ${T.ctx(b.r)}` };
  const rt = await T.retrieve(2, b.r.json);
  return { label, ...vcOf(b, rt), j: b.r.json };
}
(async () => {
  // BIZ-05: 2 ADT, void only the first ticket
  {
    const c = await T.find({ ver: 2, dates: ["2027-01-20", "2027-01-15"], pax: [{ passengerTypeCode: "ADT", count: 2 }] });
    if (c) {
      const r = await bookRetrieve(c, ["ADT", "ADT"], "2 ADT");
      if (r.j) {
        const tk = Object.entries(r.j.tickets || {}).map(([k, t]) => t);
        const v = await T.voidIt(2, r.j, { voidTickets: [{ ticketNumber: tk[0].ticketNumber, carrierCode: tk[0].carrierCode }] });
        const after = await T.retrieve(2, r.j);
        G.biz05 = { pnr: r.pnr, tickets: tk, book: r.book, retrieve: r.retrieve, voidPartial: { ...T.brief(v), body: T.strip2(v.json || v.text) }, afterRetrieve: { ...T.brief(after), body: after.status === 200 ? { bookingStatus: after.json.bookingStatus, tickets: after.json.tickets } : T.strip2(after.json || after.text) } };
        console.log("BIZ-05", JSON.stringify(G.biz05.voidPartial).slice(0, 400), "| after", after.status, T.ctx(after));
      } else { G.biz05 = r; console.log("BIZ-05 booking failed", r.fail); }
    } else console.log("BIZ-05 no offers");
  }
  // BND-02: next-day and far-future departures
  G.bnd02 = [];
  for (const [label, dates] of [["D+1", ["2026-12-04", "2026-12-05"]], ["far future", ["2027-10-15", "2027-10-01", "2027-09-15", "2027-08-15", "2027-07-15", "2027-06-15", "2027-05-15"]]]) {
    const c = await T.find({ ver: 2, dates });
    if (!c) { G.bnd02.push({ label, fail: "no offers on " + dates.join(",") }); console.log("BND-02", label, "no offers"); continue; }
    const r = await bookRetrieve(c, ["ADT"], label); r.date = c.date; delete r.j; G.bnd02.push(r);
    console.log("BND-02", label, c.date, JSON.stringify(r.book && { s: r.book.status, v: r.book.voidCapability }), JSON.stringify(r.retrieve && r.retrieve.voidCapability), r.fail || "");
  }
  // BND-03: different fare types (cabin selector not in the API template; compare priceClasses/fare of different offers)
  {
    const s = await T.call("bnd03 search", "api/V2/FlightSearch/Search", { ...T.SC, searchCriteria: [{ origin: "CAI", destination: "JED", date: "2027-01-20" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const offers = (s.json && s.json.offers) || [];
    const names = offers.slice(0, 12).map((o, i) => ({ i, price: o.priceDetails && (o.priceDetails.totalAmount || o.priceDetails.total), classes: JSON.stringify(o.priceDetails || {}).slice(0, 0), refund: o.refundability }));
    const classes = {}; // priceClasses are on the response root, keyed by id
    G.bnd03 = { offersSeen: offers.length, priceClassKeys: Object.keys(s.json.priceClasses || {}).length, sampleClass: Object.values(s.json.priceClasses || {}).slice(0, 4), refundValues: [...new Set(offers.map((o) => o.refundability))] };
    console.log("BND-03 classes", JSON.stringify(G.bnd03).slice(0, 500));
  }
  // BND-04: round trip
  {
    const c = await T.find({ ver: 2, dates: ["2027-01-20"], criteria: [{ origin: "CAI", destination: "JED", date: "2027-01-20" }, { origin: "JED", destination: "CAI", date: "2027-01-27" }] });
    if (c) { const r = await bookRetrieve(c, ["ADT"], "round trip"); delete r.j; G.bnd04 = r; console.log("BND-04 RT", JSON.stringify(r.book && { s: r.book.status, v: r.book.voidCapability }), r.retrieve && r.retrieve.voidCapability, r.fail || ""); }
    else { G.bnd04 = { fail: "no round-trip offers" }; console.log("BND-04 no RT offers"); }
  }
  // BND-01: 9 passengers incl. infants (attempt AddPassenger only first)
  {
    const pax = [{ passengerTypeCode: "ADT", count: 5 }, { passengerTypeCode: "CHD", count: 2 }, { passengerTypeCode: "INF", count: 2 }];
    const c = await T.find({ ver: 2, dates: ["2027-01-20", "2027-01-15"], pax });
    if (!c) { G.bnd01 = { fail: "no offers for 5 ADT + 2 CHD + 2 INF" }; console.log("BND-01 no offers"); }
    else {
      const ap = await T.addPax(c.fc, ["ADT", "ADT", "ADT", "ADT", "ADT", "CHD", "CHD", "INF", "INF"]);
      G.bnd01 = { addPax: T.brief(ap), body: ap.status === 200 ? undefined : T.strip2(ap.json || ap.text) };
      console.log("BND-01 addpax", ap.status, T.ctx(ap));
    }
  }
  T.saveGroup("g4", G);
})();

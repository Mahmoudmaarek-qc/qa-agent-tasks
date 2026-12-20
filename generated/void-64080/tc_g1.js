// Group 1: search + ticketed Book/Retrieve on V1 and V2 (CAPCHECK-01/02, VAL-01..06, VAL-08, VAL-09, VAL-04 sample)
const T = require("./tclib");
const DATES = ["2027-01-20", "2027-01-15", "2027-01-25", "2027-02-01"];
(async () => {
  const G = { search: {}, books: [] };
  for (const ver of [2, 1]) {
    const ctx = await T.find({ ver, dates: DATES });
    G.search["v" + ver] = ctx ? { status: ctx.s.status, offers: ctx.s.json.offers.length, date: ctx.date, flags: { canBeHeld: ctx.offer.canBeHeld, haveBundles: ctx.offer.haveBundles, offerHasAncillary: ctx.offer.offerHasAncillary, offerHasSeat: ctx.offer.offerHasSeat } } : "no offers";
    console.log("search v" + ver, JSON.stringify(G.search["v" + ver]));
    if (!ctx) continue;
    for (let n = 0; n < 3; n++) {
      const c = n === 0 ? ctx : await T.find({ ver, dates: [ctx.date] });
      if (!c) { console.log("no offer for book", ver, n); continue; }
      const b = await T.book(c);
      if (b.fail) { console.log("v" + ver, "book", n, b.fail); G.books.push({ ver, n, fail: b.fail }); continue; }
      const rt = b.r.status === 200 ? await T.retrieve(ver, b.r.json) : null;
      const e = { ver, n, date: c.date, book: T.brief(b.r), retrieve: T.brief(rt), bookRaw: b.r.text && b.r.status === 200 ? b.r.text : null, keys: b.r.json ? Object.keys(b.r.json) : [], ref: b.r.status === 200 ? { pnr: b.r.json.pnr, gdsPNR: b.r.json.gdsPNR, bookingToken: b.r.json.bookingToken } : null };
      G.books.push(e);
      console.log("v" + ver, "book", n, JSON.stringify(e.book), "| retrieve", JSON.stringify(e.retrieve));
    }
  }
  T.saveGroup("g1", G);
})();

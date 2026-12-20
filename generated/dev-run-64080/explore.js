const T = require("../void-64080/tclib");
const route = (process.env.ROUTE || "DAC-CXB").split("-");
(async () => {
  const d = new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10);
  const c = await T.find({ ver: 2, route, dates: [d] });
  if (!c) { console.log("no offer"); return; }
  const o = c.offer; console.log("offer", o.offerId.slice(0, 8), "canBeHeld", o.canBeHeld, "haveBundles", o.haveBundles, "anc", o.offerHasAncillary, "total", JSON.stringify(o.priceDetails.totalAmount));
  const b = await T.book(c);
  if (b.fail) { console.log("book fail", b.fail); return; }
  console.log("book", b.r.status, T.ctx(b.r), JSON.stringify(T.brief(b.r)));
  if (b.r.status === 200) { const rt = await T.retrieve(2, b.r.json); console.log("retrieve", JSON.stringify(T.brief(rt))); console.log("tickets", JSON.stringify(b.r.json.tickets), "status", b.r.json.bookingStatus, "gds", b.r.json.gdsPNR); }
})();

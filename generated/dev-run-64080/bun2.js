const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const so = c.fc.json.selectedOffer; const ap = await T.addPax(c.fc);
  console.log("addpax", ap.status, ap.json && Object.keys(ap.json).join(","));
  const tries = [
    ["fc ids", { fareConfirmResponseId: c.fc.json.responseId, selectedOfferId: so.offerId }],
    ["search ids", { fareConfirmResponseId: c.s.json.responseId, selectedOfferId: c.offer.offerId }],
    ["addpax ids", { fareConfirmResponseId: ap.json.responseId, selectedOfferId: ap.json.offerId }],
    ["responseId+addpax", { responseId: ap.json.responseId, selectedOfferId: ap.json.offerId }],
  ];
  for (const [n, b] of tries) {
    const r = await T.call("bundles " + n, "api/bundles/GetOfferBundles", { ...T.SC, ...b });
    console.log(n.padEnd(18), r.status, JSON.stringify(r.json || r.text).slice(0, 260));
  }
})();

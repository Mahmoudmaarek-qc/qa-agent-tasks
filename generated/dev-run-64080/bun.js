const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const so = c.fc.json.selectedOffer;
  console.log("selectedOffer haveBundles", so.haveBundles, "isBundleRequired", so.isBundleRequired, "journeys", JSON.stringify(so.offerJourneys));
  const r = await T.call("bundles", "api/bundles/GetOfferBundles", { ...T.SC, fareConfirmResponseId: c.fc.json.responseId, selectedOfferId: so.offerId });
  console.log(r.status, JSON.stringify(r.json || r.text).slice(0, 1500));
})();

const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const so = c.fc.json.selectedOffer;
  const a = await T.call("upselling", "api/V2/FlightSearch/UpSelling", { ...T.SC, searchResponseId: c.s.json.responseId, selectedOfferId: c.offer.offerId });
  console.log("UpSelling", a.status, JSON.stringify(a.json || a.text).slice(0, 500));
  for (const sel of ["UAE"]) {
    const b = await T.call("bundles " + sel, "api/bundles/GetOfferBundles", { supplier: "Flyadeal", credentialsSelector: sel, fareConfirmResponseId: c.fc.json.responseId, selectedOfferId: so.offerId });
    console.log("GetOfferBundles", sel, b.status, JSON.stringify(b.json || b.text).slice(0, 250));
  }
  const ancs = await T.call("getancillary", "api/V2/Ancillary/GetAncillary", { ...T.SC, selectedOfferId: so.offerId, responseId: c.fc.json.responseId, selectedBundles: [] });
  console.log("GetAncillary", ancs.status, T.ctx(ancs).slice(0, 200));
})();

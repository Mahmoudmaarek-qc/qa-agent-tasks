const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const so = c.fc.json.selectedOffer;
  const ap = await T.addPax(c.fc, ["ADT"]);
  const ids = { fc: c.fc.json.responseId, ap: ap.json && ap.json.responseId, search: c.s.json.responseId };
  for (const [n, id] of Object.entries(ids)) {
    for (const off of [so.offerId, ap.json && ap.json.offerId, c.offer.offerId]) {
      if (!id || !off) continue;
      const r = await T.call("b2", "api/v2/Bundles/GetOfferBundles", { ...T.SC, responseId: id, selectedOfferId: off });
      console.log(n, String(off).slice(0, 12), r.status, JSON.stringify(r.json || r.text).slice(0, 1200));
      if (r.status === 200) { require("fs").writeFileSync("ev-Flyadeal/bundles-v2.json", JSON.stringify(r.json, null, 2)); return; }
    }
  }
})();

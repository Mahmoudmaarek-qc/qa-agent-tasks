const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const j = c.fc.json;
  console.log("fc keys", Object.keys(j).join(","));
  console.log("selectedOffer keys", Object.keys(j.selectedOffer).join(","));
  console.log("priceClasses", JSON.stringify(j.priceClasses).slice(0, 900));
  console.log("search priceClasses", JSON.stringify(c.s.json.priceClasses).slice(0, 600));
  console.log("journeys", JSON.stringify(j.journeys).slice(0, 300));
  console.log("bundle-ish keys", JSON.stringify(Object.keys(j).filter((k) => /bundle/i.test(k))), JSON.stringify(Object.keys(j.selectedOffer).filter((k) => /bundle|priceClass/i.test(k))));
})();

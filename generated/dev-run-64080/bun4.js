const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const ap = await T.addPax(c.fc);
  const jk = Object.keys(c.fc.json.journeys)[0];
  for (const code of ["XXXX", "LIGHT", "VALUE", "FLEX", "PREMIUM", "BASIC", "STANDARD", "FLYADEAL", "ECONOMY", "LT", "VL", "PR"]) {
    const r = await T.call("book guess " + code, "api/V2/FlightBooking/Book", { fareConfirmResponseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, ...T.SC, selectedBundles: [{ journeyKey: jk, selectedBundleCode: code }], PassengersSelectedAncillaries: {} });
    console.log(code.padEnd(9), r.status, T.ctx(r).slice(0, 220), r.status === 200 ? "PNR " + r.json.pnr + " " + r.json.voidCapability : "");
    if (r.status === 200) break;
    if (r.status === 409 && /already ordered/i.test(T.ctx(r))) break;
  }
})();

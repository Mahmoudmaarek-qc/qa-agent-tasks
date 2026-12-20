// Probe: Flyadeal on STG-Dev: which supplier spelling / selector / route returns offers
process.env.BASE = "https://ndc-supplier-integration.azurewebsites.net/";
const lib = require("../void-64080/lib");
const names = ["Flyadeal", "FlyAdeal"];
const sels = ["EGY", "UAE", "KSA", "USA", "KWI", "EGY2", "EGY3", "UAE2", "KSA2"];
const routes = [["RUH", "JED"], ["JED", "RUH"], ["JED", "DMM"], ["RUH", "DMM"], ["JED", "CAI"], ["RUH", "DXB"]];
const date = new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10);
const S = (sup, sel, [o, d]) => lib.call("s", "api/V2/FlightSearch/Search", { supplier: sup, credentialsSelector: sel, searchCriteria: [{ origin: o, destination: d, date }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
(async () => {
  const ok = [];
  for (const sup of names) for (const sel of sels) {
    const r = await S(sup, sel, routes[0]);
    const msg = r.status === 200 ? "" : ((r.json && (r.json.Context && r.json.Context[0] && r.json.Context[0].Value || r.json.ErrorMessage || r.json.errorMessage)) || r.text || "").toString().slice(0, 110);
    console.log(sup.padEnd(9), sel.padEnd(5), r.status, "offers", r.json && r.json.offers ? r.json.offers.length : "-", msg);
    if (r.status === 200 || !/do not exist|not active|convert/i.test(msg)) ok.push([sup, sel]);
  }
  console.log("CANDIDATES", JSON.stringify(ok));
  for (const [sup, sel] of ok.slice(0, 3)) for (const rt of routes) { const r = await S(sup, sel, rt); console.log("route", sup, sel, rt.join("-"), r.status, "offers", r.json && r.json.offers ? r.json.offers.length : "-"); }
})();

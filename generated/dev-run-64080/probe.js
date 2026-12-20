// Probe: which supplier name / selector / route returns offers on STG-Dev for USBangla and Tarco
process.env.BASE = "https://ndc-supplier-integration.azurewebsites.net/";
const lib = require("../void-64080/lib");
const sups = { USBangla: ["USBangla", "Bangla", "UsBangla"], Tarco: ["Tarco"] };
const routes = { USBangla: [["DAC", "CXB"], ["DAC", "CGP"], ["DAC", "DXB"], ["DAC", "JSR"]], Tarco: [["KRT", "PZU"], ["KRT", "DXB"], ["KRT", "JED"], ["KRT", "CAI"]] };
const sels = ["EGY", "UAE", "KSA", "USA", "KWI", "EGY2", "EGY3", "UAE2", "KSA2", "None"];
const date = new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10);
(async () => {
  const first = await lib.call("ping", "api/V2/FlightSearch/Search", { supplier: "Tarco", credentialsSelector: "EGY", searchCriteria: [{ origin: "KRT", destination: "PZU", date }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  console.log("ping status", first.status, JSON.stringify(first.json || first.text).slice(0, 400));
  if (first.status === 401 || first.status === 403) return;
  for (const [label, names] of Object.entries(sups)) for (const sup of names) for (const sel of sels) {
    const [o, d] = routes[label][0];
    const r = await lib.call("s", "api/V2/FlightSearch/Search", { supplier: sup, credentialsSelector: sel, searchCriteria: [{ origin: o, destination: d, date }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const n = r.json && r.json.offers ? r.json.offers.length : "-";
    const msg = r.status === 200 ? "" : ((r.json && (r.json.ErrorMessage || r.json.message)) || (r.text || "")).toString().slice(0, 170);
    console.log(sup.padEnd(9), sel.padEnd(5), r.status, "offers", n, msg);
  }
})();

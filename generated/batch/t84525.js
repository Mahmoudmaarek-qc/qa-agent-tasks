const { mk, save, LOG, body } = require("./h");
const A = mk("AirBlue", "EGY"); const R = [];
(async () => {
  for (const [label, pax] of [["7 pax (5 ADT + 2 CHD) – as in bug", { ADT: 5, CHD: 2 }], ["9 pax (6 ADT + 3 CHD) – expected allowed", { ADT: 6, CHD: 3 }], ["6 pax (4 ADT + 2 CHD) – regression", { ADT: 4, CHD: 2 }], ["10 pax (7 ADT + 3 CHD) – expected rejected", { ADT: 7, CHD: 3 }]]) {
    const r = await A.search([{ origin: "KHI", destination: "LHE", date: "2027-01-25" }], pax);
    const row = { label, pax, status: r.status, corr: r.entry.correlationId, offers: r.json && r.json.offers ? r.json.offers.length : null, ctx: r.json && r.json.Context ? r.json.Context : (r.json ? undefined : String(r.text).slice(0, 200)) };
    R.push(row); console.log(JSON.stringify(row));
  }
  require("fs").writeFileSync("generated/batch/r84525.json", JSON.stringify(R, null, 1)); save("generated/batch/log84525.json");
})();

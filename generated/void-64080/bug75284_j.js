// Step J: FareConfirmAfterHold (PnrReprice) with surname on the held booking from step G, then cancel the hold
const fs = require("fs"); const lib = require("./lib");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").slice(0, 300) || JSON.stringify(r.json || r.text).slice(0, 300);
const amt = (o) => (o && o.amount !== undefined ? o.amount : o);
(async () => {
  const sum = JSON.parse(fs.readFileSync(OUT + "/g-summary.json", "utf8")); const ref = sum.ref;
  const out = {};
  const rr = await lib.call("pnrreprice (FareConfirmAfterHold)", "api/V2/FlightBooking/PnrReprice", { ...ref, surname: "Tester", SurName: "Tester" });
  const p = rr.json && rr.json.selectedOffer && rr.json.selectedOffer.priceDetails;
  out.reprice = { status: rr.status, correlationId: rr.entry.correlationId, total: p && amt(p.totalAmount), seatsAmount: p && amt(p.totalSelectedSeatsAmount), msg: rr.status === 200 ? "" : ctx(rr) };
  console.log("pnrreprice", JSON.stringify(out.reprice));
  fs.writeFileSync(OUT + "/j-reprice.json", JSON.stringify(rr.json || rr.text, null, 1));
  const rt = await lib.call("retrieve after reprice", "api/V2/FlightBooking/Retrieve", { ...ref, SurName: "Tester" });
  const q = rt.json && rt.json.selectedOffer && rt.json.selectedOffer.priceDetails;
  out.retrieveAfter = { status: rt.status, total: q && amt(q.totalAmount), msg: rt.status === 200 ? "" : ctx(rt) };
  console.log("retrieve after", JSON.stringify(out.retrieveAfter));
  const cc = await lib.call("cancel hold", "api/V2/FlightBooking/CancelAfterHold", { ...ref, surname: "Tester" });
  out.cancel = { status: cc.status, msg: cc.status === 200 ? "" : ctx(cc) }; console.log("cancel", JSON.stringify(out.cancel));
  fs.writeFileSync(OUT + "/j-summary.json", JSON.stringify(out, null, 1));
})();

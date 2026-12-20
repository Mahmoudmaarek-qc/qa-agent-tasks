// Group 8: INT-03 gate check + same-day cleanup (void every still-ticketed EgyptAir booking created by this run)
const fs = require("fs");
const T = require("./tclib");
const G = { bookings: [], gate: [] };
// every successful Book/BookAfterHold of this run, taken from the group call logs
const seen = new Map();
for (const f of fs.readdirSync(T.OUT).filter((x) => /^g\w+-calls\.json$/.test(x))) {
  for (const e of JSON.parse(fs.readFileSync(`${T.OUT}/${f}`, "utf8"))) {
    if (/ book$/.test(e.name) && e.status === 200 && e.response && e.response.pnr) {
      const ver = e.name.startsWith("v1") ? 1 : 2;
      seen.set(e.response.pnr, { pnr: e.response.pnr, gdsPNR: e.response.gdsPNR || "", bookingToken: e.response.bookingToken, ver, bookFlag: e.response.voidCapability, group: f.replace("-calls.json", ""), at: e.at });
    }
  }
}
(async () => {
  for (const b of seen.values()) {
    const rt = await T.retrieve(b.ver, b);
    const retFlag = rt.status === 200 ? (T.VC(rt.json) ?? "(absent)") : "HTTP " + rt.status;
    const rec = { ...b, retrieveFlagNow: retFlag, retrieveStatus: rt.status, bookingStatus: rt.json && rt.json.bookingStatus };
    if (rt.status === 200 && (rt.json.bookingStatus || "Booked") !== "Voided") {
      // INT-03 gate: a client that voids only when the flag allows it. Two gates are compared: flag from Book and flag from Retrieve.
      const gateBook = b.bookFlag === "FullVoidOnlyAllowed", gateRetrieve = retFlag === "FullVoidOnlyAllowed";
      const v = await T.voidIt(b.ver, b);
      rec.void = { status: v.status, voided: !!(v.json && v.json.voided), message: v.status === 200 ? "" : T.ctx(v) };
      G.gate.push({ pnr: b.pnr, ver: b.ver, bookFlag: b.bookFlag, retrieveFlag: retFlag, voidStatus: v.status, gateOnBook: gateBook ? (v.status === 200 ? "allowed, void OK" : "allowed, VOID FAILED") : (v.status === 200 ? "blocked, but void would succeed" : "blocked, void fails"), gateOnRetrieve: gateRetrieve ? (v.status === 200 ? "allowed, void OK" : "allowed, VOID FAILED") : (v.status === 200 ? "blocked, but void would succeed" : "blocked, void fails") });
    } else rec.void = { skipped: "already voided or cancelled" };
    G.bookings.push(rec);
    console.log(b.pnr, "v" + b.ver, b.group, "book:", b.bookFlag, "retrieve now:", retFlag, "|", JSON.stringify(rec.void).slice(0, 90));
  }
  T.saveGroup("g8", G);
})();

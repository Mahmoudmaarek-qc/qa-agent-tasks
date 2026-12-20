// Group 6: security (SEC-01..04,06), NEG-06/08, BIZ-04 (aged booking), VAL-07 (contract), VAL-11 part 2
const fs = require("fs");
const T = require("./tclib");
const G1 = JSON.parse(fs.readFileSync(T.OUT + "/g1.json", "utf8"));
const bk = (ver, n) => G1.books.find((b) => b.ver === ver && b.n === n).ref;
const sec = bk(2, 2); // V2 booking XJTIQ3, kept un-voided for these checks
const RAWERR = []; // raw error bodies for SEC-06 scan
const scanRaw = (label, r) => { if (r.status >= 400) RAWERR.push({ label, status: r.status, text: r.text || "" }); };
const bodies = {
  Retrieve: { path: "api/V2/FlightBooking/Retrieve", body: { ...T.ref(sec), SurName: "Tester" } },
  Void: { path: "api/V2/FlightBooking/Void", body: { ...T.SC, surname: "Tester", pnr: sec.pnr, gdsPNR: sec.gdsPNR || "", bookingToken: sec.bookingToken, voidTickets: [] } },
  Book: { path: "api/V2/FlightBooking/Book", body: { fareConfirmResponseId: "00000000-0000-0000-0000-000000000000", SelectedOfferId: "x", ...T.SC, selectedBundles: [], PassengersSelectedAncillaries: {} } },
};
const leak = (r) => /voidCapability|"pnr"|"tickets"/.test(r.text || "");
(async () => {
  const G = { sec01: [], sec02: [], sec03: [], neg06: [], neg08: [] };
  for (const [ep, d] of Object.entries(bodies)) {
    for (const [label, mod] of [["no x-api-key", (h) => delete h["x-api-key"]], ["invalid x-api-key", (h) => (h["x-api-key"] = "invalid-key-value")]]) {
      const r = await T.call(`sec01 ${ep} ${label}`, d.path, d.body, "POST", mod); scanRaw(`SEC-01 ${ep} ${label}`, r);
      G.sec01.push({ endpoint: ep, case: label, status: r.status, disclosed: leak(r), body: (r.text || "").slice(0, 200) });
    }
    for (const [label, mod] of [["no Client-Id", (h) => delete h["Client-Id"]], ["invalid Client-Id", (h) => (h["Client-Id"] = "NOT-A-CLIENT")], ["lower-case client-id only", (h) => { delete h["Client-Id"]; h["client-id"] = "NDC-Core"; }]]) {
      const r = await T.call(`sec02 ${ep} ${label}`, d.path, d.body, "POST", mod); scanRaw(`SEC-02 ${ep} ${label}`, r);
      G.sec02.push({ endpoint: ep, case: label, status: r.status, disclosed: leak(r), body: (r.text || "").slice(0, 200) });
    }
  }
  // SEC-03: same booking, other selectors of the same supplier (cross-supplier variant not run: scope is EgyptAir only)
  for (const sel of ["KSA", "UAE"]) {
    for (const [ep, d] of [["Retrieve", bodies.Retrieve], ["Void", bodies.Void]]) {
      const r = await T.call(`sec03 ${ep} selector ${sel}`, d.path, { ...d.body, credentialsSelector: sel }); scanRaw(`SEC-03 ${ep} ${sel}`, r);
      G.sec03.push({ endpoint: ep, selector: sel, status: r.status, disclosed: leak(r), body: (r.text || "").slice(0, 220) });
    }
  }
  const still = await T.retrieve(2, sec); G.sec03.push({ check: "original booking afterwards", status: still.status, voidCapability: T.VC(still.json), tickets: still.json && still.json.tickets });
  // NEG-06: unknown supplier / inactive selector on Void
  for (const [label, body] of [["unknown supplier NoSuchSupplier", { ...bodies.Void.body, supplier: "NoSuchSupplier" }], ["EgyptAir with selector KSA", { ...bodies.Void.body, credentialsSelector: "KSA" }], ["EgyptAir with selector UAE", { ...bodies.Void.body, credentialsSelector: "UAE" }]]) {
    const r = await T.call("neg06 " + label, bodies.Void.path, body); scanRaw("NEG-06 " + label, r);
    G.neg06.push({ case: label, status: r.status, errorCode: r.json && (r.json.ErrorCode || r.json.errorCode), message: T.ctx(r) });
  }
  // NEG-08: S supplier Void without pnr
  { const b = { ...bodies.Void.body }; delete b.pnr; const r = await T.call("neg08 void no pnr", bodies.Void.path, b); scanRaw("NEG-08", r);
    G.neg08.push({ case: "Void without pnr (S supplier)", status: r.status, errorCode: r.json && (r.json.ErrorCode || r.json.errorCode), message: T.ctx(r) }); }
  // errors from earlier already-voided bookings (raw)
  const v2voided = bk(2, 0), v1voided = bk(1, 0);
  const a = await T.voidIt(2, v2voided); scanRaw("repeat Void V2", a);
  const b = await T.retrieve(2, v2voided); scanRaw("Retrieve after Void V2", b);
  const c = await T.voidIt(1, v1voided); scanRaw("repeat Void V1", c);
  G.repeatVoid = { v2: { status: a.status, message: T.ctx(a), errorCode: a.json && (a.json.ErrorCode || a.json.errorCode) }, v1: { status: c.status, message: T.ctx(c), errorCode: c.json && (c.json.ErrorCode || c.json.errorCode) }, retrieveAfterVoidV2: { status: b.status, message: T.ctx(b) } };
  // SEC-06 scan
  const pats = ["OriginalSupplierRequest", "OriginalSupplierResponse", "wsse", "Username", "Password", "System.", "StackTrace", "at Microsoft", "Exception"];
  G.sec06 = RAWERR.map((e) => ({ label: e.label, status: e.status, found: pats.filter((p) => e.text.includes(p)) }));
  // BIZ-04 aged booking (created 2026-12-01 on STG 1, not voided)
  const old = JSON.parse(fs.readFileSync("log-EgyptAir.json", "utf8")).find((x) => x.name === "retrieve").requestBody;
  const oldRt = await T.retrieve(2, { pnr: old.pnr, gdsPNR: old.gdsPNR, bookingToken: old.bookingToken });
  const oldVoid = await T.voidIt(2, { pnr: old.pnr, gdsPNR: old.gdsPNR, bookingToken: old.bookingToken }); scanRaw("BIZ-04 void aged", oldVoid);
  G.biz04 = { pnr: old.pnr, createdOn: "2026-12-01", retrieve: { status: oldRt.status, voidCapability: T.VC(oldRt.json), bookingStatus: oldRt.json && oldRt.json.bookingStatus }, void: { status: oldVoid.status, body: T.strip2(oldVoid.json || oldVoid.text) } };
  // VAL-07 contract documentation
  G.val07 = [];
  for (const p of ["swagger/v1/swagger.json", "swagger/index.html", "swagger", "openapi.json", "api-docs"]) {
    const r = await T.call("val07 " + p, p, null, "GET"); const hasVC = /voidCapability/i.test(r.text || "");
    G.val07.push({ path: p, status: r.status, length: (r.text || "").length, mentionsVoidCapability: hasVC, snippet: hasVC ? (r.text.match(/.{0,120}voidCapability.{0,200}/i) || [""])[0] : "" });
  }
  // VAL-11 part 2: retrieve again later (> 10 min after the 5 quick retrieves in g2)
  const g2 = JSON.parse(fs.readFileSync(T.OUT + "/g2.json", "utf8"));
  G.val11later = [];
  for (const ver of [2, 1]) { const j = bk(ver, 1); const r = await T.retrieve(ver, j); G.val11later.push({ ver, pnr: j.pnr, quick5: g2["stab" + ver].values, quickAt: g2["stab" + ver].at, laterAt: T.nowIso(), later: T.VC(r.json) ?? "(absent)", status: r.status }); }
  console.log(JSON.stringify({ sec01: G.sec01.map((x) => `${x.endpoint}/${x.case}:${x.status}${x.disclosed ? "!" : ""}`), sec02: G.sec02.map((x) => `${x.endpoint}/${x.case}:${x.status}${x.disclosed ? "!" : ""}`), sec03: G.sec03.map((x) => `${x.endpoint || x.check}/${x.selector || ""}:${x.status}`), neg06: G.neg06.map((x) => `${x.case}:${x.status}/${x.errorCode}`), neg08: G.neg08, repeat: G.repeatVoid, sec06: G.sec06.filter((x) => x.found.length), biz04: G.biz04, val07: G.val07.map((x) => `${x.path}:${x.status}`), val11: G.val11later }, null, 0).slice(0, 4000));
  T.saveGroup("g6", G);
})();

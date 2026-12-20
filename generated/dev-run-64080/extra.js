// Extra checks: Tarco (hold-based security, validation, error leak, expiry) and Bangla TC-26 with FullVoidOnlyAllowed
const T = require("../void-64080/tclib");
const [O, D] = process.env.ROUTE.split("-");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const leak = (t) => ["OriginalSupplierRequest", "OriginalSupplierResponse", "StackTrace", "System.", "Exception at"].filter((p) => (t || "").includes(p));
(async () => {
  const out = {};
  if (process.env.MODE === "bangla26") {
    const c = await T.find({ ver: 2, route: [O, D], dates: [day(21)] });
    const b = await T.book(c, { extra: { voidCapability: "FullVoidOnlyAllowed" } });
    out.tc26 = b.fail || b.r.status !== 200 ? { fail: b.fail || T.ctx(b.r) } : { sent: "FullVoidOnlyAllowed", returned: b.r.json.voidCapability, pnr: b.r.json.pnr };
    console.log(JSON.stringify(out)); return;
  }
  const c = await T.find({ ver: 2, route: [O, D], dates: [day(28), day(21)], needHold: true });
  const h = await T.hold(c); if (h.fail || h.r.status !== 200) { console.log(JSON.stringify({ fail: h.fail || T.ctx(h.r) })); return; }
  const j = h.r.json; const body = { ...T.ref(j), SurName: "Tester" };
  out.pnr = j.pnr; out.holdFlag = j.voidCapability; out.holdExpirationDate = j.holdExpirationDate; out.createdAt = T.nowIso();
  const sec = {};
  for (const [k, mod] of [["control", () => {}], ["noApiKey", (x) => delete x["x-api-key"]], ["invalidApiKey", (x) => (x["x-api-key"] = "invalid-key-value")], ["noClientId", (x) => delete x["Client-Id"]], ["invalidClientId", (x) => (x["Client-Id"] = "NOT-A-CLIENT")], ["lowerCaseClientId", (x) => { delete x["Client-Id"]; x["client-id"] = "NDC-Core"; }]]) {
    const r = await T.call("sec " + k, "api/V2/FlightBooking/Retrieve", body, "POST", mod); sec[k] = { status: r.status, disclosed: !!(r.json && r.json.pnr) };
  }
  out.sec = sec;
  out.cross = [];
  for (const sel of ["EGY", "KSA"]) { const r = await T.call("sec03 " + sel, "api/V2/FlightBooking/Retrieve", { ...body, credentialsSelector: sel }); out.cross.push({ selector: sel, status: r.status, disclosed: !!(r.json && r.json.pnr), msg: r.status === 200 ? "" : T.ctx(r) }); }
  const ns = await T.call("no surname", "api/V2/FlightBooking/Retrieve", { ...T.ref(j) });
  const ws = await T.call("wrong surname", "api/V2/FlightBooking/Retrieve", { ...T.ref(j), SurName: "Zzzwrong" });
  out.surname = { none: ns.status, wrong: ws.status };
  const vb = { ...T.SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken, voidTickets: [] }; const np = { ...vb }; delete np.pnr;
  const v1 = await T.call("void no pnr", "api/V2/FlightBooking/Void", np); const v2 = await T.call("void unknown supplier", "api/V2/FlightBooking/Void", { ...vb, supplier: "NoSuchSupplier" });
  out.voidValidation = { noPnr: { status: v1.status, msg: T.ctx(v1) }, unknownSupplier: { status: v2.status, msg: T.ctx(v2).slice(0, 120) } };
  const vv = await T.voidIt(2, j); const cc = await T.cancel(2, j); const again = await T.retrieve(2, j); const vv2 = await T.voidIt(2, j);
  out.errors = { voidOnHold: { status: vv.status, msg: T.ctx(vv) }, cancel: cc.status, leaked: [vv.text, vv2.text, again.text].map(leak) };
  const rp = await T.reprice(2, j); out.reprice = { status: rp.status, flag: rp.json && rp.json.voidCapability, err: rp.status === 200 ? "" : T.ctx(rp) };
  console.log(JSON.stringify(out));
})();

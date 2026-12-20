// Flyadeal: checks that need no booking (auth on Retrieve with a fake PNR, Void validation, error-body leak scan). Saves its own evidence.
const fs = require("fs");
const T = require("../void-64080/tclib");
const leak = (t) => ["OriginalSupplierRequest", "OriginalSupplierResponse", "StackTrace", "System.", "Exception at"].filter((p) => (t || "").includes(p));
(async () => {
  const out = { note: "No booking could be created for Flyadeal on STG-Dev, so these use a fake PNR (ZZZZZZ)." };
  const fake = { ...T.SC, pnr: "ZZZZZZ", gdsPNR: "ZZZZZZ", bookingToken: "ZZZZZZ", SurName: "Tester" };
  out.retrieveAuth = {};
  for (const [k, mod] of [["control", () => {}], ["noApiKey", (h) => delete h["x-api-key"]], ["invalidApiKey", (h) => (h["x-api-key"] = "invalid-key-value")], ["noClientId", (h) => delete h["Client-Id"]], ["invalidClientId", (h) => (h["Client-Id"] = "NOT-A-CLIENT")], ["lowerCaseClientId", (h) => { delete h["Client-Id"]; h["client-id"] = "NDC-Core"; }]]) {
    const r = await T.call("auth " + k, "api/V2/FlightBooking/Retrieve", fake, "POST", mod);
    out.retrieveAuth[k] = { status: r.status, msg: T.ctx(r).slice(0, 120), leaked: leak(r.text) };
  }
  const vb = { ...T.SC, surname: "Tester", pnr: "ZZZZZZ", gdsPNR: "ZZZZZZ", bookingToken: "ZZZZZZ", voidTickets: [] }; const np = { ...vb }; delete np.pnr;
  const v0 = await T.call("void fake pnr", "api/V2/FlightBooking/Void", vb);
  const v1 = await T.call("void no pnr", "api/V2/FlightBooking/Void", np);
  const v2 = await T.call("void unknown supplier", "api/V2/FlightBooking/Void", { ...vb, supplier: "NoSuchSupplier" });
  out.void = { fakePnr: { status: v0.status, errorCode: v0.json && (v0.json.ErrorCode || v0.json.errorCode), msg: T.ctx(v0).slice(0, 160), leaked: leak(v0.text) }, noPnr: { status: v1.status, msg: T.ctx(v1).slice(0, 160) }, unknownSupplier: { status: v2.status, msg: T.ctx(v2).slice(0, 120) } };
  const cc = await T.call("cancel fake", "api/V2/FlightBooking/CancelAfterHold", { ...vb });
  out.cancelFake = { status: cc.status, msg: T.ctx(cc).slice(0, 160) };
  // leak scan over every error body captured in the main run
  const calls = JSON.parse(fs.readFileSync(T.OUT + "/all-calls.json", "utf8"));
  out.mainRunErrorBodies = { scanned: calls.filter((c) => c.status >= 400).length, withSupplierPayload: calls.filter((c) => c.status >= 400 && leak(JSON.stringify(c.response)).length).length };
  fs.writeFileSync(T.OUT + "/extra.json", JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out).slice(0, 2500));
})();

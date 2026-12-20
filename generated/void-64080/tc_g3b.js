// Group 3b: Void on hold -> CancelAfterHold (with bookingToken) -> Retrieve, V2 and V1 (NEG-04, INT-02, REG-05)
const T = require("./tclib");
const DATES = ["2027-01-20", "2027-01-15", "2027-01-25"];
const step = (name, r, extra = {}) => ({ step: name, ...T.brief(r), bookingStatus: r.json && r.json.bookingStatus, ...extra });
(async () => {
  const G = {};
  for (const ver of [2, 1]) {
    const c = await T.find({ ver, dates: DATES, needHold: true });
    const h = c && await T.hold(c);
    if (!h || !h.r || h.r.status !== 200) { console.log("hold fail", ver, h && (h.fail || T.ctx(h.r))); continue; }
    const j = h.r.json; const steps = [step("Hold", h.r)];
    if (ver === 2) {
      const v = await T.voidIt(2, j); steps.push({ ...step("Void on hold", v), body: T.strip2(v.json || v.text) });
      const r1 = await T.retrieve(2, j); steps.push(step("Retrieve after refused Void", r1));
    }
    const cx = await T.cancel(ver, j); steps.push({ ...step("CancelAfterHold", cx), body: T.strip2(cx.json || cx.text) });
    const r2 = await T.retrieve(ver, j); steps.push({ ...step("Retrieve after cancel", r2), body: r2.status === 200 ? undefined : T.strip2(r2.json || r2.text) });
    G["v" + ver] = { pnr: j.pnr, steps };
    console.log("v" + ver, steps.map((s) => `${s.step}:${s.status}/${s.voidCapability}/${s.bookingStatus || ""}/${s.err || ""}`.slice(0, 110)).join("  "));
  }
  T.saveGroup("g3b", G);
})();

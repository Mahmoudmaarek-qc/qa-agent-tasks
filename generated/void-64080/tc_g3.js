// Group 3: Hold chains V2 and V1 (VAL-05, POS-07, VAL-12, REG-05, FLOW-V1-05, FLOW-V2-29), Void on a hold + CancelAfterHold (NEG-04, INT-02)
const T = require("./tclib");
const DATES = ["2027-01-20", "2027-01-15", "2027-01-25"];
const step = (name, r, extra = {}) => ({ step: name, ...T.brief(r), bookingStatus: r.json && r.json.bookingStatus, holdExpiration: r.json && (r.json.holdExpirationDate || r.json.holdExpiration), ...extra });
(async () => {
  const G = {};
  for (const ver of [2, 1]) {
    const c = await T.find({ ver, dates: DATES, needHold: true });
    if (!c) { G["chain" + ver] = "no holdable offer"; console.log("no holdable offer v" + ver); continue; }
    const h = await T.hold(c);
    if (h.fail || h.r.status !== 200) { G["chain" + ver] = { fail: h.fail || T.ctx(h.r) }; console.log("hold fail", ver, h.fail || T.ctx(h.r)); continue; }
    const j = h.r.json; const steps = [step("Hold", h.r)];
    const pr = await T.reprice(ver, j); steps.push(step("PnrReprice", pr));
    const r1 = await T.retrieve(ver, j); steps.push(step("Retrieve (held)", r1));
    const b = await T.bah(ver, j); steps.push(step("BookAfterHold", b, { ticketsOut: b.json && b.json.tickets, sameRefs: b.json && b.json.pnr === j.pnr && (b.json.gdsPNR || "") === (j.gdsPNR || "") }));
    const jb = b.status === 200 ? b.json : j;
    const r2 = await T.retrieve(ver, jb); steps.push(step("Retrieve (ticketed)", r2));
    const vd = b.status === 200 ? await T.voidIt(ver, jb) : null; if (vd) steps.push(step("Void", vd));
    G["chain" + ver] = { pnr: j.pnr, steps };
    console.log("chain v" + ver, steps.map((s) => `${s.step}:${s.status}/${s.voidCapability}`).join("  "));
  }
  // Void on a held booking, then Retrieve, CancelAfterHold, Retrieve (V2)
  const c = await T.find({ ver: 2, dates: DATES, needHold: true });
  if (c) {
    const h = await T.hold(c);
    if (h.r && h.r.status === 200) {
      const j = h.r.json; const steps = [step("Hold", h.r)];
      const v = await T.voidIt(2, j); steps.push({ ...step("Void on hold", v), body: T.strip2(v.json || v.text) });
      const r1 = await T.retrieve(2, j); steps.push(step("Retrieve after refused Void", r1));
      const cx = await T.cancel(2, j); steps.push({ ...step("CancelAfterHold", cx), body: T.strip2(cx.json || cx.text) });
      const r2 = await T.retrieve(2, j); steps.push({ ...step("Retrieve after cancel", r2), body: r2.status === 200 ? undefined : T.strip2(r2.json || r2.text) });
      G.holdVoid = { pnr: j.pnr, steps };
      console.log("holdVoid", steps.map((s) => `${s.step}:${s.status}/${s.voidCapability}/${s.err || ""}`.slice(0, 90)).join("  "));
    } else console.log("hold for NEG-04 failed", h.fail || (h.r && T.ctx(h.r)));
  }
  T.saveGroup("g3", G);
})();

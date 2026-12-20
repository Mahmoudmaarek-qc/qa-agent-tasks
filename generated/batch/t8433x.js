const { mk, save, body } = require("./h");
const ID = process.env.ID; const RT = process.env.RT === "1";
const A = mk("AegeanV21", "EGY"); const out = { id: ID, steps: {} };
const fin = () => { require("fs").writeFileSync(`generated/batch/r${ID}.json`, JSON.stringify(out, null, 1)); save(`generated/batch/log${ID}.json`); };
(async () => {
  const crit = RT ? [{ origin: "CAI", destination: "ATH", date: "2026-12-29" }, { origin: "ATH", destination: "CAI", date: "2027-01-05" }] : [{ origin: "CAI", destination: "ATH", date: "2026-12-29" }];
  const PX = { ADT: 1, CHD: 1, INF: 1 };
  const s = await A.search(crit, PX);
  out.steps.search = { status: s.status, corr: s.entry.correlationId, offers: s.json && s.json.offers && s.json.offers.length };
  console.log("search", s.status, out.steps.search.offers); if (!s.json || !s.json.offers) { console.log(JSON.stringify(body(s)).slice(0, 400)); return fin(); }
  const cands = s.json.offers.filter((o) => o.canBeHeld).slice(0, 6); out.attempts = [];
  for (const offer of cands) {
    const att = {}; out.attempts.push(att);
    const fc = await A.fareConfirm(s, offer); att.fareConfirm = fc.status; if (fc.status !== 200) { att.err = JSON.stringify(body(fc)).slice(0, 200); continue; }
    const ap = await A.addPax(fc, PX); att.addPax = ap.status; if (ap.status !== 200) { att.err = JSON.stringify(body(ap)).slice(0, 200); continue; }
    const h = await A.hold(ap); att.hold = { status: h.status, corr: h.entry.correlationId, pnr: h.json && h.json.pnr, err: h.status === 200 ? undefined : JSON.stringify(h.json && h.json.Context).slice(0, 200) };
    console.log("attempt", out.attempts.length, "hold", h.status, h.status === 200 ? h.json.pnr : att.hold.err);
    if (h.status !== 200) continue;
    out.steps = { ...out.steps, fareConfirm: { status: fc.status, corr: fc.entry.correlationId }, addPassenger: { status: ap.status, corr: ap.entry.correlationId }, hold: { status: h.status, corr: h.entry.correlationId, pnr: h.json.pnr } };
    for (let i = 1; i <= 2; i++) {
      const rt = await A.retrieve(h); out.steps["retrieve" + i] = { status: rt.status, corr: rt.entry.correlationId }; console.log("retrieve", i, rt.status, rt.status === 200 ? "" : JSON.stringify(body(rt)).slice(0, 500));
      if (rt.status === 200 && i === 1) out.retrieveSummary = { journeys: rt.json.journeys && Object.values(rt.json.journeys).map((j) => j.origin + "-" + j.destination), pax: Object.values(rt.json.passengersList || {}).map((p) => p.passengerTypeCode) };
      if (rt.status !== 200) out.retrieveBody = body(rt);
    }
    const c = await A.cancel(h); out.steps.cancel = { status: c.status }; console.log("cancel", c.status);
    break;
  }
  fin();
})();

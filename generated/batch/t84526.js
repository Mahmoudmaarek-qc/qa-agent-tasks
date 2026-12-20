const F = require("./f83675"); const { mk, save, body } = require("./h"); const fs = require("fs");
const DELAY = Number(process.env.DELAY || 0); const TAG = "d" + DELAY + (process.env.MODE === "book" ? "-book" : "");
const out = { delaySec: DELAY, steps: {} };
(async () => {
  const st = await F.prep({ needHold: true });
  out.steps.search = { corr: st.s.entry.correlationId }; out.steps.fareConfirm = { status: st.fc.status, corr: st.fc.entry.correlationId }; out.steps.addPax = { status: st.ap.status };
  const ga = await st.a.getAnc(st.ap); out.steps.getAncillary = { status: ga.status, corr: ga.entry.correlationId };
  if (ga.status !== 200) { console.log("ga", ga.status, F.ctx(ga)); return fs.writeFileSync(`generated/batch/r84526-${TAG}.json`, JSON.stringify(out, null, 1)); }
  const g = ga.json, sel = {}, picked = {};
  for (const [tid, p] of Object.entries(g.passengersAncillariesAvailabilty)) {
    if (p.passengerTypeCode === "INF") continue;
    sel[tid] = { SetSegmentsAncillaries: {}, SetJourneysAncillaries: {} };
    for (const [jk, codes] of Object.entries(p.journeyAncillariesAvailability || {})) {
      const it = (g.journeysAncillariesDetails[jk] || []).find((a) => a.ancillaryCategory === "Baggage" && codes.includes(a.code));
      if (it) { sel[tid].SetJourneysAncillaries[jk] = [{ AdditionalServiceCategory: "Baggage", AncillaryCode: it.code, Quantity: "1" }]; picked[tid] = { journey: jk, code: it.code, serviceCode: it.serviceCode, name: it.name }; }
    }
  }
  out.picked = picked; console.log("picked", JSON.stringify(picked));
  if (!Object.keys(picked).length) { out.error = "no baggage available"; return fs.writeFileSync(`generated/batch/r84526-${TAG}.json`, JSON.stringify(out, null, 1)); }
  const sm = await st.a.seat({ json: ga.json }); out.steps.seatMap = { status: sm.status, corr: sm.entry.correlationId };
  if (sm.status !== 200) { console.log("sm", sm.status, F.ctx(sm)); return fs.writeFileSync(`generated/batch/r84526-${TAG}.json`, JSON.stringify(out, null, 1)); }
  const seats = F.pickSeats(sm);
  if (DELAY) { console.log("waiting", DELAY, "s"); await F.sleep(DELAY * 1000); }
  const h = await st.a.call("hold", "api/V2/FlightBooking/" + (process.env.MODE === "book" ? "Book" : "Hold"), { fareConfirmResponseId: sm.json.responseId, SelectedOfferId: sm.json.offerId, supplier: "AirBlue", credentialsSelector: "EGY", selectedBundles: [], PassengersSelectedAncillaries: sel, PassengersSelectedSeats: seats });
  out.steps.hold = { status: h.status, corr: h.entry.correlationId, pnr: h.json && h.json.pnr, err: h.status === 200 ? undefined : F.ctx(h) };
  console.log("hold", h.status, h.status === 200 ? h.json.pnr : F.ctx(h));
  if (h.status === 200) { const c = await st.a.call("cancelAfterHold", "api/V2/FlightBooking/CancelAfterHold", { supplier: "AirBlue", credentialsSelector: "EGY", surname: "Tester", pnr: h.json.pnr, bookingToken: h.json.bookingToken }); out.steps.cancel = { status: c.status, err: c.status === 200 ? undefined : F.ctx(c) }; console.log("cancel", c.status, out.steps.cancel.err || ""); }
  fs.writeFileSync(`generated/batch/r84526-${TAG}.json`, JSON.stringify(out, null, 1)); save(`generated/batch/log84526-${TAG}.json`);
})().catch((e) => { console.log("ERR", e.message); out.error = e.message; fs.writeFileSync(`generated/batch/r84526-${TAG}.json`, JSON.stringify(out, null, 1)); save(`generated/batch/log84526-${TAG}.json`); });

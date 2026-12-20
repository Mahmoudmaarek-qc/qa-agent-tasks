// Run VoidCapability_64080_TestCases.xlsx (32 cases) for one supplier on STG-Dev. Env: SUPPLIER SELECTOR ROUTE OUT BASE KEYVAR=Head1
const fs = require("fs");
const T = require("../void-64080/tclib");
const [O, D] = (process.env.ROUTE || "DAC-CXB").split("-");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const R = {}; const rec = (id, o) => { R[id] = { ...(R[id] || {}), ...o }; console.log(id, JSON.stringify(o).slice(0, 330)); };
const VCv = (r) => (r && r.json && r.json.voidCapability !== undefined ? r.json.voidCapability : "(absent)");
const booked = []; // every booking created, to clean up at the end
const keep = (ver, j, tag) => { if (j && j.pnr) booked.push({ ver, ref: { pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken }, tag }); };
const leak = (txt) => ["OriginalSupplierRequest", "OriginalSupplierResponse", "StackTrace", "System.", "Exception at"].filter((p) => (txt || "").includes(p));
(async () => {
  // ---- TC-01 / 05 / 09 / 08 / 11 / 12 / 14 : V2 Book, Retrieve, stability, reprice, Void
  const c2 = await T.find({ ver: 2, route: [O, D], dates: [day(21), day(35), day(14)] });
  if (!c2) { rec("SETUP", { fail: "no offers returned for " + O + "-" + D }); T.saveGroup("all", R); return; }
  rec("SETUP", { route: O + "-" + D, date: c2.date, offers: c2.s.json.offers.length, canBeHeld: c2.offer.canBeHeld, haveBundles: c2.offer.haveBundles, total: c2.offer.priceDetails.totalAmount });
  const b2 = await T.book(c2);
  if (b2.fail || b2.r.status !== 200) { rec("TC-64080-01", { fail: b2.fail || T.ctx(b2.r) }); }
  else {
    const j = b2.r.json; keep(2, j, "v2-main");
    const hasProp = Object.prototype.hasOwnProperty.call(j, "voidCapability");
    rec("TC-64080-01", { status: b2.r.status, present: hasProp, value: j.voidCapability, type: typeof j.voidCapability, pnr: j.pnr, tickets: j.tickets, correlationId: b2.r.entry.correlationId });
    const r1 = await T.retrieve(2, j);
    rec("TC-64080-05", { bookFlag: j.voidCapability, retrieveStatus: r1.status, retrieveFlag: VCv(r1), equal: j.voidCapability === (r1.json && r1.json.voidCapability), err: r1.status === 200 ? "" : T.ctx(r1) });
    const vals = []; for (let i = 0; i < 5; i++) vals.push(VCv(await T.retrieve(2, j)));
    rec("TC-64080-09", { quick5: vals, stable: new Set(vals).size === 1, at: T.nowIso() });
    const rp = await T.reprice(2, j); rec("TC-64080-08", { status: rp.status, flag: VCv(rp), err: rp.status === 200 ? "" : T.ctx(rp) });
    const resp = await T.call("v2 retrieve no surname", "api/V2/FlightBooking/Retrieve", { ...T.ref(j) });
    const wrong = await T.call("v2 retrieve wrong surname", "api/V2/FlightBooking/Retrieve", { ...T.ref(j), SurName: "Zzzwrong" });
    rec("TC-64080-29", { noSurname: { status: resp.status, msg: T.ctx(resp) }, wrongSurname: { status: wrong.status, msg: T.ctx(wrong) } });
    // SEC on this booking (before void)
    const body = { ...T.ref(j), SurName: "Tester" };
    const sec = {};
    for (const [k, mod] of [["control", () => {}], ["noApiKey", (h) => delete h["x-api-key"]], ["invalidApiKey", (h) => (h["x-api-key"] = "invalid-key-value")], ["noClientId", (h) => delete h["Client-Id"]], ["invalidClientId", (h) => (h["Client-Id"] = "NOT-A-CLIENT")], ["lowerCaseClientId", (h) => { delete h["Client-Id"]; h["client-id"] = "NDC-Core"; }]]) {
      const r = await T.call("sec retrieve " + k, "api/V2/FlightBooking/Retrieve", body, "POST", mod);
      sec[k] = { status: r.status, disclosed: !!(r.json && r.json.pnr) };
    }
    rec("TC-64080-23", { retrieve: { noApiKey: sec.noApiKey, invalidApiKey: sec.invalidApiKey }, control: sec.control });
    rec("TC-64080-24", { retrieve: { noClientId: sec.noClientId, invalidClientId: sec.invalidClientId }, lowerCaseClientId: sec.lowerCaseClientId });
    // SEC-03 cross selector (other selectors; only meaningful where those selectors have credentials)
    const x = [];
    for (const sel of ["EGY", "UAE", "KSA"].filter((s) => s !== T.SC.credentialsSelector)) {
      const rr = await T.call("sec03 retrieve " + sel, "api/V2/FlightBooking/Retrieve", { ...body, credentialsSelector: sel });
      x.push({ selector: sel, retrieveStatus: rr.status, disclosed: !!(rr.json && rr.json.pnr), msg: rr.status === 200 ? "" : T.ctx(rr) });
    }
    rec("TC-64080-25", { crossSelector: x });
    // TC-30 void validation
    const vb = { ...T.SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken, voidTickets: [] };
    const nopnr = { ...vb }; delete nopnr.pnr;
    const v1 = await T.call("void no pnr", "api/V2/FlightBooking/Void", nopnr);
    const v2 = await T.call("void unknown supplier", "api/V2/FlightBooking/Void", { ...vb, supplier: "NoSuchSupplier" });
    rec("TC-64080-30", { noPnr: { status: v1.status, msg: T.ctx(v1) }, unknownSupplier: { status: v2.status, msg: T.ctx(v2) } });
    // Void vs flag (TC-11/12) then repeat void (TC-14) + leak scan (TC-27)
    const flag = VCv(r1);
    const vd = await T.voidIt(2, j);
    rec("TC-64080-11", { flagBeforeVoid: flag, voidStatus: vd.status, voided: !!(vd.json && vd.json.voided), msg: vd.status === 200 ? "" : T.ctx(vd) });
    const raw = [];
    if (vd.status >= 400) raw.push(vd.text);
    if (vd.status === 200) {
      const vd2 = await T.voidIt(2, j); raw.push(vd2.text);
      const ra = await T.retrieve(2, j); raw.push(ra.text);
      rec("TC-64080-14", { secondVoidStatus: vd2.status, secondVoidMsg: T.ctx(vd2), retrieveAfterStatus: ra.status, retrieveAfterMsg: ra.status === 200 ? JSON.stringify({ bookingStatus: ra.json.bookingStatus, tickets: ra.json.tickets }) : T.ctx(ra) });
    }
    rec("TC-64080-27", { leaked: raw.map(leak), sampleErrors: raw.map((t) => (t || "").slice(0, 160)) });
  }

  // ---- TC-02 / 06 : V1 Book + RetrieveBooking + reprice
  const c1 = await T.find({ ver: 1, route: [O, D], dates: [day(21), day(35)] });
  if (!c1) rec("TC-64080-02", { fail: "V1 search or FareConfirm returned no usable offer" });
  else {
    const b1 = await T.book(c1);
    if (b1.fail || b1.r.status !== 200) rec("TC-64080-02", { fail: b1.fail || T.ctx(b1.r), status: b1.r && b1.r.status });
    else {
      const j = b1.r.json; keep(1, j, "v1-main");
      const r = await T.retrieve(1, j);
      rec("TC-64080-02", { v1BookFlag: j.voidCapability, v2BookFlag: R["TC-64080-01"] && R["TC-64080-01"].value });
      rec("TC-64080-06", { v1BookFlag: j.voidCapability, v1RetrieveStatus: r.status, v1RetrieveFlag: VCv(r), equal: j.voidCapability === (r.json && r.json.voidCapability), err: r.status === 200 ? "" : T.ctx(r) });
      const rp = await T.reprice(1, j); R["TC-64080-08"].v1 = { status: rp.status, flag: VCv(rp) };
    }
  }

  // ---- Hold flows: TC-03 / 07 / 32 / 13 / 15 / 04
  const ch = await T.find({ ver: 2, route: [O, D], dates: [day(28), day(21), day(35)], needHold: true });
  if (!ch) { for (const id of ["TC-64080-03", "TC-64080-04", "TC-64080-07", "TC-64080-13", "TC-64080-15", "TC-64080-32"]) rec(id, { fail: "no offer with canBeHeld=true" }); }
  else {
    const h = await T.hold(ch);
    if (h.fail || h.r.status !== 200) rec("TC-64080-03", { fail: h.fail || T.ctx(h.r), status: h.r && h.r.status });
    else {
      const j = h.r.json; keep(2, j, "hold-1");
      rec("TC-64080-03", { status: h.r.status, value: j.voidCapability, present: Object.prototype.hasOwnProperty.call(j, "voidCapability"), pnr: j.pnr });
      rec("TC-64080-32", { holdExpirationDate: j.holdExpirationDate, createdAt: T.nowIso() });
      const rh = await T.retrieve(2, j);
      rec("TC-64080-07", { retrieveStatus: rh.status, flag: VCv(rh), bookingStatus: rh.json && rh.json.bookingStatus, err: rh.status === 200 ? "" : T.ctx(rh) });
      const vh = await T.voidIt(2, j); rec("TC-64080-13", { voidStatus: vh.status, msg: vh.status === 200 ? "VOID SUCCEEDED ON HOLD" : T.ctx(vh) });
      const cc = await T.cancel(2, j); rec("TC-64080-15", { cancelStatus: cc.status, msg: cc.status === 200 ? "" : T.ctx(cc) });
      const bah0 = await T.bah(2, j); R["TC-64080-15"].bahAfterCancel = { status: bah0.status, msg: bah0.status === 200 ? "BAH SUCCEEDED AFTER CANCEL" : T.ctx(bah0) };
    }
    const ch2 = await T.find({ ver: 2, route: [O, D], dates: [day(28), day(21), day(42)], needHold: true });
    const h2 = ch2 && await T.hold(ch2);
    if (!h2 || h2.fail || h2.r.status !== 200) rec("TC-64080-04", { fail: !ch2 ? "no hold offer" : (h2.fail || T.ctx(h2.r)) });
    else {
      const j = h2.r.json; keep(2, j, "hold-2");
      const bh = await T.bah(2, j);
      if (bh.status !== 200) rec("TC-64080-04", { holdFlag: j.voidCapability, bahStatus: bh.status, msg: T.ctx(bh) });
      else { keep(2, bh.json, "bah"); const rr = await T.retrieve(2, bh.json); rec("TC-64080-04", { holdFlag: j.voidCapability, bahFlag: bh.json.voidCapability, retrieveAfterBah: VCv(rr), bahTickets: bh.json.tickets }); }
    }
  }

  // ---- TC-10 : next-day departure
  const cd = await T.find({ ver: 2, route: [O, D], dates: [day(1), day(2)] });
  if (!cd) rec("TC-64080-10", { fail: "no offers for D+1 / D+2" });
  else {
    const bd = await T.book(cd);
    if (bd.fail || bd.r.status !== 200) rec("TC-64080-10", { fail: bd.fail || T.ctx(bd.r) });
    else {
      const j = bd.r.json; keep(2, j, "d+1");
      const r0 = await T.retrieve(2, j);
      rec("TC-64080-10", { departureDate: cd.date, pnr: j.pnr, bookFlag: j.voidCapability, retrieveAtT0: VCv(r0), t0: T.nowIso() });
      R.__d1 = { ref: { pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken }, j };
    }
  }

  // ---- TC-16 fare types, TC-17 round trip, TC-18 mixed pax, TC-20 carriers
  {
    const s = await T.call("bnd16 search", "api/V2/FlightSearch/Search", { ...T.SC, searchCriteria: [{ origin: O, destination: D, date: day(21) }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    const offers = (s.json && s.json.offers) || [];
    const seen = {}; let carriers = new Set();
    for (const [i, o] of offers.entries()) {
      for (const sd of (o.passengerFareBreakdown || [])[0].segmentDetails || []) { const sg = s.json.flightSegments[sd.segmentRefId]; if (sg) carriers.add(sg.marketingCarrierCode + "/" + sg.operatingCarrierCode); }
      if (Object.keys(seen).length >= 2 || i > 14) continue;
      const fc = await T.call("bnd16 fareconfirm #" + i, "api/V2/FlightSearch/FareConfirm", { ...T.SC, ResponseId: s.json.responseId, selectedOfferId: o.offerId });
      if (fc.status !== 200) continue;
      const pc = Object.values(fc.json.priceClasses || {})[0] || {}; const nm = pc.priceClassName || pc.cabinCode || ("offer" + i);
      if (seen[nm]) continue;
      const b = await T.book({ ver: 2, fc, s }); if (b.fail || b.r.status !== 200) { seen[nm + "(book failed)"] = { fail: b.fail || T.ctx(b.r) }; continue; }
      keep(2, b.r.json, "fare-" + nm); const rt = await T.retrieve(2, b.r.json);
      seen[nm] = { book: b.r.json.voidCapability, retrieve: VCv(rt), pnr: b.r.json.pnr };
    }
    rec("TC-64080-16", { offersSearched: offers.length, fareTypes: seen });
    rec("TC-64080-20", { carriersSeenInOffers: [...carriers] });
  }
  {
    const rtc = await T.find({ ver: 2, dates: [day(21)], criteria: [{ origin: O, destination: D, date: day(21) }, { origin: D, destination: O, date: day(28) }] });
    if (!rtc) rec("TC-64080-17", { fail: "no round-trip offers" });
    else { const b = await T.book(rtc); if (b.fail || b.r.status !== 200) rec("TC-64080-17", { fail: b.fail || T.ctx(b.r) }); else { keep(2, b.r.json, "rt"); const rt = await T.retrieve(2, b.r.json); rec("TC-64080-17", { book: b.r.json.voidCapability, retrieve: VCv(rt), pnr: b.r.json.pnr }); } }
  }
  {
    const pax = [{ passengerTypeCode: "ADT", count: 1 }, { passengerTypeCode: "CHD", count: 1 }, { passengerTypeCode: "INF", count: 1 }];
    const mc = await T.find({ ver: 2, route: [O, D], dates: [day(21)], pax });
    if (!mc) rec("TC-64080-18", { fail: "no offers for 1 ADT + 1 CHD + 1 INF" });
    else { const b = await T.book(mc, { types: ["ADT", "CHD", "INF"] }); if (b.fail || b.r.status !== 200) rec("TC-64080-18", { fail: b.fail || T.ctx(b.r) }); else { keep(2, b.r.json, "mix"); const rt = await T.retrieve(2, b.r.json); rec("TC-64080-18", { book: b.r.json.voidCapability, retrieve: VCv(rt), pnr: b.r.json.pnr }); } }
  }

  // ---- TC-26 client-supplied voidCapability, TC-31 contract
  {
    const c = await T.find({ ver: 2, route: [O, D], dates: [day(21)] });
    if (c) { const sentVal = (R["TC-64080-01"] && R["TC-64080-01"].value) === "FullVoidOnlyAllowed" ? "VoidNotAllowed" : "FullVoidOnlyAllowed"; const b = await T.book(c, { extra: { voidCapability: sentVal } }); if (!b.fail && b.r.status === 200) { keep(2, b.r.json, "sec04"); rec("TC-64080-26", { sent: sentVal, returned: b.r.json.voidCapability, note: "compare with the value of a normal Book in TC-01" }); } else rec("TC-64080-26", { fail: b.fail || T.ctx(b.r) }); }
    const sw = {};
    for (const g of ["Booking", "BookingV2"]) { const r = await T.call("swagger " + g, `swagger/${g}/swagger.json`, null, "GET"); sw[g] = { status: r.status, mentionsVoidCapability: /voidCapability/i.test(r.text || ""), enumFound: (r.text || "").match(/voidCapability[^}]{0,200}/i)?.[0] || "" }; }
    rec("TC-64080-31", sw);
  }

  // ---- TC-10 second read (minutes later) + stability later (TC-09)
  if (R.__d1) { const r = await T.retrieve(2, R.__d1.ref); R["TC-64080-10"].retrieveLater = VCv(r); R["TC-64080-10"].tLater = T.nowIso(); const v = await T.voidIt(2, R.__d1.ref); R["TC-64080-10"].voidStatus = v.status; R["TC-64080-10"].voidMsg = v.status === 200 ? "" : T.ctx(v); console.log("TC-10 later", R["TC-64080-10"].retrieveLater, v.status); }
  if (R["TC-64080-01"] && R["TC-64080-01"].pnr) { /* main booking already voided; V1 booking stability */ }

  // ---- cleanup: void / cancel everything still open
  R.cleanup = [];
  for (const b of booked) {
    const rt = await T.retrieve(b.ver, b.ref);
    const st = rt.status === 200 ? (rt.json.bookingStatus || "Booked") : "HTTP " + rt.status;
    if (rt.status === 200 && !/void|cancel/i.test(st)) {
      const v = await T.voidIt(b.ver, b.ref); let how = "void " + v.status;
      if (v.status !== 200) { const c = await T.cancel(b.ver, b.ref); how += " / cancel " + c.status; }
      R.cleanup.push({ pnr: b.ref.pnr, tag: b.tag, was: st, flagNow: VCv(rt), result: how });
    } else R.cleanup.push({ pnr: b.ref.pnr, tag: b.tag, was: st, result: "nothing to do" });
  }
  console.log("CLEANUP", JSON.stringify(R.cleanup));
  T.saveGroup("all", R);
})().catch((e) => { console.log("FATAL", e); T.saveGroup("all", R); });

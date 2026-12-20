const F = require("./f83675");
const fs = require("fs");
const { mk } = require("./h");
const OBS = {}; const HOLDS = [];
const short = (r) => ({ status: r.status, msg: r.status === 200 ? JSON.stringify(r.json).slice(0, 700) : F.ctx(r), corr: r.entry && r.entry.correlationId, ms: r.entry ? r.entry.ms : r.ms });
const ob = (tc, label, r) => { (OBS[tc] = OBS[tc] || []).push({ label, ...short(r) }); console.log(tc, label, r.status, (OBS[tc].slice(-1)[0].msg || "").slice(0, 160)); };
const save = () => { fs.writeFileSync("generated/batch/obs83675.json", JSON.stringify(OBS, null, 1)); F.save("generated/batch/log83675-run.json"); };
async function hold(opts = {}) {
  const st = await F.prep({ needHold: true, ...opts });
  const sel = F.pickSeats(st.sm);
  const h = await st.a.call("hold", "api/V2/FlightBooking/Hold", F.bookBody(st, sel));
  if (h.status === 200) HOLDS.push({ cs: st.cs, h: h.json, open: true });
  return { st, sel, h, b: h.json, cs: st.cs };
}
const cancelHold = (b, cs = "EGY") => mk("AirBlue", cs).call("cancelAfterHold", "api/V2/FlightBooking/CancelAfterHold", { supplier: "AirBlue", credentialsSelector: cs, surname: "Tester", pnr: b.pnr, bookingToken: b.bookingToken });
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log("ERR", name, String(e).slice(0, 300)); (OBS[name] = OBS[name] || []).push({ label: "exception", msg: String(e).slice(0, 400) }); } save(); };
(async () => {
  // cleanup probe holds from earlier probing
  for (const cs of ["EGY", "UAE"]) { const h = JSON.parse(fs.readFileSync("generated/batch/hold-" + cs + ".json", "utf8")); const c = await cancelHold(h, cs); ob("cleanup", "cancel probe hold " + h.pnr + " " + cs, c); }
  // TC-30 / TC-31 / TC-32 (no booking is created by these)
  await step("TC-30", async () => { const st = await F.prep(); const r = await F.book(st, { seats: false }); ob("TC-30", "Book without PassengersSelectedSeats", r.r); const h = await st.a.call("hold", "api/V2/FlightBooking/Hold", F.bookBody(st, null)); ob("TC-30", "Hold without seats", h); if (h.status === 200) HOLDS.push({ cs: "EGY", h: h.json, open: true }); });
  await step("TC-31", async () => { const st = await F.prep(); const sel = F.pickSeats(st.sm); const pk = Object.keys(sel)[0], seg = Object.keys(sel[pk].setSegmentsSeats)[0];
    const bad1 = JSON.parse(JSON.stringify(sel)); bad1[pk].setSegmentsSeats[seg] = { cellCode: "99-Z", cellId: "0-0-EF-0-0|99|Z|0|AED|" }; ob("TC-31", "nonexistent seat 99-Z", (await F.book(st, { seats: bad1 })).r);
    const bad2 = { [pk]: { setSegmentsSeats: { "9-9-XX-9-9": sel[pk].setSegmentsSeats[seg] } } }; ob("TC-31", "unknown segment key", (await F.book(st, { seats: bad2 })).r); });
  await step("TC-32", async () => { const st = await F.prep(); const segs = Object.keys(st.sm.json.flightSegments); const offerSegs = Object.keys((st.fc.json.selectedOffer.flightSegments) || st.fc.json.flightSegments || {}); const ga = await st.a.getAnc(st.ap); const gaSegs = ga.json ? Object.keys(ga.json.flightSegments || {}) : [];
    const rows = Object.values(st.sm.json.seatMapDetails).reduce((n, d) => n + (d.rows || []).length, 0); (OBS["TC-32"] = OBS["TC-32"] || []).push({ label: "keys", status: st.sm.status, msg: JSON.stringify({ seatMapSegs: segs, seatMapDetailsKeys: Object.keys(st.sm.json.seatMapDetails), offerSegs, getAncillarySegs: gaSegs, rows, corr: st.sm.entry.correlationId }) }); });
  // H1: unpaid hold -> void, void twice, retrieve after void, seat release, timing
  await step("TC-06", async () => { const x = await hold(); ob("TC-06", "hold 1 ADT + seat", x.h); if (x.h.status !== 200) return; const b = x.b; const seat = Object.values(x.sel)[0].setSegmentsSeats; const rt0 = await F.retrieve(b); ob("TC-03", "Retrieve of hold (voidCapability hold=" + b.voidCapability + ")", rt0);
    const v = await F.doVoid(b); ob("TC-06", "Void unpaid hold", v); ob("TC-25", "Void response time", v); ob("TC-04", "Void on hold with voidCapability=" + b.voidCapability, v);
    const rt = await F.retrieve(b); ob("TC-02", "Retrieve after Void", rt);
    const v2 = await F.doVoid(b); ob("TC-11", "Void same PNR twice", v2);
    // seat release: hold the same seat again on a fresh offer
    const st2 = await F.prep({ needHold: true }); const pk = Object.keys(st2.sm.json.passengersDetails)[0], seg = Object.keys(st2.sm.json.flightSegments)[0]; const want = Object.values(seat)[0];
    const av = Object.values(st2.sm.json.passengersDetails[pk].passengersSeatMapAvailability[seg]).flat(); const row = JSON.stringify({ seat: want.cellCode, listedAvailableAfterVoid: av.includes(want.cellCode) }); (OBS["TC-29"] = OBS["TC-29"] || []).push({ label: "seat in availability list after void (hold)", status: 200, msg: row, corr: st2.sm.entry.correlationId }); console.log("TC-29", row); });
  // H2: negatives on one live hold, voided at the end
  await step("TC-negatives", async () => { const x = await hold(); ob("TC-13", "hold for negatives", x.h); if (x.h.status !== 200) return; const b = x.b;
    ob("TC-12", "invalid pnr", await F.doVoid({ pnr: "ZZZZZZ", gdsPNR: "ZZZZZZ", bookingToken: "PA0000000000" }));
    ob("TC-12", "invalid pnr, valid token", await F.doVoid({ ...b, pnr: "ZZZZZZ" }));
    ob("TC-13", "wrong surname", await F.doVoid(b, { surname: "Wrongname" }));
    for (const f of ["supplier", "pnr", "surname", "bookingToken"]) { const body = F.voidBody(b); delete body[f]; ob("TC-14", "missing " + f, await x.st.a.call("void", "api/V2/FlightBooking/Void", body)); }
    ob("TC-15", "credentialsSelector=XXX", await F.doVoid(b, { credentialsSelector: "XXX" })); ob("TC-15", "supplier=AirBluee", await F.doVoid(b, { supplier: "AirBluee" }));
    const vb = JSON.stringify(F.voidBody(b));
    for (const [l, h] of [["no x-api-key", {}], ["invalid x-api-key", { "x-api-key": "invalid-key-123" }]]) { const r = await F.raw("api/V2/FlightBooking/Void", vb, h); (OBS[l.startsWith("no") ? "TC-16" : "TC-17"] = OBS[l.startsWith("no") ? "TC-16" : "TC-17"] || []).push({ label: l, status: r.status, msg: String(r.text).slice(0, 200), ms: r.ms }); console.log(l, r.status); }
    ob("TC-18", "wrong bookingToken", await F.doVoid(b, { bookingToken: "PA0000000000" })); ob("TC-18", "empty bookingToken", await F.doVoid(b, { bookingToken: "" }));
    { const r = await F.raw("api/V2/FlightBooking/Void", '{"supplier": "AirBlue", "pnr": ', F.withKey); (OBS["TC-21"] = OBS["TC-21"] || []).push({ label: "invalid JSON", status: r.status, msg: String(r.text).slice(0, 200) }); console.log("TC-21 invalid json", r.status); }
    ob("TC-21", "pnr number, surname array", await F.doVoid(b, { pnr: 123456, surname: ["a"] }));
    ob("TC-23", "pnr padded with spaces", await F.doVoid(b, { pnr: "  " + b.pnr + "  " })); ob("TC-23", "empty pnr and gdsPNR", await F.doVoid(b, { pnr: "", gdsPNR: "" }));
    ob("TC-22", "Retrieve before case test", await F.retrieve(b));
    ob("TC-22", "Void with surname in lower case (booking surname is Tester)", await F.doVoid(b, { surname: "tester" }));
    const chk = await F.retrieve(b); ob("TC-22", "Retrieve after lower-case void", chk);
    ob("TC-22", "Void exact surname (cleanup)", await F.doVoid(b)); });
  // concurrency
  await step("TC-24", async () => { const x = await hold(); ob("TC-24", "hold", x.h); if (x.h.status !== 200) return; const rs = await Promise.all([F.doVoid(x.b), F.doVoid(x.b)]); rs.forEach((r, i) => ob("TC-24", "parallel void #" + (i + 1), r)); ob("TC-24", "retrieve after", await F.retrieve(x.b)); });
  // cancelled booking
  await step("TC-20", async () => { const x = await hold(); ob("TC-20", "hold", x.h); if (x.h.status !== 200) return; ob("TC-20", "CancelAfterHold", await cancelHold(x.b, x.cs)); ob("TC-20", "Void after cancel", await F.doVoid(x.b)); });
  // multi pax
  await step("TC-07", async () => { const x = await hold({ pax: { ADT: 1, CHD: 1, INF: 1 } }); ob("TC-07", "hold ADT+CHD+INF", x.h); if (x.h.status !== 200) return; ob("TC-07", "Void", await F.doVoid(x.b)); ob("TC-07", "Retrieve after", await F.retrieve(x.b)); });
  // round trip
  await step("TC-08", async () => { const x = await hold({ crit: [{ origin: "KHI", destination: "LHE", date: "2027-01-25" }, { origin: "LHE", destination: "KHI", date: "2027-01-30" }] }); ob("TC-08", "hold round trip", x.h); if (x.h.status !== 200) return; ob("TC-08", "Void", await F.doVoid(x.b)); ob("TC-08", "Retrieve after", await F.retrieve(x.b)); });
  // selector UAE
  await step("TC-26", async () => { const x = await hold({ cs: "UAE" }); ob("TC-26", "hold UAE", x.h); if (x.h.status !== 200) return; ob("TC-26", "Void with EGY selector (wrong)", await F.doVoid(x.b, { credentialsSelector: "EGY" })); ob("TC-26", "Void with UAE selector", await F.doVoid(x.b, { credentialsSelector: "UAE" })); });
  // final cleanup of any hold still open
  for (const o of HOLDS) { const r = await F.retrieve(o.h, { credentialsSelector: o.cs }); const st = r.status === 200 ? JSON.stringify(r.json).match(/"(booking)?[sS]tatus":"([^"]+)"/) : null; (OBS.cleanup = OBS.cleanup || []).push({ label: "final retrieve " + o.h.pnr + " " + o.cs, status: r.status, msg: st ? st[0] : F.ctx(r) }); }
  save();
})();

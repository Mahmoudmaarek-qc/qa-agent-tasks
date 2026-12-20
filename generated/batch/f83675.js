// Shared AirBlue flow helpers for work item 83675 (NWSTG3)
const { mk, save, body } = require("./h");
const lib = require("../verify-83722/lib");
const SUP = "AirBlue";
const A = mk(SUP, "EGY");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 300) || (r.json && (r.json.ErrorMessage || r.json.errorMessage)) || String(r.text).slice(0, 300);
const KEY = (lib.col.variable.find((v) => v.key === "Head1") || {}).value;
async function raw(path, rawBody, headers) {
  const h = { "Content-Type": "application/json", "Client-Id": "NDC-Core", ...headers };
  const t0 = Date.now(); let status = 0, text = "";
  try { const r = await fetch(lib.BASE + path, { method: "POST", headers: h, body: rawBody, signal: AbortSignal.timeout(120000) }); status = r.status; text = await r.text(); } catch (e) { text = String(e); }
  let json = null; try { json = JSON.parse(text); } catch (e) {}
  return { status, json, text, ms: Date.now() - t0 };
}
const withKey = { "x-api-key": KEY };
function pickSeats(sm, counts) {
  // returns { paxKey: { setSegmentsSeats: { seg: {cellCode, cellId} } } } for ADT/CHD pax
  const segs = Object.keys(sm.json.flightSegments), out = {}, used = {};
  const codeToId = {};
  for (const seg of segs) { codeToId[seg] = {}; for (const row of sm.json.seatMapDetails[seg].rows || []) for (const c of row.cells || []) if (c.cellDetails) codeToId[seg][c.cellDetails.cellCode] = c.cellDetails; }
  for (const [pk, p] of Object.entries(sm.json.passengersDetails)) {
    if (p.passengerTypeCode === "INF") continue;
    out[pk] = { setSegmentsSeats: {} };
    for (const seg of segs) {
      used[seg] = used[seg] || new Set();
      const avail = Object.values((p.passengersSeatMapAvailability || {})[seg] || {}).flat();
      const code = avail.slice(20).find((c) => !used[seg].has(c) && codeToId[seg][c] && !/infant/i.test(codeToId[seg][c].description || "") ) || avail.find((c) => !used[seg].has(c));
      used[seg].add(code);
      out[pk].setSegmentsSeats[seg] = { cellCode: code, cellId: codeToId[seg][code].cellID };
    }
  }
  return out;
}
// Runs Search -> FareConfirm -> AddPax -> SeatMap and returns state
async function prep({ pax = { ADT: 1 }, crit = [{ origin: "KHI", destination: "LHE", date: "2027-01-25" }], cs = "EGY", needHold = false, pick = 0 } = {}) {
  const a = cs === "EGY" ? A : mk(SUP, cs);
  const s = await a.search(crit, pax);
  if (!s.json || !s.json.offers || !s.json.offers.length) throw new Error("search " + s.status + " " + ctx(s));
  const offers = needHold ? s.json.offers.filter((o) => o.canBeHeld) : s.json.offers;
  const fc = await a.fareConfirm(s, offers[pick] || offers[0]);
  if (fc.status !== 200) throw new Error("fareConfirm " + fc.status + " " + ctx(fc));
  const ap = await a.addPax(fc, pax);
  if (ap.status !== 200) throw new Error("addPax " + ap.status + " " + ctx(ap));
  const sm = await a.seat(ap);
  return { a, cs, s, fc, ap, sm, pax };
}
function bookBody(st, seats, extra = {}) {
  return { fareConfirmResponseId: st.sm.json ? st.sm.json.responseId : st.ap.json.responseId, SelectedOfferId: st.sm.json ? st.sm.json.offerId : st.ap.json.offerId, supplier: SUP, credentialsSelector: st.cs, selectedBundles: [], PassengersSelectedAncillaries: {}, ...(seats ? { PassengersSelectedSeats: seats } : {}), ...extra };
}
async function book(st, { seats = true, extra = {}, path = "api/V2/FlightBooking/Book" } = {}) {
  const sel = seats === true ? pickSeats(st.sm) : seats;
  const body = bookBody(st, sel || null, extra);
  const r = await st.a.call("book", path, body);
  return { r, sel, body };
}
const voidBody = (b, over = {}) => ({ supplier: SUP, credentialsSelector: "EGY", surname: "Tester", pnr: b.pnr, gdsPNR: b.gdsPNR, bookingToken: b.bookingToken, ...over });
const doVoid = (b, over) => A.call("void", "api/V2/FlightBooking/Void", voidBody(b, over));
const retrieve = (b, over) => A.call("retrieve", "api/V2/FlightBooking/Retrieve", { supplier: SUP, credentialsSelector: "EGY", surname: "Tester", pnr: b.pnr, gdsPNR: b.gdsPNR, bookingToken: b.bookingToken, ...over });
module.exports = { A, SUP, sleep, ctx, raw, withKey, pickSeats, prep, book, bookBody, voidBody, doVoid, retrieve, save, body, lib, KEY };

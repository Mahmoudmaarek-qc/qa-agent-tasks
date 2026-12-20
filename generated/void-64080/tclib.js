// Helpers for executing VoidUnified_TestCases.csv on EgyptAir / STG 1. API key stays inside lib.js (never logged).
const fs = require("fs");
const lib = require("./lib");
const { call, LOG } = lib;
const { strip, findReq } = require("./flow");
const SC = { supplier: process.env.SUPPLIER || "EgyptAir", credentialsSelector: process.env.SELECTOR || "EGY" };
const OUT = process.env.OUT || "c:/Users/SH-24/Downloads/qa-agent/generated/void-tc-evidence";
fs.mkdirSync(OUT, { recursive: true });
const letters = (n = 7) => Array.from({ length: n }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 220) || (r.text || "").slice(0, 220);
const VC = (j) => (j && typeof j === "object" ? j.voidCapability : undefined);
const nowIso = () => new Date().toISOString();

// ---- search + fareconfirm ----
async function find({ ver = 2, route = ["CAI", "JED"], dates, pax = [{ passengerTypeCode: "ADT", count: 1 }], needHold = false, extra = {}, criteria } = {}) {
  const sp = ver === 2 ? "api/V2/FlightSearch/Search" : "api/FlightSearch/Search";
  for (const d of dates) {
    const body = { ...SC, searchCriteria: criteria || [{ origin: route[0], destination: route[1], date: d }], passengers: pax, ...extra };
    const s = await call(`v${ver} search ${d}`, sp, body);
    const offers = (s.json && s.json.offers) || [];
    if (s.status !== 200 || !offers.length) continue;
    for (let i = 0; i < Math.min(offers.length, 6); i++) {
      const o = offers[i];
      if (needHold && o.canBeHeld === false) continue;
      const fp = ver === 2 ? "api/V2/FlightSearch/FareConfirm" : "api/FlightSearch/FareConfirm";
      const fb = ver === 2 ? { ...SC, ResponseId: s.json.responseId, selectedOfferId: o.offerId } : { ...SC, searchResponseId: s.json.responseId, selectedOfferId: o.offerId };
      const fc = await call(`v${ver} fareconfirm #${i}`, fp, fb);
      if (fc.status !== 200) continue;
      return { s, fc, offer: o, date: d, ver };
    }
  }
  return null;
}

// ---- passengers ----
function v2Pax(types) {
  const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw));
  const tmpl = b.passengersList.PAX0;
  const list = {};
  types.forEach((t, i) => {
    const p = JSON.parse(JSON.stringify(tmpl)); const fn = letters();
    p.name.first = fn; p.name.last = "Tester"; p.name.middle = "";
    p.travelDocument.name = { first: fn, last: "Tester", middle: "" };
    const dob = t === "CHD" ? "2018-03-15T00:00:00.000Z" : t === "INF" ? "2026-03-01T00:00:00.000Z" : "1990-05-10T00:00:00.000Z";
    p.passengerTypeCode = t; if (t === "INF") p.parentPaxRefId = "PAX0"; p.birthDate = dob; p.travelDocument.birthDate = dob; p.travelDocument.documentNumber = "P" + (9300000 + Math.floor(Math.random() * 99999));
    list["PAX" + i] = p;
  });
  b.passengersList = list;
  for (const c of Object.values(b.contactsList)) { c.phone.countryDialingCode = "+90"; c.phone.phoneNumber = "5324817306"; }
  return b;
}
async function addPax(fc, types = ["ADT"]) {
  const b = v2Pax(types);
  Object.assign(b, SC, { responseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
  return call("v2 addpax", "api/v2/Passenger/AddPassengerDetails", b);
}
function v1Body(fc, types = ["ADT"], extra = {}) {
  const passengersList = {}; let i = 1;
  for (const t of types) {
    const fn = letters(); const dob = t === "CHD" ? "2018-03-15T00:00:00.000Z" : "1990-05-10T00:00:00.000Z";
    passengersList["Pax" + i] = { title: "1", name: { first: fn, middle: "", last: "Tester" }, nationality: "EG", residentCountry: "EG", birthDate: dob, gender: "1", passengerTypeCode: t, contactRefId: "1",
      travelDocument: { name: { first: fn, middle: "", last: "Tester" }, nationality: "EG", expirationDate: "2030-11-28T00:46:42.560Z", issuanceDate: "2025-01-01T00:00:00.000Z", documentNumber: "P" + (9400000 + Math.floor(Math.random() * 99999)), documentType: "passport", gender: "1", birthCountry: "EG", birthDate: dob, issuanceCountryCode: "EG" } };
    i++;
  }
  return { Supplier: SC.supplier, CredentialsSelector: SC.credentialsSelector, fareConfirmResponseId: fc.json.responseId, selectedOfferId: fc.json.selectedOffer.offerId, selectedBundles: [], passengersList,
    contactsList: { "1": { Email: "qa.tester@example.com", phone: { type: "Personal", countryDialingCode: "+90", phoneNumber: "5324817306" }, Address: { Line1: "Test Street", Line2: "Test Street", City: "Cairo", CountryCode: "EG" } } }, ...extra };
}

// ---- bundles (suppliers whose offers need a selected bundle per journey, e.g. FlyNas, Flyadeal) ----
async function bundlesFor(ctxp) {
  const so = ctxp.fc && ctxp.fc.json && ctxp.fc.json.selectedOffer;
  if (!((ctxp.offer && ctxp.offer.haveBundles) || (so && so.haveBundles))) return [];
  const r = ctxp.ver === 2
    ? await call("get bundles v2", "api/v2/Bundles/GetOfferBundles", { ...SC, responseId: ctxp.fc.json.responseId, selectedOfferId: so.offerId })
    : await call("get bundles", "api/Bundles/GetOfferBundles", { ...SC, fareConfirmResponseId: ctxp.fc.json.responseId, selectedOfferId: so.offerId });
  if (r.status !== 200 || !r.json || !r.json.offerJourneys) return [];
  return Object.entries(r.json.offerJourneys).map(([k, jv]) => ({ journeyKey: k.split("&")[0], selectedBundleCode: r.json.bundleChoices[jv.bundleReferences[0]].bundleCode }));
}

// ---- booking calls ----
const ref = (j) => ({ ...SC, pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken });
async function book(ctxp, { types = ["ADT"], extra = {} } = {}) {
  const sb = await bundlesFor(ctxp);
  if (ctxp.ver === 2) {
    const ap = await addPax(ctxp.fc, types); if (ap.status !== 200) return { fail: "addpax " + ap.status + " " + ctx(ap) };
    const r = await call("v2 book", "api/V2/FlightBooking/Book", { fareConfirmResponseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, ...SC, selectedBundles: sb, PassengersSelectedAncillaries: {}, ...extra });
    return { r, ap };
  }
  const r = await call("v1 book", "api/FlightBooking/Book", v1Body(ctxp.fc, types, { selectedBundles: sb, ...extra }));
  return { r };
}
async function hold(ctxp, { types = ["ADT"] } = {}) {
  if (ctxp.ver === 2) {
    const ap = await addPax(ctxp.fc, types); if (ap.status !== 200) return { fail: "addpax " + ap.status + " " + ctx(ap) };
    const r = await call("v2 hold", "api/V2/FlightBooking/Hold", { fareConfirmResponseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, ...SC, selectedBundles: [], PassengersSelectedAncillaries: {} });
    return { r, ap };
  }
  const b = v1Body(ctxp.fc, types); delete b.contactsList.x;
  const r = await call("v1 hold", "api/FlightBooking/Hold", b);
  return { r };
}
const retrieve = (ver, j, extra = {}) => call(`v${ver} retrieve`, ver === 2 ? "api/V2/FlightBooking/Retrieve" : "api/FlightBooking/RetrieveBooking", { ...ref(j), SurName: "Tester", ...extra });
const reprice = (ver, j) => call(`v${ver} pnrreprice`, ver === 2 ? "api/V2/FlightBooking/PnrReprice" : "api/FlightBooking/PnrReprice", ver === 2 ? { ...SC, pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken } : ref(j));
const bah = (ver, j) => call(`v${ver} bookafterhold`, ver === 2 ? "api/V2/FlightBooking/BookAfterHold" : "api/FlightBooking/BookAfterHold", ref(j));
const voidIt = (ver, j, extra = {}) => call(`v${ver} void`, ver === 2 ? "api/V2/FlightBooking/Void" : "api/FlightBooking/Void", { ...SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken, voidTickets: [], ...extra });
const cancel = (ver, j) => call(`v${ver} cancelafterhold`, ver === 2 ? "api/V2/FlightBooking/CancelAfterHold" : "api/FlightBooking/CancelAfterHold", { ...SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken });
const brief = (r) => (r ? { status: r.status, ms: r.ms, voidCapability: r.json && r.json.voidCapability !== undefined ? r.json.voidCapability : "(absent)", err: r.status === 200 ? "" : ctx(r), pnr: r.json && r.json.pnr, tickets: r.json && r.json.tickets } : null);
const strip2 = (o) => { const c = JSON.parse(JSON.stringify(o || {})); for (const k of Object.keys(c)) if (/^original/i.test(k)) delete c[k]; return c; };

function saveGroup(name, data) {
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify(data, null, 2));
  // redacted per-call log of this group's http traffic (supplier XML dropped)
  fs.writeFileSync(`${OUT}/${name}-calls.json`, JSON.stringify(LOG.map((e) => ({ ...e, response: e.response && typeof e.response === "object" ? strip2(e.response) : e.response })), null, 1));
}
module.exports = { SC, call, LOG, find, addPax, v1Body, book, hold, retrieve, reprice, bah, voidIt, cancel, brief, ctx, VC, saveGroup, strip2, letters, OUT, nowIso, ref };

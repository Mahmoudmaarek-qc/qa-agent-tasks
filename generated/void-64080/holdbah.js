// Hold -> BookAfterHold per supplier on STG 1 (or BASE env). Evidence saved per supplier (API key redacted by lib.save).
const fs = require("fs");
const lib = require("./lib");
const { call, LOG } = lib;
const { strip, findReq } = require("./flow");

const CFG = [
  { sup: "AirCairo", sel: "EGY", route: ["CAI", "JED"], date: "2027-01-15" },
  { sup: "AirIndia", sel: "EGY", route: ["BOM", "DEL"], date: "2027-01-15" },
  { sup: "Amadeus", sel: "EGY", route: ["CAI", "JED"], date: "2027-01-15" },
  { sup: "AmadeusNDC", sel: "EGY", route: ["CAI", "JED"], date: "2026-12-29" },
  { sup: "EgyptAir", sel: "EGY", route: ["CAI", "JED"], date: "2027-01-15" },
  { sup: "FlyNas", sel: "EGY", route: ["CAI", "JED"], date: "2026-12-29", numKey: true },
  { sup: "Flyadeal", sel: "EGY", route: ["RUH", "JED"], date: "2027-01-15", alt: [["JED", "RUH"], ["CAI", "JED"]], numKey: true },
  { sup: "GulfAir", sel: "KSA", route: ["CAI", "BAH"], date: "2027-01-15" },
  { sup: "SpiceJet", sel: "EGY", route: ["BOM", "DEL"], date: "2027-01-15", numKey: true },
  { sup: "TKConnect", sel: "EGY", route: ["CAI", "IST"], date: "2027-01-15" },
  { sup: "TravelportNDC", sel: "EGY", route: ["CAI", "JED"], date: "2027-01-15", emptyAddr: true },
];
if (process.env.OVR) { const o = JSON.parse(process.env.OVR); for (const c of CFG) if (o[c.sup]) Object.assign(c, o[c.sup]); }
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const letters = () => Array.from({ length: 7 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
const ctx = (r) => ((r.json && (r.json.Context || r.json.context)) || []).map((c) => c.Value || c.value).join(" | ").replace(/\s+/g, " ").slice(0, 200) || (r.text || "").slice(0, 200);

async function one(c) {
  const SC = { supplier: c.sup, credentialsSelector: c.sel };
  const res = { supplier: c.sup, selector: c.sel, steps: [], hold: null, bah: null };
  const routes = [c.route, ...(c.alt || [])];
  let s = null, used = null;
  for (const rt of routes) {
    s = await call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: rt[0], destination: rt[1], date: c.date }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
    if (s.status === 200 && (s.json.offers || []).length) { used = rt; break; }
  }
  if (!used) { res.error = `no offers (search HTTP ${s && s.status})`; return res; }
  res.route = used.join("-");
  let tries = 0;
  for (let i = 0; i < s.json.offers.length && tries < 3; i++) {
    const o = s.json.offers[i];
    if (o.canBeHeld === false && !process.env.FORCE) continue;
    tries++;
    if (process.env.FORCE) res.forced = true;
    if (process.env.FORCE && tries > 1) break;
    const fc = await call(`fareconfirm#${i}`, "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: o.offerId });
    if (fc.status !== 200) continue;
    let selB = [];
    if (fc.json.selectedOffer && fc.json.selectedOffer.haveBundles) {
      const bun = await call("bundles", "api/bundles/GetOfferBundles", { ...SC, fareConfirmResponseId: fc.json.responseId, selectedOfferId: fc.json.selectedOffer.offerId });
      if (bun.status === 200) selB = Object.entries(bun.json.offerJourneys).map(([k, v]) => ({ journeyKey: k.split("&")[0], selectedBundleCode: bun.json.bundleChoices[v.bundleReferences[0]].bundleCode }));
    }
    const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw));
    const t = b.passengersList.PAX0; const fn = letters();
    t.name.first = fn; t.name.last = "Tester"; t.travelDocument.name.first = fn; t.travelDocument.name.last = "Tester";
    t.birthDate = t.travelDocument.birthDate = "1990-05-10T00:00:00.000Z"; t.travelDocument.documentNumber = "P" + (9200000 + Math.floor(Math.random() * 99999));
    b.passengersList = c.numKey ? { "0": t } : { PAX0: t };
    for (const ct of Object.values(b.contactsList)) { ct.phone.countryDialingCode = "+90"; ct.phone.phoneNumber = "5324817306"; if (c.emptyAddr) ct.address = { line1: "", line2: "", city: "", countryCode: "" }; }
    Object.assign(b, SC, { responseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
    const ap = await call("addpax", "api/v2/Passenger/AddPassengerDetails", b);
    if (ap.status !== 200) { res.steps.push(`offer ${i}: AddPassengerDetails HTTP ${ap.status} ${ctx(ap)}`); continue; }
    const hold = await call("hold", "api/V2/FlightBooking/Hold", { fareConfirmResponseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, ...SC, selectedBundles: selB, PassengersSelectedAncillaries: {} });
    res.hold = { status: hold.status, ms: hold.ms, voidCapability: hold.json ? hold.json.voidCapability : undefined, pnr: hold.json && hold.json.pnr, gdsPNR: hold.json && hold.json.gdsPNR, holdExpiration: hold.json && (hold.json.holdExpirationDate || hold.json.holdExpiration), error: hold.status === 200 ? "" : ctx(hold), name: fn };
    if (hold.status !== 200) { res.steps.push(`offer ${i}: Hold HTTP ${hold.status} ${ctx(hold)}`); continue; }
    const ref = { ...SC, pnr: hold.json.pnr, gdsPNR: hold.json.gdsPNR || "", bookingToken: hold.json.bookingToken };
    const bah = await call("bookafterhold", "api/V2/FlightBooking/BookAfterHold", ref);
    res.bah = { status: bah.status, ms: bah.ms, voidCapability: bah.json ? bah.json.voidCapability : undefined, pnr: bah.json && bah.json.pnr, tickets: bah.json && bah.json.tickets, error: bah.status === 200 ? "" : ctx(bah) };
    if (bah.status !== 200 && /SurName|Surname/i.test(res.bah.error)) {
      const bah2 = await call("bookafterhold-surname", "api/V2/FlightBooking/BookAfterHold", { ...ref, SurName: "Tester" });
      res.bah = { status: bah2.status, ms: bah2.ms, voidCapability: bah2.json ? bah2.json.voidCapability : undefined, pnr: bah2.json && bah2.json.pnr, tickets: bah2.json && bah2.json.tickets, error: bah2.status === 200 ? "" : ctx(bah2), note: "retried with SurName" };
    }
    break;
  }
  return res;
}

(async () => {
  const out = [];
  for (const c of CFG) {
    if (only && !only.includes(c.sup)) continue;
    const start = LOG.length;
    const r = await one(c);
    const mine = LOG.slice(start);
    fs.mkdirSync("hb", { recursive: true });
    fs.writeFileSync(`hb/hb-${c.sup}${process.env.TAG || ""}.json`, lib.redactJson ? lib.redactJson(mine) : JSON.stringify(mine, null, 2));
    out.push(r);
    console.log(c.sup, r.route || "", "HOLD", r.hold ? `${r.hold.status} void=${r.hold.voidCapability}` : (r.error || "none"), "| BAH", r.bah ? `${r.bah.status} void=${r.bah.voidCapability}` : "-", r.hold && r.hold.error ? " holdErr=" + r.hold.error.slice(0, 80) : "", r.bah && r.bah.error ? " bahErr=" + r.bah.error.slice(0, 80) : "");
  }
  fs.writeFileSync(`hb/summary${process.env.TAG || ""}.json`, JSON.stringify(out, null, 2));
})();

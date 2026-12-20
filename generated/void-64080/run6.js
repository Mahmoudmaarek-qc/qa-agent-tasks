const fs = require("fs");
const { call, save } = require("./lib");
const core = require("C:/Users/SH-24/Downloads/NDC Integrations_Ancillary_Flow - Core.postman_collection.json");
const { strip } = require("./flow");
const findReq = (n) => { let r; (function w(i) { for (const x of i) { if (x.item) w(x.item); else if (x.name === n) r = x; } })(core.item); return r; };
const SC = { supplier: process.env.SUP, credentialsSelector: process.argv[2] ?? "EGY" };
const date = process.argv[3] || "2026-12-29";
const find = (o, k, p = "$") => { const out = []; (function w(x, path) { if (x && typeof x === "object") for (const [kk, v] of Object.entries(x)) { if (kk.toLowerCase() === k.toLowerCase()) out.push({ path: path + "." + kk, value: v }); w(v, path + "." + kk); } })(o, p); return out; };
(async () => {
  const s = await call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: process.env.ORG || "CAI", destination: process.env.DST, date }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  console.log("search", s.status, (s.json && s.json.offers || []).length, s.status !== 200 ? s.text.slice(0, 300) : "");
  if (s.status !== 200) return save("log-" + process.env.SUP + (process.env.TAG || "") + ".json");
  let done = false;
  for (let i = 0; i < 1 && !done; i++) {
    const fc = await call("fareconfirm#" + i, "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: s.json.offers[i].offerId });
    console.log("fareconfirm", i, fc.status); if (fc.status !== 200) continue;
    const b = JSON.parse(strip(findReq("CI_AddPassenger").request.body.raw));
    const t = b.passengersList.PAX0; b.passengersList = process.env.NUMKEY ? { "0": t } : { PAX0: t }; t.name.first = process.env.FN || "Alpha"; t.name.last = "Tester"; t.travelDocument.name.first = process.env.FN || "Alpha"; t.travelDocument.name.last = "Tester";
    t.birthDate = "1990-05-10T00:00:00.000Z"; t.travelDocument.birthDate = t.birthDate; t.travelDocument.documentNumber = "P" + (9100000 + Math.floor(Math.random() * 99999));
    for (const c of Object.values(b.contactsList)) { c.phone.countryDialingCode = process.env.CC || c.phone.countryDialingCode; if (process.env.EMPTYADDR) c.address = { line1: "", line2: "", city: "", countryCode: "" }; c.phone.phoneNumber = process.env.PH || "501234567"; } Object.assign(b, SC, { responseId: fc.json.responseId, SelectedOfferId: fc.json.selectedOffer.offerId });
    const bun = await call("bundles", "api/bundles/GetOfferBundles", { ...SC, fareConfirmResponseId: fc.json.responseId, selectedOfferId: fc.json.selectedOffer.offerId }); const selB = bun.status === 200 ? Object.entries(bun.json.offerJourneys).map(([k, v]) => ({ journeyKey: process.env.KM === "prefix" ? k.split("&")[0] : process.env.KM === "full" ? k : k.split("&").pop(), selectedBundleCode: bun.json.bundleChoices[v.bundleReferences[+(process.env.BI||0)]].bundleCode })) : []; console.log("bundles", bun.status, JSON.stringify(selB).slice(0,200));
    const ap = await call("addpax", "api/v2/Passenger/AddPassengerDetails", b);
    console.log("addpax", ap.status, ap.status !== 200 ? ap.text.slice(0, 400) : ""); if (ap.status !== 200) continue;
    const bk = await call("book", "api/V2/FlightBooking/Book", { fareConfirmResponseId: ap.json.responseId, SelectedOfferId: ap.json.offerId, ...SC, selectedBundles: selB, PassengersSelectedAncillaries: {} });
    console.log("book", bk.status, bk.status !== 200 ? bk.text.slice(0, 500) : "pnr=" + bk.json.pnr + " gds=" + bk.json.gdsPNR, "voidCapability:", JSON.stringify(find(bk.json, "voidCapability")));
    if (bk.status !== 200) continue;
    done = true;
    const rt = await call("retrieve", "api/V2/FlightBooking/Retrieve", { ...SC, pnr: bk.json.pnr, gdsPNR: bk.json.gdsPNR, bookingToken: bk.json.bookingToken, SurName: "Tester" });
    console.log("retrieve", rt.status, "voidCapability:", JSON.stringify(find(rt.json, "voidCapability")));
  }
  save("log-" + process.env.SUP + (process.env.TAG || "") + ".json");
})();

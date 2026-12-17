const lib = require("../verify-83722/lib");
const { save, LOG } = lib;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function call(name, path, body) {
  let r;
  for (let i = 0; i < 6; i++) {
    r = await lib.call(name + (i ? "#retry" + i : ""), path, body);
    if (![502, 503, 504, 0].includes(r.status)) return r;
    await sleep(25000);
  }
  return r;
}
const { paxBody } = require("../verify-83722/flow");
const fs = require("fs");
const trunc = (v, n = 60) => JSON.stringify(v, (k, x) => (typeof x === "string" && x.length > n ? x.slice(0, 40) + "…<" + x.length + ">" : x));
function mk(sup, cs) {
  const SC = { supplier: sup, credentialsSelector: cs };
  const A = {
    SC, call, LOG,
    search: (crit, pax) => call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: crit, passengers: Object.entries(pax).map(([t, n]) => ({ passengerTypeCode: t, count: n })) }),
    fareConfirm: (s, offer) => call("fareConfirm", "api/V2/FlightSearch/FareConfirm", { ...SC, ResponseId: s.json.responseId, selectedOfferId: offer.offerId }),
    addPax: (fc, counts, tweak) => { const b = { ...paxBody(fc.json.responseId, fc.json.selectedOffer.offerId, counts), credentialsSelector: cs, supplier: sup }; if (tweak) tweak(b); return call("addPassenger", "api/v2/Passenger/AddPassengerDetails", b); },
    getAnc: (ap) => call("getAncillary", "api/V2/Ancillary/GetAncillary", { ...SC, selectedOfferId: ap.json.offerId, responseId: ap.json.responseId, selectedBundles: [] }),
    seat: (x) => call("seatMap", "api/v2/SeatMap/Seat", { ...SC, responseId: x.json.responseId, selectedOfferId: x.json.offerId }),
    hold: (x, extra = {}) => call("hold", "api/V2/FlightBooking/Hold", { fareConfirmResponseId: x.json.responseId, SelectedOfferId: x.json.offerId, supplier: sup, credentialsSelector: cs, selectedBundles: [], PassengersSelectedAncillaries: {}, ...extra }),
    retrieve: (h) => call("retrieve", "api/V2/FlightBooking/Retrieve", { ...SC, pnr: h.json.pnr, gdsPNR: h.json.gdsPNR, bookingToken: h.json.bookingToken }),
    cancel: (h, sn = "Tester") => call("cancelAfterHold", "api/V2/FlightBooking/CancelAfterHold", { ...SC, surname: sn, pnr: h.json.pnr }),
  };
  return A;
}
const body = (r) => (r.json !== null ? r.json : String(r.text).slice(0, 600));
module.exports = { mk, save, LOG, trunc, body, fs };

const { mk, save, body } = require("./h");
const A = mk("AirBlue", process.env.CS || "EGY");
(async () => {
  const s = await A.search([{ origin: "KHI", destination: "LHE", date: "2027-01-25" }], { ADT: 1 });
  console.log("search", s.status, s.json && s.json.offers && s.json.offers.length);
  if (!s.json || !s.json.offers) { console.log(JSON.stringify(body(s)).slice(0, 400)); return; }
  const offer = s.json.offers[0];
  console.log("offer keys", Object.keys(offer).join(","), "canBeHeld", offer.canBeHeld);
  const fc = await A.fareConfirm(s, offer); console.log("fc", fc.status);
  if (fc.status !== 200) { console.log(JSON.stringify(body(fc)).slice(0, 400)); return; }
  const ap = await A.addPax(fc, { ADT: 1 }); console.log("addPax", ap.status);
  if (ap.status !== 200) { console.log(JSON.stringify(body(ap)).slice(0, 400)); return; }
  const sm = await A.seat(ap); console.log("seat", sm.status);
  console.log(JSON.stringify(body(sm), (k, v) => (typeof v === "string" && v.length > 60 ? v.slice(0, 50) + "…" : v)).slice(0, 3500));
  save("generated/batch/log83675-pilot.json");
})();

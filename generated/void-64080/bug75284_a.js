// Bug 75284 repro step A: TKConnect/EGY on STG1 (V2 used as V3): search CAI-IST, pick TK695, fareconfirm, addpax, getancillary -> inspect seat/meal structure
const fs = require("fs");
const lib = require("./lib");
const { strip, findReq } = require("./flow");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
fs.mkdirSync(OUT, { recursive: true });
const letters = (n = 7) => Array.from({ length: n }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
const shape = (o, d = 0) => (o && typeof o === "object" ? (Array.isArray(o) ? `[${o.length}]` + (o.length && d < 4 ? shape(o[0], d + 1) : "") : d > 3 ? "{...}" : "{" + Object.keys(o).slice(0, 25).map((k) => k + ":" + shape(o[k], d + 1)).join(",") + "}") : typeof o);
(async () => {
  const s = await lib.call("search", "api/V2/FlightSearch/Search", { ...SC, searchCriteria: [{ origin: "CAI", destination: "IST", date: "2026-12-16T00:00:00" }], passengers: [{ passengerTypeCode: "ADT", count: 1 }] });
  const offers = (s.json && s.json.offers) || [];
  console.log("search", s.status, "offers", offers.length);
  if (!offers.length) { console.log(JSON.stringify(s.json || s.text).slice(0, 500)); }
  const sum = offers.slice(0, 40).map((o, i) => i + ":" + o.offerId.slice(0, 6) + ":" + JSON.stringify(o.journeys || o.segments || o).match(/TK[^"]{0,12}/g)?.slice(0, 2).join("/"));
  console.log(sum.join("\n"));
  fs.writeFileSync(OUT + "/a-search.json", JSON.stringify(s.json, null, 1));
  const o0 = offers[0]; if (o0) console.log("offer shape", shape(o0).slice(0, 1200));
})();

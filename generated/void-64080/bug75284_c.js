// Bug 75284 step C: SeatMap for the ancillary offer
const fs = require("fs");
const lib = require("./lib");
const SC = { supplier: "TKConnect", credentialsSelector: "EGY" };
const OUT = "c:/Users/SH-24/Downloads/qa-agent/generated/bug-75284";
const shape = (o, d = 0) => (o && typeof o === "object" ? (Array.isArray(o) ? `[${o.length}]` + (o.length && d < 7 ? shape(o[0], d + 1) : "") : d > 6 ? "{...}" : "{" + Object.keys(o).slice(0, 30).map((k) => k + ":" + shape(o[k], d + 1)).join(",") + "}") : typeof o);
(async () => {
  const st = JSON.parse(fs.readFileSync(OUT + "/b-state.json", "utf8"));
  const r = await lib.call("seatmap", "api/v2/SeatMap/Seat", { ...SC, responseId: st.ancResponseId, selectedOfferId: st.ancOfferId });
  console.log("seatmap", r.status, r.ms + "ms");
  fs.writeFileSync(OUT + "/c-seatmap.json", JSON.stringify(r.json || r.text, null, 1));
  console.log(shape(r.json).slice(0, 3500));
  if (r.status !== 200) console.log(JSON.stringify(r.json || r.text).slice(0, 500));
})();

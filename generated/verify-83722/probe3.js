const { upToAncillary, call, SC, save } = require("./flow");
(async () => {
  const r = await upToAncillary({ ADT: 1 }); const g = r.ga.json;
  const sm = await call("seatmap", "api/v2/SeatMap/Seat", { ...SC, responseId: g.responseId, selectedOfferId: g.offerId });
  console.log("seatmap", sm.status, JSON.stringify(sm.json || sm.text).slice(0, 1800));
  save("generated/verify-83722/probe3.json");
})();

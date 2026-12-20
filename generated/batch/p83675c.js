const F = require("./f83675");
(async () => {
  const st = await F.prep();
  console.log("seatmap", st.sm.status);
  const { r, sel } = await F.book(st);
  console.log("book", r.status, JSON.stringify(sel));
  console.log(JSON.stringify(r.json, (k, v) => (typeof v === "string" && v.length > 70 ? v.slice(0, 50) + "…" : v), 1).slice(0, 3500));
  if (r.status === 200) {
    const rt = await F.retrieve(r.json); console.log("retrieve", rt.status, JSON.stringify(rt.json, (k, v) => (typeof v === "string" && v.length > 70 ? v.slice(0, 50) + "…" : v)).slice(0, 3000));
  }
  F.save("generated/batch/log83675-pilot2.json");
  require("fs").writeFileSync("generated/batch/pilot-booking.json", JSON.stringify(r.json));
})();

const { upToAncillary, save } = require("./flow");
(async () => {
  try {
    const r = await upToAncillary({ ADT: 1 });
    const g = r.ga.json;
    console.log("GA keys:", Object.keys(g).join(","));
    console.log("journeys:", JSON.stringify(g.journeys).slice(0, 800));
    console.log("segments:", Object.keys(g.flightSegments).join(","));
    const pk = Object.keys(g).filter((k) => /anc|pass/i.test(k)); console.log("anc-ish keys:", pk.join(","));
    for (const k of pk) console.log(k, JSON.stringify(g[k]).slice(0, 1500));
  } catch (e) { console.log("ERR", e.message); }
  save("generated/verify-83722/probe2.json");
})();

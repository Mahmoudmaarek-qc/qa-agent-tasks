// Group 2: Void lifecycle V2 and V1 (CAPCHECK-03, BIZ-01, INT-01, BIZ-06, FLOW-V1-03/V2-27), stability retrieves (VAL-11 part 1)
const fs = require("fs");
const T = require("./tclib");
const G1 = JSON.parse(fs.readFileSync(T.OUT + "/g1.json", "utf8"));
const bk = (ver, n) => G1.books.find((b) => b.ver === ver && b.n === n);
(async () => {
  const G = {};
  for (const ver of [2, 1]) {
    const b = bk(ver, 0); const j = b.ref;
    const pre = await T.retrieve(ver, j);
    const v = await T.voidIt(ver, j);
    const post = await T.retrieve(ver, j);
    const v2 = await T.voidIt(ver, j);
    G["v" + ver] = { pnr: j.pnr, preRetrieve: T.brief(pre), void: { ...T.brief(v), body: T.strip2(v.json || v.text) }, postRetrieve: { ...T.brief(post), bookingStatus: post.json && post.json.bookingStatus, tickets: post.json && post.json.tickets }, voidAgain: { ...T.brief(v2), body: T.strip2(v2.json || v2.text) } };
    console.log("v" + ver, "pre", pre.status, T.VC(pre.json), "| void", v.status, JSON.stringify(T.strip2(v.json || v.text)).slice(0, 200), "| post", post.status, T.VC(post.json), post.json && post.json.bookingStatus, "| void again", v2.status, T.ctx(v2));
  }
  // VAL-11 part 1: 5 retrieves within a minute on V2 booking n=1 and V1 booking n=1
  for (const ver of [2, 1]) {
    const j = bk(ver, 1).ref; const vals = []; const t0 = Date.now();
    for (let i = 0; i < 5; i++) { const r = await T.retrieve(ver, j); vals.push(r.status === 200 ? T.VC(r.json) ?? "(absent)" : "HTTP " + r.status); }
    G["stab" + ver] = { pnr: j.pnr, values: vals, seconds: Math.round((Date.now() - t0) / 1000), at: T.nowIso() };
    console.log("stability v" + ver, JSON.stringify(vals), G["stab" + ver].seconds + "s");
  }
  T.saveGroup("g2", G);
})();

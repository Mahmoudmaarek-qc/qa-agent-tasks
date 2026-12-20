// TC-18 rerun with parentPaxRefId on the infant. Bangla: Book. Tarco: Hold (Book is blocked by "Credit limit reached").
const T = require("../void-64080/tclib");
const [O, D] = (process.env.ROUTE).split("-");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const pax = [{ passengerTypeCode: "ADT", count: 1 }, { passengerTypeCode: "CHD", count: 1 }, { passengerTypeCode: "INF", count: 1 }];
(async () => {
  const hold = process.env.MODE === "hold";
  const c = await T.find({ ver: 2, route: [O, D], dates: [day(21), day(28)], pax, needHold: hold });
  if (!c) { console.log(JSON.stringify({ fail: "no offers for 1 ADT + 1 CHD + 1 INF" })); return; }
  const b = hold ? await T.hold(c, { types: ["ADT", "CHD", "INF"] }) : await T.book(c, { types: ["ADT", "CHD", "INF"] });
  if (b.fail || b.r.status !== 200) { console.log(JSON.stringify({ fail: b.fail || T.ctx(b.r) })); return; }
  const j = b.r.json; const rt = await T.retrieve(2, j);
  const out = { mode: hold ? "Hold" : "Book", pnr: j.pnr, flag: j.voidCapability, retrieveFlag: rt.json && rt.json.voidCapability };
  if (hold) out.cancel = (await T.cancel(2, j)).status; else { const v = await T.voidIt(2, j); out.void = v.status; if (v.status !== 200) out.cancel = (await T.cancel(2, j)).status; }
  console.log(JSON.stringify(out));
})();

const T = require("../void-64080/tclib");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
(async () => {
  const c = await T.find({ ver: 2, route: ["RUH", "JED"], dates: [day(21)] });
  const b = await T.book(c);
  if (b.fail) return console.log("FAIL", b.fail);
  console.log("book", b.r.status, JSON.stringify(T.brief(b.r)));
})();

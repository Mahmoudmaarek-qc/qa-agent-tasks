const F = require("./f83675");
(async () => {
  for (const cs of ["EGY", "UAE"]) {
    try {
      const st = await F.prep({ cs, needHold: false });
      const sel = F.pickSeats(st.sm);
      const hb = F.bookBody(st, sel);
      const h = await st.a.call("hold", "api/V2/FlightBooking/Hold", hb);
      console.log(cs, "hold", h.status, h.status === 200 ? JSON.stringify(h.json).slice(0, 400) : F.ctx(h));
      const b = await F.book(st);
      console.log(cs, "book", b.r.status, b.r.status === 200 ? JSON.stringify(b.r.json).slice(0, 400) : F.ctx(b.r));
      if (h.status === 200) require("fs").writeFileSync("generated/batch/hold-" + cs + ".json", JSON.stringify(h.json));
    } catch (e) { console.log(cs, "ERR", String(e).slice(0, 300)); }
  }
  F.save("generated/batch/log83675-probe2.json");
})();

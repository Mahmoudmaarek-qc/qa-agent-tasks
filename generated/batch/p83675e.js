const F = require("./f83675");
const fs = require("fs");
(async () => {
  // clean up the two probe holds first
  for (const cs of ["EGY", "UAE"]) {
    const h = JSON.parse(fs.readFileSync("generated/batch/hold-" + cs + ".json", "utf8"));
    const a = require("./h").mk("AirBlue", cs);
    const c = await a.call("cancelAfterHold", "api/V2/FlightBooking/CancelAfterHold", { supplier: "AirBlue", credentialsSelector: cs, surname: "Tester", pnr: h.pnr });
    console.log("cancel", cs, h.pnr, c.status, c.status === 200 ? JSON.stringify(c.json).slice(0, 200) : F.ctx(c));
  }
  const st = await F.prep({ cs: "UAE" });
  const b = await F.book(st);
  console.log("UAE book", b.r.status, b.r.status === 200 ? JSON.stringify(b.r.json).slice(0, 600) : F.ctx(b.r));
  if (b.r.status === 200) fs.writeFileSync("generated/batch/pilot-booking-UAE.json", JSON.stringify(b.r.json));
  F.save("generated/batch/log83675-probe3.json");
})();

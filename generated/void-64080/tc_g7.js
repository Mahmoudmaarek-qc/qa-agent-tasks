// Group 7: redo SEC-01/02/03/04 on a fresh booking (g6 SEC-03 was confounded: its booking had been voided by the lower-case client-id Void call)
const T = require("./tclib");
const G = {};
const disclosed = (r) => { const j = r.json || {}; return { hasPnr: !!j.pnr, hasPassengers: !!(j.passengersList && Object.keys(j.passengersList).length), hasContacts: !!j.contacts, hasTickets: !!j.tickets, voidCapability: j.voidCapability }; };
(async () => {
  const c = await T.find({ ver: 2, dates: ["2027-01-20", "2027-01-15"] });
  // SEC-04 happens here: Book with a client-supplied voidCapability value
  const b = await T.book(c, { extra: { voidCapability: "VoidNotAllowed" } });
  if (b.fail || b.r.status !== 200) { console.log("book failed", b.fail || T.ctx(b.r)); return; }
  const j = b.r.json; const ref = T.ref(j);
  G.sec04 = { sent: "voidCapability: VoidNotAllowed (extra field in Book body)", status: b.r.status, voidCapabilityReturned: b.r.json.voidCapability, pnr: j.pnr };
  console.log("SEC-04 book with extra field ->", b.r.json.voidCapability);
  const rbody = { ...ref, SurName: "Tester" };
  G.sec01 = []; G.sec02 = [];
  for (const [label, mod] of [["valid headers (control)", () => {}], ["no x-api-key", (h) => delete h["x-api-key"]], ["invalid x-api-key", (h) => (h["x-api-key"] = "invalid-key-value")]]) {
    const r = await T.call("sec01 retrieve " + label, "api/V2/FlightBooking/Retrieve", rbody, "POST", mod);
    G.sec01.push({ case: label, status: r.status, ...disclosed(r) }); console.log("SEC-01 Retrieve", label, r.status, JSON.stringify(disclosed(r)));
  }
  for (const [label, mod] of [["no Client-Id", (h) => delete h["Client-Id"]], ["invalid Client-Id", (h) => (h["Client-Id"] = "NOT-A-CLIENT")]]) {
    const r = await T.call("sec02 retrieve " + label, "api/V2/FlightBooking/Retrieve", rbody, "POST", mod);
    G.sec02.push({ case: label, status: r.status, ...disclosed(r) }); console.log("SEC-02 Retrieve", label, r.status, JSON.stringify(disclosed(r)));
  }
  // same checks on the V1 Retrieve endpoint (booking from g1 V1 n=1 is still open)
  const g1 = require("fs").existsSync(T.OUT + "/g1.json") ? JSON.parse(require("fs").readFileSync(T.OUT + "/g1.json", "utf8")) : null;
  G.sec01v1 = [];
  if (g1) { const v1 = g1.books.find((x) => x.ver === 1 && x.n === 1).ref;
    for (const [label, mod] of [["no x-api-key", (h) => delete h["x-api-key"]], ["no Client-Id", (h) => delete h["Client-Id"]]]) {
      const r = await T.call("sec01 v1 retrieve " + label, "api/FlightBooking/RetrieveBooking", { ...T.ref(v1), SurName: "Tester" }, "POST", mod);
      G.sec01v1.push({ case: label, status: r.status, ...disclosed(r) }); console.log("SEC V1 Retrieve", label, r.status, JSON.stringify(disclosed(r)));
    } }
  // SEC-03: other selectors of the same supplier, then original booking afterwards
  G.sec03 = [];
  for (const sel of ["KSA", "UAE"]) for (const [ep, path, body] of [["Retrieve", "api/V2/FlightBooking/Retrieve", rbody], ["Void", "api/V2/FlightBooking/Void", { ...T.SC, surname: "Tester", pnr: j.pnr, gdsPNR: j.gdsPNR || "", bookingToken: j.bookingToken, voidTickets: [] }]]) {
    const r = await T.call(`sec03 ${ep} ${sel}`, path, { ...body, credentialsSelector: sel });
    G.sec03.push({ endpoint: ep, selector: sel, status: r.status, errorCode: r.json && (r.json.ErrorCode || r.json.errorCode), message: T.ctx(r), disclosed: !!(r.json && r.json.pnr) });
    console.log("SEC-03", ep, sel, r.status, T.ctx(r).slice(0, 100));
  }
  const after = await T.retrieve(2, j); G.sec03.push({ check: "original booking afterwards", status: after.status, voidCapability: T.VC(after.json), tickets: after.json && after.json.tickets });
  console.log("original booking after SEC-03:", after.status, T.VC(after.json), JSON.stringify(after.json && after.json.tickets));
  G.booking = { pnr: j.pnr, ref };
  T.saveGroup("g7", G);
})();

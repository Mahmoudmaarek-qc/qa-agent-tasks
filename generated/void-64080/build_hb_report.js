const fs = require("fs");
const col = JSON.parse(fs.readFileSync("../../collections/NDC Integrations Caching - V2- Ancillaries.postman_collection", "utf8"));
const K = col.variable.find((v) => v.key === "Head1").value;
const R = (s) => s.split(K).join("<REDACTED>");
const S = (f) => JSON.parse(fs.readFileSync(`hb/${f}`, "utf8"));
const pick = (file, sup) => S(file).find((x) => x.supplier === sup);
// final result per supplier and the evidence log that backs it
const SEL = [
  ["AirCairo", "summary.json", "hb-AirCairo.json"],
  ["AirIndia", "summary-forced.json", "hb-AirIndia-forced.json", "summary.json", "hb-AirIndia.json"],
  ["Amadeus", "summary.json", "hb-Amadeus.json"],
  ["AmadeusNDC", "summary.json", "hb-AmadeusNDC.json"],
  ["EgyptAir", "summary-c.json", "hb-EgyptAir-c.json"],
  ["FlyNas", "summary-forced.json", "hb-FlyNas-forced.json", "summary.json", "hb-FlyNas.json"],
  ["Flyadeal", "summary-d.json", "hb-Flyadeal-d.json"],
  ["GulfAir", "summary-d.json", "hb-GulfAir-d.json"],
  ["SpiceJet", "summary-b.json", "hb-SpiceJet-b.json"],
  ["TKConnect", "summary-b.json", "hb-TKConnect-b.json"],
  ["TravelportNDC", "summary-b.json", "hb-TravelportNDC-b.json"],
];
const strip = (o) => { const c = JSON.parse(JSON.stringify(o)); for (const k of Object.keys(c)) if (/^original/i.test(k)) delete c[k]; return c; };
const rows = []; let app = "";
const final = [];
for (const [sup, sf, lf, sf2, lf2] of SEL) {
  const r = pick(sf, sup); const L = S(lf);
  const search = L.find((x) => x.name === "search");
  const offers = (search && search.response && search.response.offers) || [];
  const held = offers.filter((o) => o.canBeHeld !== false).length;
  const hold = L.filter((x) => x.name === "hold").pop(); const bah = L.filter((x) => x.name.startsWith("bookafterhold")).pop();
  const hv = hold && hold.status === 200 ? hold.response.voidCapability : null, bv = bah && bah.status === 200 ? bah.response.voidCapability : null;
  let holdTxt, bahTxt, note = "";
  if (!hold) { holdTxt = offers.length ? `Not possible: ${held} of ${offers.length} offers can be held` : "No result: search returned 0 offers"; bahTxt = "-"; }
  else if (hold.status !== 200) { holdTxt = `Failed HTTP ${hold.status}: ${r.hold.error}`.slice(0, 120); bahTxt = "-"; }
  else { holdTxt = hv === null ? "-" : String(hv); bahTxt = bah ? (bah.status === 200 ? String(bv) : `Failed HTTP ${bah.status}: ${r.bah && r.bah.error}`.slice(0, 120)) : "-"; }
  if (r.forced) { holdTxt = `Not supported: Hold returned HTTP ${hold.status} "${r.hold.error}" (all ${offers.length} offers have canBeHeld=false)`; note = "Hold forced once on offer 0 despite canBeHeld=false"; }
  if (sup === "GulfAir") note = "First attempt (CAI-BAH 2027-01-15, 3 offers) failed on Hold: 'Connection reset by peer', then 'booking has already been created (609)'. Second attempt (2027-01-20) succeeded. CAI-KWI returned 0 offers on this run.";
  if (sup === "EgyptAir") note = "First attempt (2027-01-15) returned 0 offers; rerun on 2027-01-20 worked.";
  if (sup === "Flyadeal") note = "Searched RUH-JED (2027-01-15, 2026-12-20), RUH-DMM, JED-RUH, RUH-CAI, JED-DMM, CAI-JED: all 0 offers.";
  const tk = bah && bah.status === 200 ? JSON.stringify(bah.response.tickets || {}) : "";
  const row = { sup, route: r.route || "-", hold: holdTxt, bah: bahTxt, holdPnr: hold && hold.status === 200 ? `${hold.response.pnr} / ${hold.response.gdsPNR || "-"}` : "-", holdHttp: hold ? `${hold.status} (${hold.ms} ms)` : "-", bahHttp: bah ? `${bah.status} (${bah.ms} ms)` : "-", tickets: tk, note, holdable: `${held}/${offers.length}`, log: lf };
  final.push(row);
  app += `\n## ${sup}\n- Route searched: ${row.route}; holdable offers (canBeHeld): ${row.holdable}\n- Evidence log: \`void-64080/hb/${lf}\`\n${note ? `- Note: ${note}\n` : ""}`;
  for (const [lab, e] of [["Hold", hold], ["BookAfterHold", bah]]) {
    if (!e) continue;
    const rq = e.requestBody ? { ...e.requestBody } : {};
    app += `\n### ${lab} request\n\`\`\`json\n${R(JSON.stringify(rq, null, 2))}\n\`\`\`\n### ${lab} response (HTTP ${e.status}, ${e.ms} ms, ${e.at})\n\`\`\`json\n${R(JSON.stringify(typeof e.response === "object" ? strip(e.response) : e.response, null, 2))}\n\`\`\`\n`;
  }
}
const OKV = ["None", "FullVoidOnlyAllowed", "VoidNotAllowed"];
const tbl = final.map((x) => `| ${x.sup} | ${x.route} | ${x.hold} | ${x.holdHttp} | ${x.holdPnr} | ${x.bah} | ${x.bahHttp} |`).join("\n");
const md = `# Hold and BookAfterHold voidCapability evidence – Work Item 64080

| | |
|---|---|
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Selector | EGY (GulfAir: KSA) |
| Executed | 2026-12-03 (direct HTTP calls from Node; API key not written to any file) |
| Flow per supplier | Search, FareConfirm, (GetOfferBundles if the offer has bundles), AddPassengerDetails, **Hold**, **BookAfterHold** on the held PNR |
| Passenger | 1 ADT, random letters-only name, template data, phone +90 5324817306 |

## Result table
| Supplier | Route | Hold voidCapability | Hold HTTP | Hold PNR / gdsPNR | BookAfterHold voidCapability | BookAfterHold HTTP |
|---|---|---|---|---|---|---|
${tbl}

## What the data shows
1. **Hold returns "None" for every supplier that can hold** (AirCairo, Amadeus, AmadeusNDC, EgyptAir, GulfAir, SpiceJet, TKConnect, TravelportNDC). That is consistent with an unticketed booking, but nobody has defined the expected value for a held booking, so this is an observation, not a pass/fail.
2. **BookAfterHold returns the same value Book returned for a ticketed booking** on the same supplier: AirCairo, AmadeusNDC, EgyptAir and TravelportNDC give FullVoidOnlyAllowed; GulfAir and SpiceJet give VoidNotAllowed; Amadeus and TKConnect give None. So the value changes from Hold to BookAfterHold on 6 of the 8 suppliers tested (not on Amadeus and TKConnect, where both are None).
3. **Hold is not available for AirIndia and FlyNas**: all their offers have canBeHeld=false, and a forced Hold returns HTTP 409 "<supplier> does not exists". Flyadeal produced no offers on any route tried.
4. **TravelportNDC BookAfterHold works now** (HTTP 200, ticketed). It failed on 2026-11-29 with the QR travel-document error, as did Book then; both now succeed on CAI-JED (cause of the earlier failure still unknown).
5. Not part of this evidence: whether any value is correct (Void was not called) and Retrieve after Hold (not run in this round).

## Caveats
- One offer per supplier (first holdable offer that worked); route and date picked by the tester. Values for other fares or carriers may differ.
- GulfAir's first attempt failed with "Connection reset by peer" then "booking has already been created (609)": the first Hold may have created a booking on the supplier side that I did not retrieve. Not investigated.
- Staging holds and tickets created by these runs were not cancelled or voided.
${app}`;
fs.writeFileSync("../hold-bookafterhold-evidence-64080.md", R(md));
fs.writeFileSync("../hold-bookafterhold-final.json", JSON.stringify(final, null, 1));
console.log(md.includes(K) ? "LEAK" : "clean", md.length);
console.log(final.map((x) => [x.sup, x.hold, x.bah].join(" | ")).join("\n"));

const { J, log, head, env, write } = require("./gen-common");
const NOTE_METHOD = `## Method\n- Node harness in \`generated/batch/\` (\`h.js\` and the \`t<ID>.js\` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.\n- Headers: \`x-api-key\` (from the user's \`NDC Integrations Caching - V2\` collection variable, not printed) and \`Client-Id: NDC-Core\`. Passenger data is synthetic.\n- The prompt calls for Newman; this is a deviation.\n`;
const std = (id, att, comments = "Not returned by the fetch script.") => `| Field | Value |\n|---|---|\n| ID | ${id} |\n| Type | Bug |\n| State | Active |\n| Acceptance Criteria | Empty (Bug) |\n| Attachments | ${att} |\n| Comments | ${comments} |\n`;

/* ---------- 84339 ---------- */
{
  const id = 84339, R = log("r84339.json"), L = log("log84339.json");
  const holds = L.filter((e) => /^hold/.test(e.name)), rt = L.find((e) => e.name === "retrieve");
  const okHold = holds.find((e) => e.status === 200), badHold = holds.find((e) => e.status !== 200);
  const rtSum = { status: rt.status, correlationId: rt.correlationId, pnr: rt.response.pnr, bookingStatus: rt.response.bookingStatus, journeys: Object.fromEntries(Object.entries(rt.response.journeys).map(([k, j]) => [k, j.origin + "→" + j.destination])), passengers: Object.entries(rt.response.passengersList).map(([k, p]) => ({ id: k, type: p.passengerTypeCode, parentPaxRefId: p.parentPaxRefId })), selectedOfferPassengerBreakdown: (rt.response.selectedOffer.passengerFareBreakdown || []).map((p) => p.passengerTypeCode) };
  write(`analysis-${id}.md`, head(id, "Analysis") + `## Work Item Summary\n${std(id, "237-gateway-calls.json / .html (reviewed: Book 200 and RetrieveBooking 500)")}\n## Core Understanding
- **Actual:** Aegean (AegeanV21) multi-city booking, CAI→ATH 2026-12-29 and ATH→SKG 2027-01-02, 1 ADT + 1 CHD + 1 INF. Book returns 200 (PNR 9S2OVN, gdsPNR 2O27UZ, tickets issued), but **RetrieveBooking returns 500** \`ServerError: Unknown error occured\`. The item says the same happens on Aegean one-way and round-trip bugs of that run.
- **Expected:** Retrieve returns the booking (inferred; no acceptance criteria).

## Extracted Parameters & Context
- Supplier AegeanV21, credentials EGY, branch BRN197. The reporter used \`ndc-supplier-integration.azurewebsites.net\`; this run uses NWSTG3.
- The attachment's operation is \`RetrieveBooking\` (\`/api/FlightBooking/RetrieveBooking\`). The V2 collection's Retrieve is \`api/V2/FlightBooking/Retrieve\`, which is used here.
- Request: supplier, pnr, gdsPNR (and a bookingToken in V2).
- Edge cases: child + infant on the same PNR, multi-city, ticketed vs held PNR.

## Targeted API Endpoints
Search, FareConfirm, AddPassengerDetails, **Hold** (used instead of Book), **Retrieve** (\`api/V2/FlightBooking/Retrieve\`), CancelAfterHold.

## Test Steps
1. Search multi-city CAI→ATH 2026-12-29 + ATH→SKG 2027-01-02, 1 ADT + 1 CHD + 1 INF.
2. FareConfirm, AddPassengerDetails (infant linked to the adult).
3. Hold (the bug used Book, which issues tickets; Hold avoids ticketing in the supplier sandbox).
4. Retrieve with pnr, gdsPNR, bookingToken. Expect 200.
5. CancelAfterHold.

## Open Items
- Book (ticketed) was not run. A ticketed PNR carries \`tickets\`, which a held PNR does not, so the same 500 could still occur there.
- No fix description or build number; comments not retrieved.
`);
  write(`repro-evidence-${id}.md`, head(id, "Reproduction Evidence") + `## Reproduction Status: NOT REPRODUCED (with a caveat on Hold vs Book)

Retrieve returns **200** for a held multi-city PNR with 1 ADT + 1 CHD + 1 INF on NWSTG3.

${env("AegeanV21", "EGY")}
## Steps Executed
| Step | Status | Correlation id |
|---|---|---|
| Search (multi-city, 12 offers) | ${R.steps.search.status} | \`${R.steps.search.corr}\` |
| FareConfirm | ${R.steps.fareConfirm.status} | \`${R.steps.fareConfirm.corr}\` |
| AddPassengerDetails | ${R.steps.addPassenger.status} | \`${R.steps.addPassenger.corr}\` |
| Hold – first offer | ${badHold.status} (supplier inventory: "Unable to confirm Flight A3102 2027-01-02 ATHSKG V - Not Available and Waitlist is Closed") | \`${badHold.correlationId}\` |
| Hold – second offer | ${okHold.status}, PNR ${okHold.response.pnr} | \`${okHold.correlationId}\` |
| **Retrieve** | **${rt.status}** | \`${rt.correlationId}\` |
| CancelAfterHold | ${R.steps.cancel.status} | – |

The first Hold failure is a supplier availability error on that offer, not the bug.

## Evidence (Retrieve, trimmed)
\`\`\`json
${J(rtSum)}
\`\`\`

## Root Cause Observation
The reported 500 was not seen. The difference from the bug is the held (not ticketed) state, so the ticket-mapping path of Retrieve was not exercised. Whether the bug is fixed for a ticketed PNR is unconfirmed.

${NOTE_METHOD}`);
  write(`verification-${id}.md`, head(id, "Verification Report") + `## Verification Verdict: PASSED / FIXED (limited – held PNR only, Book not run)

${env("AegeanV21", "EGY")}
## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| Retrieve, multi-city 1 ADT + 1 CHD + 1 INF | 500 ServerError "Unknown error occured" (ticketed PNR 9S2OVN) | **200** (held PNR ${okHold.response.pnr}) |

## Proof
Retrieve status 200, correlation id \`${rt.correlationId}\`; the response lists journeys CAI→ATH and ATH→SKG and passengers ADT, CHD and INF (trimmed body in \`generated/repro-evidence-${id}.md\`). The hold was cancelled (200).

**Caveat:** this does not prove the ticketed case. If you want it checked, I need your confirmation to run Book (it issues tickets on the Aegean sandbox).

Logs: \`generated/batch/log84339.json\`.
`);
}

/* ---------- 84359 ---------- */
{
  const id = 84359, R = log("r84359.json"), L = log("log84359.json");
  const a = R.cases[0], b = R.cases[1];
  const ar = L.filter((e) => e.name === "addPassenger")[0];
  const bugReq = { supplier: ar.requestBody.supplier, credentialsSelector: ar.requestBody.credentialsSelector, passengersList: Object.fromEntries(Object.entries(ar.requestBody.passengersList).map(([k, p]) => [k, { type: p.passengerTypeCode, name: p.name, birthDate: p.birthDate, parentPaxRefId: p.ParentPaxRefId || p.parentPaxRefId }])) };
  write(`analysis-${id}.md`, head(id, "Analysis") + `## Work Item Summary\n${std(id, "223-gateway-calls.json / .html (reviewed: AddPassengerDetails request and 400)")}\n## Core Understanding
- **Actual:** Gulf Air (GulfAir), one way CAI→DXB 2026-12-29, 1 ADT + 1 CHD + 1 INF. AddPassengerDetails returns **400** \`NDC-INT-TEC-A0001\`: "Adult (Omar Farouk) and Infant (Ayman Zaki) data is too long: 63 characters, max 51 … reduce by at least 12".
- **Expected:** Not stated in the item. The item calls it "refused", and says it is "the same rule as the Air Cairo and EgyptAir one-way bugs of this run". The expected result (accept, or a clearer message, or a pre-booking limit) needs confirmation.

## Extracted Parameters & Context
- Supplier GulfAir, credentials EGY, branch BRN219.
- The names from the attachment: ADT Omar Farouk, CHD Ayman Hegazy, INF Ayman Zaki (different last names for adult and infant).
- Edge cases: adult and infant with the same last name (the message says the limit applies when last names differ), longer or shorter names.

## Targeted API Endpoints
POST \`api/V2/FlightSearch/Search\`, \`api/V2/FlightSearch/FareConfirm\`, \`api/v2/Passenger/AddPassengerDetails\`.

## Test Steps
1. Search CAI→DXB 2026-12-29, 1 ADT + 1 CHD + 1 INF. FareConfirm.
2. AddPassengerDetails with the bug's names. Compare to the item's 400.
3. Regression: the same flow with short names. Expect 200.

## Open Items
- Expected behaviour is not defined. The rule may be a deliberate Gulf Air constraint. A product decision is needed on whether this is a defect.
- No fix description or build number; comments not retrieved.
`);
  write(`repro-evidence-${id}.md`, head(id, "Reproduction Evidence") + `## Reproduction Status: REPRODUCED

On NWSTG3, AddPassengerDetails still returns the same 400 (63 characters, max 51) for the bug's names, while short names pass.

${env("GulfAir", "EGY")}
## Steps Executed
| Step | Status | Correlation id |
|---|---|---|
| Search CAI→DXB 2026-12-29 (1/1/1, 61 offers) | ${R.search.status} | \`${R.search.corr}\` |
| FareConfirm | ${R.fareConfirm.status} | \`${R.fareConfirm.corr}\` |
| AddPassengerDetails – ${a.label} | **${a.status}** | \`${a.corr}\` |
| AddPassengerDetails – ${b.label} | ${b.status} | \`${b.corr}\` |

## Evidence
Request passengers (trimmed):
\`\`\`json
${J(bugReq)}
\`\`\`
Response (status ${a.status}, correlation id \`${a.corr}\`):
\`\`\`json
${J(a.resp)}
\`\`\`
The full text of the message in the response: "${a.resp.Context[0].Value}"

## Root Cause Observation
A validation applies a combined length limit of 51 characters (first name, last name, title, passenger type code, date of birth and document number of both passengers) when the adult and infant have different last names. It is working as written. Whether the limit should be enforced this way (or handled differently) is the open question.

${NOTE_METHOD}`);
  write(`verification-${id}.md`, head(id, "Verification Report") + `## Verification Verdict: FAILED / STILL FAILING

${env("GulfAir", "EGY")}
## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| ADT Omar Farouk + INF Ayman Zaki | 400 "too long: 63 characters, max 51" | **400, same message** |
| Short names (regression) | not stated | 200 |

## Proof
AddPassengerDetails status ${a.status}, correlation id \`${a.corr}\` (see \`generated/repro-evidence-${id}.md\` for the full request and response). The short-name case returned ${b.status} (\`${b.corr}\`).

**Caveat:** the expected result is not defined in the item. If the 51-character rule is intended, this is a product decision and not a defect.

Logs: \`generated/batch/log84359.json\`.
`);
}

/* ---------- 84336 ---------- */
{
  const id = 84336, R = log("r84336.json"), L = log("log84336.json");
  const sm = L.find((e) => e.name === "seatMap"), att = R.attempts[0];
  const d = sm.response.seatMapDetails; let seats = 0, avail = 0, rows = 0; for (const v of Object.values(d)) for (const r of v.rows || []) { rows++; for (const c of r.cells || []) if (c.cellCategory === "Seat" && c.cellDetails) { seats++; if (/^Available/.test(c.cellDetails.cellAvailability || "")) avail++; } }
  const summary = { status: sm.status, correlationId: sm.correlationId, responseTimeMs: sm.ms, requestBody: { supplier: sm.requestBody.supplier, credentialsSelector: sm.requestBody.credentialsSelector, responseId: sm.requestBody.responseId, selectedOfferId: sm.requestBody.selectedOfferId }, responseKeys: Object.keys(sm.response), flightSegments: Object.keys(sm.response.flightSegments), seatMaps: Object.keys(d).length, rows, seats, availableSeats: avail };
  write(`analysis-${id}.md`, head(id, "Analysis") + `## Work Item Summary\n${std(id, "166-gateway-calls.json / .html (reviewed: two SeatMap 409 calls)")}\n## Core Understanding
- **Actual:** Turkish Airlines (TKConnect), CAI→IST 2026-12-29, 1 adult. SeatMap (\`SeatMap/Seat\`) returns **409** \`NDC-INT-UNC-Z9999\`: first \`NDC-1134 "Service is not available at the moment, please try again later."\`, later \`NDC-2026 "There is no suitable offer."\`. The card counted 4 of 4 tries failing. The same route booked when the seat map was skipped.
- **Expected:** SeatMap returns a seat map (inferred; no acceptance criteria).

## Extracted Parameters & Context
- Supplier TKConnect, credentials EGY, branch BRN211. The calls in the attachment were made on 2026-11-29 on \`ndc-supplier-integration.azurewebsites.net\`.
- Request: supplier, credentialsSelector, responseId, selectedOfferId (an \`ANCILLARY_…\` offer in the first call, i.e. after GetAncillary). The gateway sends \`IATA_SeatAvailabilityRQ\` for one offer item with POS city Cairo / country EG.
- The item suspects, but could not confirm, that the POS city code EG matters.
- Edge cases: offer with and without \`offerHasSeat\`, repeated tries (supplier flakiness), offers after GetAncillary.

## Targeted API Endpoints
POST \`api/V2/FlightSearch/Search\`, \`api/V2/FlightSearch/FareConfirm\`, \`api/v2/Passenger/AddPassengerDetails\`, \`api/V2/Ancillary/GetAncillary\`, \`api/v2/SeatMap/Seat\`.

## Test Steps
1. Search CAI→IST 2026-12-29, 1 ADT. Pick an offer with \`offerHasSeat\`.
2. FareConfirm, AddPassengerDetails, GetAncillary.
3. SeatMap with the GetAncillary offer id. Expect 200 and a seat map.
4. Repeat on more offers if the first fails.

## Open Items
- The failure came from the supplier sandbox, so it can be time-dependent. One passing run does not rule out an intermittent failure.
- No fix description or build number; comments not retrieved.
`);
  write(`repro-evidence-${id}.md`, head(id, "Reproduction Evidence") + `## Reproduction Status: NOT REPRODUCED

On NWSTG3, SeatMap for TKConnect returns **200** with a seat map on the first try.

${env("TKConnect", "EGY")}
## Steps Executed
| Step | Status | Correlation id |
|---|---|---|
| Search CAI→IST 2026-12-29, 1 ADT (36 offers, 24 with seats) | ${R.steps.search.status} | \`${R.steps.search.corr}\` |
| FareConfirm | ${att.fareConfirm.status} | \`${att.fareConfirm.corr}\` |
| AddPassengerDetails | ${att.addPax.status} | \`${att.addPax.corr}\` |
| GetAncillary | ${att.getAncillary.status} | \`${att.getAncillary.corr}\` |
| **SeatMap** (GetAncillary offer id) | **${att.seatMap.status}** | \`${att.seatMap.corr}\` |

## Evidence (SeatMap, trimmed)
\`\`\`json
${J(summary)}
\`\`\`

## Root Cause Observation
The supplier answered the seat request on this attempt: one seat map for the segment with ${seats} seats, all available, and none priced. The 409 errors in the bug came from the supplier sandbox (NDC-1134 and NDC-2026), so they may have been temporary.

${NOTE_METHOD}`);
  write(`verification-${id}.md`, head(id, "Verification Report") + `## Verification Verdict: PASSED / FIXED (single attempt)

${env("TKConnect", "EGY")}
## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| SeatMap, TKConnect CAI→IST, 1 ADT | 409 NDC-1134 / NDC-2026 (4 of 4 tries) | **200**, 1 seat map, ${seats} seats |

## Proof
SeatMap status 200, correlation id \`${sm.correlationId}\` (response time ${sm.ms} ms). Request and trimmed response: \`generated/repro-evidence-${id}.md\`.

**Caveat:** one attempt on one offer. The original failure was reported by the supplier and may have been intermittent or fixed on the supplier side, so a longer observation would be needed to be sure.

Logs: \`generated/batch/log84336.json\`.
`);
}
console.log("gen2 done");

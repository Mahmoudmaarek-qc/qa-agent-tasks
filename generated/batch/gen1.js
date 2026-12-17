const { J, log, head, env, write, wi, meta } = require("./gen-common");
const NOTE_METHOD = `## Method\n- Node harness in \`generated/batch/\` (\`h.js\` and the \`t<ID>.js\` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.\n- Headers: \`x-api-key\` (from the user's \`NDC Integrations Caching - V2\` collection variable, not printed) and \`Client-Id: NDC-Core\`. Passenger data is synthetic.\n- The prompt calls for Newman; this is a deviation.\n`;

/* ---------- 84525 ---------- */
{
  const id = 84525, R = log("r84525.json"), L = log("log84525.json");
  const rows = R.map((r) => `| ${r.label} | ${r.status} | ${r.status === 200 ? r.offers + " offers" : (r.ctx || []).map((c) => c.Value).join(" ; ")} | \`${r.corr}\` |`).join("\n");
  const first = L.find((e) => e.status === 400 && e.requestBody.passengers.some((p) => p.count === 5));
  write(`analysis-${id}.md`, head(id, "Analysis") + `## Work Item Summary
| Field | Value |
|---|---|
| ID | ${id} |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug). Expected is in the description. |
| Attachments | inline_image_1.png (reviewed: Postman search request with 5 ADT + 2 CHD, response 400) |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** Search for AirBlue rejects more than 6 adults and children with 400 \`PredicateValidator: A maximum of 6 adults and children are allowed on a booking\`.
- **Expected:** Up to **9** adults and children accepted. Requests above the maximum should return a validation error.

## Extracted Parameters & Context
- Supplier AirBlue. The work item title says STG-3, so NWSTG3. Credentials selector is not stated (EGY used; the screenshot's \`{{Credentials_Selector}}\` is not shown).
- Screenshot request: KHI→LHE, 2027-01-25, ADT 5, CHD 2 (7 passengers). INF commented out.
- Edge cases: 6 (boundary, should pass), 7, 9 (should pass), 10 (should fail), and infants not counted.

## Targeted API Endpoints
POST \`{{requestUrl}}api/V2/FlightSearch/Search\` (collection \`NDC Integrations Caching - V2\`, request \`CI_FlightSearchRequest\`). Headers \`x-api-key\` and \`Client-Id\`.

## Test Steps
1. Search KHI→LHE 2027-01-25 with 5 ADT + 2 CHD. Expect 200 (expected behaviour); the bug shows 400.
2. Repeat with 6 ADT + 3 CHD (9) – expect 200.
3. Regression: 4 ADT + 2 CHD (6) – expect 200.
4. Boundary: 7 ADT + 3 CHD (10) – expect a validation error.

## Open Items
- Credentials selector and the exact route/date used by the reporter beyond the screenshot.
- No fix description or build number; comments not retrieved.
`);
  write(`repro-evidence-${id}.md`, head(id, "Reproduction Evidence") + `## Reproduction Status: REPRODUCED

On NWSTG3, Search for AirBlue still rejects 7 and 9 adults+children with the 6-passenger limit message.

${env("AirBlue", "EGY")}
## Steps Executed
POST \`api/V2/FlightSearch/Search\`, KHI→LHE, 2027-01-25, with different passenger counts.

| Case | Status | Result | Correlation id |
|---|---|---|---|
${rows}

## Evidence (request and response for the bug's case, 5 ADT + 2 CHD)
\`\`\`json
${J({ request: { supplier: "AirBlue", credentialsSelector: "EGY", searchCriteria: first.requestBody.searchCriteria, passengers: first.requestBody.passengers }, status: first.status, correlationId: first.correlationId, response: first.response })}
\`\`\`

## Root Cause Observation
A per-supplier validation caps adults+children at 6 for AirBlue. A generic rule also exists (the 10-passenger case adds \`Total passengers (ADT + CHD) cannot exceed 9.\`), which confirms 9 is the intended global maximum and that the AirBlue-specific limit of 6 is what blocks 7–9.

${NOTE_METHOD}`);
  write(`verification-${id}.md`, head(id, "Verification Report") + `## Verification Verdict: FAILED / STILL FAILING

${env("AirBlue", "EGY")}
## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| 7 pax (5 ADT + 2 CHD) | 400, max 6 | **400, max 6** (unchanged) |
| 9 pax | not stated | **400, max 6** (expected 200) |
| 6 pax | not stated | 200, 6 offers |
| 10 pax | not stated | 400, includes "cannot exceed 9" and the max-6 message |

## Proof
| Case | Status | Result | Correlation id |
|---|---|---|---|
${rows}

Full sanitized request/response logs: \`generated/batch/log84525.json\`. Reproduction detail: \`generated/repro-evidence-${id}.md\`.
`);
}

/* ---------- 84524 + 84603 ---------- */
{
  const E = log("r84524-EGY.json"), L = log("log84524-EGY.json"), U = log("r84524-UAE.json"), I = log("r84524-EGY-ISB-DXB.json"), K = log("r84524-EGY-KHI-DXB.json");
  const ga = L.find((e) => e.name === "getAncillary");
  const routes = [["KHI→LHE 2027-01-25", "EGY", E, "r84524-EGY"], ["KHI→LHE 2027-01-25", "UAE", U, "r84524-UAE"], ["ISB→DXB 2027-01-25", "EGY", I, "r84524-EGY-ISB-DXB"], ["KHI→DXB 2027-01-25", "EGY", K, "r84524-EGY-KHI-DXB"]];
  const fmt = (d) => Object.entries(d).map(([k, c]) => Object.entries(c).map(([cat, v]) => `${cat}: ${v.n} (${v.nullCount} null)`).join(", ")).join("; ");
  const rows = routes.map(([r, cs, d]) => `| ${r} | ${cs} | ${d.steps.getAncillary.status} | ${fmt(d.segmentsDetails)} | ${fmt(d.journeysDetails)} | \`${d.steps.getAncillary.corr}\` |`).join("\n");
  const sample = { journeysAncillariesDetails: ga.response.journeysAncillariesDetails, segmentsAncillariesDetails: ga.response.segmentsAncillariesDetails, passengersAncillariesAvailabilty: Object.fromEntries(Object.entries(ga.response.passengersAncillariesAvailabilty).map(([k, p]) => [k, { segmentAncillariesAvailability: p.segmentAncillariesAvailability, journeyAncillariesAvailability: p.journeyAncillariesAvailability }])) };
  const flow = `1. Search (AirBlue, 1 ADT) → FareConfirm → AddPassengerDetails → **GetAncillary** (\`POST api/V2/Ancillary/GetAncillary\`).\n2. Read the baggage items under \`segmentsAncillariesDetails\` and \`journeysAncillariesDetails\`, and count \`availableCount\` nulls.`;
  const common = (id, what) => `| Field | Value |\n|---|---|\n| ID | ${id} |\n| Type | Bug |\n| State | Active |\n| Acceptance Criteria | Empty (Bug). Expected is in the description. |\n| Attachments | ${id === 84524 ? "inline_image_1.png (reviewed: Postman GetAncillary, baggage XBAG30 under segmentsAncillariesDetails)" : "none"} |\n| Comments | Not returned by the fetch script. |\n`;
  for (const id of [84524, 84603]) {
    const is24 = id === 84524;
    write(`analysis-${id}.md`, head(id, "Analysis") + `## Work Item Summary\n${common(id)}\n## Core Understanding
${is24 ? "- **Actual:** GetAncillary returns ancillaries with category \"Baggage\" under the segment (`segmentsAncillariesDetails`) instead of the journey (`journeysAncillariesDetails`). In the screenshot, `XBAG30` is listed under segment key `0-0-EF-0-0`, and `journeyAncillariesAvailability` is empty.\n- **Expected:** Baggage is returned at journey level (consistent with the rule 'baggage is journey-level; meals and seats are segment-level' cited in bug 84003)." : "- **Actual:** GetAncillary returns `availableCount: null` for baggage ancillaries (example `XBAG30`, 90 AED, category Baggage).\n- **Expected:** `availableCount` returns the available quantity, and not null when the supplier provides availability."}

## Extracted Parameters & Context
- Supplier AirBlue, NWSTG3 (from the title). Credentials selector is not stated. The screenshot shows AED prices and codes XBAG30, XBAG20, XBAG10, WCHR, WCHC.
- The route is not stated. The screenshot's search for the sister bug 84525 used KHI→LHE 2027-01-25, which is used here.
- Edge cases: more than one route, EGY vs UAE selector, passenger types (infant, child), and other ancillary categories ("Other").

## Targeted API Endpoints
POST \`api/V2/FlightSearch/Search\`, \`api/V2/FlightSearch/FareConfirm\`, \`api/v2/Passenger/AddPassengerDetails\`, \`api/V2/Ancillary/GetAncillary\` (collection \`NDC Integrations Caching - V2\`).

## Test Steps
${flow}
3. Repeat on a second and third route.

## Open Items
- Reporter's exact route/date/credentials; no fix description or build number; comments not retrieved.
`);
    const repro = is24
      ? `## Reproduction Status: NOT REPRODUCED\n\nOn NWSTG3, baggage is returned under the **journey** (\`journeysAncillariesDetails\`) on all 4 runs. \`segmentsAncillariesDetails\` holds only "Other" items (wheelchair services). The behaviour in the bug was not seen.`
      : `## Reproduction Status: REPRODUCED\n\n\`availableCount\` is **null** on every ancillary (baggage 3 of 3; "Other" 2–3 of 2–3 per route) on all 4 runs.`;
    write(`repro-evidence-${id}.md`, head(id, "Reproduction Evidence") + `${repro}\n\n${env("AirBlue", "EGY (also UAE for one run)")}\n## Steps Executed\n${flow}\n\n| Route | Credentials | GetAncillary | segmentsAncillariesDetails | journeysAncillariesDetails | Correlation id |\n|---|---|---|---|---|---|\n${rows}\n\n## Evidence (KHI→LHE, EGY; GetAncillary status ${ga.status}, correlation id \`${ga.correlationId}\`)\n\`\`\`json\n${J(sample)}\n\`\`\`\n\n## Root Cause Observation\n${is24 ? "Baggage is classified at journey level in every response seen, so the classification problem from the work item is not present on NWSTG3 for these offers. The reporter's screenshot may come from an older build." : "The AirBlue mapper does not map any supplier availability into `availableCount` (every item is null in every response), including for the 'Other' category."}\n\n${NOTE_METHOD}`);
    write(`verification-${id}.md`, head(id, "Verification Report") + `## Verification Verdict: ${is24 ? "PASSED / FIXED (not reproduced on NWSTG3)" : "FAILED / STILL FAILING"}\n\n${env("AirBlue", "EGY")}\n## Comparison Summary\n| | Before (work item) | After (NWSTG3) |\n|---|---|---|\n${is24 ? "| Baggage level | Under `segmentsAncillariesDetails` | Under **`journeysAncillariesDetails`** (4 of 4 runs) |\n| Segment details | baggage present | only category \"Other\" |" : "| `availableCount` for baggage | null | **null** (all items, 4 of 4 runs) |"}\n\n## Proof\n| Route | Credentials | GetAncillary | segmentsAncillariesDetails | journeysAncillariesDetails | Correlation id |\n|---|---|---|---|---|---|\n${rows}\n\n\`\`\`json\n${J(sample)}\n\`\`\`\n\n${is24 ? "**Caveat:** only 1 ADT, three routes and the first offer returned per search were checked. The bug had no fix description, so I can't confirm that the change is the cause of the difference." : ""}\n\nLogs: \`generated/batch/log84524-*.json\`. Reproduction detail: \`generated/repro-evidence-${id}.md\`.\n`);
  }
}
console.log("gen1 done");

# Handoff Context – QA work on 8 Azure DevOps items (NDC Integrations)

Written for: another AI agent taking over or auditing this QA work. Read this first, then open the per-item files listed below.

**ID note:** the request listed "66080". No artifacts exist for 66080; the repo has `64080` (Unify Void Capability Mapping), which is almost certainly the intended item. This file uses 64080. Confirm with the requester before relying on it.

## Common setup
- Workspace: `c:\Users\SH-24\Downloads\qa-agent` (`scripts/`, `collections/`, `environments/`, `confige/` [sic], `generated/`, `.claude/skills/`). Org `tilde-technology`, project `NDCIntegrations`. Item link: `https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/<id>`.
- Fetch an item: `node scripts/get-work-item.js <ID>` (needs `AZURE_DEVOPS_PAT`; the script does not return comments). Upload cases: `node scripts/upload-test-cases.js <STORY> <csv> [--apply]` (it only creates; it overwrites ids in `generated/ado-upload-<story>.json` per TC key; dry run first).
- API: NDC Integration "Common Interface" (CI). Collection: `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection`. `collections/api.postman_collection.json` does **not** exist. Env file: `environments/staging.postman_environment.json` (its `apiKey` is empty).
- Auth: header `x-api-key` = **collection variable `Head1`**, plus `Client-Id: NDC-Core`. Never print or write the key or the PAT.
- Environments: STG1 `https://ndc-integration-stg-ne.azurewebsites.net/`, STG2 `...-ne-2...`, STG6 `https://ndc-integration-stg-ne-6.azurewebsites.net/`. "V1" = unversioned routes (`api/FlightSearch/...`), "V2" = `api/V2/...` (assumption used for 78771 and 78773; `/api/V1/...` is 404; confirm with the owner).
- Typical flow: Search → FareConfirm → AddPassengerDetails → (GetAncillary / SeatMap) → Hold or Book → Retrieve → PnrReprice (= V2 FareConfirmAfterHold) → BookAfterHold / CancelAfterHold / Void. Retrieve needs `SurName`. Phone: use +90 5324817306 for TKConnect; letters-only names.
- Execution is by direct HTTP from Node harnesses (not Newman) unless stated. Book/Hold create real bookings on staging; only run them when the requester authorizes, and report any bookings left behind.
- QC rules from the organisation: never report unrun tests as passed, separate confirmed defects from risks/assumptions, cite evidence, no destructive or production actions without explicit authorization.
- Skills (`.claude/skills/`): ado-story-analyzer, test-case-generator, ado-testcase-uploader, ado-bug-reproducer, ado-fix-verifier, void-capability-checker.

## Item summary
| ID | Type / State | Topic | Where we got | Verdict |
|---|---|---|---|---|
| 64080 | User Story / New | Unify `voidCapability` across all suppliers | Analysis, Book/Retrieve and Hold/BookAfterHold checks on many suppliers, STG1+STG2, bug report | Inconsistencies found (details below) |
| 66326 | Task / Active | Add passenger details to `CI_FareConfirmAfterHold` response | Analysis only | Not tested |
| 66327 | Task / Closed (RC31) | Stable `AncillaryCode` + `AncillaryId` for meal/baggage | Analysis, 36 test cases, execution on TravelportNDC STG1 | Core behaviour not verifiable |
| 68423 | Bug / Pending, Sev 1 | TKconnect STG1 Search returns 500 | Analysis; repro collection and raw run exist | Repro result not written up (see below) |
| 69661 | Bug / Closed | AegeanV21 GetAncillary returns `Other` as AncillaryCategory | Analysis only (screenshot in `attachments/69661/`) | Not verified |
| 75284 | Bug / Resolved | TKConnect Hold/Retrieve left paid seat out of TotalAmount | Analysis, reproduction | NOT REPRODUCED (fix appears to work) |
| 78771 | Technical Story / New | Require API key on every endpoint | Analysis, test cases, execution STG6, QA report | Pass (admin routes not verifiable) |
| 78773 | User Story / New | Credential Routes Filter, TravelportNDC | Analysis, 30 cases, execution STG6, ADO upload, QA report, own handoff | Not verified (credential config missing) |

## Per-item detail

### 64080 – Unify Void Capability Mapping Across All Suppliers
- Story ACs: one standard `voidCapability` property; each supplier maps to it; unsupported suppliers handled "appropriately" (undefined); consistent representation; no regression. Allowed values not defined in the story. Seen values: `None`, `FullVoidOnlyAllowed`, `VoidNotAllowed`.
- Method: Search → FareConfirm → AddPassenger → Book → Retrieve (SurName "Tester"), also Hold → BookAfterHold; CAI-JED, CAI-IST (TKConnect), CAI-DXB (TravelportNDC), 2026-12-29, 1 ADT, selector EGY (assumed).
- Results (STG2, 2026-12-01): EgyptAir and AirCairo Book `FullVoidOnlyAllowed` vs Retrieve `None` (MISMATCH, reproduced several times on STG1 and STG2); TKConnect Book `None` vs Retrieve `FullVoidOnlyAllowed` on STG2 (STG1 was None/None, unexplained); Amadeus None/None; AmadeusNDC Full/Full; TravelportNDC Book failed on STG2 (QR travel-document error, later worked on CAI-JED). Hold vs BookAfterHold: value changes from Hold to BookAfterHold on 6 of 8 suppliers tested. Which value is correct was never confirmed (Void endpoint not called).
- Bug drafted: `generated/bug-64080-voidCapability-book-vs-retrieve-EgyptAir.md` and `bug-report-64080-voidCapability.html` (suggested Medium-High; whether it was filed in ADO is not recorded here).
- Files: `analysis-64080.md`, `void-capability-64080*.md` (per supplier/env, `...-STG2-all-suppliers.md` is the overview), `hold-bookafterhold-evidence-64080.md`, `VoidCapability_64080_TestCases.csv/.xlsx`, `voidCapability-64080-summary-*.xlsx`, `void-64080/`.
- Side effects: several staging bookings are left Booked/ticketed and unvoided (PNRs listed in the md files, incl. 3 AmadeusNDC bookings on STG2 and an unpaid TravelportNDC hold JJ7NQC).
- Open: allowed value set, expected value per supplier, "handled appropriately" meaning, which endpoints must carry the field.

### 66326 – Add passenger details to CI_FareConfirmAfterHold response (Task, Active, a.nabil)
- Need: add per-passenger list (new pax key, first/last name, DOB, type ADT/CHD/INF) to the FareConfirmAfterHold response because the supplier pax key changes between hold and fare confirm; keep existing fields; unit tests incl. infants. Parent 66559.
- Only the analysis exists (`analysis-66326.md`). Suppliers affected not named. No execution. Relevant endpoint: `PnrReprice` / FareConfirmAfterHold requests in the collection.

### 66327 – Stable AncillaryCode + AncillaryId (Task, Closed, released in RC31)
- Need: `AncillaryCode` stable across GetAncillary/Book/Hold/Retrieve/BookAfterHold/FareCheck; new `AncillaryId` holds the supplier's changing id; selling by AncillaryId resolved internally.
- Executed 2026-11-29 on TravelportNDC (selector EGY, CAI-DXB 2026-12-29, carrier QR) STG1: 4 pass, 6 fail, 4 partial, 11 blocked, 11 not run (36 cases). Main blockers: response does not expose `AncillaryCode`/`AncillaryId` (items have `name, code, serviceCode, price, ...`; `serviceCode` may be the stable code, unconfirmed); selling any ancillary returned 409 with an empty supplier ancillary list despite 30+ request variants; Book failed on passenger documents. Not confirmed as defects: the expected contract needs a developer.
- Files: `analysis-66327.md`, `testcases-66327.md`, `test-report-66327-TravelportNDC.md`, `testdata-TravelportNDC.json`, `evidence-66327/` (includes `harness/lib.js`, swagger JSONs), `evidence-66327-TravelportNDC.json`. Also reachable via release story 69710 (RC31 notes).

### 68423 – [TKconnect STG1] Search returns 500 (Bug, Pending, Sev 1)
- Expected 200 with results; actual 500. Comment: "Supplier Issue 1374221" (supplier-side). Payload: supplier TK, CAI-DXB, 2026-12-27, 1 ADT, `isDebug: true`; CorrelationId `9d6e8c66-46f1-45b8-9bc7-feb2acdc872e`. Parent 66568.
- Files: `analysis-68423.md`, `repro-68423.postman_collection.json`, `repro-raw-68423.json`. The raw run's Search request shows **409 Conflict** (not 500), but there is no written evidence report; re-run and document before drawing a conclusion. The route date 2026-12-27 is near; check it is still in the future.

### 69661 – AegeanV21 GetAncillary returns `Other` (Bug, Closed)
- Expected `Baggage`/`Meal`; screenshot shows `UNACCOMPANIED MINOR` as `Other`, which may be correct for that item. Verification needs all items checked (baggage and meal must not be `Other`), incl. `segmentsAncillariesDetails` and `journeysAncillariesDetails`, V1 and V2. Seat items must not appear in GetAncillary. Enum: `None, Other, Baggage, Meal, Seat`.
- Only `analysis-69661.md` and `attachments/69661/inline_image_1.png`. No execution. Title references 69655 (not fetched).

### 75284 – TKConnect Hold/Retrieve left paid seat out of TotalAmount (Bug, Resolved)
- Original: Retrieve and FareConfirmAfterHold returned 409 "Booking data mismatch... TotalAmount expected 19028.8, actual 17704.80".
- Reproduction 2026-12-03 on STG1 with V2 endpoints (as instructed), CAI-IST 2026-12-16, TK 695, seat 7A (1,298.00 EGP paid), meal GFML: Hold, 3x Retrieve and PnrReprice all 200 with total 18,812.80 including the seat; no 409. Hold cancelled (CancelAfterHold). **NOT REPRODUCED**, consistent with Resolved; caveat: V2 used instead of V3 and prices differed from the report. Files: `analysis-75284.md`, `repro-evidence-75284.md`, folder `bug-75284/` (JSON evidence and swagger files).

### 78771 – Require an API key on every endpoint (Technical Story, New)
- Executed 2026-12-07 on STG6: 45 V1/V2 routes (and Settings) return 401 `AuthenticationError` for a missing, empty or invalid key; the valid key is accepted everywhere. Not verifiable on SelectorManager admin routes. Extra finding: V2 `RetrieveBooking` from the collection returns 404 (route is `/Retrieve`; `/RetrieveBooking` exists only on V1).
- Files: `analysis-78771.md`, `test-cases-78771.md/.csv/.xlsx`, `execution-78771-STG6.md/.json`, `qa-report-78771.html`, `ado-upload-78771.json`. Test cases uploaded to ADO as children of 78771.

### 78773 – Credential Routes Filter, TravelportNDC (User Story, New)
- Full detail in `handoff-context-78773.md`. Key facts: field is `SearchModifiers.FilterationCriteria.PreferredAirlines` (not `PreferedAirlines`, which is silently ignored) / `RestrictedAirlines`; Preferred is sent to Travelport as `CarrierPreference` Permitted, Restricted as Prohibited; both together → 400. 30 cases on STG6, V1 and V2: 21 pass, 8 blocked, 1 observation, 0 fail. The credential-level Preferred/Restricted Line config was not found, so the story is not verified.
- ADO: test cases 80637–80666 under 78773 and 80667–80696 under 79779 (generic story that also holds earlier cases 80512–80535). Report: `qa-report-78773.html`.

## Cross-cutting lessons and risks
1. Verify field spellings against the API (the collection comment `PreferedAirlines` is wrong); unknown request fields are silently ignored.
2. TravelportNDC Book/Hold has had intermittent failures (QR travel-document error, passenger documents `birthDate 0001-01-01`); check before attributing a failure to the item under test.
3. Staging behaviour differs by App Service (STG1/STG2/STG6 differ for TKConnect voidCapability and for debug fields); always state the environment and re-run on the target one.
4. Several earlier results were corrected after the fact (e.g. 78773 Preferred); keep corrections explicit in reports.
5. Locked or stale files: `generated/test-cases-78773.xlsx` and `generated/test-cases-78773-STG6-executed.xlsx` are stale (open in another program). Use `test-cases-78773-STG6.xlsx`.
6. Staging data left behind: unvoided bookings (64080) and unpaid holds; clean-up needs authorization.

## Suggested next steps
1. Confirm the "66080" ID and the V1/V2 mapping with the requester.
2. 78773: obtain the credential-level config details and run the 8 blocked cases.
3. 68423: re-run Search for TKConnect on STG1 (with and without `isDebug`) and document the result vs Supplier Issue 1374221.
4. 69661 and 66326: execute verification (they only have analyses).
5. 64080: get the expected `voidCapability` value per supplier and the allowed value set from the owner, then file or update the bug and re-run the matrix.
6. 66327: get the intended contract (`AncillaryCode`/`AncillaryId` names, selling request) from a developer, then re-run the blocked cases.

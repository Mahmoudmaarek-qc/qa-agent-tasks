# Handoff Context – Work Item 78773 (TravelportNDC Preferred/Restricted filter)

Written for: another AI agent continuing this QA work. Read this first, then the linked files.

## Task
Azure DevOps User Story **78773** "Credential Routes Filter – Integration Suppliers (TravelportNDC)" (Core, 6 h, state New). Description: implement Preferred Line and Restricted Line filtering in the Common Interface (CI) for Travelport; Preferred Line items are included in the output, Restricted Line items are excluded. No acceptance criteria, no repro steps, no attachments. Org: `tilde-technology`, project `NDCIntegrations`.

## State of work (as of 2026-12-08)
Done: analysis, 30 test cases, full execution on STG6 (V1 and V2), ADO upload, QA report.
**Verdict: story NOT verified.** Request-level filters pass; the credential-level Preferred/Restricted Line config (the actual subject of the story) was never located or set, so 8 cases are Blocked.

Result counts (identical on V1 and V2): 21 Pass, 8 Blocked, 1 Observed (TC-29), 0 Fail.

## Environment and conventions
- Work from `c:\Users\SH-24\Downloads\qa-agent` (scripts, `collections/`, `generated/`, `environments/`, `confige/` [sic] folder).
- Target: App Service **STG6** `https://ndc-integration-stg-ne-6.azurewebsites.net/`. Supplier `TravelportNDC`, `credentialsSelector` `EGY`. Test route CAI-DXB 2026-12-29, 1 ADT.
- Versions (assumption, confirm with the owner): **V1 = `POST api/FlightSearch/Search`**, **V2 = `POST api/V2/FlightSearch/Search`**. `/api/V1/...` does not exist (404).
- Auth headers: `x-api-key` and `Client-Id: NDC-Core`. The key is the **collection variable `Head1`** in `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection`. The `apiKey` in `environments/staging.postman_environment.json` is empty (gives 401). Never print or write the key.
- ADO scripts need env `AZURE_DEVOPS_PAT` (present in this environment; never print it). Skills available in `.claude/skills/`: ado-story-analyzer, test-case-generator, ado-testcase-uploader, ado-bug-reproducer, ado-fix-verifier, void-capability-checker.
- Only Search calls were made (read-only). Nothing was created on STG6. Do not run Book/Hold or any state-changing call without explicit authorization.

## Verified API behaviour (STG6, V1 and V2)
Request body filter path: `SearchModifiers.FilterationCriteria` (note the spelling "Filteration").
- `RestrictedAirlines=["QR"]` → `supplierRequest` ...`SearchModifiersAir.CarrierPreference` = `{preferenceType: "Prohibited", carriers: ["QR"]}`; QR offers (20 of 25) removed, 5 EK remain; supplier response has no QR.
- `PreferredAirlines=["EK"]` → `{preferenceType: "Permitted", carriers: ["EK"]}` (marketing carrier code); only the 5 EK offers returned. `["EK","QR"]` → all 25. `["XX"]` → 200, 0 offers.
- Both lists together (any values) → 400 `NDC-INT-TEC-A0001` "Cannot use both PreferredAirlines and RestrictedAirlines together."
- Validator: carrier lists must be unique, max 50 items, 2-character uppercase alphanumeric. Lowercase, duplicates, `QRX`, whitespace, `Q@`, a string instead of an array → 400.
- All carriers restricted → 200 with empty `offers` (debug fields still present on STG6).
- `isDebug: true` adds `supplierRequest` and `supplierResponse` (strings); omitted when off. Filtering unaffected.
- Missing/invalid `x-api-key` → 401 `AuthenticationError`.
- Offer structure: `offers[].offerJourneys` are journey keys (a key can contain `?`, e.g. `QRs12?QRs6`; do not split it). `journeys[key].segmentRefIds` → `flightSegments[ref].marketingCarrierCode`. Baseline: 25 offers (QR 20 connecting, EK 5 direct).

## Pitfalls already hit (do not repeat)
1. **Field name:** the collection's commented body spells it `PreferedAirlines` (one r). The API **silently ignores** that and returns 200 unfiltered. The correct field is `PreferredAirlines`. Early runs used the wrong spelling and wrongly concluded "Preferred has no effect". Those results were retracted.
2. An earlier STG1 observation (filter not visible in `supplierRequest`) used the misspelled field; unreliable. Restricted was not re-run on STG1.
3. `generated/test-cases-78773.xlsx` and `generated/test-cases-78773-STG6-executed.xlsx` are stale/locked (open in another program). The current spreadsheet is `generated/test-cases-78773-STG6.xlsx`. The stale `-executed.xlsx` should be deleted by the user.
4. `scripts/upload-test-cases.js` overwrites ids in `generated/ado-upload-<story>.json` by TC key; for 79779 the old ids were preserved manually under `earlier-TC-xx` keys.

## Open points (need the story owner or developer)
1. Where the credential-level Preferred/Restricted Line config lives (DB, supplier credential settings, app settings), its format, and how to seed it on STG6. This unblocks TC-05, 06, 07, 23, 24, 25, 26.
2. Does the credential-level filter use the same `CarrierPreference` path, and does the Preferred/Restricted exclusion rule apply to it? Meaning of "line" (carrier assumed).
3. Precedence/combination of credential-level and request-level filters; whether downstream flows (FareConfirm, Book) must reject restricted offers.
4. Confirm V1/V2 route mapping, and that 400 for lowercase/duplicate codes is intended.
5. Should unknown fields (e.g. `PreferedAirlines`) be rejected? Fix the collection's comment spelling.
6. TC-21 needs a mixed-carrier connecting offer (none found on CAI-LHR/JFK/BKK/CDG 2026-12-29).

## Azure DevOps
- 30 Test Case work items created as children of story **78773**: ids **80637–80666** (TC-01 = 80637). Ids in `generated/ado-upload-78773.json`.
- The same 30 were also created under story **79779** ("Generic Testcases - Unit A Sp2"): ids 80667–80696; that story already held 24 earlier cases (80512–80535). The script cannot delete; remove by hand if unwanted.
- Link pattern: `https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/<id>`.
- Nothing was assigned; no existing work item was edited.

## Files (all in `qa-agent/generated/` unless noted)
| File | Content |
|---|---|
| `analysis-78773.md` | Story analysis, endpoints, debug results with correction note |
| `test-cases-78773.md` | 30 test cases, statuses and V1/V2 results |
| `test-cases-78773-STG6.xlsx` | Same, spreadsheet with V1/V2 Result and Detail columns |
| `test-cases-78773-upload.csv` | CSV used for the ADO upload |
| `execution-78773-STG6.md` / `.json` | Execution report and raw requests/responses (no key) |
| `evidence-78773-search-isDebug.json`, `evidence-78773-STG6-search-isDebug.json` | Earlier exploratory debug runs (partly invalid, misspelled field) |
| `qa-report-78773.html` | Final QA report (private; not published) |
| `handoff-context-78773.md` | This file |

## Suggested next steps
1. Get the credential-level config details (open point 1), seed it on STG6, and execute TC-05/06/07/23/24/25/26 on V1 and V2.
2. Find a mixed-carrier connecting route for TC-21.
3. Re-run the Restricted/Preferred cases on STG1 with the correct field name if cross-environment comparison is needed.
4. Update the test cases, xlsx, ADO work items (if results change) and the QA report. Follow QC rules: do not report unrun tests as passed, separate confirmed defects from risks.

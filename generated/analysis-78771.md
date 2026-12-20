# Analysis: Work Item 78771

## Work Item Summary
| Field | Value |
|---|---|
| ID | 78771 |
| Type | Technical User Story |
| Title | Require an API key on every endpoint |
| State | New |
| Estimate | 1 hour |
| Acceptance Criteria | None (empty) |
| Repro Steps | None (empty) |
| Attachments | None |

Source: `node scripts/get-work-item.js 78771`. Comments were not returned by the script. `node scripts/sync-collection.js` produced no output; the collection file on disk was used as-is.

## Core Understanding
**Business goal:** enforce API key validation across all endpoints so API access is secure. The description names no specific service, supplier, or environment.

**Gaps (not defined in the story):**
- Which service: the collection only covers the NDC Integration API (`ndc-integration-stg-ne`). Other services are not identified.
- What counts as "every endpoint" (health, swagger, anonymous endpoints?).
- Expected status/body for a missing or invalid key (assumed 401 vs 403).
- Header name (the collection uses `x-api-key`) and whether keys are per client/supplier.
- No acceptance criteria. The tests below are proposed, not agreed.

## Extracted Parameters & Context
- Supplier: none mentioned
- Environment: none mentioned. The staging environment file points to `https://ndc-integration-stg-ne.azurewebsites.net/` (assumption that this is the target).
- Header in use today: `x-api-key` (plus `Client-Id`; env `ClientId` = NDC-Core). Key value is in the env variable `apiKey` (not recorded here).
- Edge cases to cover: missing header, empty value, invalid value, wrong case of header name, valid key with missing `Client-Id`, expired/revoked key (if supported), key sent via query string, OPTIONS/preflight, non-POST methods, unlisted routes.

## Targeted API Endpoints
From `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection`, all use `x-api-key`:
| Request | Method | Path |
|---|---|---|
| CI_FlightSearchRequest | POST | api/V2/FlightSearch/Search |
| CI_FareConfirmRequest | POST | api/V2/FlightSearch/FareConfirm |
| CI_UPSelling | POST | api/V2/FlightSearch/UpSelling |
| CI_AddPassenger Copy | POST | api/v2/Passenger/AddPassengerDetails |
| CI_GetAncillary Copy | POST | api/V2/Ancillary/GetAncillary |
| CI_FlightBookRequest | POST | api/V2/FlightBooking/Book |
| CI_FlightHoldRequest | POST | api/V2/FlightBooking/Hold |
| CI_BookAfterHold | POST | api/V2/FlightBooking/BookAfterHold |
| CI_RetreiveBooking | POST | api/V2/FlightBooking/Retrieve |
| CI_RetreiveBooking Copy | POST | api/V2/FlightBooking/RetrieveBooking (uses `{{ReleaseUrl}}`) |
| CI_FareConfirm AfterHold / CI_FareCheck | POST | api/V2/FlightBooking/PnrReprice |
| CI_VoidPNR | POST | api/V2/FlightBooking/Void |
| CI_CancelHold | POST | api/V2/FlightBooking/CancelAfterHold |
| GetOfferBundles | POST | api/bundles/GetOfferBundles |

Note: the collection may not list every endpoint the service exposes; the full route list should come from the service's Swagger/code.

## Actionable Reproduction / Test Steps
Use a staging URL only after confirming it is the intended target. Use read-only/search calls where possible, since Book/Hold create data.
1. Clarify with the story owner: scope, error code/body, exempt endpoints.
2. Get the full route list from Swagger or code and reconcile it with the table above.
3. For each endpoint, send the collection request with a valid `x-api-key` and `Client-Id`: expect the normal response (not 401/403).
4. Repeat with the `x-api-key` header removed: expect a rejection (401 assumed) and no business processing.
5. Repeat with an empty value, then an invalid value: expect the same rejection.
6. Send the key in a query string or different header name only: expect rejection.
7. Valid key with `Client-Id` missing/wrong: record behaviour (not specified in the story).
8. Check that the rejection body does not leak internals or the valid key.
9. Check exempt routes (health, swagger) against the agreed list.
10. Run the negative cases (steps 4-5) for state-changing endpoints (Book, Hold, Void, CancelAfterHold) and confirm no booking or cancellation occurs.

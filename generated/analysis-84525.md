# Analysis – Work Item 84525

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84525 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Search – Passenger Count Validation Incorrectly Limits Adults and Children to 6**

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84525 |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug). Expected is in the description. |
| Attachments | inline_image_1.png (reviewed: Postman search request with 5 ADT + 2 CHD, response 400) |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** Search for AirBlue rejects more than 6 adults and children with 400 `PredicateValidator: A maximum of 6 adults and children are allowed on a booking`.
- **Expected:** Up to **9** adults and children accepted. Requests above the maximum should return a validation error.

## Extracted Parameters & Context
- Supplier AirBlue. The work item title says STG-3, so NWSTG3. Credentials selector is not stated (EGY used; the screenshot's `{{Credentials_Selector}}` is not shown).
- Screenshot request: KHI→LHE, 2027-01-25, ADT 5, CHD 2 (7 passengers). INF commented out.
- Edge cases: 6 (boundary, should pass), 7, 9 (should pass), 10 (should fail), and infants not counted.

## Targeted API Endpoints
POST `{{requestUrl}}api/V2/FlightSearch/Search` (collection `NDC Integrations Caching - V2`, request `CI_FlightSearchRequest`). Headers `x-api-key` and `Client-Id`.

## Test Steps
1. Search KHI→LHE 2027-01-25 with 5 ADT + 2 CHD. Expect 200 (expected behaviour); the bug shows 400.
2. Repeat with 6 ADT + 3 CHD (9) – expect 200.
3. Regression: 4 ADT + 2 CHD (6) – expect 200.
4. Boundary: 7 ADT + 3 CHD (10) – expect a validation error.

## Open Items
- Credentials selector and the exact route/date used by the reporter beyond the screenshot.
- No fix description or build number; comments not retrieved.

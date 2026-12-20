# Analysis: Work Item 80703

## Work Item Summary
| Field | Value |
|---|---|
| ID | 80703 |
| Type | Task |
| Title | AirArabiaPlus selectedBundles list count must match offer journeys count. |
| State | Closed |
| Description | None (empty) |
| Acceptance Criteria | None (empty) |
| Repro Steps | None (empty) |
| Attachments | None |
| Related story (given by you) | 65366 "[Airarabia] One-API" (Closed, User Story), used only to find suppliers, credentials and routes |

Source: `node scripts/get-work-item.js 80703` and `65366`. Comments were not returned by the script. `node scripts/sync-collection.js` produced no output; the collection file on disk was used as-is.

## Core Understanding
**Business goal (from your note, not from the work item, which has no description):** for supplier AirArabiaPlus, the check that the `selectedBundles` list count equals the offer's journeys count must be **removed** when selecting ancillaries and seat map. Bundles are now cached from Search, so the request-time check is no longer valid.

Expected after the change:
- Ancillary and SeatMap requests with a `selectedBundles` list whose count differs from the offer's journey count (for example fewer entries, or an empty list on a return offer) are **not rejected** for that reason.
- Behaviour for other validations is unchanged.

**Gaps (not defined in the work item):**
- Exact current error (status, code, message) of the validation being removed. Not documented anywhere in this repo.
- Which flows it applies to. You named ancillaries and seat map. Possibly also AddPassenger, Book and Hold, which also take `selectedBundles`. Not confirmed.
- Whether the validation is removed for AirArabiaPlus only or for all suppliers.
- What the cached bundle is when `selectedBundles` is empty (the default bundle from Search?) and how a wrong or unknown `journeyKey` / `selectedBundleCode` should behave now.
- No acceptance criteria. The tests below are proposed, not agreed.

## Extracted Parameters & Context
- **Supplier:** `AirArabiaPlus`. It is in the Swagger `Supplier` enum (from `generated/bug-75284/swagger-*.json`), next to `AirArabia`. Story 65366 says One-API follows the same flows as AirArabia, with an aggregator Search.
- **Credentials:** none found in the repo for AirArabiaPlus. The collection and `staging.postman_environment.json` contain no AirArabia values (the environment has `Supplier_Name=AegeanV21`, `Credentials_Selector=EGY`). The Swagger `CredentialsSelector` enum is `EGY, UAE, KSA, USA, UAE2, KWI, KSA2, EGY2, EGY3`. **Which selector holds AirArabiaPlus credentials on the target environment is unknown and must come from you.** The API key (`Head1`) and `Client-Id: NDC-Core` already used for other work items are enough to authenticate.
- **Environment:** none in the work item. Suggested: the STG3 container app you used before (`https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`), but this is an assumption, and the supplier must be configured there.
- **Story 65366 attachment** (`generated/attachments/65366/API TEST CASE LIST.xlsx`): an Air Arabia booking scenario list with no PNRs or credentials filled in. Flows named: one-way and return, with and without connection; basic (1 adult; 1 adult + 1 child + 1 infant; 2 adults); basic with ancillary (seat, meal, baggage); **bundle booking**. Useful as a scenario list. It holds no credentials.
- **Payload fields:** `supplier`, `credentialsSelector`, `responseId`, `selectedOfferId`, `selectedBundles[{journeyKey, selectedBundleCode}]`. Both journeyKey and selectedBundleCode are required per entry. An earlier run (FlyNas, work item 64080) found that the journeyKey that works is the part of the GetOfferBundles key before `&`.
- **Edge cases:** one-way (1 journey) vs return (2 journeys) vs multi-city offers; `selectedBundles` empty, shorter than, equal to, and longer than the journey count; bundle for only one of the two journeys of a return offer; unknown `journeyKey` or `selectedBundleCode`; duplicate journeyKey; same checks on a non-AirArabiaPlus supplier (regression, only if the change is meant to be AirArabiaPlus-only); the same on V1 and V2 routes if both exist.

## Targeted API Endpoints
From the Postman collection and the Swagger files in `generated/bug-75284/` (the collection does not contain AirArabia requests, so the supplier fields must be changed):
| Request | Method | Path | Relevance |
|---|---|---|---|
| CI_FlightSearchRequest | POST | api/V2/FlightSearch/Search | Get offers with their cached bundles (`haveBundles`) |
| CI_FareConfirmRequest | POST | api/V2/FlightSearch/FareConfirm | Needed before bundles/ancillaries/seats |
| GetOfferBundles | POST | api/v2/Bundles/GetOfferBundles (also api/Bundles/GetOfferBundles) | Returns the journey keys and bundle codes to use |
| CI_AddPassenger Copy | POST | api/v2/Passenger/AddPassengerDetails | Sends `selectedBundles`; likely in scope (to confirm) |
| CI_GetAncillary Copy | POST | api/v2/Ancillary/GetAncillary | **In scope:** ancillaries with `selectedBundles` |
| (not in collection) | POST | api/v2/SeatMap/Seat | **In scope:** seat map with `selectedBundles` |
| (not in collection) | POST | api/v2/SeatMap/SeatAfterHold | Seat map after hold (to confirm) |
| CI_FlightBookRequest / CI_FlightHoldRequest | POST | api/v2/FlightBooking/Book, /Hold | Only if the story covers them; they create data |

## Actionable Reproduction / Test Steps
Search, FareConfirm, GetOfferBundles, GetAncillary and Seat are read-only. Do not call Book/Hold unless you ask for it.
1. Get from you: environment URL, the AirArabiaPlus `credentialsSelector`, and whether other suppliers or flows are in scope.
2. Search (`supplier: AirArabiaPlus`) for a one-way route and for a return route; confirm the offers have bundles. Record `responseId`, `offerId`, journey count.
3. FareConfirm on one offer of each type; record the new `responseId` and `offerId`.
4. Call GetOfferBundles; record the journey keys and bundle codes.
5. Baseline: GetAncillary and SeatMap with `selectedBundles` = one valid entry per journey. Expect success.
6. Main check, return offer (2 journeys): send `selectedBundles` with **one** entry, and with `[]`. Expect no "count must match journeys" error (before the change: rejection). Compare with the pre-change environment if available.
7. Send more entries than journeys. Record the behaviour (not specified).
8. Send an unknown `journeyKey` / `selectedBundleCode`. Record the behaviour; confirm no 500.
9. One-way offer (1 journey): send `[]` and one valid entry. Expect success.
10. Repeat steps 5-9 on `api/v2/SeatMap/Seat` (and `SeatAfterHold` only if in scope).
11. Regression: another supplier (for example AirArabia) with a mismatching count. Expect the behaviour agreed in step 1.
12. Capture request, raw response and `transactionId` for each step as evidence.

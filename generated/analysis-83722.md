# Analysis – Work Item 83722

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/83722 (fetched with `scripts/get-work-item.js`, 2026-12-17). The project in the URL is assumed from the earlier analyses in this repo. The script output does not include it.

## Work Item Summary
| Field | Value |
|---|---|
| ID | 83722 |
| Type | Bug |
| Title | Bug 83672: [AegeanV21][Hold][STG] AncillaryRef 'SRVDEF2b003b91ab949' is invalid for Journey 'FLT73005b01ab93c'. |
| State | Resolved |
| Acceptance Criteria | Empty (Bug) |
| Attachments | None |
| Comments | The fetch script does not return comments, so none were reviewed. |

## Core Understanding (Bug)
**Actual behavior**
- Supplier is Aegean (V21, STG), route **CAI-ATH-LHR** (a connection).
- Every Hold or BookAndPay that carries a **baggage** item fails. The scenarios listed are:
  - 1 ADT, bag only (BULK)
  - 1 ADT, meal + bag (twice)
  - 1 ADT, meal + bag + seat
  - 2/2/2 (ADT/CHD/INF), meal + bag + seat (twice)
- With 1 ADT, Hold returns **409** `"Error happened in Hold ,No PNR Printed"`. This hides the real cause.
- With 2/2/2, Hold returns **400** `BUSINESS_CONFLICT`: `AncillaryRef '...' is invalid for Journey '...'`.
- **FareCheck accepts the same bag (200)** and **GetAncillary offers it under that journey key**. The client cannot detect the problem before booking.

**Expected behavior** (inferred, not stated in the item)
- An ancillary offered by GetAncillary and accepted by FareCheck should be accepted by Hold and BookAndPay. Alternatively it should not be offered at all.
- The 1 ADT case should surface the real `BUSINESS_CONFLICT` reason, not a generic 409.

**Likely area** (hypothesis only, not confirmed)
- The ancillary-to-journey key mapping is wrong for multi-segment journeys (CAI-ATH-LHR). The ancillary ref is probably bound to the wrong journey, or to one segment.

**Resolution**
- The item is **Resolved** but has no fix description in the fetched data. The fix needs verifying (see `ado-fix-verifier`).

## Extracted Parameters & Context
- Supplier: **Aegean (V21)**. The Postman collection `Accelya Standard V21` has an "Aegean Work Flow".
- Environment: **STG**. The exact App Service URL is not given. `confige/services-map.json` lists only `booking-api-dev/stg` and Amadeus, which do not match. `environments/staging.postman_environment.json` holds `requestUrl`, `Supplier_Name`, `Credentials_Selector`, `ClientId` and `apiKey` (secrets not read or reproduced here).
- Route and date: CAI → LHR via ATH, departure **2026-12-29**. The repro payload in the item is a *search* body.
- Search payload: ADT ×2, CHD ×2, INF ×2. Only `searchCriteria` (origin, destination, date) and `passengers` (`passengerTypeCode`, `count`) are given.
- Evidence the item references. These values are copied from the work item and are not secrets:

| Call | Correlation id |
|---|---|
| GetAncillary | `f8a0b142-cafe-4c01-80c6-2cec321c9799` |
| Hold | `1ce23e4e-a751-4c9f-9d4f-6e7df2b5860d` |

- **Data inconsistencies to be aware of:**
  - The title has `Bug 83672` and journey `FLT73005b01ab93c`, while the description has different ids (`SRVDEF2b009b81ab763` / `FLTeb001201ab74e`). Ancillary and journey keys change per search. Do not reuse them.
  - The title says Hold, while the description also mentions **BookAndPay**.
- Edge cases to cover:
  - Bag only (BULK), meal + bag, meal + bag + seat.
  - 1 ADT versus 2/2/2.
  - Connecting versus direct routes.
  - Per-passenger versus per-journey ancillaries.
  - Error handling: the 409 masks the 400.

## Targeted API Endpoints
From the Postman collections in `C:\Users\M_m3arek\Downloads`. The workspace `collections/api.postman_collection.json` does not exist, and `scripts/sync-collection.js` is empty, so no sync was run.

| Step | Method / URL | Collection |
|---|---|---|
| GetAncillary | POST `{{requestUrl}}api/V2/Ancillary/GetAncillary` | NDC Integrations Caching - V2 |
| FareCheck | POST `{{requestUrl}}api/v2/Ancillary/FareCheck` | NDC Integrations Caching - V2 |
| Hold | POST `{{requestUrl}}api/V2/FlightBooking/Hold` | NDC Integrations Caching - V2 |
| BookAfterHold | POST `{{requestUrl}}api/V2/FlightBooking/BookAfterHold` | NDC Integrations Caching - V2 |
| CancelAfterHold (cleanup) | POST `{{requestUrl}}api/V2/FlightBooking/CancelAfterHold` | NDC Integrations Caching - V2 |

- Headers: `x-api-key` and `Client-Id`.
- The CI flow collection `NDC Integrations 2026 CI - V1 + V2 Automated` has the same V2 requests under `{{baseUrl}}`.
- "BookAndPay" has **no matching request** in these collections. It may be a different endpoint name, so this is an open item.
- The Search/Availability call is in the `Availability-Integration` collection. I did not locate its exact path.

## Actionable Reproduction / Test Steps
1. Confirm the target is **STG** (never production). Set `requestUrl`, `Supplier_Name` = Aegean V21, `Credentials_Selector`, `Client-Id` and `x-api-key` from the staging environment.
2. Search CAI → LHR (via ATH) for 2026-12-29 with the payload in the item. Start with 1 ADT, then use 2 ADT / 2 CHD / 2 INF.
3. Call **GetAncillary** for the chosen offer. Record the correlation id, the baggage `AncillaryRef` and the journey key it is listed under.
4. Call **FareCheck** with the bag selected. Expect 200 (as reported).
5. Call **Hold** with the bag only (BULK). **Before the fix** this returns 409 "No PNR Printed". **After the fix** it should succeed with a PNR.
6. Repeat Hold for the other combinations: meal + bag, meal + bag + seat, and 2/2/2 with meal + bag + seat. For 2/2/2, before the fix expect 400 `BUSINESS_CONFLICT AncillaryRef ... invalid for Journey ...`.
7. Check that the `AncillaryRef` sent to Hold appears under the journey key it was sent with in the GetAncillary response.
8. Run the **BookAndPay** path (confirm the endpoint name first) with a bag.
9. Regression: a direct route, a bag-less hold, and a seat-only hold must still work.
10. Cancel any holds created (CancelAfterHold).
11. Save the raw JSON responses and correlation ids. Redact keys and tokens.

## Open Items
- Fix description and the fixed build/version are not in the fetched data. Comments were not retrieved.
- STG App Service URL and credentials selector for Aegean V21 are not specified.
- "BookAndPay" endpoint is not in the collections.
- Expected behaviour is inferred, because the Bug has no acceptance criteria.
- `scripts/sync-collection.js` is empty and the workspace collection file is missing.

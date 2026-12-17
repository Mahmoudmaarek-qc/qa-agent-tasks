# Analysis – Work Item 83666

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/83666 (fetched with `scripts/get-work-item.js`, 2026-12-17). The project `NDCIntegrations` is assumed from the earlier analyses in this repo, because `ADO_PROJECT` is not set. The script output does not include it.

## Work Item Summary
| Field | Value |
|---|---|
| ID | 83666 |
| Type | Bug |
| Title | Bug 83664: [AegeanV21][STG] Retrieve returns seats on the wrong passengers (causes a 409 mismatch) |
| State | Resolved |
| Acceptance Criteria | Empty (Bug) |
| Attachments | None |
| Comments | The fetch script does not return comments, so none were reviewed. |

## Core Understanding (Bug)
**Actual behavior**
- Supplier is Aegean (V21, STG, credentials **UAE**), a **round trip** CAI→ATH (2026-12-28) and ATH→CAI (2027-01-04) with **2 ADT, 2 CHD, 2 INF**.
- The booking has paid seats on both segments for the adults and children, plus a **BULK ancillary per journey**.
- **Retrieve returns the seats assigned to the wrong passengers.**
- **Retrieve does not return the booked BULK ancillaries.**
- The wrong-passenger seats cause a **409 mismatch** in FareConfirmAfterHold (correlation id `dd877610-8f6e-41c5-8f7a-7f2612085441`). The title says the seat mismatch is the cause. The item does not show the 409 body.

**Expected behavior** (inferred, not stated in the item)
- Retrieve returns each seat on the passenger who booked it, matching the seat selection sent to Hold.
- Retrieve returns the BULK ancillary for each journey.
- FareConfirmAfterHold on that booking succeeds, with no passenger or seat mismatch.

**Likely area** (hypothesis only, not confirmed)
- The Retrieve response mapper matches supplier seat and service data to passengers by the wrong key. Possible keys are passenger order, the supplier passenger id, or the T-index. The 2 ADT / 2 CHD / 2 INF mix, with infants carrying no seat, makes an index mismatch plausible.
- BULK services are probably dropped or not mapped in the Retrieve ancillary section.

**Resolution**
- The item is **Resolved** but has no fix description in the fetched data. The fix needs verifying (see `ado-fix-verifier`).

## Extracted Parameters & Context
- Supplier: **AegeanV21**, credentials selector **UAE** (not EGY, which other items use).
- Environment: **Staging**. The exact App Service is not given. `environments/app-services` lists NWSTG1–14. Ask the user which one to target.
- Booking evidence in the item (STG test data):

| Item | Value |
|---|---|
| Our booking reference | `NDCEG-BR-F2612101XcVLO` |
| Aegean PNR | `8LFMXK` |
| GDS PNR | `2YM4TZ` |

- Correlation ids in the item:

| Call | Correlation id |
|---|---|
| AddPassengerDetails | `85550e2a-5bfe-42bf-b7c6-e8fd6d0ded13` |
| GetAncillary | `b482f67b-1999-4485-abf2-db679aa3d793` |
| SeatMap | `7c9b7d38-d405-4f3b-9e15-c9ba82de34a9` |
| FareCheck | `49c3695e-3b79-49e8-bd8e-172197af0ea8` |
| Hold | `5e396d8a-d477-422c-90fb-eee01100ed4e` |
| FareConfirmAfterHold (409) | `dd877610-8f6e-41c5-8f7a-7f2612085441` |

- Search payload (from the item's repro field):
  - Passengers: ADT ×2, CHD ×2, INF ×2.
  - SearchCriteria: CAI→ATH `2026-12-28T00:00:00` and ATH→CAI `2027-01-04T00:00:00`.
  - `SearchModifiers`: null.
  - The item's JSON is not valid (`ADT` is unquoted) and uses PascalCase keys. The Retrieve call and the other requests are not included.
- Edge cases to cover:
  - Round trip, with two journeys and four segments.
  - Per-passenger seats with an infant on each adult (infants have no seat).
  - Adult versus child seat mapping order.
  - One BULK ancillary per journey, versus per passenger.
  - Direct one-way booking (regression), and a booking with seats but no ancillary.
  - The 409 on the post-hold reprice (FareConfirmAfterHold) should also be checked after Retrieve is fixed.
- Data notes:
  - The title shows `Bug 83664`, while the item id is 83666. The same pattern appears in the earlier analysis for 83722.
  - Keys (journey, segment, ancillary, cell ids) change for every search. Do not reuse them.

## Targeted API Endpoints
From the Postman collection `NDC Integrations Caching - V2` in `C:\Users\M_m3arek\Downloads`. The workspace `collections/api.postman_collection.json` does not exist, and `scripts/sync-collection.js` is empty, so no sync was run.

| Step | Method / URL |
|---|---|
| Search | POST `{{requestUrl}}api/V2/FlightSearch/Search` |
| FareConfirm | POST `{{requestUrl}}api/V2/FlightSearch/FareConfirm` |
| AddPassengerDetails | POST `{{requestUrl}}api/v2/Passenger/AddPassengerDetails` (infants need `ParentPaxRefId`) |
| GetAncillary | POST `{{requestUrl}}api/V2/Ancillary/GetAncillary` |
| SeatMap (pre-hold) | POST `{{requestUrl}}api/v2/SeatMap/Seat` |
| FareCheck | POST `{{requestUrl}}api/v2/Ancillary/FareCheck` |
| Hold | POST `{{requestUrl}}api/V2/FlightBooking/Hold` |
| **Retrieve** (under test) | POST `{{requestUrl}}api/V2/FlightBooking/Retrieve` |
| FareConfirmAfterHold | POST `{{requestUrl}}api/V2/FlightBooking/PnrReprice` (named `Reprice` in the older collections) |
| CancelAfterHold (cleanup) | POST `{{requestUrl}}api/V2/FlightBooking/CancelAfterHold` |

- Headers: `x-api-key` and `Client-Id` (`NDC-Core`).
- Credentials selector for this item is **UAE**.
- The exact endpoint name for the "FareConfirmAfterHold" step in the work item is assumed to be `PnrReprice`. Confirm it.
- Retrieve request body is not in the item. In the collection it uses the Hold output (`pnr`, `gdsPNR`, `bookingToken`).

## Actionable Reproduction / Test Steps
1. Confirm the target is **STG** and which App Service (NWSTG1–14). Never production. Use `Supplier=AegeanV21` and `credentialsSelector=UAE`.
2. Search the round trip CAI→ATH 2026-12-28 and ATH→CAI 2027-01-04 with 2 ADT, 2 CHD, 2 INF.
3. FareConfirm, then AddPassengerDetails. Link each infant to an adult with `ParentPaxRefId`, and use distinct names and passport numbers.
4. GetAncillary. Record the BULK ancillary code under each journey key.
5. SeatMap. Pick **paid seats on both journeys' segments for each adult and child**, in different rows. Aegean rejects adjacent seats for passengers travelling with infants (`AEGEAN_INFANT_ADJACENT_SEATS_NOT_ALLOWED`).
6. FareCheck with the seat and BULK selection. Note that FareCheck returned 409 `OperationNotSupported` for AegeanV21 on NWSTG3 in the 83722 verification.
7. Hold with the BULK ancillary per journey and the seats. Record the PNR, gdsPNR and booking token.
8. **Retrieve** the booking. Check that:
   - each seat (cell code) is on the same passenger it was selected for in Hold,
   - the BULK ancillary appears for each journey,
   - passenger count and types match (2/2/2).
9. Run **FareConfirmAfterHold** (`PnrReprice`) on the held booking. Before the fix, expect 409. After the fix, it should succeed.
10. Regressions:
    - one-way booking with seats,
    - round trip without seats or ancillaries,
    - seats only (no BULK).
11. Cancel the holds (CancelAfterHold).
12. Save the raw JSON responses and correlation ids. Redact keys and tokens.

## Open Items
- Fix description and the fixed build/version are not in the fetched data. Comments were not retrieved.
- The target App Service (NWSTG1–14) is not specified.
- The Retrieve request and response bodies are not in the item. The exact shape of "wrong passengers" (swapped, shifted or duplicated) is unknown.
- The 409 response body from FareConfirmAfterHold is not in the item.
- Whether the BULK ancillary should appear per journey or per passenger in Retrieve is not stated.
- Expected behaviour is inferred, because the Bug has no acceptance criteria.
- `scripts/sync-collection.js` is empty and the workspace collection file is missing.

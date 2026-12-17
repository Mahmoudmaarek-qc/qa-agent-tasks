# Analysis – Work Item 84003

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84003 (fetched with `scripts/get-work-item.js`, 2026-12-17). The project `NDCIntegrations` is assumed from the earlier analyses in this repo, because `ADO_PROJECT` is not set.

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84003 |
| Type | Bug |
| Title | Bug 83995: [AirArabiaPlus + STG] [AirArabiaPlus V3 new supplier (US-78762)] E5/3O: GetAncillary and SeatMap segment keys do not match the offer, FareCheck refuses the selections |
| State | Resolved |
| Acceptance Criteria | Empty (Bug). The description has an Expected section and cites requirement ids (see below). |
| Attachments | 1: `BUG1_TC-APLUS-008_request_response.json`, saved to `generated/attachments/84003/` and reviewed |
| Comments | The fetch script does not return comments, so none were reviewed. |

## Core Understanding (Bug)
**Actual behavior**
- Supplier **AirArabiaPlus**, STG, **API V3** (new supplier, User Story 78762), carriers **E5** and **3O**.
- The same flight segment gets **three different keys in three responses**. Decoded from base64, using the attachment's case (E5, CAI→MCT, 2026-12-27 07:30):

| Where | Key (segment part) |
|---|---|
| Offer; FareCheck; SeatMap `flightSegments`; GetAncillary `segments`, `journeys.segmentRefIds` and `journeysAncillariesDetails` | `E5$CAI/MCT$470986$20261227073000$20261227131000` (with trip id `470986`) |
| GetAncillary `segmentsAncillariesDetails` (meals) and the per-passenger `segmentAncillariesAvailability` | `E5$CAI/MCT$null$20261227073000$20261227131000` (trip id literally `null`) |
| SeatMap `segmentSeatMapDetails` with seats, and the per-passenger `passengersSeatMapAvailability` | `E5$CAI/MCT$$20261227073000$20261227131000` (empty trip id) |

- The SeatMap returns **two seat maps for one segment**: the offer-key map has 0 seat rows, and the empty-trip-id map holds the seats (156 per the item; the attachment confirms the second map is the one the availability lists point to).
- FareCheck with any selection returns **409**, whichever key is sent:
  - key as listed: `Segment key '…' selected by passenger 'A1' is not valid for this offer`
  - offer key, meal: `Passenger 'A1' selected ancillaries for an invalid segment`
  - offer key, seat: `Seat map for segment '…' was not found. Please call SeatMap before submitting seat selections.`
- Impact: no meal, baggage or seat can be sold on E5 or 3O. Reported in 4 of 4 E5/3O cases with selections (TC-APLUS-008 to 011, run 002, and the same in run 001). 3O CMN-SAW shows the same pattern with `CMN/SAW$$…`.
- Related closed bugs: 80196 (GetAncillary 409) and 80197 (SeatMap 409). Both calls now return 200 but with these keys.

**Expected behavior** (stated in the item)
- One key per segment in every response.
- SeatMap returns one map, with the seats.
- GetAncillary lists meals under the offer's segment key.
- FareCheck accepts the selection and returns 200.

**Rules cited as violated:** REQ-SEAT-001 (seat map per segment), REQ-ANC-001 (ancillaries per passenger and per journey or segment), REQ-CHECK-001 (FareCheck confirms bundles, ancillaries and seats together and returns `order.offerId`), BR-SEL-008 (baggage is journey-level; meals and seats are segment-level). I did not find these requirement documents. The wording is quoted from the work item.

**Likely area** (hypothesis only, not confirmed)
- The mapping layer builds the segment key from different fields in each call. The trip id is taken from the offer in one case, defaulted to `null` in the GetAncillary path, and left empty in the SeatMap path.

**Resolution**
- The item is **Resolved** but has no fix description in the fetched data. The fix needs verifying (see `ado-fix-verifier`).

## Attachment review: `BUG1_TC-APLUS-008_request_response.json`
Case TC-APLUS-008, run `…air-arabia-plus-v3-new-supplier-run-002`. Request and response bodies only, with header names and no values.

| Call | Path | Status | Correlation id |
|---|---|---|---|
| 05_GetAncillary | POST `/api/V3/Offers/GetAncillary` | 200 | `b9a074dd-acd7-4d3c-b6e9-41cfee6ef736` |
| 06_SeatMap | POST `/api/V3/Offers/SeatMap` | 200 | `ae128863-5e50-4da3-96a5-963021b0782b` |
| 07_FareCheck | POST `/api/V3/Order/FareCheck` | **200** | `9625e77f-df7b-41fa-a0a1-6712cbf09900` |

- The key mismatch described in the item is **confirmed in this data**: GetAncillary meals under the `null` key, SeatMap seats under the empty trip id key, offer key `470986`.
- **The attached FareCheck is not the failing call.** Its request body holds only an `offerId` (no meal, baggage or seat selection) and it returns 200. The 409 calls with selections are not in the attachment. The V3 FareCheck request shape for selections is therefore unknown here.
- Passengers in the case: `A1` (ADT) and `C2` (CHD), plus an infant (offer id prefix `A1C1I1`).
- The V3 response field names differ from the V2 ones used in the Aegean items. Examples: `segments` (not `flightSegments`) and `passengersAncillariesAvailability` (spelled correctly) in GetAncillary; `segmentSeatMapDetails` with `seatRows` in SeatMap.
- GetAncillary shows 6 meal options on the segment (for example `LKRRC`, `VBY`) and 3 baggage options at journey level (`20 Kg 1 Piece`, `30 Kg 1 Piece`, `30 Kg Total in 2 Piece`).

## Extracted Parameters & Context
- Supplier: **AirArabiaPlus**. Credentials selector: the offer id contains `EGY`, so the cases ran with EGY.
- Environment: **STG**. The exact App Service is not given. `environments/app-services` lists NWSTG1–14. Ask the user which one.
- Search: CAI→MCT on **2026-12-27**, 1 ADT + 1 CHD + 1 INF, first E5 offer. Also 3O (for example CMN→SAW).
- Request headers seen on the V3 calls (names only): `AgencyID`, `AgencyName`, `AgencyCode`, `AgencyCurrency`, `AgencyCollectionId`, `BranchId`, `BranchName`, `BranchCode`, `CountryId`, `CountryName`, `UserId`, `AllowedVersions`, `Content-Type`, `Accept`. The values are not in the item. This is a **different auth and header scheme** from the V2 calls (`x-api-key` and `Client-Id`).
- Test run reference: `AirArabiaPlusSTGV3(bookingrun)__AirArabiaPlus__2026-12-14_13-24-01__ndc-wt-api.air-arabia-plus-v3-new-supplier-run-002` (2026-12-14), test cases TC-APLUS-008 A7, 009 A7–A9, 010 A7–A9, 011 A7–A10, feature `air-arabia-plus-v3-new-supplier`, FINDING-004.
- Edge cases to cover:
  - E5 and 3O, one connecting and one direct route, because 3O CMN-SAW showed the same pattern with `CMN/SAW$$`.
  - Meal only, baggage only (journey level), seat only, and meal + baggage + seat together.
  - ADT, CHD and INF (infants carry no seat).
  - Key equality across the Offer, GetAncillary, SeatMap and FareCheck responses, including the per-passenger availability maps.
  - The 3 FareCheck 409 variants must no longer appear. Check both the listed key and the offer key.
  - Multi-segment journeys, where a per-segment key must stay unique per segment.

## Targeted API Endpoints
The V3 calls are taken from the attachment. **No V3 Postman collection was found** in this workspace or in `Downloads`, so the other V3 paths are not known. `collections/api.postman_collection.json` does not exist, and `scripts/sync-collection.js` is empty, so no sync was run.

| Step | Method / URL | Source |
|---|---|---|
| GetAncillary | POST `/api/V3/Offers/GetAncillary` (body: `offerId`) | Attachment |
| SeatMap | POST `/api/V3/Offers/SeatMap` (body: `offerId`) | Attachment |
| FareCheck | POST `/api/V3/Order/FareCheck` (body: `offerId` in the attached no-selection case) | Attachment |
| Search, FareConfirmOffer, GetOfferAvailableBundles, AddPassengersDetails | V3 paths **unknown** | Step names from the item's repro |

- The selection fields on the V3 FareCheck request are not in any available source.

## Actionable Reproduction / Test Steps
1. Confirm the target is **STG** and which App Service (NWSTG1–14). Never production. Get the V3 agency headers (see above) and the V3 base paths from the user or the V3 collection.
2. Search CAI→MCT 2026-12-27, 1 ADT + 1 CHD + 1 INF. Take the first **E5** offer.
3. FareConfirmOffer, GetOfferAvailableBundles, AddPassengersDetails.
4. GetAncillary, then SeatMap, each with the returned `offerId`.
5. Decode the segment keys (base64) in the Offer, GetAncillary and SeatMap responses. For the segment, check that:
   - `segmentsAncillariesDetails` and the per-passenger `segmentAncillariesAvailability` use the offer's key,
   - `segmentSeatMapDetails` has **one** map, under the offer's key, with the seat rows,
   - `passengersSeatMapAvailability` uses the same key.
6. FareCheck with one meal. Then with one seat. Then with baggage, and with all three together. First use the key listed in GetAncillary or SeatMap, then the offer key. Expect 200 and `order.offerId` in the response. Before the fix, expect 409.
7. Repeat for **3O** (for example CMN→SAW, and a direct route) and for a second E5 route.
8. Regression: a booking with no selections (FareCheck 200), and one passenger-type mix (ADT only).
9. Save the raw JSON, correlation ids and the decoded key comparison. Redact all headers and tokens.

## Open Items
- Fix description and the fixed build/version are not in the fetched data. Comments were not retrieved.
- The target App Service (NWSTG1–14) is not specified.
- **V3 API collection, base paths for Search / FareConfirmOffer / bundles / AddPassengersDetails, the agency header values and the FareCheck selection body are not available.** The verification cannot run without them.
- The attached FareCheck returns 200 and has no selections. The failing 409 requests are not attached.
- The requirement documents (REQ-SEAT-001, REQ-ANC-001, REQ-CHECK-001, BR-SEL-008) were not found. The quotes come from the work item.
- Expected behaviour is taken from the item's Expected section, because the Bug has no acceptance criteria.
- `scripts/sync-collection.js` is empty and the workspace collection file is missing.

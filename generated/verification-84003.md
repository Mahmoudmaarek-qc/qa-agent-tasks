# Verification Report – Bug 84003

## Verification Verdict: NOT VERIFIED (blocked at AddPassengerDetails on NWSTG3)

I could not reach the calls the bug is about (GetAncillary, SeatMap, FareCheck), so the fix was **not tested**. This report is neither PASSED nor FAILED.

The V3 routes do not exist on NWSTG3 (see below), so, as you asked, I ran the V2 equivalent with supplier AirArabiaPlus. The V2 flow stops at **AddPassengerDetails**, which returns 400 `Failed to deserialize the selected offer.` for every AirArabiaPlus offer I tried. GetAncillary and SeatMap both require a completed AddPassengerDetails step, so they cannot be called either.

## Target Environment Metadata
| Field | Value |
|---|---|
| Bug ID | 84003 (title references 83995): AirArabiaPlus V3, E5/3O segment keys differ between Offer, GetAncillary and SeatMap, so FareCheck returns 409 |
| App Service | NWSTG3 |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AirArabiaPlus / EGY (the offer id in the attachment contains `EGY`) |
| API used | **V2** (`/api/V2/...`, `/api/v2/...`), at the user's instruction. The bug is reported against V3. |
| Checked on | 2026-12-17 |

## Why V2 was used
- NWSTG3's swagger has 15 groups and 60 paths, all v2. No path contains `V3`.
- POST `/api/V3/Offers/GetAncillary`, `/api/V3/Offers/SeatMap` and `/api/V3/Order/FareCheck` return **404** (empty body, no credentials). The V2 GetAncillary route returns 401, so it exists.

## What was run (V2, E5, CAI→MCT, 2026-12-27, 1 ADT + 1 CHD + 1 INF)
| Step | Endpoint | Status | Correlation id |
|---|---|---|---|
| Search | POST `api/V2/FlightSearch/Search` | 200, 1 offer (E5753, 07:30–13:10, the bug's flight; can be held, has ancillaries and seats) | `ebf5ba09-abab-4146-9be7-6fa331fdd823` |
| FareConfirm | POST `api/V2/FlightSearch/FareConfirm` | 200 | – |
| GetOfferBundles | POST `api/V2/bundles/GetOfferBundles` | 200 | `40402ce4-e06a-4858-9165-98cd74a8b0a3` |
| **AddPassengerDetails** | POST `api/v2/Passenger/AddPassengerDetails` | **400** `SelectedOfferId: Failed to deserialize the selected offer.` | `7a2a330f-4748-4d5d-8e1c-79e103c4e44c` |
| GetAncillary (skipping AddPassenger) | POST `api/V2/Ancillary/GetAncillary` | 400 `AddPax step must be completed with valid contact and passenger data.` | `c52faa1c-a415-49a2-8dc8-67703905588a` |
| SeatMap (skipping AddPassenger) | POST `api/v2/SeatMap/Seat` | 400 same message | `f46da695-f971-4d64-bbe9-88212b1886c2` |

Variants of AddPassengerDetails, each with a fresh search, all returned the same 400:
| Variant | Correlation id |
|---|---|
| 1 ADT only | `2bfa459a-1aa4-4631-bf6c-8ccf68b0107b` |
| 1 ADT + 1 CHD | `e310d9be-04fc-4cd1-9f8a-a53025812c52` |
| 1 ADT + 1 CHD + 1 INF, using the search offer id (not the FareConfirm one) | `1ea916a7-238f-42e9-84c3-e4f52132f380` |

- The AddPassengerDetails body matches the collection's shape, and the offer id sent is byte-identical to the one FareConfirm returned. The swagger schema for FareConfirm and AddPassengerDetails has no field I left out.
- As a control, **Aegean's** AddPassengerDetails worked on the same host earlier in this session (83722 and 83666 verifications). The failure is specific to AirArabiaPlus offers.
- I did not change the supplier setup or send any booking, ticketing or cancellation calls. All calls are searches, fare confirmation, bundle listing and rejected requests. Nothing was held or booked.

## One partial observation (not evidence for or against the fix)
GetOfferBundles on V2 returns the journey key in the same form as the bug's offer key: `E5$CAI/MCT$470986$20261227073000$20261227131000`. That is the "offer" key from the bug's table. The GetAncillary meal key (`$null$`) and the SeatMap seat key (`$$`) cannot be observed without a successful AddPassengerDetails, so the actual bug is not checked.

## Comparison Summary
Before (from the work item): FareCheck 409 on every meal, baggage or seat selection, and three keys for one segment. After: **not tested**.

## Open Items and next steps
1. **AddPassengerDetails fails for AirArabiaPlus on NWSTG3 (V2).** This may be an environment or deployment problem (for example, a different build or config from the one that ran the original test), or a separate defect. It needs a developer to look at the `Failed to deserialize the selected offer` error for the correlation ids above.
2. Say which App Service ran the original V3 test (the attachment's run used `ndc-wt-api`), or whether another NWSTG instance has AirArabiaPlus working. I can rerun there.
3. Once AddPassengerDetails succeeds, the remaining steps are in `generated/analysis-84003.md`. In particular, check that the segment key is identical in the Offer, GetAncillary and SeatMap responses, that SeatMap returns one map with the seats, and that FareCheck returns 200 for meal, baggage and seat on E5 and 3O.

Harness and sanitized logs (API key verified not present): `generated/verify-84003/` (`run.js`, `probe.js`, `probe2.js`, `*-log.json`). It reuses `generated/verify-83722/lib.js` and `flow.js`.

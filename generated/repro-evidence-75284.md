# Reproduction Evidence: Bug 75284 (TKConnect Hold/Retrieve, paid seat vs TotalAmount)

**Status: NOT REPRODUCED** (consistent with the work item state, Resolved)

- Executed: 2026-12-03, about 15:45-16:00 UTC
- Target: STG1 `https://ndc-integration-stg-ne.azurewebsites.net/`, V2 endpoints used in place of V3 (as instructed)
- Supplier / selector: TKConnect / EGY
- Scenario: CAI-IST, 2026-12-16, 1 ADT, flight TK 695, paid seat 7A, free meal GFML
- Secrets: the API key is not written to any file here.

## Steps executed
| # | Call | Result |
|---|---|---|
| 1 | `POST api/V2/FlightSearch/Search` | 200, TK 695 offer found |
| 2 | `POST api/V2/FlightSearch/FareConfirm` | 200, base total 17,514.80 EGP |
| 3 | `POST api/v2/Passenger/AddPassengerDetails` | 200 |
| 4 | `POST api/V2/Ancillary/GetAncillary` | 200, GFML found (code `AncillaryServiceNN`, price 0) |
| 5 | `POST api/v2/SeatMap/Seat` | 200, seat 7A `AvailablePaid`, 1,298.00 EGP |
| 6 | `POST api/V2/FlightBooking/Hold` with `passengersSelectedSeats` and `passengersSelectedAncillaries` | **200**, PNR UZ4MZD |
| 7 | `POST api/V2/FlightBooking/Retrieve` x3 | **200 x3** |
| 8 | `POST api/V2/FlightBooking/PnrReprice` (the V2 FareConfirmAfterHold) | **200** |
| 9 | Retrieve again, then `CancelAfterHold` | 200, 200 (hold cancelled) |

## Results
| Check | Expected | Actual |
|---|---|---|
| Base fare | n/a | 17,514.80 EGP |
| Seat 7A price | n/a | 1,298.00 EGP |
| Expected total | 18,812.80 | n/a |
| Hold `totalAmount` | 18,812.80 | **18,812.80**, `totalSelectedSeatsAmount` 1,298.00 |
| Retrieve 1, 2, 3 `totalAmount` | 200 and 18,812.80 | **200 x3, 18,812.80**, seat amount 1,298.00 |
| PnrReprice `totalAmount` | 200 and 18,812.80 | **200, 18,812.80**, seat amount 1,298.00 |
| 409 "Booking data mismatch detected on Supplier side" | must not occur | **not seen** |

Hold, Retrieve and PnrReprice agree and include the paid seat.

## Correlation IDs
- Hold: `56f3d7b7-5e40-4ab0-8e6e-1bca50a9c598`
- Retrieve 1-3: `02b3715b-5509-4c7d-8cb9-ed94d483d698`, `1dc0fd66-8c87-4841-b124-29ca8d9458a5`, `1047d77f-7c4d-4de4-9ec4-6a21c13dd4cf`
- PnrReprice: `5268ccc4-5de3-4725-8f70-1fbd75d09a22`

## Differences from the bug report and limitations
- **V2, not V3:** The V3 FareCheck step does not exist in V2. PnrReprice after Hold stands in for FareConfirmAfterHold; there is no pre-hold FareCheck with seats, so the 19,028.80 pre-hold FareCheck total was not exercised. `isFareCheckRequired` was false on GetAncillary and SeatMap.
- **Prices differ:** Base 17,514.80 (report: 17,704.80) and seat 1,298.00 (report: 1,324.00), because fares and seat prices change by day. Seat 7A and meal GFML are the same.
- **BookAfterHold not run:** The bug stops at FareConfirmAfterHold, and BookAfterHold would issue a ticket.
- **Single run:** one successful passenger, one date, one booking. Seat-only, multi-passenger and paid-ancillary cases were not run.
- **Request format (not in the bug):** the V2 seat and ancillary format came from the Swagger spec at `swagger/BookingV2/swagger.json`. Hold needs `passengersSelectedSeats: { PAX_1: { setSegmentsSeats: { SEG_M_1: { cellCode, cellId } } } }`, and the meal's `ancillaryCode` is the `AncillaryServiceNN` code, not `GFML`.
- **Not a verdict on 409 behaviour:** an invalid ancillary code (`GFML`) returns 400 with a clear message, and a seat in a wrong shape returned a generic 400 with an empty `Context`. Neither is the reported bug; the second may be worth a ticket.

## Root cause observation
No data mismatch observed. On this run the integration total and the validated supplier total both include the seat.

## Cleanup on STG1
- UZ4MZD: hold cancelled (CancelAfterHold 200).
- TNDP42: an earlier test hold, cancelled (200).
- URC3YX: an earlier test hold from a probing step. A cancel was sent, but I did not record the result. Its hold expires on its own at about 16:00 UTC.

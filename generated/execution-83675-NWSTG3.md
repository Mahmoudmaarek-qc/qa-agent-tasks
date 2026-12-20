# Execution Report – Work Item 83675 (Air Blue – Void)

Run date: 2026-12-20. Environment: NWSTG3 (https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/). Supplier: AirBlue, credentialsSelector EGY (UAE for TC-26). Suite: `generated/test-cases-83675.md` (32 cases). Raw calls: `generated/batch/log83675-run.json`, observations: `generated/batch/obs83675.json`.

**Result: 9 Pass, 3 Fail, 19 Blocked, 1 Not Run.** 'Valid in Scope' is left empty for review.

## Blocker
- Book on AirBlue fails on both EGY and UAE with `Not Enough Account Balance | Agency account limit exceeded` (HTTP 409, supplier code 189). No ticketed booking could be created, so every case that needs a ticketed booking is Blocked. Fix: top up or raise the AirBlue agency limit on NWSTG3, then re-run.
- Void on an unpaid hold is rejected: `PNR not Refunded | Failed to refund. The requested coupons are not in a refundable state (code:193)`. Booking stays OnHold. Because of this, Void cannot succeed on any booking available to me.

## Findings
1. **Void with an unknown PNR leaks an internal supplier exception** (TC-12): 409 with `Unhandled exception in AirBookModify | Object reference not set to an instance of an object.`
2. **Surname is not required by Void** (TC-14): a request with no surname reaches the supplier. Confirm if intended.
3. **Void error messages are raw supplier text** and do not say the booking is unticketed or cancelled (TC-06, TC-20).
4. **Wrong surname, token, or selector return the same error as valid ones** while the state check fails first, so these checks are inconclusive (TC-13, TC-18, TC-22, TC-26).
5. **Seat flow confirmed:** Book and Hold are rejected without seats (TC-30). Seats are sent as `PassengersSelectedSeats: {paxKey: {setSegmentsSeats: {segKey: {cellCode, cellId}}}}`.

## Results

| ID | Title | Status | Actual |
|---|---|---|---|
| TC-01 | Void a freshly booked 1 ADT one-way AirBlue booking | Blocked | Book with valid seats (accepted by validation) returned 409: Book fails at AirBlue: 'Not Enough Account Balance / Agency account limit exceeded' (EGY and UAE selectors), so no ticketed booking can be created. Void of a ticketed booking could not be tested. |
| TC-02 | Retrieve after Void shows the booking as voided | Blocked | Needs a successful Void. Void was rejected on an unpaid hold (booking stayed OnHold after Retrieve). |
| TC-03 | voidCapability on Book and Retrieve is present and consistent for AirBlue | Blocked | Partial: Hold and Retrieve both returned voidCapability=FullVoidOnlyAllowed (consistent). Book could not be run (balance), so Book vs Retrieve was not compared. |
| TC-04 | Void behaviour matches the voidCapability value returned by Book | Blocked | voidCapability=FullVoidOnlyAllowed. Void of an unpaid hold was rejected (409). Ticketed void not testable (balance). |
| TC-05 | Void a booking created via Hold then BookAfterHold | Blocked | BookAfterHold needs payment; blocked by the same account balance limit. Not run. |
| TC-06 | Void an unpaid/held (unticketed) AirBlue booking | Fail | Void on an unpaid hold (PNR MNAOJV) returned 409 'PNR not Refunded / Failed to refund. The requested coupons are not in a refundable state (code:193)'. Booking stayed OnHold. The rejection is allowed by the case, but the message is raw supplier text and does not say the booking is not ticketed. Confirm the intended behaviour with the owner. |
| TC-07 | Void a multi-passenger booking (ADT + CHD + INF) | Blocked | Hold ADT+CHD+INF with seats worked (INF excluded from seats); Void of the hold rejected 409 (not refundable). Ticketed void blocked by balance. |
| TC-08 | Void a round-trip booking | Blocked | Round-trip hold with a seat per segment worked; Void of the hold rejected 409 (not refundable). Ticketed void blocked by balance. |
| TC-09 | Void a booking that includes ancillaries (baggage/meal/seat) | Blocked | Needs a ticketed booking with ancillaries (balance). Not run. |
| TC-10 | Void with the optional voidTickets list (ticketNumber, carrierCode) | Blocked | Needs a ticketed booking with ticket numbers (balance). Not run. |
| TC-11 | Void the same PNR twice | Blocked | Both Void calls returned the same 409 (not refundable), so double-void handling could not be observed. |
| TC-12 | Void with an invalid/unknown PNR | Fail | Void with PNR ZZZZZZ returned 409 (not 404/400). Context includes the supplier internal error 'Unhandled exception in AirBookModify / Object reference not set to an instance of an object.' Expected a clear 4xx message with no internal exception text. Same with a valid bookingToken. |
| TC-13 | Void with a wrong surname | Blocked | Wrong surname returned the same 409 'not refundable' as the correct surname, so the surname check cannot be judged while Void is rejected on state. |
| TC-14 | Void with missing mandatory fields (pnr, supplier, surname, bookingToken) | Fail | Missing supplier, pnr and bookingToken return 400 with clear messages. Missing surname is not rejected: the request reaches AirBlue (409 not refundable). Expected 400 for each. May be by design if surname is optional; confirm. |
| TC-15 | Void with an invalid credentialsSelector or unsupported supplier name | Pass | credentialsSelector=XXX and supplier=AirBluee both returned 400 (enum conversion error). The message says 'voidRequestDto field is required', which is misleading but the request is rejected. |
| TC-16 | Void without x-api-key | Pass | No x-api-key: 401 AuthenticationError. |
| TC-17 | Void with an invalid x-api-key | Pass | Invalid x-api-key: 401 AuthenticationError. |
| TC-18 | Void with an expired or mismatched bookingToken | Blocked | Wrong bookingToken returned the same 409 'not refundable' as a valid token (not validated before the state check). Empty bookingToken returned 400. Wrong-token handling is inconclusive. |
| TC-19 | Void a booking outside the supplier void window | Blocked | No aged ticketed booking available (and no ticketed booking can be made). |
| TC-20 | Void a cancelled or flown booking | Pass | Hold cancelled with CancelAfterHold (MFOPBD, FullyCanceled), then Void returned 409 'not refundable'. Rejected with no 500; booking stayed FullyCanceled. Message is raw supplier text. |
| TC-21 | Void with malformed JSON / wrong data types | Pass | Invalid JSON: 400 (errorCode 1001). pnr as number and surname as array: 400 (JSON conversion error). No 500. |
| TC-22 | Surname with special characters / mixed case | Blocked | Lower-case and exact surname both returned the same 409 'not refundable', so case handling cannot be judged. |
| TC-23 | Leading/trailing whitespace and empty values in pnr, gdsPNR, bookingToken | Pass | pnr padded with spaces: 400 'Maximum length of a PNR is 9 characters'. Empty pnr and gdsPNR: 400 'PNR is required'. |
| TC-24 | Concurrent Void requests for the same PNR | Blocked | Both parallel Voids returned 409 (not refundable); the booking is not voidable, so concurrency could not be observed. |
| TC-25 | Void response time and supplier timeout handling | Blocked | Void responded in about 0.7 to 1.4 s (409). No successful Void to time, and no supplier timeout simulated. |
| TC-26 | Void on a different environment/credentialsSelector (EGY vs UAE) for AirBlue | Blocked | UAE hold with a seat worked (CDTBNU). Void with the UAE selector and with the wrong (EGY) selector both returned the same 409, so cross-selector handling is inconclusive. Ticketed void blocked. |
| TC-27 | Void for AirBlue does not affect other suppliers | Not Run | Out of scope for this AirBlue run; no other supplier tested. |
| TC-28 | Void a booking from a previous Book (pre-existing booking, not created in this session) | Blocked | No pre-existing ticketed AirBlue booking available. |
| TC-29 | Void a booking that contains selected seats releases the seats | Blocked | Void of the hold was rejected, so the seat stayed held and unavailable. Seat release after a real void could not be checked. |
| TC-30 | Book without a SeatMap selection is rejected (AirBlue flow requires seats) | Pass | Book without PassengersSelectedSeats: 409 'Every adult and child passenger must select a valid seat for every flight segment.' Hold without seats: 400 with the same message. Rejected before reaching the supplier. Status code differs between Book (409) and Hold (400). |
| TC-31 | Book with a seat from a stale or wrong segment key | Pass | Seat 99-Z: 409 'Requested seat does not exist on this aircraft'. Unknown segment key: 400 'Segment id(s) not found in the selected offer'. No booking created. |
| TC-32 | SeatMap returns seats for the AirBlue offer and the segment keys match the offer | Pass | SeatMap 200: one segment key 0-0-EF-0-0 with 30 rows, identical to the FareConfirm offer and GetAncillary keys. No duplicate or empty-trip-id map. |

## Cleanup
All holds created by this run were cancelled and confirmed `FullyCanceled` (MNAOJV, JNBVXS, NVAVOX, MFOPBD, FOMRCX, GMXYGD on EGY; CDTBNU and the probe holds OXYPKZ and BZLVPQ on EGY/UAE). No ticketed booking was created.

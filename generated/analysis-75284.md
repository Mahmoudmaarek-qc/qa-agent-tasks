# Analysis: Work Item 75284

## Work Item Summary
| Field | Value |
|---|---|
| ID | 75284 |
| Type | Bug |
| Title | Bug 75279: [TKConnect][STG][Hold/Retrieve] leaves the paid seat out of TotalAmount |
| State | Resolved |
| Acceptance Criteria | None (empty) |
| Attachments | None |
| Linked ID in title | 75279 (not fetched) |

Source: `node scripts/get-work-item.js 75284`. The description appears truncated: it ends at "The integration's Hold and Retrieve responses contradict themselves:" with no list following. Comments were not returned by the script.

## Core Understanding
**Expected**
- Retrieve of an OnHold TKConnect booking returns 200, and FareConfirmAfterHold continues on to BookAfterHold.
- The integration's `PriceDetails.TotalAmount` includes the selected paid seat: 17,704.80 + 1,324.00 = 19,028.80 EGP. The report says other suppliers fill it this way (GulfAir OnHold Retrieve: 1,200 = base 560 + tax 410 + seat 40 + ancillaries 190).

**Actual**
- Retrieve returns 409 three times and FareConfirmAfterHold returns 409: "Booking data mismatch detected on Supplier side…".
- Backend log: `RetrieveBooking failed : Validation mismatch detected`, field `TotalAmount`, Expected 19028.8, Actual 17704.80, supplier reference `order.priceDetails.totalAmount`.
- Hold returns 200 OnHold with total 19,028.80, so the integration validates the supplier's total (17,704.80, no seat) against its own total (19,028.80, with seat) and rejects the booking.

**Likely cause (assumption, not verified):** TKConnect's supplier-side order total excludes the paid seat, or the seat is priced separately, while the integration adds it for Hold.

State is Resolved, so the task is to verify the fix.

## Extracted Parameters & Context
- Supplier: TKConnect (Turkish Airlines)
- Environment: STG1 (confirmed by user), using V2 endpoints in place of V3
- credentialsSelector: EGY
- Route and date: CAI-IST, 2026-12-16 (already past; today is 2026-12-03, so the date is valid but near)
- Passengers: 1 ADT
- Flight: TK 695
- Seat: 7A, paid, 1,324.00 EGP
- Meal: GFML, free
- FareCheck total: 19,028.80 EGP
- Base total without seat: 17,704.80 EGP
- API generation: V3 (Search, FareConfirmOffer, AddPassengersDetails, GetAncillary, SeatMap, FareCheck)
- Reported correlation IDs: Hold `5c312f68-cf99-47fc-a97f-6f75d90748b1`, Retrieve `4c4fc1bb-e2fd-469e-a8b7-f4d627281bcf`
- Reference supplier for comparison: GulfAir OnHold Retrieve `c4cec57d-3922-4cc5-af8a-dd352e35217f`
- Edge cases to cover:
  - paid seat with and without a free meal
  - seat only, meal only, no extras (control)
  - paid seat plus a paid ancillary or bag
  - multiple passengers with seats
  - repeated Retrieve (stability)
  - Hold then BookAfterHold with the seat

## Targeted API Endpoints
**Decision (user): use V2 in place of V3, on STG1** (`https://ndc-integration-stg-ne.azurewebsites.net/`).

No Postman collection exists in the workspace, so paths come from V2 endpoints already used here. V2 equivalents of the V3 steps marked "to confirm" have not been verified and may be named differently or be missing in V2 (seat map, ancillaries, FareCheck, FareConfirmAfterHold).

| Bug step (V3) | V2 endpoint on STG1 |
|---|---|
| Search | `POST api/V2/FlightSearch/Search` |
| FareConfirmOffer | `POST api/V2/FlightSearch/FareConfirm` |
| AddPassengersDetails | `POST api/v2/Passenger/AddPassengerDetails` |
| GetAncillary | to confirm |
| SeatMap | to confirm |
| FareCheck | to confirm (possibly `api/V2/FlightBooking/PnrReprice` or a separate call) |
| Hold | `POST api/V2/FlightBooking/Hold` |
| Retrieve | `POST api/V2/FlightBooking/Retrieve` |
| FareConfirmAfterHold | to confirm |
| BookAfterHold | `POST api/V2/FlightBooking/BookAfterHold` |

Headers as used elsewhere: `x-api-key` (from local env, never written to files), `Client-Id: NDC-Core`, `CorrelationId`.

## Actionable Reproduction / Test Steps
1. Confirm the V3 endpoint paths and request shapes (Swagger on the target STG instance, or the collection if provided). Confirm which STG instance to use.
2. Search CAI-IST, 2026-12-16, 1 ADT, supplier TKConnect, selector EGY. Pick TK 695.
3. FareConfirmOffer, then AddPassengersDetails, GetAncillary, SeatMap.
4. FareCheck with paid seat 7A (1,324.00 EGP) and free meal GFML. Expected total 19,028.80 EGP (it may differ today; compare against the sum of base, tax and seat).
5. Hold. Expect 200 OnHold. Record `PriceDetails.TotalAmount`.
6. Retrieve (repeat 3 times). **Fixed:** 200, with `TotalAmount` = base + seat. **Bug persists:** 409 "Booking data mismatch detected on Supplier side".
7. FareConfirmAfterHold. Expect 200 and a path to BookAfterHold.
8. Compare Hold, Retrieve and FareCheck totals. They must agree and include the seat.
9. Control runs: the same flow without a seat (expect no regression), and with a seat only.
10. Optional: BookAfterHold on the held booking, then Void or Cancel the test booking to clean up on staging.

## Open Questions
- Resolved: STG1, V2 used as V3.
- Which V2 calls provide seat map, ancillaries, FareCheck and FareConfirmAfterHold, if any?
- What was the truncated list at the end of the description, and what are the contents of bug 75279 and the fix?
- The report dates 2026-12-16; confirm that date still has TK 695 availability.

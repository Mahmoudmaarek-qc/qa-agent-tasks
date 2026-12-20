# Analysis – Work Item 83675

Source: Azure DevOps work item 83675, fetched with `scripts/get-work-item.js` on 2026-12-20. Collection: `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection` (sync script ran with no output).

## Work Item Summary
| Field | Value |
|---|---|
| ID | 83675 |
| Type | User Story |
| Title | Air Blue - Void |
| State | New |
| Description | "Implement Void for Air Blue." (the only text in the item) |
| Acceptance Criteria | Empty |
| Repro Steps | Empty (not applicable to a User Story) |
| Attachments | None |
| Comments | Not returned by the fetch script |

## Core Understanding
- **Business goal:** Support voiding a booked PNR (ticket) for the Air Blue supplier through the NDC integration's Void API.
- The story gives no acceptance criteria, so the details below are **assumptions**, not facts from the work item.
  - Void time window or cut-off rules
  - Fees or refunds
  - Supported payment or ticket states
  - Expected error codes
  - Whether `voidCapability` must be returned in Book and Retrieve responses
- **Air Blue flow requirement (from the user):** the Air Blue booking flow requires a **seat map selection before Booking**. Void tests therefore need a booking created through that flow: Search → FareConfirm → AddPassengerDetails → **SeatMap, with seats selected** → Book. This is not in the work item itself.
- Air Blue's actual void rules (same-day only, ticketed or unticketed, partial void) must come from the supplier documentation or the developers. They are not in the sources I have.

## Extracted Parameters & Context
- **Supplier:** Air Blue. Environment and App Service are not stated. Earlier Air Blue items (84524, 84525, 84603) used NWSTG3 / STG-3.
- **Route:** Not stated. Earlier Air Blue items used KHI→LHE.
- **Seat selection:** Required before Book for Air Blue. The seat selections must be passed into Book so the booking contains seats. Whether Book is rejected without a seat selection, and whether seats are mandatory for every passenger (including infants, who normally get no seat), is not confirmed.
- **Payload fields:** Not stated. They must be taken from the `CI_VoidPNR` request body in the collection, and the booking reference from Book or Retrieve.
- **Edge cases to cover:**
  - Void immediately after Book
  - Void after BookAfterHold
  - Void of an already-voided PNR
  - Void of an invalid or unknown PNR
  - Void of a cancelled or flown PNR
  - Multi-passenger bookings, including infant and child
  - Round trip
  - Void outside the allowed window
  - Retrieve after Void shows the correct status
  - Booking without a seat selection (Book should be rejected, or void is not testable)
  - Void a booking that contains selected seats (seat released/voided with the ticket)
  - Seat selection for each passenger in a multi-passenger booking
  - `voidCapability` flag consistency between Book and Retrieve (see skill `void-capability-checker`)

## Targeted API Endpoints (from the Postman collection)
| Purpose | Method | Path |
|---|---|---|
| Search | POST | `{{requestUrl}}api/V2/FlightSearch/Search` |
| Book | POST | `{{requestUrl}}api/V2/FlightBooking/Book` |
| Book after hold | POST | `{{requestUrl}}api/V2/FlightBooking/BookAfterHold` |
| Retrieve | POST | `{{requestUrl}}api/V2/FlightBooking/Retrieve` |
| **Void** | POST | `{{requestUrl}}api/V2/FlightBooking/Void` (request `CI_VoidPNR`) |

**Seat map:** the collection has **no SeatMap request**. The Air Blue flow needs one, so it has to be added. Another work item analysis (84003) used `POST /api/V3/Offers/SeatMap` on a different supplier and environment. That path is not confirmed for Air Blue or for this collection. Seat selections go into Book through `PassengersSelectedAncillaries` (the collection's `CI_FlightBookRequest` has commented-out examples for it).

The collection also contains `CI_RetreiveBooking Copy` → `{{ReleaseUrl}}api/V2/FlightBooking/RetrieveBooking`, which is not used here. The FareConfirm and AddPassengerDetails requests that the other analyses use are also in this collection.

## Actionable Test Steps
1. Select the Air Blue supplier credentials and the target environment (confirm with the team; earlier Air Blue work used STG-3).
2. Search (`CI_FlightSearchRequest`) for 1 ADT on a valid route and date. Confirm the response has Air Blue offers.
3. Run FareConfirm, then AddPassengerDetails.
4. **Call SeatMap for the Air Blue offer and select a seat for each passenger that needs one.** Record the segment key and seat code.
5. Run Book (`CI_FlightBookRequest`) with the selected seats. Record the booking reference and the `voidCapability` value. Confirm the booking contains the seats.
6. Retrieve the booking (`CI_RetreiveBooking`). Confirm the status and that `voidCapability` matches the Book response.
7. Void the booking (`CI_VoidPNR`) with the reference from step 5. Record the HTTP status, the response body and any error code.
8. Retrieve again. Confirm the booking shows as voided, with no active tickets or segments.
9. Negative tests:
   - Try to Book without selecting a seat and record the result.
   - Repeat the Void on the same PNR.
   - Void with an invalid reference.
   - Void with a missing mandatory field.
10. Repeat steps 2–8 for a multi-passenger booking, a round trip, and a BookAfterHold flow.

## Open Items / Questions
- Acceptance criteria, Air Blue void rules and the target environment are missing. Please ask the story owner.
- SeatMap: the exact endpoint, request payload, whether it is mandatory for all passengers, and the error returned when Book is called without seats. Ask the developers.
- Comments on the work item were not retrieved.
- I haven't run any API calls. This document is analysis only.

# Reproduction Evidence – Bug 68770

**Bug:** [AegeanV21-(STG-1)] Book – 500 Error When Using Add Pax Offer ID Instead of Seat Map Offer ID
**ADO state:** Resolved (Severity 2 - High). RC31 release notes (work item 69710) list "BugFix/68770/AegeanV21 Book with AddPax Offer ID Ancillary Validation" as deployed to App Service 1.
**Original correlationId:** `bac68927-c2bf-4ce1-887b-ec94762f1283`

## Reproduction Status: `NOT REPRODUCED` (partial reproduction, see caveat)

The Book request using the Add Pax offer ID returned **HTTP 200**, not 500. **Caveat:** this run did not select any ancillaries or seats before Book (`passengersSelectedAncillaries: {}`). The bug describes Book failing after ancillaries and seats were selected, so the exact failing condition was not exercised. This result does not prove the fix for that scenario.

## Execution
- **Timestamp:** 2026-11-29 (run completed about 10:34 UTC, per the supplier `creationDate` in the Book response)
- **Target:** https://ndc-integration-stg-ne.azurewebsites.net/ (STG 1, confirmed by the user)
- **Supplier / credentials selector:** AegeanV21 / EGY
- **Client-Id:** NDC-Core; `x-api-key` taken from the collection variable `Head1` (redacted)
- **Collection:** `generated/repro-68770.postman_collection.json`; environment: `environments/staging.postman_environment.json`; raw Newman output: `generated/repro-raw-68770.json` (API key redacted)

## Steps Executed
Route CAI → ATH, one-way, 2027-01-20, 1 ADT (the route and date are my choice; the bug does not give them).

| # | Request | Result |
|---|---|---|
| 1 | POST `api/V2/FlightSearch/Search` | 200, 3.9 s |
| 2 | POST `api/V2/FlightSearch/FareConfirm` | 200, 1.9 s |
| 3 | POST `api/v2/Passenger/AddPassengerDetails` (1 ADT) | 200, 91 ms – returned `offerId` and `responseId` |
| 4 | POST `api/v2/Ancillary/GetAncillary` (no ancillaries selected) | 200, 1.1 s |
| 5 | POST `api/v2/SeatMap/Seat` (no seats selected) | 200, 2.2 s |
| 6 | POST `api/V2/FlightBooking/Book` with `SelectedOfferId` = **AddPax `offerId`** | **200**, 10.4 s |

The first run failed at step 4 because my script read the wrong field names from the AddPax response (`addPaxOfferId` instead of `offerId`). That was a test-script error, not the bug. It was corrected before the run reported here.

## Evidence – Book request (step 6)
```http
POST https://ndc-integration-stg-ne.azurewebsites.net/api/V2/FlightBooking/Book
Content-Type: application/json
x-api-key: <REDACTED>
Client-Id: NDC-Core
```
```json
{
  "fareConfirmResponseId": "fd47912d-a076-4990-a0ff-935bf69cded9",
  "SelectedOfferId": "<AddPax offerId from step 3 (truncated)>",
  "supplier": "AegeanV21",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "passengersSelectedAncillaries": {}
}
```

## Evidence – Book response (step 6, trimmed)
Status: `200 OK`, response time 10449 ms.
```json
{
  "supplier": "AegeanV21",
  "pnr": "9Q4PHW",
  "gdsPNR": "PRWBW1",
  "bookingToken": "A3390NRWBW1A3",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-11-29T10:34:00Z",
  "ticketingDate": "2026-11-29T10:34:18",
  "tickets": { "PAX4F111": { "ticketStatus": "Booked", "ticketNumber": "39057681136865", "carrierCode": "A3" } },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {}
}
```
No 500 error. The response contains a PNR and a ticket number.

## Root Cause Observation
No faulty behavior was observed. With no ancillaries or seats selected, the Add Pax offer ID is accepted by Book, which is expected. The reported failure needs ancillaries and seats chosen, which makes the Add Pax offer stale. That would then give either a validation error (expected) or a 500 (bug). The RC31 note says validation was added, which fits a fix, but this run cannot confirm it.

## Side Effect to Be Aware Of
This run created a real booking on STG 1: PNR **9Q4PHW**, gdsPNR PRWBW1, ticket status "Booked" with ticket number issued. It was not voided or cancelled. The void capability is `FullVoidOnlyAllowed`. Please void or clean it up if your process requires it.

## To Complete the Reproduction
Repeat with a real selection: pick ancillaries in step 4 and seats from the step 5 seat map, then Book with the AddPax offer ID. This needs the request shape for selecting seats, which is not in the collections I have. The original correlationId `bac68927-c2bf-4ce1-887b-ec94762f1283` can show the exact failing request in the logs.

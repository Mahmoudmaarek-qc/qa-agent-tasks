# Test Cases – Work Item 83675 (Air Blue – Void)

Source: `generated/analysis-83675.md`. Collection: `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection`. Supplier: AirBlue. Target endpoint: `POST {{requestUrl}}api/V2/FlightBooking/Void`.

Notes: the story has no acceptance criteria and no AirBlue void rules, so expected results marked (assumption) need owner confirmation. Environment and credentialsSelector are not stated. 'Valid in Scope' is intentionally left empty for review. Nothing has been executed; all Status values are Not Run.

| ID | Title | Category | Priority | Status | Valid in Scope | Automation |
|---|---|---|---|---|---|---|
| TC-01 | Void a freshly booked 1 ADT one-way AirBlue booking | Positive | High | Not Run |  | Yes |
| TC-02 | Retrieve after Void shows the booking as voided | Positive | High | Not Run |  | Yes |
| TC-03 | voidCapability on Book and Retrieve is present and consistent for AirBlue | Positive | High | Not Run |  | Yes |
| TC-04 | Void behaviour matches the voidCapability value returned by Book | Positive | High | Not Run |  | No |
| TC-05 | Void a booking created via Hold then BookAfterHold | Positive | High | Not Run |  | Yes |
| TC-06 | Void an unpaid/held (unticketed) AirBlue booking | Positive | Medium | Not Run |  | Yes |
| TC-07 | Void a multi-passenger booking (ADT + CHD + INF) | Positive | High | Not Run |  | Yes |
| TC-08 | Void a round-trip booking | Positive | High | Not Run |  | Yes |
| TC-09 | Void a booking that includes ancillaries (baggage/meal/seat) | Positive | Medium | Not Run |  | Yes |
| TC-10 | Void with the optional voidTickets list (ticketNumber, carrierCode) | Positive | Medium | Not Run |  | Yes |
| TC-11 | Void the same PNR twice | Negative | High | Not Run |  | Yes |
| TC-12 | Void with an invalid/unknown PNR | Negative | High | Not Run |  | Yes |
| TC-13 | Void with a wrong surname | Negative | High | Not Run |  | Yes |
| TC-14 | Void with missing mandatory fields (pnr, supplier, surname, bookingToken) | Negative | High | Not Run |  | Yes |
| TC-15 | Void with an invalid credentialsSelector or unsupported supplier name | Negative | Medium | Not Run |  | Yes |
| TC-16 | Void without x-api-key | Negative | High | Not Run |  | Yes |
| TC-17 | Void with an invalid x-api-key | Negative | Medium | Not Run |  | Yes |
| TC-18 | Void with an expired or mismatched bookingToken | Negative | Medium | Not Run |  | Yes |
| TC-19 | Void a booking outside the supplier void window | Negative | High | Not Run |  | No |
| TC-20 | Void a cancelled or flown booking | Negative | Medium | Not Run |  | No |
| TC-21 | Void with malformed JSON / wrong data types | Negative | Low | Not Run |  | Yes |
| TC-22 | Surname with special characters / mixed case | Edge | Low | Not Run |  | Yes |
| TC-23 | Leading/trailing whitespace and empty values in pnr, gdsPNR, bookingToken | Edge | Low | Not Run |  | Yes |
| TC-24 | Concurrent Void requests for the same PNR | Edge | Medium | Not Run |  | No |
| TC-25 | Void response time and supplier timeout handling | Edge | Low | Not Run |  | Yes |
| TC-26 | Void on a different environment/credentialsSelector (EGY vs UAE) for AirBlue | Edge | Medium | Not Run |  | Yes |
| TC-27 | Void for AirBlue does not affect other suppliers | Edge | Medium | Not Run |  | Yes |
| TC-28 | Void a booking from a previous Book (pre-existing booking, not created in this session) | Edge | Low | Not Run |  | No |
| TC-29 | Void a booking that contains selected seats releases the seats | Positive | High | Not Run |  | Yes |
| TC-30 | Book without a SeatMap selection is rejected (AirBlue flow requires seats) | Negative | High | Not Run |  | Yes |
| TC-31 | Book with a seat from a stale or wrong segment key | Negative | Medium | Not Run |  | Yes |
| TC-32 | SeatMap returns seats for the AirBlue offer and the segment keys match the offer | Positive | High | Not Run |  | Yes |

## TC-01 – Void a freshly booked 1 ADT one-way AirBlue booking
- **Test Case ID:** TC-01
- **Title:** Void a freshly booked 1 ADT one-way AirBlue booking
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes - core regression flow, suitable for Newman
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Void
- **Test Steps:**
  1. Search (CI_FlightSearchRequest) for AirBlue, 1 ADT (e.g. KHI-LHE).
  2. FareConfirm, then AddPassengerDetails.
  3. Call SeatMap for the AirBlue offer and select a seat for each passenger that needs one. Record segment key and seat code.
  4. Book (CI_FlightBookRequest) with the selected seats. Record pnr, gdsPNR, bookingToken, surname, voidCapability.
  5. Retrieve (CI_RetreiveBooking) and record status.
  6. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
  7. Check the response.
- **Expected Result:** HTTP 200. Response confirms the void succeeded (success flag/status, no error list) (assumption - no acceptance criteria in story). The pnr in the response matches the request.

## TC-02 – Retrieve after Void shows the booking as voided
- **Test Case ID:** TC-02
- **Title:** Retrieve after Void shows the booking as voided
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes - chained assertion after TC-01
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). TC-01 completed.
- **Test Steps:**
  1. Void the booking.
  2. Retrieve (CI_RetreiveBooking) with the same pnr/gdsPNR/bookingToken.
- **Expected Result:** Retrieve returns 200 (or the documented not-found/cancelled response) and booking status is Voided/Cancelled; no active tickets or segments (assumption - no acceptance criteria in story).

## TC-03 – voidCapability on Book and Retrieve is present and consistent for AirBlue
- **Test Case ID:** TC-03
- **Title:** voidCapability on Book and Retrieve is present and consistent for AirBlue
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes - assertion on Book and Retrieve responses
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). Endpoints: Book, Retrieve. See skill void-capability-checker.
- **Test Steps:**
  1. Search (CI_FlightSearchRequest) for AirBlue, 1 ADT (e.g. KHI-LHE).
  2. FareConfirm, then AddPassengerDetails.
  3. Call SeatMap for the AirBlue offer and select a seat for each passenger that needs one. Record segment key and seat code.
  4. Book (CI_FlightBookRequest) with the selected seats. Record pnr, gdsPNR, bookingToken, surname, voidCapability.
  5. Retrieve the booking.
  6. Compare voidCapability in the Book and Retrieve responses.
- **Expected Result:** voidCapability is present in both responses, has a valid value (None / FullVoidOnlyAllowed / VoidNotAllowed) and is identical in both.

## TC-04 – Void behaviour matches the voidCapability value returned by Book
- **Test Case ID:** TC-04
- **Title:** Void behaviour matches the voidCapability value returned by Book
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** No - needs manual interpretation of supplier rules
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Note voidCapability from Book.
  2. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
  3. Compare the outcome to the capability.
- **Expected Result:** If voidCapability allows void, Void succeeds. If VoidNotAllowed, Void is rejected with a clear error and the booking stays active (assumption - no acceptance criteria in story).

## TC-05 – Void a booking created via Hold then BookAfterHold
- **Test Case ID:** TC-05
- **Title:** Void a booking created via Hold then BookAfterHold
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoints: Book (hold), BookAfterHold, Void. Supplier must support hold.
- **Test Steps:**
  1. Search, FareConfirm, AddPassengerDetails, SeatMap (select seats), then create a hold booking (Hold/Book with hold option).
  2. Run BookAfterHold (CI_BookAfterHold).
  3. Retrieve to confirm status.
  4. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
- **Expected Result:** Void returns 200 and the booking is voided; behaviour for a ticketed booking is as for TC-01 (assumption - no acceptance criteria in story).

## TC-06 – Void an unpaid/held (unticketed) AirBlue booking
- **Test Case ID:** TC-06
- **Title:** Void an unpaid/held (unticketed) AirBlue booking
- **Category & Priority:** Positive | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A hold booking that has not been paid/ticketed.
- **Test Steps:**
  1. Search, FareConfirm, AddPassengerDetails, SeatMap (select seats), then create a hold booking only (do not pay).
  2. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
- **Expected Result:** Either Void succeeds and the hold is released, or it is rejected with a clear message that the booking is not ticketed (assumption - no acceptance criteria in story). Confirm the expected rule with the owner.

## TC-07 – Void a multi-passenger booking (ADT + CHD + INF)
- **Test Case ID:** TC-07
- **Title:** Void a multi-passenger booking (ADT + CHD + INF)
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh multi-passenger (ADT+CHD+INF) AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Search, FareConfirm and AddPassengerDetails with 1 ADT, 1 CHD, 1 INF.
  2. Call SeatMap and select seats for ADT and CHD (INF normally has no seat; confirm).
  3. Book with the selected seats.
  4. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
  5. Retrieve.
- **Expected Result:** Void returns 200 and all passengers' tickets are voided (full void). No passenger remains active.

## TC-08 – Void a round-trip booking
- **Test Case ID:** TC-08
- **Title:** Void a round-trip booking
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh round-trip AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Search round trip, FareConfirm, AddPassengerDetails.
  2. Call SeatMap for outbound and return segments and select a seat on each.
  3. Book with the selected seats.
  4. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
  5. Retrieve.
- **Expected Result:** Void returns 200 and both outbound and return segments are voided.

## TC-09 – Void a booking that includes ancillaries (baggage/meal/seat)
- **Test Case ID:** TC-09
- **Title:** Void a booking that includes ancillaries (baggage/meal/seat)
- **Category & Priority:** Positive | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh ancillary-purchased AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Search, FareConfirm, AddPassengerDetails, GetAncillary.
  2. Call SeatMap and select seats.
  3. Book with selected ancillaries and seats (PassengersSelectedAncillaries).
  4. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
  5. Retrieve.
- **Expected Result:** Void returns 200 and the ancillaries and seats are voided with the ticket (assumption - no acceptance criteria in story).

## TC-10 – Void with the optional voidTickets list (ticketNumber, carrierCode)
- **Test Case ID:** TC-10
- **Title:** Void with the optional voidTickets list (ticketNumber, carrierCode)
- **Category & Priority:** Positive | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). Ticket number taken from Retrieve. voidTickets is commented out in the collection request; confirm support.
- **Test Steps:**
  1. Retrieve and record ticketNumber and carrierCode (PA).
  2. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken plus voidTickets=[{ticketNumber, carrierCode}].
- **Expected Result:** Void returns 200 and only the listed ticket is voided (or the API rejects the field if unsupported) (assumption - no acceptance criteria in story).

## TC-11 – Void the same PNR twice
- **Test Case ID:** TC-11
- **Title:** Void the same PNR twice
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). TC-01 completed.
- **Test Steps:**
  1. Void the booking (succeeds).
  2. Send the identical Void request again.
- **Expected Result:** Second call is rejected with a clear error (4xx or 200 with error body) saying the booking is already voided/cancelled. No duplicate void and no 500 (assumption - no acceptance criteria in story).

## TC-12 – Void with an invalid/unknown PNR
- **Test Case ID:** TC-12
- **Title:** Void with an invalid/unknown PNR
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Void
- **Test Steps:**
  1. Send Void with pnr=ZZZZZZ and a random gdsPNR.
- **Expected Result:** Error response (expected 4xx, e.g. 404/400) with a meaningful message; no 500 and no stack trace (assumption - no acceptance criteria in story).

## TC-13 – Void with a wrong surname
- **Test Case ID:** TC-13
- **Title:** Void with a wrong surname
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Send Void with a surname that does not match the booking.
- **Expected Result:** Request is rejected with a clear error; the booking is not voided (verify with Retrieve) (assumption - no acceptance criteria in story).

## TC-14 – Void with missing mandatory fields (pnr, supplier, surname, bookingToken)
- **Test Case ID:** TC-14
- **Title:** Void with missing mandatory fields (pnr, supplier, surname, bookingToken)
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Void
- **Test Steps:**
  1. Send Void omitting one mandatory field at a time: supplier, pnr, surname, bookingToken.
- **Expected Result:** Each call returns HTTP 400 with a validation message naming the missing field (the exact set of mandatory fields to be confirmed).

## TC-15 – Void with an invalid credentialsSelector or unsupported supplier name
- **Test Case ID:** TC-15
- **Title:** Void with an invalid credentialsSelector or unsupported supplier name
- **Category & Priority:** Negative | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Send Void with credentialsSelector=XXX.
  2. Send Void with supplier=AirBluee.
- **Expected Result:** Both calls fail with a clear 4xx error; the booking is not voided.

## TC-16 – Void without x-api-key
- **Test Case ID:** TC-16
- **Title:** Void without x-api-key
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Void
- **Test Steps:**
  1. Send Void with no x-api-key header.
- **Expected Result:** HTTP 401 (or 403) unauthorized; no void is performed.

## TC-17 – Void with an invalid x-api-key
- **Test Case ID:** TC-17
- **Title:** Void with an invalid x-api-key
- **Category & Priority:** Negative | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Void
- **Test Steps:**
  1. Send Void with x-api-key set to a random value.
- **Expected Result:** HTTP 401 (or 403); no void is performed.

## TC-18 – Void with an expired or mismatched bookingToken
- **Test Case ID:** TC-18
- **Title:** Void with an expired or mismatched bookingToken
- **Category & Priority:** Negative | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Send Void with a modified bookingToken.
- **Expected Result:** Request rejected with a clear error; booking unchanged (assumption - no acceptance criteria in story).

## TC-19 – Void a booking outside the supplier void window
- **Test Case ID:** TC-19
- **Title:** Void a booking outside the supplier void window
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** No - needs aged test booking / supplier calendar
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A ticketed AirBlue booking past the void cut-off (rule to be confirmed by the owner).
- **Test Steps:**
  1. Send Void for the aged booking.
- **Expected Result:** Void is rejected with a clear 'void not allowed' message, consistent with voidCapability=VoidNotAllowed; booking remains active (assumption - no acceptance criteria in story).

## TC-20 – Void a cancelled or flown booking
- **Test Case ID:** TC-20
- **Title:** Void a cancelled or flown booking
- **Category & Priority:** Negative | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** No - needs specific booking state
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A booking already cancelled (or with flown segments).
- **Test Steps:**
  1. Send Void.
- **Expected Result:** Rejected with a clear error; no 500 (assumption - no acceptance criteria in story).

## TC-21 – Void with malformed JSON / wrong data types
- **Test Case ID:** TC-21
- **Title:** Void with malformed JSON / wrong data types
- **Category & Priority:** Negative | Low
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Void
- **Test Steps:**
  1. Send a body with invalid JSON.
  2. Send pnr as a number and surname as an array.
- **Expected Result:** HTTP 400 for both; no 500.

## TC-22 – Surname with special characters / mixed case
- **Test Case ID:** TC-22
- **Title:** Surname with special characters / mixed case
- **Category & Priority:** Edge | Low
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). Passenger surname containing a hyphen or apostrophe, e.g. O'Neil.
- **Test Steps:**
  1. Void with the surname in a different case (upper/lower).
  2. Void with the exact surname.
- **Expected Result:** Behaviour is consistent: case-insensitive match succeeds (assumption); exact match succeeds. Document if the case-sensitive match is rejected.

## TC-23 – Leading/trailing whitespace and empty values in pnr, gdsPNR, bookingToken
- **Test Case ID:** TC-23
- **Title:** Leading/trailing whitespace and empty values in pnr, gdsPNR, bookingToken
- **Category & Priority:** Edge | Low
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Send Void with pnr padded with spaces.
  2. Send Void with pnr="" and gdsPNR="".
- **Expected Result:** Padded values are rejected or trimmed consistently; empty values return 400.

## TC-24 – Concurrent Void requests for the same PNR
- **Test Case ID:** TC-24
- **Title:** Concurrent Void requests for the same PNR
- **Category & Priority:** Edge | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** No - needs parallel execution tooling
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Send two Void requests simultaneously for the same booking.
- **Expected Result:** Exactly one succeeds; the other returns an already-voided error. No inconsistent state.

## TC-25 – Void response time and supplier timeout handling
- **Test Case ID:** TC-25
- **Title:** Void response time and supplier timeout handling
- **Category & Priority:** Edge | Low
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes - assert response time
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). 
- **Test Steps:**
  1. Send Void and record the response time.
  2. If possible, simulate supplier timeout.
- **Expected Result:** Response within the normal SLA (to be confirmed); a supplier timeout returns a clear 5xx/timeout message, not a hang, and the booking state can be checked via Retrieve.

## TC-26 – Void on a different environment/credentialsSelector (EGY vs UAE) for AirBlue
- **Test Case ID:** TC-26
- **Title:** Void on a different environment/credentialsSelector (EGY vs UAE) for AirBlue
- **Category & Priority:** Edge | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. AirBlue credentials available for both selectors.
- **Test Steps:**
  1. Run TC-01 with credentialsSelector=EGY.
  2. Run TC-01 with credentialsSelector=UAE.
- **Expected Result:** Both selectors behave per their configuration; a booking made with one selector cannot be voided with the other.

## TC-27 – Void for AirBlue does not affect other suppliers
- **Test Case ID:** TC-27
- **Title:** Void for AirBlue does not affect other suppliers
- **Category & Priority:** Edge | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes - regression
- **Preconditions & Target Endpoint:** Another supplier with void support (e.g. TravelportNDC or AmadeusNDC) and an existing booking.
- **Test Steps:**
  1. Run Void for the other supplier's booking.
  2. Run Void for AirBlue booking.
- **Expected Result:** Other supplier's Void behaviour is unchanged; AirBlue Void is routed to AirBlue only.

## TC-28 – Void a booking from a previous Book (pre-existing booking, not created in this session)
- **Test Case ID:** TC-28
- **Title:** Void a booking from a previous Book (pre-existing booking, not created in this session)
- **Category & Priority:** Edge | Low
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** No - needs older test data
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. An AirBlue booking created at least a day earlier but still within the void window.
- **Test Steps:**
  1. Retrieve the booking.
  2. Void it.
- **Expected Result:** Void works from persisted data (no dependency on cached Book session).

## TC-29 – Void a booking that contains selected seats releases the seats
- **Test Case ID:** TC-29
- **Title:** Void a booking that contains selected seats releases the seats
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. A fresh AirBlue booking exists (SeatMap seats selected, Book done; pnr, gdsPNR, bookingToken and passenger surname recorded). Booking contains seats chosen in SeatMap.
- **Test Steps:**
  1. Retrieve and record the seat assignment.
  2. Send Void (CI_VoidPNR) with supplier=AirBlue, credentialsSelector, surname, pnr, gdsPNR, bookingToken.
  3. Retrieve again.
  4. Call SeatMap for the same flight (optional) and check the seat.
- **Expected Result:** Void returns 200; the booking no longer holds the seat and the seat becomes available again (assumption - no acceptance criteria in story).

## TC-30 – Book without a SeatMap selection is rejected (AirBlue flow requires seats)
- **Test Case ID:** TC-30
- **Title:** Book without a SeatMap selection is rejected (AirBlue flow requires seats)
- **Category & Priority:** Negative | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: POST {{requestUrl}}api/V2/FlightBooking/Book. Requirement: seat map must be selected before Booking.
- **Test Steps:**
  1. Search, FareConfirm, AddPassengerDetails.
  2. Skip SeatMap and call Book with no seat selections.
  3. If Book is accepted, try Void on the booking.
- **Expected Result:** Book is rejected with a clear error that a seat selection is required (exact status/message to be confirmed with developers). If it is accepted, record it as a finding and whether Void still works.

## TC-31 – Book with a seat from a stale or wrong segment key
- **Test Case ID:** TC-31
- **Title:** Book with a seat from a stale or wrong segment key
- **Category & Priority:** Negative | Medium
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: Book. SeatMap response available.
- **Test Steps:**
  1. Search, FareConfirm, AddPassengerDetails, SeatMap.
  2. Book with a seat selection whose segment key or seat code does not exist in the SeatMap response.
- **Expected Result:** Book is rejected with a clear 4xx error (for example seat/segment not found); no booking is created (assumption).

## TC-32 – SeatMap returns seats for the AirBlue offer and the segment keys match the offer
- **Test Case ID:** TC-32
- **Title:** SeatMap returns seats for the AirBlue offer and the segment keys match the offer
- **Category & Priority:** Positive | High
- **Status:** Not Run
- **Valid in Scope:** 
- **Automation Candidate:** Yes
- **Preconditions & Target Endpoint:** Supplier AirBlue; environment and credentialsSelector to be confirmed (earlier AirBlue items used STG-3). Headers: x-api-key, client-id=NDC-Core. Endpoint: SeatMap (path to be confirmed; not in the collection - analysis 84003 used POST /api/V3/Offers/SeatMap for another supplier).
- **Test Steps:**
  1. Search, FareConfirm, AddPassengerDetails.
  2. Call SeatMap.
  3. Compare the flightSegments keys with the offer and GetAncillary keys.
- **Expected Result:** HTTP 200, a seat map with seat rows for each segment, and segment keys that match the offer (no empty trip id or duplicate map for one segment).

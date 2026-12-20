# Test Cases: Work Item 78771 - Require an API key on every endpoint

Based on `generated/analysis-78771.md`. The story has **no acceptance criteria**, so expected results (notably 401 vs 403) are assumptions to confirm with the story owner. Executed on STG6 (V1 = unversioned /api routes, V2 = /v2 routes) on 2026-12-07; see each case's Actual Result.

## Summary

Total: 24 | Positive 3 | Negative 14 | Edge 7 | In scope 20 | Automation candidates 19

| ID | Title | Category | Priority | Status | In Scope | Automation |
|---|---|---|---|---|---|---|
| TC-01 | Valid API key accepted on a read-only endpoint (Search) | Positive | High | Pass | Yes | Yes |
| TC-02 | Valid API key accepted on every endpoint in the collection | Positive | High | Pass | Yes | Yes |
| TC-03 | Missing x-api-key header is rejected (Search) | Negative | High | Pass | Yes | Yes |
| TC-04 | Missing x-api-key header is rejected on every endpoint | Negative | High | Pass | Yes | Yes |
| TC-05 | Empty x-api-key value is rejected | Negative | High | Pass | Yes | Yes |
| TC-06 | Invalid x-api-key value is rejected | Negative | High | Pass | Yes | Yes |
| TC-07 | Valid key with trailing/leading whitespace | Negative | Medium | Pass (observation) | Yes | Yes |
| TC-08 | Key with altered case is rejected (key values are case-sensitive) | Negative | Medium | Pass | Yes | Yes |
| TC-09 | Header name case variation (X-API-KEY) is accepted | Edge | Low | Pass | Yes | Yes |
| TC-10 | Key sent only in query string is rejected | Negative | Medium | Pass | Yes | Yes |
| TC-11 | Key sent only in request body is rejected | Negative | Low | Pass | Yes | Yes |
| TC-12 | Duplicate x-api-key headers (one valid, one invalid) | Edge | Low | Pass | Yes | Yes |
| TC-13 | Valid key but missing Client-Id header | Edge | Medium | Pass (observation) | No | Yes |
| TC-14 | Missing key on Book is rejected and no booking is created | Negative | High | Partial | Yes | No |
| TC-15 | Missing key on Hold is rejected and no hold is created | Negative | High | Partial | Yes | No |
| TC-16 | Missing key on Void and CancelAfterHold does not cancel anything | Negative | High | Partial | Yes | No |
| TC-17 | Missing key on endpoints outside the V2 FlightBooking group (Passenger, Ancillary, GetOfferBundles) | Negative | High | Pass | Yes | Yes |
| TC-18 | Rejection response does not leak information | Negative | Medium | Pass (observation) | Yes | Yes |
| TC-19 | Invalid key on a non-existent route | Edge | Low | Pass | Yes | Yes |
| TC-20 | GET/OPTIONS on a route without a key | Edge | Low | Pass (observation) | Yes | Yes |
| TC-21 | Exempt endpoints (health, swagger) behave as agreed | Edge | Medium | Blocked | Yes | No |
| TC-22 | Revoked or expired key is rejected | Negative | Medium | Blocked | No | No |
| TC-23 | Same key works across suppliers / credential selectors | Positive | Medium | Blocked | No | Yes |
| TC-24 | Concurrent requests with mixed valid/invalid keys | Edge | Low | Pass | No | Yes |

## Details

### TC-01: Valid API key accepted on a read-only endpoint (Search)

- **Test Case ID:** TC-01
- **Title:** Valid API key accepted on a read-only endpoint (Search)
- **Category & Priority:** Positive | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - High-value regression, scriptable in Newman
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`; valid `apiKey` env value; Search payload from CI_FlightSearchRequest
- **Test Steps:**
  1. Open CI_FlightSearchRequest.
  2. Set `x-api-key` = valid key and `Client-Id` = NDC-Core.
  3. Send the request.
- **Expected Result:** Not 401/403. Normal Search response (200) with the usual body.
- **Actual Result (STG6, 2026-12-07):** V1 POST /api/FlightSearch/Search and V2 POST /api/V2/FlightSearch/Search, CAI-ATH 2027-01-20, AegeanV21/EGY: both 200 with offers. Note: the collection default CAI-KWI returns 409 BUSINESS_CONFLICT 'route not permitted' (not an auth error).

### TC-02: Valid API key accepted on every endpoint in the collection

- **Test Case ID:** TC-02
- **Title:** Valid API key accepted on every endpoint in the collection
- **Category & Priority:** Positive | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Data-driven loop over all endpoints in Newman
- **Preconditions & Target Endpoint:** All endpoints listed in the analysis; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`; valid key
- **Test Steps:**
  1. Run each collection request with the valid key and its normal payload.
  2. Record status for each.
- **Expected Result:** No request is rejected for authentication reasons (no 401/403 caused by the key). Business errors unrelated to the key are noted separately.
- **Actual Result (STG6, 2026-12-07):** All 45 V1/V2 routes (and Settings GET) with the valid key: no 401 (400 for empty `{}` body, 409 Search default route, 200 Callback). Limitation: bodies were empty, so full business responses were only checked for Search.

### TC-03: Missing x-api-key header is rejected (Search)

- **Test Case ID:** TC-03
- **Title:** Missing x-api-key header is rejected (Search)
- **Category & Priority:** Negative | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Core acceptance check, scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Open CI_FlightSearchRequest.
  2. Remove the `x-api-key` header, keep `Client-Id`.
  3. Send the request.
- **Expected Result:** Rejected with 401 (assumed; confirm with story owner whether 401 or 403). Body has an error message, no flight data, no stack trace.
- **Actual Result (STG6, 2026-12-07):** V1 Search and V2 Search without x-api-key: 401 AuthenticationError 'Invalid authorization header'. No flight data.

### TC-04: Missing x-api-key header is rejected on every endpoint

- **Test Case ID:** TC-04
- **Title:** Missing x-api-key header is rejected on every endpoint
- **Category & Priority:** Negative | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Data-driven loop over all endpoints
- **Preconditions & Target Endpoint:** All endpoints in the collection; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. For each collection request, remove `x-api-key`.
  2. Send the request.
  3. Record status and body.
- **Expected Result:** Every endpoint rejects the call with the agreed auth error status. No endpoint processes the request.
- **Actual Result (STG6, 2026-12-07):** All 45 V1/V2 routes, 3 Settings routes and 15 SelectorManager routes: 401 with no key. Ocn/Receive needs an XML body (JSON gives 415 before auth); with XML: 401.

### TC-05: Empty x-api-key value is rejected

- **Test Case ID:** TC-05
- **Title:** Empty x-api-key value is rejected
- **Category & Priority:** Negative | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Set `x-api-key` header to an empty string.
  2. Send the request.
- **Expected Result:** Rejected with the same status/body as a missing key.
- **Actual Result (STG6, 2026-12-07):** Empty x-api-key: 401 on every route, V1 and V2 (same body as missing key).

### TC-06: Invalid x-api-key value is rejected

- **Test Case ID:** TC-06
- **Title:** Invalid x-api-key value is rejected
- **Category & Priority:** Negative | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Set `x-api-key` to a random string (e.g. `invalid-key-123`).
  2. Send the request.
- **Expected Result:** Rejected with 401/403 (same as agreed). No data returned.
- **Actual Result (STG6, 2026-12-07):** Invalid key: 401 on every route, V1 and V2.

### TC-07: Valid key with trailing/leading whitespace

- **Test Case ID:** TC-07
- **Title:** Valid key with trailing/leading whitespace
- **Category & Priority:** Negative | Medium
- **Status:** Pass (observation)
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Set `x-api-key` = valid key + trailing space.
  2. Send the request.
  3. Repeat with a leading space.
- **Expected Result:** Behaviour is consistent and documented: either rejected or trimmed and accepted. Record actual; raise a question if accepted unexpectedly.
- **Actual Result (STG6, 2026-12-07):** V1 and V2 FareRules: key with leading or trailing space is accepted (400 body validation, not 401), so whitespace is trimmed. Confirm this is intended.

### TC-08: Key with altered case is rejected (key values are case-sensitive)

- **Test Case ID:** TC-08
- **Title:** Key with altered case is rejected (key values are case-sensitive)
- **Category & Priority:** Negative | Medium
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Convert the valid key to upper case (or lower case if it has capitals).
  2. Send the request.
- **Expected Result:** Rejected, unless the story says keys are case-insensitive (assumption: case-sensitive).
- **Actual Result (STG6, 2026-12-07):** Upper-cased key: 401 on V1 and V2 FareRules, so keys are case-sensitive. Lower-cased key was accepted, but the original key has no capitals, so this was not a real change.

### TC-09: Header name case variation (X-API-KEY) is accepted

- **Test Case ID:** TC-09
- **Title:** Header name case variation (X-API-KEY) is accepted
- **Category & Priority:** Edge | Low
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - HTTP header names are case-insensitive; cheap to script
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`; valid key
- **Test Steps:**
  1. Send the request with the header named `X-API-KEY`.
- **Expected Result:** Accepted like `x-api-key` (HTTP headers are case-insensitive).
- **Actual Result (STG6, 2026-12-07):** Header `X-API-KEY`: accepted on V1 and V2 FareRules (400 body validation, not 401).

### TC-10: Key sent only in query string is rejected

- **Test Case ID:** TC-10
- **Title:** Key sent only in query string is rejected
- **Category & Priority:** Negative | Medium
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Remove the `x-api-key` header.
  2. Add `?x-api-key=<valid key>` (also try `?apiKey=`).
  3. Send the request.
- **Expected Result:** Rejected; the key is only accepted in the header (assumption, confirm).
- **Actual Result (STG6, 2026-12-07):** Key only in query (?x-api-key= and ?apiKey=): 401 on V1 and V2 FareRules.

### TC-11: Key sent only in request body is rejected

- **Test Case ID:** TC-11
- **Title:** Key sent only in request body is rejected
- **Category & Priority:** Negative | Low
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Remove the header.
  2. Add an `apiKey` field with the valid key to the JSON body.
  3. Send the request.
- **Expected Result:** Rejected.
- **Actual Result (STG6, 2026-12-07):** Key only in JSON body: 401 on V1 and V2 FareRules.

### TC-12: Duplicate x-api-key headers (one valid, one invalid)

- **Test Case ID:** TC-12
- **Title:** Duplicate x-api-key headers (one valid, one invalid)
- **Category & Priority:** Edge | Low
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable with raw HTTP client
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Send two `x-api-key` headers, valid first then invalid.
  2. Repeat with the order swapped.
- **Expected Result:** Behaviour is deterministic and safe: request not accepted on an invalid key. Record actual behaviour.
- **Actual Result (STG6, 2026-12-07):** Raw HTTP, two x-api-key headers (valid then invalid, and invalid then valid): 401 in both orders on V2 FareRules (V1 not run).

### TC-13: Valid key but missing Client-Id header

- **Test Case ID:** TC-13
- **Title:** Valid key but missing Client-Id header
- **Category & Priority:** Edge | Medium
- **Status:** Pass (observation)
- **Valid in Scope:** No
- **Automation Candidate:** Yes - Scriptable; scope of Client-Id check is not defined in the story
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`; valid key
- **Test Steps:**
  1. Send with valid `x-api-key` and no `Client-Id`.
- **Expected Result:** Record actual status. Story is silent on Client-Id, so a failure here is a question, not a confirmed defect.
- **Actual Result (STG6, 2026-12-07):** Valid key without Client-Id, and with wrong Client-Id: 401 on V1 and V2 FareRules. Client-Id is required; the story does not mention it. Confirm with the owner.

### TC-14: Missing key on Book is rejected and no booking is created

- **Test Case ID:** TC-14
- **Title:** Missing key on Book is rejected and no booking is created
- **Category & Priority:** Negative | High
- **Status:** Partial
- **Valid in Scope:** Yes
- **Automation Candidate:** No - Creates/affects supplier data; run manually with cleanup on staging
- **Preconditions & Target Endpoint:** POST api/V2/FlightBooking/Book; staging; Book payload from CI_FlightBookRequest from a fresh FareConfirm/AddPassenger flow
- **Test Steps:**
  1. Prepare a valid Book payload.
  2. Remove `x-api-key`.
  3. Send the request.
  4. Check that no PNR/booking was created.
- **Expected Result:** Rejected with auth error. No booking or supplier call is made.
- **Actual Result (STG6, 2026-12-07):** V1 POST /api/FlightBooking/Book and V2 POST /api/v2/FlightBooking/Book without key: 401. Sent with an empty `{}` body, not a realistic Book payload, so 'no booking created' is inferred from the rejection, not checked against a real PNR.

### TC-15: Missing key on Hold is rejected and no hold is created

- **Test Case ID:** TC-15
- **Title:** Missing key on Hold is rejected and no hold is created
- **Category & Priority:** Negative | High
- **Status:** Partial
- **Valid in Scope:** Yes
- **Automation Candidate:** No - State-changing; manual on staging
- **Preconditions & Target Endpoint:** POST api/V2/FlightBooking/Hold; staging; payload from CI_FlightHoldRequest
- **Test Steps:**
  1. Prepare a valid Hold payload.
  2. Remove `x-api-key`.
  3. Send the request.
  4. Check that no hold was created.
- **Expected Result:** Rejected with auth error. No hold created.
- **Actual Result (STG6, 2026-12-07):** V1 and V2 Hold without key: 401. Same limitation as TC-14 (empty body, no hold lookup).

### TC-16: Missing key on Void and CancelAfterHold does not cancel anything

- **Test Case ID:** TC-16
- **Title:** Missing key on Void and CancelAfterHold does not cancel anything
- **Category & Priority:** Negative | High
- **Status:** Partial
- **Valid in Scope:** Yes
- **Automation Candidate:** No - Destructive actions; needs a throwaway booking
- **Preconditions & Target Endpoint:** POST api/V2/FlightBooking/Void and api/V2/FlightBooking/CancelAfterHold; staging; a throwaway booking
- **Test Steps:**
  1. Create a disposable booking/hold with a valid key.
  2. Call Void and CancelAfterHold without `x-api-key`.
  3. Retrieve the booking with a valid key.
- **Expected Result:** Both calls rejected. Booking status unchanged.
- **Actual Result (STG6, 2026-12-07):** V1 and V2 Void and CancelAfterHold without key: 401. No throwaway booking was created, so unchanged booking status was not checked.

### TC-17: Missing key on endpoints outside the V2 FlightBooking group (Passenger, Ancillary, GetOfferBundles)

- **Test Case ID:** TC-17
- **Title:** Missing key on endpoints outside the V2 FlightBooking group (Passenger, Ancillary, GetOfferBundles)
- **Category & Priority:** Negative | High
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Data-driven loop
- **Preconditions & Target Endpoint:** POST api/v2/Passenger/AddPassengerDetails, api/V2/Ancillary/GetAncillary, api/bundles/GetOfferBundles; staging
- **Test Steps:**
  1. Send each request without `x-api-key`.
- **Expected Result:** All rejected, confirming enforcement is global and not per controller.
- **Actual Result (STG6, 2026-12-07):** Passenger/AddPassengerDetails, Ancillary/GetAncillary, FareCheck, Bundles/GetOfferBundles (V1 and V2), SeatMap, Refund, Reissue without key: all 401.

### TC-18: Rejection response does not leak information

- **Test Case ID:** TC-18
- **Title:** Rejection response does not leak information
- **Category & Priority:** Negative | Medium
- **Status:** Pass (observation)
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Assertions on body/headers
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Send a request with a missing key and one with an invalid key.
  2. Inspect body and headers.
- **Expected Result:** No stack trace, server internals, or the valid key echoed. Consistent error format for missing and invalid keys.
- **Actual Result (STG6, 2026-12-07):** 401 body has no stack trace and no key; missing and invalid keys give the same body. Response headers show `server: Kestrel` (minor information disclosure).

### TC-19: Invalid key on a non-existent route

- **Test Case ID:** TC-19
- **Title:** Invalid key on a non-existent route
- **Category & Priority:** Edge | Low
- **Status:** Pass
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`; no valid key
- **Test Steps:**
  1. POST to `api/V2/DoesNotExist` without a key.
  2. Repeat with a valid key.
- **Expected Result:** Record behaviour (401 vs 404). It should not reveal route existence through different responses for keyed vs unkeyed calls beyond what is agreed.
- **Actual Result (STG6, 2026-12-07):** POST /api/V2/DoesNotExist: 404 both without a key and with a valid key (no difference that reveals routes).

### TC-20: GET/OPTIONS on a route without a key

- **Test Case ID:** TC-20
- **Title:** GET/OPTIONS on a route without a key
- **Category & Priority:** Edge | Low
- **Status:** Pass (observation)
- **Valid in Scope:** Yes
- **Automation Candidate:** Yes - Scriptable
- **Preconditions & Target Endpoint:** Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Send OPTIONS and GET to `api/V2/FlightSearch/Search` without a key.
- **Expected Result:** Record behaviour. GET should be rejected or 405; OPTIONS/CORS preflight behaviour matches the agreed exempt list.
- **Actual Result (STG6, 2026-12-07):** GET, OPTIONS, PUT, DELETE on V1 and V2 Search without key: 405 with `Allow: POST` (method check happens before auth). OPTIONS gives 405, so CORS preflight is not supported.

### TC-21: Exempt endpoints (health, swagger) behave as agreed

- **Test Case ID:** TC-21
- **Title:** Exempt endpoints (health, swagger) behave as agreed
- **Category & Priority:** Edge | Medium
- **Status:** Blocked
- **Valid in Scope:** Yes
- **Automation Candidate:** No - Exempt list is undefined; needs owner confirmation first
- **Preconditions & Target Endpoint:** Health/swagger routes of the staging App Service (paths to be confirmed)
- **Test Steps:**
  1. Get the exempt list from the story owner.
  2. Call each exempt route without a key.
  3. Call every non-exempt route without a key.
- **Expected Result:** Only agreed exempt routes respond without a key. Story title says 'every endpoint', so any exemption is a requirement question.
- **Actual Result (STG6, 2026-12-07):** The exempt list is not defined. Observed on STG6 without a key: /swagger/index.html and the swagger JSON docs return 200; /health returns 404. Owner must say whether swagger is exempt.

### TC-22: Revoked or expired key is rejected

- **Test Case ID:** TC-22
- **Title:** Revoked or expired key is rejected
- **Category & Priority:** Negative | Medium
- **Status:** Blocked
- **Valid in Scope:** No
- **Automation Candidate:** No - Depends on whether key lifecycle exists; needs test key management
- **Preconditions & Target Endpoint:** Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`; a key that is revoked/expired (if supported)
- **Test Steps:**
  1. Obtain a revoked/expired key from the owner.
  2. Send a Search request with it.
- **Expected Result:** Rejected. Mark N/A if the system has no key lifecycle.
- **Actual Result (STG6, 2026-12-07):** No revoked or expired key available, and the key lifecycle is unknown.

### TC-23: Same key works across suppliers / credential selectors

- **Test Case ID:** TC-23
- **Title:** Same key works across suppliers / credential selectors
- **Category & Priority:** Positive | Medium
- **Status:** Blocked
- **Valid in Scope:** No
- **Automation Candidate:** Yes - Out of story scope; regression for supplier routing
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; staging; `Supplier_Name` = AegeanV21 and a second supplier; `Credentials_Selector` = EGY
- **Test Steps:**
  1. Send Search for the default supplier with a valid key.
  2. Repeat with a second supplier.
- **Expected Result:** Key validation result is the same regardless of supplier.
- **Actual Result (STG6, 2026-12-07):** Only AegeanV21 with the EGY selector is known; no second supplier or selector was provided.

### TC-24: Concurrent requests with mixed valid/invalid keys

- **Test Case ID:** TC-24
- **Title:** Concurrent requests with mixed valid/invalid keys
- **Category & Priority:** Edge | Low
- **Status:** Pass
- **Valid in Scope:** No
- **Automation Candidate:** Yes - Light load script; regression only
- **Preconditions & Target Endpoint:** POST api/V2/FlightSearch/Search; Staging NDC Integration API (`{{requestUrl}}` = ndc-integration-stg-ne), headers `x-api-key` + `Client-Id`
- **Test Steps:**
  1. Send 20 parallel requests, alternating valid and invalid keys.
- **Expected Result:** Each request is judged on its own key: valid ones succeed, invalid ones are rejected. No cross-request leakage.
- **Actual Result (STG6, 2026-12-07):** V2 FareRules, 20 parallel requests alternating valid/invalid key: all 10 valid returned 400 (auth passed), all 10 invalid returned 401. V1 not run.


# Test Execution Report – Task 66327 (Stable AncillaryCode + AncillaryId) – TravelportNDC

| | |
|---|---|
| Work item | 66327 "CI-add ancillary Id for meal and baggage ancillaries Dto" (Task, Closed; released in RC31) |
| Test cases | [testcases-66327.md](./testcases-66327.md) (36 cases) |
| Environment | STG 1: https://ndc-integration-stg-ne.azurewebsites.net/ (as given) |
| Supplier / selector | TravelportNDC / EGY (carrier QR) |
| Date | 2026-11-29 (about 14:15–14:25 UTC) |
| Executed by | Claude Code, direct HTTP calls from a Node harness (not Postman/Newman) |
| API key | Collection variable `Head1`, never written to any output; evidence files were checked for leaks |

## 1. Summary

| Result | Count | Cases |
|---|---|---|
| PASS | 4 | TC-04, 05, 12, 32 |
| FAIL | 6 | TC-01, 02, 15, 16, 17, 19 |
| PARTIAL | 4 | TC-25, 27, 28, 29 |
| BLOCKED | 11 | TC-03, 06, 07, 08, 09, 10, 11, 13, 14, 18, 22 |
| NOT RUN | 11 | TC-20, 21, 23, 24, 26, 30, 31, 33, 34, 35, 36 |

**Verdict: the Task's core behavior could not be verified on TravelportNDC, and what could be checked does not match the work item.** Two issues stand in the way, and neither is a confirmed defect in 66327 until a developer confirms the expected contract:

1. **The response does not expose `AncillaryCode` / `AncillaryId`** (TC-01, 02). Meal and baggage items have `name, code, serviceCode, price, description, availableCount, ancillaryCategory`. `serviceCode` (e.g. `AVML`, `ABAG`) looks like a stable code and `code` (e.g. `CT1&QRa8&QRpa7`) like a supplier reference. That would fit RC31's name "Add Ancillary ServiceCode Implementation", but it is my inference, not confirmed.
2. **Selling any ancillary fails** (TC-15 to 19): HTTP 409 "INCORRECT REQUEST. PLEASE PROVIDE ALL REQUIRED PARAMETERS" and the request sent to the supplier has an **empty ancillary list** (`"BuildAncillaryOffersFromCatalogOfferings":[]`). It happens with valid codes, on both Hold and Book, and with more than 30 request variants (pax keys, `code` vs `serviceCode` vs `name`, category casing, `ancillaryId` field, quantity type, segment vs journey scope). Either I have the wrong request contract or the selection is not mapped for this supplier. I could not tell which.

## 2. Test data check and update

Full detail: [testdata-TravelportNDC.json](./testdata-TravelportNDC.json). Corrections found by running:

| # | Data issue found | Evidence | Fix applied |
|---|---|---|---|
| 1 | Contact address: non-empty → 409 "TravelportNdc does not support address with length > 0"; omitted → 400 "Address field is required" | AddPax responses | Send address object with empty strings |
| 2 | Passenger names with digits rejected | 400 "alphabetic characters only" | Letters-only names |
| 3 | Fare Check without `bookingToken` | 400 "BookingToken is required" (TC-10 first run) | Include `bookingToken` (then 200) |
| 4 | Route/date/offer: CAI→DXB 2026-12-29, carrier QR. Only some offers have baggage (index 5 of those sampled). DXB-LHR gives 409 at FareConfirm | scans | Harness selects an offer with Meal and Baggage |
| 5 | Passenger documents: Hold shows `birthDate 0001-01-01`, `gender None`, `travelDocument null` although sent. Book then fails (see TC-22) | Hold and Book responses | **Not resolved**: tried two payload styles |

Data not established: a working ancillary-selling request; infant passenger format; any stable-code supplier for comparison.

## 3. Results by test case

### A. GetAncillary shape
| ID | Result | Detail |
|---|---|---|
| TC-01 | **FAIL** | Meal fields: `name, code, serviceCode, price, description, availableCount, ancillaryCategory`. No `ancillaryCode` or `ancillaryId`. Example: code `CT1&QRa8&QRpa7`, serviceCode `AVML` |
| TC-02 | **FAIL** | Same for baggage. Example: code `CT1&QRa3&QRpa2`, serviceCode `ABAG`, 10974 EGP. Baggage is journey-level (`QRs1&QRs2`), meals segment-level |
| TC-03 | BLOCKED | No AncillaryId exposed and no supplier-side logs to compare |
| TC-04 | PASS | Categories returned: Meal 21, Baggage 5; no seat or other categories; nothing broken |
| TC-05 | PASS (limited) | 2 ADT + 1 CHD: availability for all 3 passengers (travelerRefId_1..3), 63 items. New fields still absent |

### B. Code stability across the flow
| ID | Result | Detail |
|---|---|---|
| TC-06–11, 13, 14 | BLOCKED | Need a booking with a sold ancillary; selling is blocked (see TC-15) |
| TC-12 | **PASS** | Two GetAncillary calls on the same offer: 26 items each, `code` and `serviceCode` identical for every item. Note this only shows determinism, not stability across supplier changes |

### C. Selling
| ID | Result | Detail |
|---|---|---|
| TC-15 | **FAIL** | Hold, meal `CT1&QRa8&QRpa7` on QRs1 → 409 NDC-INT-UNC-Z9999 "INCORRECT REQUEST…" supplier request has empty ancillary list |
| TC-15b | FAIL (extra) | Same on the Book endpoint |
| TC-16 | **FAIL** | Hold, baggage at journey scope → same 409 |
| TC-17 | **FAIL** | Hold, meal + baggage → same 409 |
| TC-18 | BLOCKED | Needs a successful sale |
| TC-19 | **FAIL** | Baggage quantity 2 → same 409 |

### D. Regression and lifecycle (no ancillaries sold)
| ID | Result | Detail |
|---|---|---|
| TC-22 | BLOCKED | Book without ancillaries: 409 "Booking is still in the hold stage… TRAVEL DOCUMENT IS MISSING OR INVALID… REQUIRES CURRENT PASSPORT OR NAME, DATE OF BIRTH, AND GENDER (AIRLINE QR)". Supplier flag `secureFlightPassengerDataRequiredInd: true`. Repeated with a second passenger payload style, same result. Passenger DOB/gender/passport are not reaching the supplier, so a booking cannot be completed on this supplier with the data I have |
| TC-20, 21, 23, 24 | NOT RUN | Need a second supplier, a pre-change baseline, a bundles offer, other suppliers |

Lifecycle checks run without ancillaries (extra, not in the original list):
| Check | Result |
|---|---|
| Hold without ancillaries | PASS: HTTP 200, PNR 9QYMB6 / gdsPNR JJ7651, `passengersSelectedAncillaries: null` |
| Retrieve (3 times) | PASS: 200 each time, identical (TC-32; no ancillaries so `AncillaryCode` not exercised) |
| Fare Check (PnrReprice) with bookingToken | PASS: HTTP 200, bookingStatus OnHold (the first run without the token failed, a test-data error) |
| BookAfterHold | BLOCKED: same travel-document error as TC-22 |

### E. Negative cases
| ID | Result | Detail |
|---|---|---|
| TC-25 | PARTIAL | Unknown code → HTTP 409, not 500. But the message is the generic supplier text and **identical to the response for valid codes**, so a caller cannot tell an invalid id from a valid one |
| TC-26 | NOT RUN | Codes are deterministic per offer (TC-12), so a stale id could not be produced |
| TC-27 | PARTIAL | Baggage code under category Meal → same generic 409 |
| TC-28 | PARTIAL | Missing `ancillaryCode` → same generic 409 |
| TC-29 | PARTIAL | Duplicate meal → same generic 409 |
| TC-30, 31 | NOT RUN | Infant format unknown; every offer sampled had meals |
| TC-32 | PASS | See lifecycle above (limited value) |

### F. Unit-test review
TC-33 to 36: **NOT RUN**. They need source-code access, which I do not have.

## 4. Findings to raise (for confirmation by a developer)

| # | Finding | Severity (my view) | Confidence |
|---|---|---|---|
| F1 | No `AncillaryCode` / `AncillaryId` fields in the GetAncillary meal/baggage DTOs on STG 1 (only `code` and `serviceCode`) | High if the spec is as written | Medium: field naming may differ from the description |
| F2 | Selling meals/baggage on TravelportNDC returns 409 with an empty supplier ancillary request, for valid codes | High | Medium: my request contract may be wrong |
| F3 | Invalid and valid ancillary ids return the same generic error, no specific validation message | Medium | High |
| F4 | Passenger DOB, gender and passport are not forwarded for TravelportNDC (Hold shows 0001-01-01, `None`, `null`); QR rejects Book/BookAfterHold. Likely unrelated to 66327 but it blocks testing | High (blocks booking) | Medium |
| F5 | Side observation relevant to Task 66326: PnrReprice returns `passengersDetails` per passenger with name but `birthDate: null` (consistent with F4) | Medium | High (observed) |

## 5. Side effects: bookings created on STG 1 (not cancelled or voided)
All are unpaid holds on TravelportNDC / QR, route CAI→DXB 2026-12-29, 1 ADT:

| PNR | gdsPNR | Created by |
|---|---|---|
| 9QYS2U | JJ7650 | baseline hold |
| 9QYMB6 | JJ7651 | lifecycle hold (used for Retrieve/Fare Check) |
| – | JJ7653 | failed Book left a hold |
| 9QYMOC | JJ7655 | passenger-data test A |
| 9QZCSG | JJ7657 | passenger-data test B |
| – | JJ7659 | failed Book left a hold |

Holds carry an expiry, so they should lapse on their own, but cancel them if your process requires it. No ticket was issued. I did not cancel anything because that wasn't requested.

## 6. What would unblock the remaining cases
1. The correct **request shape for selling an ancillary** on TravelportNDC (a sample request from a working supplier flow, or the developer's contract for `AncillaryId`).
2. The correct **passenger payload** so that DOB, gender and passport reach QR (or a different Travelport carrier that does not require Secure Flight data).
3. A **second supplier** with stable codes (for TC-20/21/24) and a supplier that changes codes (the Task's main scenario). TravelportNDC may not be one that changes codes at all.
4. **Source access** for the unit-test review (TC-33 to 36).

## 7. Evidence files (all in `generated/`)
- [evidence-66327-TravelportNDC.json](./evidence-66327-TravelportNDC.json): every request and response of the main run (API key redacted, 1 MB)
- `evidence-66327/`: discovery logs (selling format attempts, passenger-data tests, Book retry, Fare Check), `suite-results.json`, and `harness/` with the scripts used so the run can be repeated
- [testdata-TravelportNDC.json](./testdata-TravelportNDC.json): corrected test data

## 8. Limitations
- The expected request contract for the new field was uncertain (open item A1 in the test cases); FAIL results on TC-01/02/15–19 depend on it.
- Results are from a single run on one route, one carrier and one supplier.
- I could not see server logs or the supplier-side data, so root causes above are inferences from responses.

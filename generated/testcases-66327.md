# Test Cases – Task 66327: Stable AncillaryCode + AncillaryId for Meal and Baggage

Source: [analysis-66327.md](./analysis-66327.md). These are designed test cases. **None has been executed.**

## Assumptions and open items (confirm before execution)
- **A1 (contract):** it is unclear whether the selling request (Book) carries `AncillaryCode` or `AncillaryId`. Cases marked **[A1]** assume the request field is `ancillaryId`, per "Selling by AncillaryId" in the acceptance criteria. Adjust once the developer confirms.
- **A2 (suppliers):** no suppliers are named. `SUP-CHG` = a supplier that changes ancillary codes between calls (to be identified). `SUP-STB` = a supplier whose codes never change.
- **A3 (environment):** STG 1 `https://ndc-integration-stg-ne.azurewebsites.net/`, credentials selector EGY. Book and Hold create real bookings on staging, so void or cancel them afterwards.
- AC = acceptance criterion from the work item: AC1 stable code at every step; AC2 selling by AncillaryId works for meals and baggage; AC3 supplier value always in AncillaryId; AC4 stable-code suppliers unchanged; AC5 unit tests cover a supplier value change.

Priority: P1 = must pass for sign-off, P2 = important, P3 = nice to have. Type: F = functional, R = regression, N = negative, U = unit-test review.

## A. GetAncillary – DTO shape
| ID | Title | Steps | Expected | Pri | Type | AC |
|---|---|---|---|---|---|---|
| TC-01 | Meal DTO has AncillaryCode and AncillaryId | Search → FareConfirm → AddPax → GetAncillary on SUP-CHG; inspect a meal ancillary | Both `AncillaryCode` and `AncillaryId` are present and non-empty | P1 | F | AC3 |
| TC-02 | Baggage DTO has AncillaryCode and AncillaryId | As TC-01; inspect a baggage ancillary | Both fields present and non-empty | P1 | F | AC3 |
| TC-03 | AncillaryId holds the supplier's own identifier | Compare `AncillaryId` with the supplier-side value (logs or `isDebug` supplier response if available) | `AncillaryId` equals the supplier's identifier for that item | P1 | F | AC3 |
| TC-04 | Other ancillary categories not broken | GetAncillary on a flight offering other categories (seat, other services) | Those categories keep their previous shape; no unexpected errors | P2 | R | AC4 |
| TC-05 | Multiple passengers | GetAncillary with 2 ADT + 1 CHD | Each passenger's meal and baggage entries carry both fields | P2 | F | AC3 |

## B. Code stability across the flow (core of the task)
| ID | Title | Steps | Expected | Pri | Type | AC |
|---|---|---|---|---|---|---|
| TC-06 | Code stable GetAncillary → Book (SUP-CHG) | Record meal and baggage `AncillaryCode` from GetAncillary. Book selecting both. Compare in the Book response | Same `AncillaryCode` values; `AncillaryId` holds the supplier's current value | P1 | F | AC1, AC3 |
| TC-07 | Code stable GetAncillary → Hold | As TC-06 using Hold | Same `AncillaryCode` in the Hold response | P1 | F | AC1 |
| TC-08 | Code stable in Retrieve | Retrieve the booking from TC-06 | Same `AncillaryCode` | P1 | F | AC1 |
| TC-09 | Code stable in BookAfterHold | Hold (TC-07), then BookAfterHold | Same `AncillaryCode` in the BookAfterHold response | P1 | F | AC1 |
| TC-10 | Code stable in Fare Check | PnrReprice on the booking | Same `AncillaryCode` | P1 | F | AC1 |
| TC-11 | AncillaryId differs while AncillaryCode stays | On SUP-CHG compare `AncillaryId` between GetAncillary and later calls | `AncillaryId` may differ (supplier value changed); `AncillaryCode` does not | P1 | F | AC1, AC3 |
| TC-12 | Code stable across repeated calls | Call GetAncillary twice for the same offer, then compare | Same `AncillaryCode` for the same item in both calls | P2 | F | AC1 |
| TC-13 | Multi-segment / multi-journey | Select a meal on each segment and baggage per journey, then walk the flow | Every selected ancillary keeps its `AncillaryCode` at each step | P2 | F | AC1 |
| TC-14 | Multiple passengers | 2 pax with different meals and baggage | Each passenger's ancillaries keep their codes; no cross-passenger mix-up | P2 | F | AC1 |

## C. Selling by AncillaryId **[A1]**
| ID | Title | Steps | Expected | Pri | Type | AC |
|---|---|---|---|---|---|---|
| TC-15 | Sell a meal | Book with one meal selected by `ancillaryId` | 200; meal present in the response with the stable `AncillaryCode` | P1 | F | AC2 |
| TC-16 | Sell baggage | Book with one baggage selected | 200; baggage present in the response | P1 | F | AC2 |
| TC-17 | Sell meal and baggage together | Book with both | 200; both present and priced | P1 | F | AC2 |
| TC-18 | Resolution to current supplier value | On SUP-CHG, sell an ancillary whose supplier value changed since GetAncillary | The supplier call uses the current supplier identifier; booking succeeds (check logs or supplier request) | P1 | F | AC2, AC3 |
| TC-19 | Quantity > 1 | Sell baggage with `quantity` 2 where allowed | Quantity honored; no error | P3 | F | AC2 |

## D. Regression – stable-code supplier
| ID | Title | Steps | Expected | Pri | Type | AC |
|---|---|---|---|---|---|---|
| TC-20 | Full flow on SUP-STB | Run TC-06 to TC-10 on SUP-STB | Same behavior as before the change; `AncillaryCode` identical at every step | P1 | R | AC4 |
| TC-21 | Existing consumers unaffected | Compare the pre-change response (saved baseline) with the current one for fields other than the new `AncillaryId` | No existing field removed or renamed | P1 | R | AC4 |
| TC-22 | Booking without ancillaries | Book with `passengersSelectedAncillaries: {}` | 200; no errors from the new logic | P1 | R | AC4 |
| TC-23 | Bundles unaffected | Book with a selected bundle and no loose ancillaries | Works as before | P2 | R | AC4 |
| TC-24 | Other supplier spot check (at least 2 more) | Run the happy path on two other suppliers | No regressions; no 500s | P2 | R | AC4 |

## E. Negative and edge cases
| ID | Title | Steps | Expected | Pri | Type | AC |
|---|---|---|---|---|---|---|
| TC-25 | Unknown AncillaryId **[A1]** | Book with an `ancillaryId` that does not exist | Clear validation error (4xx with errorCode and message), not a 500 | P1 | N | AC2 |
| TC-26 | Stale AncillaryId **[A1]** | Use an `ancillaryId` from an earlier, expired GetAncillary | Clear error or successful resolution; never a 500 | P2 | N | AC2 |
| TC-27 | AncillaryId of the wrong category **[A1]** | Send a baggage id under category Meal | Validation error | P2 | N | AC2 |
| TC-28 | Missing or empty AncillaryId **[A1]** | Omit or empty the field | Validation error, not a 500 | P2 | N | AC2 |
| TC-29 | Duplicate selection | Same ancillary twice for one passenger | Defined behavior (error or de-dup), not a 500 | P3 | N | – |
| TC-30 | Ancillary not offered for the passenger (e.g. infant) | Select a meal for an infant where unsupported | Clear validation error | P3 | N | – |
| TC-31 | Supplier returns no ancillaries | Offer with none available | Empty list, no errors | P3 | N | – |
| TC-32 | Idempotency of Retrieve | Retrieve the same booking 3 times | Identical `AncillaryCode` each time | P3 | F | AC1 |

## F. Unit-test review (AC5)
| ID | Title | Check | Pri |
|---|---|---|---|
| TC-33 | Unit test: supplier value change | A test exists where the supplier value differs between GetAncillary and a later call, and it asserts the same `AncillaryCode` | P1 |
| TC-34 | Unit tests: meal and baggage mappers | Tests cover both mappers for Book, Hold, Retrieve, BookAfterHold and Fare Check | P1 |
| TC-35 | Unit test: selling resolution | A test covers the AncillaryCode/AncillaryId → current supplier value resolution, including unknown ids | P2 |
| TC-36 | Unit test: unchanged supplier | A test confirms behavior is unchanged when supplier codes never change | P2 |

## Suggested execution order
1. TC-01 to TC-03 (shape) → 2. TC-06 to TC-11 (stability on SUP-CHG) → 3. TC-15 to TC-18 (selling) → 4. TC-20 to TC-24 (regression) → 5. Section E → 6. Section F as a code review.

Estimated bookings created: about 8 to 12 on staging (TC-06 to TC-10, TC-15 to TC-18, TC-20). Void or cancel them afterwards.

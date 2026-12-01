# Analysis – Work Item 64080

## 1. Work Item Summary
| | |
|---|---|
| ID | 64080 |
| Type | User Story |
| Title | Unify Void Capability Mapping Across All Suppliers |
| State | New |
| Description | As an Integration One, I want to standardize the Void Capability property mapping across all suppliers within the Common Interface, ensuring consistent capability representation across all supplier integrations. |
| Comments / attachments | None returned by `scripts/get-work-item.js` (attachments empty; comments are not fetched by that script) |

## 2. Core Understanding
**Business goal:** every supplier integration should expose "can this booking be voided?" through one property in the Common Interface, with the same representation, instead of each supplier mapping it differently.

**Acceptance criteria**
1. Common Interface: one standardized Void Capability property.
2. Supplier mapping: each supplier's own void capability maps to that property.
3. Unsupported capability: suppliers that do not support Void are handled appropriately (the story does not say what "appropriately" means).
4. Consistency: same representation across all suppliers.
5. Regression: existing supplier integrations are unaffected.

**Gaps (to clarify with the PO/developer, not assumed):**
- The set of allowed values is not defined. The only value I have seen in this workspace is `"None"` (e.g. `voidCapability: "None"` in a TravelportNDC Hold/Retrieve response from the 66327 run). Other values are unknown.
- What "handled appropriately" means for unsupported suppliers (value `None`? field omitted? error on Void?).
- Which endpoints carry the property (Book and Retrieve are assumed from the `void-capability-checker` skill; Hold, BookAfterHold, PnrReprice not confirmed).
- Which suppliers are in scope ("all"), and whether the Void endpoint's behavior must match the flag.

## 3. Extracted Parameters & Context
- Supplier / environment: none named in the story. Known staging: STG 1 `https://ndc-integration-stg-ne.azurewebsites.net/`; suppliers used earlier: TravelportNDC (selector EGY), AegeanV21 (selector EGY).
- Field: `voidCapability` (response field, observed value `"None"` on TravelportNDC).
- Edge cases: supplier that supports void vs does not; supplier that supports void only within a time window (unknown whether modeled); ticketed vs held booking; Retrieve vs Book returning different values; casing/enum naming; null vs missing field.

## 4. Targeted API Endpoints (STG 1, all POST; headers `x-api-key` from `Head1`, `Client-Id: NDC-Core`, `CorrelationId`)
| Purpose | Path |
|---|---|
| Book | `api/V2/FlightBooking/Book` |
| Hold | `api/V2/FlightBooking/Hold` |
| Retrieve | `api/V2/FlightBooking/Retrieve` |
| BookAfterHold | `api/V2/FlightBooking/BookAfterHold` |
| PnrReprice | `api/V2/FlightBooking/PnrReprice` |
| Void | `api/V2/FlightBooking/Void` |
| Search → FareConfirm → AddPassengerDetails | `api/V2/FlightSearch/Search`, `api/V2/FlightSearch/FareConfirm`, `api/v2/Passenger/AddPassengerDetails` |

Not verified against `collections/api.postman_collection.json` (it was not present in this workspace; collections are in Downloads and `qa-agent\collections`).

## 5. Actionable Test Steps
1. Obtain the list of suppliers and, for each, whether it supports Void (from the developer or supplier config). Without it, the expected value cannot be asserted.
2. For each supplier: Search → FareConfirm → AddPassengerDetails (supplier-specific data fixes, e.g. TravelportNDC needs an empty-string address and letters-only names).
3. Book (or Hold + BookAfterHold) and record `voidCapability` in the response.
4. Retrieve the booking and record `voidCapability`; compare with step 3 (they must match).
5. Repeat on PnrReprice and Hold if those carry the field.
6. For a supplier that supports Void: call Void on a staging booking only with approval, and confirm the flag was accurate. For one that does not: confirm Void is rejected cleanly and the flag says so.
7. Compare property name, type and casing across all suppliers (AC 1 and 4).
8. Regression (AC 5): run an existing booking flow per supplier and confirm the rest of the response is unchanged versus a pre-change baseline.

## 6. Known obstacles from earlier runs
- TravelportNDC Book/BookAfterHold currently fails with a QR travel-document error (passenger DOB, gender, passport not forwarded), so a ticketed booking on that supplier was not achievable. Hold works.
- Staging bookings from earlier runs are still open (see the 66327 report); Book on staging can issue real staging tickets, so confirm before running.

## 7. Next step
`/void-capability-checker 64080` can run the Book and Retrieve check once the supplier(s) and credentials selector are given.

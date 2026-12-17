# Analysis – Work Item 84359

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84359 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**booking: One way - Gulf Air AddPassengerDetails refused - adult and infant data "too long: 63 characters, maximum 51"**

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84359 |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug) |
| Attachments | 223-gateway-calls.json / .html (reviewed: AddPassengerDetails request and 400) |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** Gulf Air (GulfAir), one way CAI→DXB 2026-12-29, 1 ADT + 1 CHD + 1 INF. AddPassengerDetails returns **400** `NDC-INT-TEC-A0001`: "Adult (Omar Farouk) and Infant (Ayman Zaki) data is too long: 63 characters, max 51 … reduce by at least 12".
- **Expected:** Not stated in the item. The item calls it "refused", and says it is "the same rule as the Air Cairo and EgyptAir one-way bugs of this run". The expected result (accept, or a clearer message, or a pre-booking limit) needs confirmation.

## Extracted Parameters & Context
- Supplier GulfAir, credentials EGY, branch BRN219.
- The names from the attachment: ADT Omar Farouk, CHD Ayman Hegazy, INF Ayman Zaki (different last names for adult and infant).
- Edge cases: adult and infant with the same last name (the message says the limit applies when last names differ), longer or shorter names.

## Targeted API Endpoints
POST `api/V2/FlightSearch/Search`, `api/V2/FlightSearch/FareConfirm`, `api/v2/Passenger/AddPassengerDetails`.

## Test Steps
1. Search CAI→DXB 2026-12-29, 1 ADT + 1 CHD + 1 INF. FareConfirm.
2. AddPassengerDetails with the bug's names. Compare to the item's 400.
3. Regression: the same flow with short names. Expect 200.

## Open Items
- Expected behaviour is not defined. The rule may be a deliberate Gulf Air constraint. A product decision is needed on whether this is a defect.
- No fix description or build number; comments not retrieved.

# Analysis – Work Item 66327

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/66327 (fetched via REST API, 2026-11-29)

## Work Item Summary
| Field | Value |
|---|---|
| ID | 66327 |
| Type | Task (no repro steps; no AC field) |
| Title | CI-add ancillary Id for meal and baggage ancillaries Dto |
| State | Closed |
| Priority | 2 |
| Area / Iteration | NDCIntegrations\Integration-1 Unit 1 / Integration-1 Unit A - Sprint 1 |
| Assigned to | a.nabil |
| Parent | 66559 (same parent as Task 66326) |

Note: the RC31 release story (69710) lists this item as "CI – Add Ancillary ServiceCode Implementation", which differs from the title above. It is the same ID.

## Core Understanding (business goal)
Some suppliers return a **different ancillary code for the same item** across the flow. The code from GetAncillary can differ from the one returned by Book, Hold, Retrieve, BookAfterHold and Fare Check. Because of this, WT cannot reliably link a selected ancillary to the one returned later.

**Required change (from the description):**
- Make `AncillaryCode` **stable for the whole flow**. It is the value WT and INT use in the selling operation and see in every response.
- Add `AncillaryId` to the meal and baggage ancillary DTOs. It holds the supplier's own identifier, which may change between calls.
- Selling operation: accept the AncillaryId (the description's wording is ambiguous, see Open Items) and resolve it internally to the current supplier AncillaryId before calling the supplier.
- Return the same `AncillaryCode` in Book, Hold, Retrieve, BookAfterHold and Fare Check, even when the supplier changes.
- Replace the logic that treats AncillaryCode as the supplier code with the AncillaryCode → AncillaryId resolution, in every mapper and selling flow that uses it.

**Acceptance criteria (in the description; the AC field is empty):**
1. The same ancillary has the same AncillaryCode at every step, even when the supplier's value changes.
2. Selling by AncillaryId works end-to-end for meals and baggage.
3. The supplier value is always available in AncillaryId for supplier calls.
4. Suppliers whose codes never change behave as before.
5. Unit tests cover a supplier value change between GetAncillary and later calls.

**Discussion:** 11-15 a.nabil asked for confirmation; 11-16 yousefokka asked what the task was about; 11-17 a.nabil added the description; 11-24 Mohamed Elgarhy: "confirmed to be implemented". The task is Closed. It was released in RC31 to App Service 1 (per 69710).

## Extracted Parameters & Context
- Suppliers: not named. It applies to suppliers whose ancillary codes change between calls. Which ones is not stated.
- Environment: not stated in this item. RC31 is on App Service 1. The only URL I have been given is STG 1 `https://ndc-integration-stg-ne.azurewebsites.net/` (whether this is the same as App Service 1 is not confirmed).
- Affected response fields: `AncillaryCode` (must stay stable) and the new `AncillaryId` (supplier value) on meal and baggage DTOs.
- Ancillary categories in scope: **Meal** and **Baggage** only.
- Edge cases:
  - Supplier whose ancillary code changes between GetAncillary and Book (the main case).
  - Supplier whose codes never change (no regression).
  - Selling by AncillaryId through the Book request, for meals and baggage.
  - Multiple passengers and multiple segments or journeys.
  - Flows after Book: Hold, Retrieve, BookAfterHold and Fare Check must return the same AncillaryCode.

## Targeted API Endpoints
From the Postman collections in `c:\Users\SH-24\Downloads` and `qa-agent\collections` (the file `collections/api.postman_collection.json` does not exist). All are POST on `{{requestUrl}}`:

| Step | Endpoint |
|---|---|
| Search | `api/V2/FlightSearch/Search` |
| Fare Confirm | `api/V2/FlightSearch/FareConfirm` |
| Add Passenger | `api/v2/Passenger/AddPassengerDetails` |
| GetAncillary | `api/v2/Ancillary/GetAncillary` (returns the code to compare) |
| Book | `api/V2/FlightBooking/Book` (carries `passengersSelectedAncillaries` with `ancillaryCode` and `additionalServiceCategory`) |
| Hold | `api/V2/FlightBooking/Hold` |
| Retrieve | `api/V2/FlightBooking/Retrieve` |
| BookAfterHold | `api/V2/FlightBooking/BookAfterHold` |
| Fare Check | `api/V2/FlightBooking/PnrReprice` |

Headers: `x-api-key`, `Client-Id: NDC-Core`. In the current Book request shape, ancillaries are sent as `ancillaryCode`, `additionalServiceCategory` and `quantity`. The new `ancillaryId` field is not present in any collection I have.

## Actionable Test Steps
1. Confirm the target environment (STG 1 or App Service 1) and the suppliers to test. Pick at least one supplier known to change ancillary codes, and one that does not.
2. Search → FareConfirm → AddPassengerDetails → GetAncillary. Record each meal and baggage ancillary: `AncillaryCode` and `AncillaryId`. Check that both fields are present on the meal and baggage DTOs.
3. Book (or Hold) selecting one meal and one baggage ancillary, selling by the value the new contract requires. Verify the Book response returns the same `AncillaryCode` as GetAncillary, and that `AncillaryId` holds the supplier's value.
4. Hold → BookAfterHold, Retrieve, and Fare Check (PnrReprice) on the same booking. Verify the same `AncillaryCode` at every step, even if the supplier's `AncillaryId` differs.
5. For a supplier whose codes change, compare `AncillaryId` between GetAncillary and the later calls (it should differ) and confirm `AncillaryCode` does not.
6. Regression: repeat for a supplier whose codes never change and confirm the behaviour matches pre-change.
7. Edge cases: multiple passengers, multiple segments or journeys, an invalid or stale AncillaryId (expect a clear validation error, not a 500).
8. Review the unit tests for the supplier-value-change scenario.

Note that steps 3 and 4 create bookings on the target environment. Void them afterwards if required.

## Open Items
- The description says the selling operation should "accept the AncillaryId" but also says AncillaryCode is "the value WT and INT use in the selling operation". It is unclear which field the request carries. Confirm the contract with the developer before writing tests.
- Suppliers affected are not listed.
- The request field names for the new `AncillaryId` are not documented.

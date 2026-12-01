# Analysis – Work Item 66326

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/66326 (fetched via REST API, 2026-11-24)

## Work Item Summary
| Field | Value |
|---|---|
| ID | 66326 |
| Type | Task (not a Bug or User Story; no repro steps, no Acceptance Criteria field) |
| Title | CI-Add Passenger Details to CI_FareConfirmAfterHold Response |
| State | Active |
| Priority | 2 |
| Area / Iteration | NDCIntegrations\Integration-1 Unit 1 / Integration-1 Unit A - Sprint 1 |
| Assigned to | a.nabil |
| Parent | 66559 |

## Core Understanding (business goal)
The WT team consume the `CI_FareConfirmAfterHold` response, which currently has no passenger information.
- The pax key returned by the supplier **changes between hold and fare confirm after hold**.
- The response carries no name or date of birth, so WT cannot match the new keys to the passengers of the original booking and cannot re-key them.

**Required change** (from the description):
- Add a passenger details list to the `CI_FareConfirmAfterHold` response. Per passenger: new pax key, first name, last name, date of birth, passenger type (ADT/CHD/INF).
- Populate it in the response mapper from the supplier response.
- Keep all existing response fields unchanged, so current consumers are unaffected (backward compatible).

**Acceptance criteria** (embedded in the description; the AC field is empty):
1. Every passenger in the response has a pax key plus name and birth date.
2. Applies to all suppliers that return a changed pax key (verify per supplier).
3. Unit tests cover the mapper, including infants.

**Discussion:**
- 2026-11-15: a.nabil asked Mohamed Elgarhy and yousefokka for confirmation to proceed.
- 2026-11-16: yousefokka asked what the task is about.
- 2026-11-17: a.nabil added the description. No reply confirming approval is recorded.

## Extracted Parameters & Context
- Supplier: **not specified**. It applies to "all suppliers that return a changed pax key", so the list of those suppliers has to be determined (open question). Suppliers seen in the collections: Galileo, FlyDubai, AirArabia, and `{{Supplier_Name}}`.
- Environment: not specified.
- New response field (name not specified): list of `{ paxKey, firstName, lastName, dateOfBirth, passengerType }`.
- Edge cases to cover:
  - Infants (INF), explicitly required in the unit tests.
  - Children (CHD).
  - Multiple passengers of the same type.
  - Suppliers whose pax key does not change.
  - Supplier response missing name or DOB.
  - Non-regression of existing response fields.

## Targeted API Endpoints
From the Postman collections found in `c:\Users\SH-24\Downloads` (the workspace `collections/api.postman_collection.json` does not exist). Exact matches for FareConfirmAfterHold:

| Collection | Request | Method / URL | Headers |
|---|---|---|---|
| NDC Integrations Caching - V2 | CI_FareConfirm AfterHold | POST `{{requestUrl}}api/V2/FlightBooking/PnrReprice` | x-api-key, client-id |
| NDC Integrations_Ancillary_Flow - Core | CI_FareConfirmAfterHoldRQ | POST `{{requestUrl}}api/v2/FlightBooking/PnrReprice` | Client-Id, x-api-key |
| Availability-Integration | CI_FareConfirmAfterHoldRQ - V2 | POST `{{localUrl}}api/v2/FlightBooking/PnrReprice` | Client-Id, x-api-key |

Body shape in the Caching V2 collection:
```json
{ "supplier": "{{Supplier_Name}}", "credentialsSelector": "{{Credentials_Selector}}", "pnr": "{{pnr}}", "gdsPNR": "{{gdsPNR}}" }
```
Related requests in the same flow: `BookAfterHold`, `CancelAfterHold`. Mapping `CI_FareConfirmAfterHold` to the `PnrReprice` endpoint is inferred from the request names. It is not confirmed in the work item.

## Actionable Test Steps
1. Obtain the staging environment (base URL, `x-api-key`, `Client-Id`, credentials selector) and a hold PNR per supplier. Confirm the target is staging, not production.
2. **Baseline:** for each supplier, create a hold and call `PnrReprice`. Record the current response and the pax keys.
3. After the change: call `PnrReprice` and verify the response contains a passenger details list with one entry per passenger (new pax key, first name, last name, DOB, type ADT/CHD/INF), matching the booking.
4. Verify the new pax keys match the keys in the rest of the response, and that names and DOB match the original booking.
5. Cover a mixed booking (ADT + CHD + INF) and check that infants are present with the correct DOB and type.
6. Compare the existing fields with the baseline from step 2 (no regression).
7. Repeat for every supplier that returns a changed pax key. Identify those by comparing pax keys between hold and fare confirm.
8. Review the mapper unit tests for coverage, including infants.

## Open Items
- Task state: no recorded confirmation to proceed (see discussion).
- List of suppliers affected is not defined.
- Name and shape of the new response field are not defined.
- Postman collection/environment files are missing from the workspace. `confige/services-map.json` lists only `booking-api-dev/stg` URLs and Amadeus, which do not obviously match these collections.

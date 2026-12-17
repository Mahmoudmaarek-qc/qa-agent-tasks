# Analysis – Work Item 84524

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84524 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Get Ancillary – Baggage Ancillaries Returned Under Segment Instead of Journey**

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84524 |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug). Expected is in the description. |
| Attachments | inline_image_1.png (reviewed: Postman GetAncillary, baggage XBAG30 under segmentsAncillariesDetails) |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** GetAncillary returns ancillaries with category "Baggage" under the segment (`segmentsAncillariesDetails`) instead of the journey (`journeysAncillariesDetails`). In the screenshot, `XBAG30` is listed under segment key `0-0-EF-0-0`, and `journeyAncillariesAvailability` is empty.
- **Expected:** Baggage is returned at journey level (consistent with the rule 'baggage is journey-level; meals and seats are segment-level' cited in bug 84003).

## Extracted Parameters & Context
- Supplier AirBlue, NWSTG3 (from the title). Credentials selector is not stated. The screenshot shows AED prices and codes XBAG30, XBAG20, XBAG10, WCHR, WCHC.
- The route is not stated. The screenshot's search for the sister bug 84525 used KHI→LHE 2027-01-25, which is used here.
- Edge cases: more than one route, EGY vs UAE selector, passenger types (infant, child), and other ancillary categories ("Other").

## Targeted API Endpoints
POST `api/V2/FlightSearch/Search`, `api/V2/FlightSearch/FareConfirm`, `api/v2/Passenger/AddPassengerDetails`, `api/V2/Ancillary/GetAncillary` (collection `NDC Integrations Caching - V2`).

## Test Steps
1. Search (AirBlue, 1 ADT) → FareConfirm → AddPassengerDetails → **GetAncillary** (`POST api/V2/Ancillary/GetAncillary`).
2. Read the baggage items under `segmentsAncillariesDetails` and `journeysAncillariesDetails`, and count `availableCount` nulls.
3. Repeat on a second and third route.

## Open Items
- Reporter's exact route/date/credentials; no fix description or build number; comments not retrieved.

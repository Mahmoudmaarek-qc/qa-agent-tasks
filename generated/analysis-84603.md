# Analysis – Work Item 84603

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84603 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Get Ancillary – availableCount Returns Null for all Ancillaries.**

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84603 |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug). Expected is in the description. |
| Attachments | none |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** GetAncillary returns `availableCount: null` for baggage ancillaries (example `XBAG30`, 90 AED, category Baggage).
- **Expected:** `availableCount` returns the available quantity, and not null when the supplier provides availability.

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

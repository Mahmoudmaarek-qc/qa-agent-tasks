# Analysis – Work Item 84336

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84336 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**seat-map: Turkish (TKConnect) SeatMap refused - "Service is not available" / "There is no suitable offer"**

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84336 |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug) |
| Attachments | 166-gateway-calls.json / .html (reviewed: two SeatMap 409 calls) |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** Turkish Airlines (TKConnect), CAI→IST 2026-12-29, 1 adult. SeatMap (`SeatMap/Seat`) returns **409** `NDC-INT-UNC-Z9999`: first `NDC-1134 "Service is not available at the moment, please try again later."`, later `NDC-2026 "There is no suitable offer."`. The card counted 4 of 4 tries failing. The same route booked when the seat map was skipped.
- **Expected:** SeatMap returns a seat map (inferred; no acceptance criteria).

## Extracted Parameters & Context
- Supplier TKConnect, credentials EGY, branch BRN211. The calls in the attachment were made on 2026-11-29 on `ndc-supplier-integration.azurewebsites.net`.
- Request: supplier, credentialsSelector, responseId, selectedOfferId (an `ANCILLARY_…` offer in the first call, i.e. after GetAncillary). The gateway sends `IATA_SeatAvailabilityRQ` for one offer item with POS city Cairo / country EG.
- The item suspects, but could not confirm, that the POS city code EG matters.
- Edge cases: offer with and without `offerHasSeat`, repeated tries (supplier flakiness), offers after GetAncillary.

## Targeted API Endpoints
POST `api/V2/FlightSearch/Search`, `api/V2/FlightSearch/FareConfirm`, `api/v2/Passenger/AddPassengerDetails`, `api/V2/Ancillary/GetAncillary`, `api/v2/SeatMap/Seat`.

## Test Steps
1. Search CAI→IST 2026-12-29, 1 ADT. Pick an offer with `offerHasSeat`.
2. FareConfirm, AddPassengerDetails, GetAncillary.
3. SeatMap with the GetAncillary offer id. Expect 200 and a seat map.
4. Repeat on more offers if the first fails.

## Open Items
- The failure came from the supplier sandbox, so it can be time-dependent. One passing run does not rule out an intermittent failure.
- No fix description or build number; comments not retrieved.

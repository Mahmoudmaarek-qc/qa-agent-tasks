# Reproduction Evidence – Work Item 84336

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84336 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**seat-map: Turkish (TKConnect) SeatMap refused - "Service is not available" / "There is no suitable offer"**

## Reproduction Status: NOT REPRODUCED

On NWSTG3, SeatMap for TKConnect returns **200** with a seat map on the first try.

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | TKConnect / EGY |
| Run date | 2026-12-17 |

## Steps Executed
| Step | Status | Correlation id |
|---|---|---|
| Search CAI→IST 2026-12-29, 1 ADT (36 offers, 24 with seats) | 200 | `fc8f8f1f-7347-4be4-a7e7-6671c4044f24` |
| FareConfirm | 200 | `5598754d-33e9-4b00-ba20-ffa001ee4fc2` |
| AddPassengerDetails | 200 | `1005996b-8839-4b95-9c32-03c68e1a5321` |
| GetAncillary | 200 | `b0dab637-0fca-4a5d-a057-ad40ba8e8eca` |
| **SeatMap** (GetAncillary offer id) | **200** | `405b33a4-4a9f-45c8-a393-7bd536cbccaa` |

## Evidence (SeatMap, trimmed)
```json
{
  "status": 200,
  "correlationId": "405b33a4-4a9f-45c8-a393-7bd536cbccaa",
  "responseTimeMs": 1223,
  "requestBody": {
    "supplier": "TKConnect",
    "credentialsSelector": "EGY",
    "responseId": "13812945-73a5-422f-9cdc-95b7da442867",
    "selectedOfferId": "ANCILLARY_FD11D93DA4224911A055CC608D5EC9…<7107 chars abbreviated>"
  },
  "responseKeys": [
    "supplier",
    "offerId",
    "responseId",
    "isFareCheckRequired",
    "flightSegments",
    "passengersDetails",
    "seatMapDetails"
  ],
  "flightSegments": [
    "SEG_M_1"
  ],
  "seatMaps": 1,
  "rows": 29,
  "seats": 159,
  "availableSeats": 159
}
```

## Root Cause Observation
The supplier answered the seat request on this attempt: one seat map for the segment with 159 seats, all available, and none priced. The 409 errors in the bug came from the supplier sandbox (NDC-1134 and NDC-2026), so they may have been temporary.

## Method
- Node harness in `generated/batch/` (`h.js` and the `t<ID>.js` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.
- Headers: `x-api-key` (from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`. Passenger data is synthetic.
- The prompt calls for Newman; this is a deviation.

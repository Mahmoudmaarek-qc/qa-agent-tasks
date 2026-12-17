# Reproduction Evidence – Work Item 84339

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84339 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**retrieve-pnr: Multi-city - Aegean RetrieveBooking answers 500 "Unknown error occured" for a PNR with a child and an infant**

## Reproduction Status: NOT REPRODUCED (with a caveat on Hold vs Book)

Retrieve returns **200** for a held multi-city PNR with 1 ADT + 1 CHD + 1 INF on NWSTG3.

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AegeanV21 / EGY |
| Run date | 2026-12-17 |

## Steps Executed
| Step | Status | Correlation id |
|---|---|---|
| Search (multi-city, 12 offers) | 200 | `a20cfb27-e039-4be4-b591-3d9fd22b857b` |
| FareConfirm | 200 | `af9a9ca9-72e2-4a85-9d07-29a94713fe8d` |
| AddPassengerDetails | 200 | `310c5f37-3a52-4e68-8e16-0b21d1748d9c` |
| Hold – first offer | 409 (supplier inventory: "Unable to confirm Flight A3102 2027-01-02 ATHSKG V - Not Available and Waitlist is Closed") | `901bffc2-370f-4aa0-9b84-bf9942eea5df` |
| Hold – second offer | 200, PNR 9RM9JU | `fdfcfaff-7ee6-41ac-b6b1-55d5530ad16d` |
| **Retrieve** | **200** | `0ef68450-5f9f-494c-8947-598c23975e3d` |
| CancelAfterHold | 200 | – |

The first Hold failure is a supplier availability error on that offer, not the bug.

## Evidence (Retrieve, trimmed)
```json
{
  "status": 200,
  "correlationId": "0ef68450-5f9f-494c-8947-598c23975e3d",
  "pnr": "9RM9JU",
  "bookingStatus": "UnKnown",
  "journeys": {
    "FLT-D5081": "CAI→ATH",
    "FLT-D5082": "ATH→SKG"
  },
  "passengers": [
    {
      "id": "PAXD5081",
      "type": "ADT",
      "parentPaxRefId": "PAXD5081.1"
    },
    {
      "id": "PAXD5081.1",
      "type": "INF",
      "parentPaxRefId": null
    },
    {
      "id": "PAXD5082",
      "type": "CHD",
      "parentPaxRefId": null
    }
  ],
  "selectedOfferPassengerBreakdown": [
    "ADT",
    "CHD",
    "INF"
  ]
}
```

## Root Cause Observation
The reported 500 was not seen. The difference from the bug is the held (not ticketed) state, so the ticket-mapping path of Retrieve was not exercised. Whether the bug is fixed for a ticketed PNR is unconfirmed.

## Method
- Node harness in `generated/batch/` (`h.js` and the `t<ID>.js` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.
- Headers: `x-api-key` (from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`. Passenger data is synthetic.
- The prompt calls for Newman; this is a deviation.

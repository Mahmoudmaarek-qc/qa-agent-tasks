# Reproduction Evidence – Work Item 84524

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84524 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Get Ancillary – Baggage Ancillaries Returned Under Segment Instead of Journey**

## Reproduction Status: NOT REPRODUCED

On NWSTG3, baggage is returned under the **journey** (`journeysAncillariesDetails`) on all 4 runs. `segmentsAncillariesDetails` holds only "Other" items (wheelchair services). The behaviour in the bug was not seen.

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AirBlue / EGY (also UAE for one run) |
| Run date | 2026-12-17 |

## Steps Executed
1. Search (AirBlue, 1 ADT) → FareConfirm → AddPassengerDetails → **GetAncillary** (`POST api/V2/Ancillary/GetAncillary`).
2. Read the baggage items under `segmentsAncillariesDetails` and `journeysAncillariesDetails`, and count `availableCount` nulls.

| Route | Credentials | GetAncillary | segmentsAncillariesDetails | journeysAncillariesDetails | Correlation id |
|---|---|---|---|---|---|
| KHI→LHE 2027-01-25 | EGY | 200 | Other: 2 (2 null) | Baggage: 3 (3 null) | `ce9b83b7-f299-4c9a-8582-6a5655bc3a25` |
| KHI→LHE 2027-01-25 | UAE | 200 | Other: 2 (2 null) | Baggage: 3 (3 null) | `976284d8-4add-48d1-b56e-dc1b0fd94e4f` |
| ISB→DXB 2027-01-25 | EGY | 200 | Other: 3 (3 null) | Baggage: 3 (3 null) | `c53558d7-d821-43de-9f28-e41d5b6dcef9` |
| KHI→DXB 2027-01-25 | EGY | 200 | Other: 3 (3 null) | Baggage: 3 (3 null) | `4295635e-1d88-4d4f-9241-db2d7b4df306` |

## Evidence (KHI→LHE, EGY; GetAncillary status 200, correlation id `ce9b83b7-f299-4c9a-8582-6a5655bc3a25`)
```json
{
  "journeysAncillariesDetails": {
    "0-0-0-0-EF-0-0": [
      {
        "name": "30kgs 1 Extra Bag",
        "code": "XBAG30",
        "serviceCode": "XBAG30",
        "price": {
          "amount": 90,
          "currency": "AED"
        },
        "description": "Checked Baggage",
        "availableCount": null,
        "ancillaryCategory": "Baggage"
      },
      {
        "name": "20kgs 1 Extra Bag",
        "code": "XBAG20",
        "serviceCode": "XBAG20",
        "price": {
          "amount": 60,
          "currency": "AED"
        },
        "description": "Checked Baggage",
        "availableCount": null,
        "ancillaryCategory": "Baggage"
      },
      {
        "name": "10kgs 1 Extra Bag",
        "code": "XBAG10",
        "serviceCode": "XBAG10",
        "price": {
          "amount": 30,
          "currency": "AED"
        },
        "description": "Checked Baggage",
        "availableCount": null,
        "ancillaryCategory": "Baggage"
      }
    ]
  },
  "segmentsAncillariesDetails": {
    "0-0-EF-0-0": [
      {
        "name": "Wheel Chair (can climb stairs)",
        "code": "WCHR",
        "serviceCode": "WCHR",
        "price": {
          "amount": 0,
          "currency": "AED"
        },
        "description": "Wheelchair assistance required; passenge…<84 chars abbreviated>",
        "availableCount": null,
        "ancillaryCategory": "Other"
      },
      {
        "name": "Wheelchair (passenger cannot walk any distance)",
        "code": "WCHC",
        "serviceCode": "WCHC",
        "price": {
          "amount": 0,
          "currency": "AED"
        },
        "description": "NOTICE: Passengers who cannot walk any d…<154 chars abbreviated>",
        "availableCount": null,
        "ancillaryCategory": "Other"
      }
    ]
  },
  "passengersAncillariesAvailabilty": {
    "0": {
      "segmentAncillariesAvailability": {
        "0-0-EF-0-0": [
          "WCHR",
          "WCHC"
        ]
      },
      "journeyAncillariesAvailability": {
        "0-0-0-0-EF-0-0": [
          "XBAG30",
          "XBAG20",
          "XBAG10"
        ]
      }
    }
  }
}
```

## Root Cause Observation
Baggage is classified at journey level in every response seen, so the classification problem from the work item is not present on NWSTG3 for these offers. The reporter's screenshot may come from an older build.

## Method
- Node harness in `generated/batch/` (`h.js` and the `t<ID>.js` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.
- Headers: `x-api-key` (from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`. Passenger data is synthetic.
- The prompt calls for Newman; this is a deviation.

# Verification Report – Work Item 84524

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84524 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Get Ancillary – Baggage Ancillaries Returned Under Segment Instead of Journey**

## Verification Verdict: PASSED / FIXED (not reproduced on NWSTG3)

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AirBlue / EGY |
| Run date | 2026-12-17 |

## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| Baggage level | Under `segmentsAncillariesDetails` | Under **`journeysAncillariesDetails`** (4 of 4 runs) |
| Segment details | baggage present | only category "Other" |

## Proof
| Route | Credentials | GetAncillary | segmentsAncillariesDetails | journeysAncillariesDetails | Correlation id |
|---|---|---|---|---|---|
| KHI→LHE 2027-01-25 | EGY | 200 | Other: 2 (2 null) | Baggage: 3 (3 null) | `ce9b83b7-f299-4c9a-8582-6a5655bc3a25` |
| KHI→LHE 2027-01-25 | UAE | 200 | Other: 2 (2 null) | Baggage: 3 (3 null) | `976284d8-4add-48d1-b56e-dc1b0fd94e4f` |
| ISB→DXB 2027-01-25 | EGY | 200 | Other: 3 (3 null) | Baggage: 3 (3 null) | `c53558d7-d821-43de-9f28-e41d5b6dcef9` |
| KHI→DXB 2027-01-25 | EGY | 200 | Other: 3 (3 null) | Baggage: 3 (3 null) | `4295635e-1d88-4d4f-9241-db2d7b4df306` |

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

**Caveat:** only 1 ADT, three routes and the first offer returned per search were checked. The bug had no fix description, so I can't confirm that the change is the cause of the difference.

Logs: `generated/batch/log84524-*.json`. Reproduction detail: `generated/repro-evidence-84524.md`.

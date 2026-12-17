# Reproduction Evidence – Work Item 84525

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84525 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Search – Passenger Count Validation Incorrectly Limits Adults and Children to 6**

## Reproduction Status: REPRODUCED

On NWSTG3, Search for AirBlue still rejects 7 and 9 adults+children with the 6-passenger limit message.

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AirBlue / EGY |
| Run date | 2026-12-17 |

## Steps Executed
POST `api/V2/FlightSearch/Search`, KHI→LHE, 2027-01-25, with different passenger counts.

| Case | Status | Result | Correlation id |
|---|---|---|---|
| 7 pax (5 ADT + 2 CHD) – as in bug | 400 | A maximum of 6 adults and children are allowed on a booking | `a371cff6-1aa8-4e55-9045-3eeba1713e4e` |
| 9 pax (6 ADT + 3 CHD) – expected allowed | 400 | A maximum of 6 adults and children are allowed on a booking | `33f67c49-93c7-4dc7-8247-b011ae9c1c63` |
| 6 pax (4 ADT + 2 CHD) – regression | 200 | 6 offers | `00ba1bc8-d085-4560-a9bd-af2c1a551475` |
| 10 pax (7 ADT + 3 CHD) – expected rejected | 400 | Total passengers (ADT + CHD) cannot exceed 9. ; A maximum of 6 adults and children are allowed on a booking | `f5975058-3756-4b82-b6de-0aacd67db955` |

## Evidence (request and response for the bug's case, 5 ADT + 2 CHD)
```json
{
  "request": {
    "supplier": "AirBlue",
    "credentialsSelector": "EGY",
    "searchCriteria": [
      {
        "origin": "KHI",
        "destination": "LHE",
        "date": "2027-01-25"
      }
    ],
    "passengers": [
      {
        "passengerTypeCode": "ADT",
        "count": 5
      },
      {
        "passengerTypeCode": "CHD",
        "count": 2
      }
    ]
  },
  "status": 400,
  "correlationId": "a371cff6-1aa8-4e55-9045-3eeba1713e4e",
  "response": {
    "Status": 400,
    "TransactionId": "a371cff6-1aa8-4e55-9045-3eeba1713e4e",
    "ErrorCode": "NDC-INT-TEC-A0001",
    "ErrorMessage": "Invalid request. Please check the request parameters and try again.",
    "Context": [
      {
        "Name": "PredicateValidator",
        "Value": "A maximum of 6 adults and children are allowed on a booking"
      }
    ]
  }
}
```

## Root Cause Observation
A per-supplier validation caps adults+children at 6 for AirBlue. A generic rule also exists (the 10-passenger case adds `Total passengers (ADT + CHD) cannot exceed 9.`), which confirms 9 is the intended global maximum and that the AirBlue-specific limit of 6 is what blocks 7–9.

## Method
- Node harness in `generated/batch/` (`h.js` and the `t<ID>.js` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.
- Headers: `x-api-key` (from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`. Passenger data is synthetic.
- The prompt calls for Newman; this is a deviation.

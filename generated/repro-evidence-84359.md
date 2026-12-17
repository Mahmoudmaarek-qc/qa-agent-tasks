# Reproduction Evidence – Work Item 84359

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84359 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**booking: One way - Gulf Air AddPassengerDetails refused - adult and infant data "too long: 63 characters, maximum 51"**

## Reproduction Status: REPRODUCED

On NWSTG3, AddPassengerDetails still returns the same 400 (63 characters, max 51) for the bug's names, while short names pass.

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | GulfAir / EGY |
| Run date | 2026-12-17 |

## Steps Executed
| Step | Status | Correlation id |
|---|---|---|
| Search CAI→DXB 2026-12-29 (1/1/1, 61 offers) | 200 | `69895cfe-edf1-4c77-b6b5-286b814a5687` |
| FareConfirm | 200 | `29fe66c6-744c-43f1-817c-6083a74ff2f7` |
| AddPassengerDetails – A. Bug names: ADT Omar Farouk + INF Ayman Zaki (63 chars per bug) | **400** | `bde05d66-096f-438c-b6a5-d918cc64d96f` |
| AddPassengerDetails – B. Regression: short names, ADT Ali Sam + INF Ali Sam | 200 | `e0e750df-fced-453c-804b-f8b4f5ffe875` |

## Evidence
Request passengers (trimmed):
```json
{
  "supplier": "GulfAir",
  "credentialsSelector": "EGY",
  "passengersList": {
    "0": {
      "type": "ADT",
      "name": {
        "first": "Omar",
        "middle": "",
        "last": "Farouk"
      },
      "birthDate": "1990-01-28T00:00:00.000Z"
    },
    "1": {
      "type": "CHD",
      "name": {
        "first": "Ayman",
        "middle": "",
        "last": "Hegazy"
      },
      "birthDate": "2018-01-28T00:00:00.000Z"
    },
    "2": {
      "type": "INF",
      "name": {
        "first": "Ayman",
        "middle": "",
        "last": "Zaki"
      },
      "birthDate": "2025-06-28T00:00:00.000Z",
      "parentPaxRefId": "0"
    }
  }
}
```
Response (status 400, correlation id `bde05d66-096f-438c-b6a5-d918cc64d96f`):
```json
{
  "Status": 400,
  "TransactionId": "bde05d66-096f-438c-b6a5-d918cc64d96f",
  "ErrorCode": "NDC-INT-TEC-A0001",
  "ErrorMessage": "Invalid request. Please check the request parameters and try again.",
  "Context": [
    {
      "Value": "Adult (Omar Farouk) and Infant (Ayman Za…<394 chars abbreviated>"
    }
  ]
}
```
The full text of the message in the response: "Adult (Omar Farouk) and Infant (Ayman Zaki) data is too long: 63 characters, but the maximum allowed is 51 because the adult and infant have different last names. The count includes, for both passengers, the first name, last name, title, passenger type code (ADT/INF), date of birth (yyyyMMdd) and ID/CR document number. Please shorten the names to reduce the total by at least 12 character(s)."

## Root Cause Observation
A validation applies a combined length limit of 51 characters (first name, last name, title, passenger type code, date of birth and document number of both passengers) when the adult and infant have different last names. It is working as written. Whether the limit should be enforced this way (or handled differently) is the open question.

## Method
- Node harness in `generated/batch/` (`h.js` and the `t<ID>.js` script for this item), same style as the 83722, 83666 and 84003 verifications. No Newman collection was created, because the requests depend on keys from earlier responses. Calls that returned 502, 503 or 504 (NWSTG3 was intermittently unavailable) were retried after a 25s wait and are not counted as bug results.
- Headers: `x-api-key` (from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`. Passenger data is synthetic.
- The prompt calls for Newman; this is a deviation.

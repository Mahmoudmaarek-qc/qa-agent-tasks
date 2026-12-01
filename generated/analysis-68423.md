# Analysis – Work Item 68423

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/68423 (fetched via REST API, 2026-11-24)

## Work Item Summary
| Field | Value |
|---|---|
| ID | 68423 |
| Type | Bug |
| Title | [TKconnect - STG 1] [Search] search return 500 'internal server error' |
| State | Pending (reason: "Moved to state Pending") |
| Severity | 1 - Critical |
| Area / Iteration | NDCIntegrations\Integration-1 Unit 1 / Integration-1 Unit A - Sprint 1 |
| Assigned to | a.nabil |
| Parent | 66568 |

## Core Understanding
- **Expected:** a Search request to supplier TK (TKconnect) on STG 1 returns search results (HTTP 200).
- **Actual:** the request returns HTTP 500 "internal server error".
- **Comment (2026-11-22, a.nabil, tagging Mohamed Elgarhy, Tamer Safy, Mahmoud Maarek):** "Supplier Issue 1374221". This suggests the root cause is on the supplier side, tracked in a supplier ticket. The ticket's content and status are not available in the work item. The item is in Pending state, so it may be waiting on the supplier.
- Acceptance criteria: none defined on the work item.

## Extracted Parameters & Context
- Supplier: **TK** (TKconnect). In the repro body it appears as the `{{Supplier_Name}}` variable, so the value is assumed to be TK.
- Environment: **STG 1** (from the title). The actual App Service URL is not stated.
- Credentials: `{{Credentials_Selector}}` – value not stated.
- CorrelationId (System Info): `9d6e8c66-46f1-45b8-9bc7-feb2acdc872e` – use it to find the failing request in staging logs.
- Request payload (from Repro Steps; the commented-out `applyUpselling` line was omitted):

```json
{
  "supplier": "{{Supplier_Name}}",
  "credentialsSelector": "{{Credentials_Selector}}",
  "isDebug": true,
  "searchCriteria": [
    { "Origin": "CAI", "Destination": "DXB", "Date": "2026-12-27" }
  ],
  "passengers": [
    { "passengerTypeCode": "ADT", "count": 1 }
  ]
}
```
- Edge cases / notes:
  - Route CAI → DXB, one-way, 1 ADT, date 2026-12-27.
  - `isDebug: true` is set. Its effect is unknown; try with it both on and off.
  - The search date should still be in the future when the repro is run.

## Targeted API Endpoints
**Unknown.** `collections/api.postman_collection.json` does not exist in the workspace, and the work item does not give the endpoint path or HTTP method (presumably POST to the Search endpoint). It must be taken from the Postman collection or supplied by the team.

## Actionable Reproduction / Test Steps
1. Obtain the staging environment file (STG 1 base URL, `Supplier_Name` = TK, `Credentials_Selector`, auth token) and the Search request from the Postman collection. Confirm the target is staging, not production.
2. Send the Search request with the payload above.
3. Record status code, response time and the full response body. The bug is REPRODUCED if the response is HTTP 500 "internal server error".
4. Repeat with `isDebug` set to false, and with other routes or dates, to see whether the failure is route-specific.
5. Use correlationId `9d6e8c66-46f1-45b8-9bc7-feb2acdc872e` to find the matching log entry, and check whether it is the supplier error referenced by supplier issue 1374221.
6. For fix verification: the same request should return 200 with flight results.

## Open Items
- Postman collection and staging environment file are missing.
- Endpoint path, STG 1 URL and credentials selector value are not known.
- Supplier issue 1374221 details are not accessible from this work item.

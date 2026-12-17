# Verification Report – Work Item 84336

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84336 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**seat-map: Turkish (TKConnect) SeatMap refused - "Service is not available" / "There is no suitable offer"**

## Verification Verdict: PASSED / FIXED (single attempt)

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | TKConnect / EGY |
| Run date | 2026-12-17 |

## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| SeatMap, TKConnect CAI→IST, 1 ADT | 409 NDC-1134 / NDC-2026 (4 of 4 tries) | **200**, 1 seat map, 159 seats |

## Proof
SeatMap status 200, correlation id `405b33a4-4a9f-45c8-a393-7bd536cbccaa` (response time 1223 ms). Request and trimmed response: `generated/repro-evidence-84336.md`.

**Caveat:** one attempt on one offer. The original failure was reported by the supplier and may have been intermittent or fixed on the supplier side, so a longer observation would be needed to be sure.

Logs: `generated/batch/log84336.json`.

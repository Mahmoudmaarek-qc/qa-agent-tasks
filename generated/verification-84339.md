# Verification Report – Work Item 84339

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84339 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**retrieve-pnr: Multi-city - Aegean RetrieveBooking answers 500 "Unknown error occured" for a PNR with a child and an infant**

## Verification Verdict: PASSED / FIXED (limited – held PNR only, Book not run)

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AegeanV21 / EGY |
| Run date | 2026-12-17 |

## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| Retrieve, multi-city 1 ADT + 1 CHD + 1 INF | 500 ServerError "Unknown error occured" (ticketed PNR 9S2OVN) | **200** (held PNR 9RM9JU) |

## Proof
Retrieve status 200, correlation id `0ef68450-5f9f-494c-8947-598c23975e3d`; the response lists journeys CAI→ATH and ATH→SKG and passengers ADT, CHD and INF (trimmed body in `generated/repro-evidence-84339.md`). The hold was cancelled (200).

**Caveat:** this does not prove the ticketed case. If you want it checked, I need your confirmation to run Book (it issues tickets on the Aegean sandbox).

Logs: `generated/batch/log84339.json`.

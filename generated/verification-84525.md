# Verification Report – Work Item 84525

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84525 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**[AirBlue – STG-3] Search – Passenger Count Validation Incorrectly Limits Adults and Children to 6**

## Verification Verdict: FAILED / STILL FAILING

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AirBlue / EGY |
| Run date | 2026-12-17 |

## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| 7 pax (5 ADT + 2 CHD) | 400, max 6 | **400, max 6** (unchanged) |
| 9 pax | not stated | **400, max 6** (expected 200) |
| 6 pax | not stated | 200, 6 offers |
| 10 pax | not stated | 400, includes "cannot exceed 9" and the max-6 message |

## Proof
| Case | Status | Result | Correlation id |
|---|---|---|---|
| 7 pax (5 ADT + 2 CHD) – as in bug | 400 | A maximum of 6 adults and children are allowed on a booking | `a371cff6-1aa8-4e55-9045-3eeba1713e4e` |
| 9 pax (6 ADT + 3 CHD) – expected allowed | 400 | A maximum of 6 adults and children are allowed on a booking | `33f67c49-93c7-4dc7-8247-b011ae9c1c63` |
| 6 pax (4 ADT + 2 CHD) – regression | 200 | 6 offers | `00ba1bc8-d085-4560-a9bd-af2c1a551475` |
| 10 pax (7 ADT + 3 CHD) – expected rejected | 400 | Total passengers (ADT + CHD) cannot exceed 9. ; A maximum of 6 adults and children are allowed on a booking | `f5975058-3756-4b82-b6de-0aacd67db955` |

Full sanitized request/response logs: `generated/batch/log84525.json`. Reproduction detail: `generated/repro-evidence-84525.md`.

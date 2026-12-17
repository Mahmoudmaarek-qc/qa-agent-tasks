# Verification Report – Work Item 84359

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84359 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**booking: One way - Gulf Air AddPassengerDetails refused - adult and infant data "too long: 63 characters, maximum 51"**

## Verification Verdict: FAILED / STILL FAILING

| Field | Value |
|---|---|
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | GulfAir / EGY |
| Run date | 2026-12-17 |

## Comparison Summary
| | Before (work item) | After (NWSTG3) |
|---|---|---|
| ADT Omar Farouk + INF Ayman Zaki | 400 "too long: 63 characters, max 51" | **400, same message** |
| Short names (regression) | not stated | 200 |

## Proof
AddPassengerDetails status 400, correlation id `bde05d66-096f-438c-b6a5-d918cc64d96f` (see `generated/repro-evidence-84359.md` for the full request and response). The short-name case returned 200 (`e0e750df-fced-453c-804b-f8b4f5ffe875`).

**Caveat:** the expected result is not defined in the item. If the 51-character rule is intended, this is a product decision and not a defect.

Logs: `generated/batch/log84359.json`.

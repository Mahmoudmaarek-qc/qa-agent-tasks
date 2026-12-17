# Batch Summary Report – RC tasks

Run date: 2026-12-17. Target App Service for every item: **NWSTG3** (https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, from `environments/app-services`). Source list: `Tasks/RC-tasks-no` (7 lines, 6 unique IDs: 84524 was listed twice and processed once).

All six work items are **Active**, with no fix description or build number, so "verification" here means rerunning the reported scenario on NWSTG3: *Pass* = the bug no longer occurs, *Fail* = it still occurs.

## Summary Table
| Work Item ID | Title | Analysis File | Repro Status | Final Verdict (Pass / Fail / Blocked) | Evidence File Path |
|---|---|---|---|---|---|
| 84524 | [AirBlue – STG-3] Get Ancillary – Baggage Ancillaries Returned Under Segment Instead of Journey | [analysis-84524.md](./analysis-84524.md) | NOT REPRODUCED | **Pass** | [verification-84524.md](./verification-84524.md), [repro-evidence-84524.md](./repro-evidence-84524.md) |
| 84525 | [AirBlue – STG-3] Search – Passenger Count Validation Incorrectly Limits Adults and Children to 6 | [analysis-84525.md](./analysis-84525.md) | REPRODUCED | **Fail** | [verification-84525.md](./verification-84525.md), [repro-evidence-84525.md](./repro-evidence-84525.md) |
| 84339 | retrieve-pnr: Multi-city - Aegean RetrieveBooking answers 500 "Unknown error occured" for a PNR with a child and an infant | [analysis-84339.md](./analysis-84339.md) | NOT REPRODUCED (held PNR, not Book) | **Pass** | [verification-84339.md](./verification-84339.md), [repro-evidence-84339.md](./repro-evidence-84339.md) |
| 84603 | [AirBlue – STG-3] Get Ancillary – availableCount Returns Null for all Ancillaries. | [analysis-84603.md](./analysis-84603.md) | REPRODUCED | **Fail** | [verification-84603.md](./verification-84603.md), [repro-evidence-84603.md](./repro-evidence-84603.md) |
| 84359 | booking: One way - Gulf Air AddPassengerDetails refused - adult and infant data "too long: 63 characters, maximum 51" | [analysis-84359.md](./analysis-84359.md) | REPRODUCED | **Fail** | [verification-84359.md](./verification-84359.md), [repro-evidence-84359.md](./repro-evidence-84359.md) |
| 84336 | seat-map: Turkish (TKConnect) SeatMap refused - "Service is not available" / "There is no suitable offer" | [analysis-84336.md](./analysis-84336.md) | NOT REPRODUCED (1 attempt) | **Pass** | [verification-84336.md](./verification-84336.md), [repro-evidence-84336.md](./repro-evidence-84336.md) |

## Key Findings & Failures
**Still failing (3)**
- **84525 – AirBlue Search passenger limit.** 7 (5 ADT + 2 CHD) and 9 (6 ADT + 3 CHD) adults+children return 400 `PredicateValidator: A maximum of 6 adults and children are allowed on a booking`. 6 passes (200). A 10-passenger request also returns the generic "cannot exceed 9" message, which shows 9 is the intended global limit and the AirBlue-specific 6 is what blocks 7–9.
- **84603 – AirBlue GetAncillary `availableCount` null.** Null for every ancillary (baggage 3 of 3, "Other" 2–3 of 2–3) on all four runs across three routes and both EGY and UAE selectors. HTTP 200.
- **84359 – Gulf Air AddPassengerDetails name length.** The bug's names (ADT Omar Farouk + INF Ayman Zaki) return 400 `NDC-INT-TEC-A0001` "63 characters, but the maximum allowed is 51", same as the item. Short names pass. **The expected behaviour is not defined in the item**; the message describes a deliberate rule, so this may need a product decision rather than a code fix.

**Not reproduced (3), with caveats**
- **84524 – AirBlue baggage level.** Baggage is under `journeysAncillariesDetails` on all four runs (KHI→LHE EGY and UAE, ISB→DXB, KHI→DXB); the segment section has only "Other" items. Only 1 ADT and the first offer were checked.
- **84339 – Aegean multi-city Retrieve 500.** Retrieve returned 200 for a held multi-city PNR with ADT, CHD and INF. The bug was on a **Book (ticketed)** PNR. I used Hold, because Book issues tickets on the supplier sandbox and I did not have authorization. So this does not cover the ticketed case. One Hold attempt failed with a supplier inventory error on a different offer (not the bug).
- **84336 – TKConnect SeatMap 409.** SeatMap returned 200 with one map and 159 available seats on the first attempt. The original failure came from the supplier sandbox (NDC-1134, NDC-2026) and may have been intermittent, so a single pass is weak evidence.

**Blocked (0).** No item was blocked, but NWSTG3 was intermittently unavailable (502/503, connection refused) during the run. Affected calls were retried after a wait, and the retries are in the logs (`#retry` entries).

## Totals
| Total processed | Passed | Failed | Blocked |
|---|---|---|---|
| 6 | 3 (84524, 84339, 84336 – each with a caveat) | 3 (84525, 84603, 84359) | 0 |

## Method and deviations
- A Node harness (`generated/batch/`, reusing `generated/verify-83722/lib.js` and `flow.js`) was used for every item instead of Newman collections, because the requests depend on keys from earlier responses. The prompt calls for Newman, so this is a deviation. No Playwright screenshots were taken (there is no UI step).
- Headers use `x-api-key` from the user's `NDC Integrations Caching - V2` collection and `Client-Id: NDC-Core`. The key is not printed anywhere; I checked the new files for it.
- Holds created: Aegean PNR for 84339, cancelled with CancelAfterHold (200). No tickets were issued and nothing else was booked.
- Work item data used: `generated/wi-<ID>.json` (raw fetch output) and attachments in `generated/attachments/<ID>/`. Comments were not available from the fetch script.
- Logs per item: `generated/batch/log<ID>.json` (84524/84603 share `log84524-*.json`).

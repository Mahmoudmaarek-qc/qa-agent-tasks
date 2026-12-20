# Final Status – RC Task List vs Work Done

**Update 2026-12-20 (later):** the 8 not-done items were run afterwards. Results are in `batch-summary-not-done-items.md`: 84328 and 84333 Pass (limited, held PNR), 84526 not reproduced (1 of 14 scenarios), 83674 partial, 83640 / 65457 / 78614 / 81051 blocked. The "Not done" rows below are the state before that run.

Date: 2026-12-20. Compared the pasted task list (14 lines, 23 work item IDs) with the artifacts in `qa-agent/generated/` (analysis, repro, verification, execution files).

"Done" means we ran something and wrote a result. It is not the same as the bug being fixed: see the Verdict column.

## Summary
| Status | Count | Work items |
|---|---|---|
| Done – Pass | 5 | 83666, 83722, 84524, 84339, 84336 |
| Done – Fail (bug still occurs) | 3 | 84525, 84603, 84359 |
| Done – Partial (executed, mostly blocked) | 1 | 83675 |
| Analysed only, not verified (blocked) | 1 | 84003 |
| Not done (no artifacts found) | 8 | 65457, 81051, 83674, 78614, 84526, 83640, 84328, 84333 |

## Item-by-item
| # | Task line | Work item | Status | Verdict | Evidence |
|---|---|---|---|---|---|
| 1 | Zenith – Bangla Tarco Void Capability | 65457 | Not done | – | No file for 65457. Related only: 64080 (Unify voidCapability) has Bangla/Tarco runs in `dev-run-64080/` and `VoidCapability_64080_TestCases_Bangla_Tarco_STGDev_Executed.xlsx`. Different ID, so not counted. |
| 2 | GetAncillary Returns Ancillary Items | 81051 | Not done | – | No file. |
| 3 | AegeanV21 | 83666, 83722 | Done | **Pass** (both, with caveats) | `analysis-/verification-83666.md`, `analysis-/verification-83722.md` |
| 4 | AirBlue Baggage & Meals | 83674 | Not done | – | No file. Only 83675 (AirBlue Void) was worked. |
| 5 | AirBlue Void | 83675 | Done, mostly blocked | **Partial**: 9 Pass, 3 Fail, 19 Blocked, 1 Not Run (of 32) | `analysis-83675.md`, `test-cases-83675.md/.xlsx`, `execution-83675-NWSTG3.md`, `evidence-blocked-83675-NWSTG3.md` |
| 6 | AccelaeroPSS GetAncillary – Remove No Ancillary Exception | 84003 | Analysed, not verified | **Blocked** | `verification-84003.md`. The work item is titled AirArabiaPlus V3. V3 routes do not exist on NWSTG3. On V2, AddPassengerDetails returns 400 "Failed to deserialize the selected offer" for every offer, so GetAncillary, SeatMap and FareCheck were never reached. |
| 7 | TKConnect Authorization or Forbidden Error | 78614 | Not done | – | No file. |
| 8 | AegeanV21 RetrieveBooking Returns Seats | 83666 | Done | **Pass** | Same as row 3. Retrieve returns seats on the correct passenger (4 of 4) and PnrReprice returns 200. |
| 9 | AirBlue (3 items) | 84524, 84525 | Done | 84524 **Pass**; 84525 **Fail** | `verification-84524.md`, `verification-84525.md` |
| 9 | AirBlue (3 items) | 84526 | Not done | – | No file. Not in `Tasks/RC-tasks-no` either. |
| 10 | Request TimedOutOrCancelledError | 83640 | Not done | – | No file. |
| 11 | Aegean Core Support (3 items) | 84339 | Done | **Pass**, limited (held PNR only; the ticketed Book case was not run) | `verification-84339.md` |
| 11 | Aegean Core Support (3 items) | 84328, 84333 | Not done | – | No file. |
| 12 | AirBlue Ancillary Available Count | 84603 | Done | **Fail** (`availableCount` is null for every ancillary) | `verification-84603.md` |
| 13 | GulfAir Adult and Infant Name Length Limit | 84359 | Done | **Fail** (63 characters rejected, limit 51). Expected behaviour is undefined, so this may need a product decision. | `verification-84359.md` |
| 14 | Turkish Seat Map | 84336 | Done | **Pass**, weak (one attempt; the original error was from the supplier sandbox) | `verification-84336.md` |

## Needs attention
1. **Still failing – send back to dev:** 84525 (AirBlue limit of 6 adults+children blocks 7–9), 84603 (`availableCount` null), 84359 (name-length rule).
2. **Blocked – needs an environment fix first:**
   - 83675: raise the AirBlue agency limit on NWSTG3. Book fails with "Agency account limit exceeded". Void is also rejected on unpaid holds.
   - 84003: AirArabiaPlus AddPassengerDetails fails on NWSTG3, and V3 routes are missing.
3. **Not started (8 IDs):** 65457, 81051, 83674, 78614, 84526, 83640, 84328, 84333. 84526 is the AirBlue item next to 84524/84525; 84328 and 84333 belong with 84339.
4. **Weak passes to recheck:** 84336 (single attempt), 84339 (no ticketed Book), 83722 (FareCheck returns 409 `OperationNotSupported` for AegeanV21 on NWSTG3, and BookAfterHold was not run).

## Assumptions and limits of this comparison
- The task list does not give an environment. All verification runs used NWSTG3, as recorded in the reports.
- I matched by work item ID only. Task names in your list differ from the ADO titles for some items (84003 is AccelaeroPSS in your list but AirArabiaPlus in ADO; 83666 is listed twice).
- "Not done" means no file in `qa-agent/generated/` or `Tasks/` mentions the ID. Work done elsewhere (ADO comments, other folders, the dev team) would not show up here.
- Pass/Fail comes from the existing verification reports. I did not re-run any test.
- Leftovers on staging: held bookings were cancelled with CancelAfterHold in the 83666, 83722 and 84339 runs. The 83675 run left holds on NWSTG3 (for example PNR MNAOJV, still OnHold). Check `execution-83675-NWSTG3.md` for the full list.

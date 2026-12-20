# Run of the 8 previously not-done items

Run date: 2026-12-20. Environment: NWSTG3 (`https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`), V2 routes. Work items fetched with `scripts/get-work-item.js` (saved in `generated/wi/`). Harness: Node scripts in `generated/batch/` (same method as the earlier batch, not Newman). API key not written to any file.

## Summary
| Work item | Title | Type / State | Verdict | Evidence |
|---|---|---|---|---|
| 84328 | Aegean RetrieveBooking 500, one way, ADT+CHD+INF | Bug / Resolved | **Pass (limited)** | `batch/r84328.json`, `batch/log84328.json` |
| 84333 | Aegean RetrieveBooking 500, round trip, ADT+CHD+INF | Bug / Resolved | **Pass (limited)** | `batch/r84333.json`, `batch/log84333.json` |
| 84526 | AirBlue Book rejects ancillary offer code as stale | Bug / Resolved | **Not reproduced (1 of 14 scenarios)** | `batch/r84526-d0.json`, `-d360.json`, `-d360-book.json` (+ `log84526-*.json`) |
| 83674 | Air Blue - Baggage & Meals | User Story / New | **Partial** (baggage seen, meals not seen, no acceptance criteria) | `batch/r83674.json` |
| 83640 | Error Message Generalization - Unit A Sp3 | User Story / New | **Blocked** (nothing to test against) | `wi/wi-83640.json` |
| 65457 | zenith (Bangla - Tarco) void capability | Task / Closed | **Blocked** (empty item) | `wi/wi-65457.json` |
| 78614 | TKConnect: Authorization or Forbidden Error | Task / Active | **Blocked** (no repro) | `wi/wi-78614.json` |
| 81051 | GetAncillary Returns Ancillary Items | unknown | **Blocked** (not readable) | `wi/err-81051.txt` |

Totals: 8 items. Pass 2 (limited), not reproduced 1, partial 1, blocked 4.

## Results

### 84328 and 84333 – Aegean RetrieveBooking 500 (child + infant)
- Setup: AegeanV21, selector EGY, 1 ADT + 1 CHD + 1 INF. 84328 one way CAI-ATH 2026-12-29. 84333 round trip CAI-ATH 2026-12-29 and ATH-CAI 2027-01-05.
- 84328: Search 200, FareConfirm 200, AddPassengerDetails 200, Hold 200 (PNR 79ZNYW), Retrieve 200 twice (journey CAI-ATH, pax ADT/INF/CHD), CancelAfterHold 200.
- 84333: same flow, Hold 200 (PNR 79Z7XD), Retrieve 200 twice (CAI-ATH and ATH-CAI, pax ADT/INF/CHD), CancelAfterHold 200.
- Caveat: both bugs were on a **Book (ticketed)** PNR. I used Hold, because Book issues tickets on the supplier sandbox and I did not have authorization. Same limit as 84339. The ticketed case was not tested. The original environment was the supplier-integration app, not NWSTG3.
- Holds were cancelled.

### 84526 – AirBlue ancillary offer code rejected as stale
- Setup: AirBlue EGY, KHI-LHE 2027-01-25, 1 ADT. Search, FareConfirm, AddPassengerDetails, GetAncillary (baggage `XBAG30`, journey level), SeatMap, then Hold or Book with the baggage code and a seat.
- Hold right after SeatMap: 200 (PNR FDIEMW, cancelled).
- Hold 6 minutes after GetAncillary: 200 (PNR CJMPTC, cancelled).
- Book 6 minutes after GetAncillary: 409 `Not Enough Account Balance | Agency account limit exceeded`. This is the known account-limit blocker from 83675. It comes from the supplier **after** the ancillary was accepted, so the "Ancillary ... is not available on segment" 400 did not occur.
- Caveats: only 1 scenario of the 14 in the bug (1 ADT, one-way, one baggage, one seat). The bug reports 11 of 14 failing, with a specific "segment pattern" that is not described. Book cannot complete on NWSTG3 while the balance limit stands. Longer delays were not tried.

### 83674 – Air Blue - Baggage & Meals
- The item has no acceptance criteria. One GetAncillary on KHI-LHE (1 ADT): 3 journey-level baggage items (`XBAG10`, `XBAG20`, `XBAG30`), 2 segment-level "Other" items (wheelchair codes), **no meal items**.
- Meals may not be offered on this fare or route. Other routes and fares were not checked. Booking with a baggage ancillary works (see 84526). Booking with a meal was not tested because there was none to select.
- Needs the expected scope from the owner (which routes and fares offer meals).

### Blocked items
- **83640** (Error Message Generalization): description is one line, no acceptance criteria, no list of messages or suppliers.
- **65457** (Zenith Bangla-Tarco void capability): Closed task, empty description. Related work only: 64080 Bangla/Tarco runs in `dev-run-64080/`.
- **78614** (TKConnect Authorization/Forbidden): the only content is "container Id 15335". No request, response or environment. Needs the container logs or a failing request.
- **81051**: ADO returns 404 TF401232 (does not exist, or no permission). Check the ID.

## Staging data
All holds created in this run were cancelled with CancelAfterHold (200): 79ZNYW, 79Z7XD (Aegean), FDIEMW, CJMPTC (AirBlue). The Book attempt for 84526 failed, so no booking exists.

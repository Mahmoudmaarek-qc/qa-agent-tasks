# Analysis – Work Item 84339

Source: https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/84339 (fetched with `scripts/get-work-item.js`, 2026-12-17). Project `NDCIntegrations` is assumed from earlier analyses.

**retrieve-pnr: Multi-city - Aegean RetrieveBooking answers 500 "Unknown error occured" for a PNR with a child and an infant**

## Work Item Summary
| Field | Value |
|---|---|
| ID | 84339 |
| Type | Bug |
| State | Active |
| Acceptance Criteria | Empty (Bug) |
| Attachments | 237-gateway-calls.json / .html (reviewed: Book 200 and RetrieveBooking 500) |
| Comments | Not returned by the fetch script. |

## Core Understanding
- **Actual:** Aegean (AegeanV21) multi-city booking, CAI→ATH 2026-12-29 and ATH→SKG 2027-01-02, 1 ADT + 1 CHD + 1 INF. Book returns 200 (PNR 9S2OVN, gdsPNR 2O27UZ, tickets issued), but **RetrieveBooking returns 500** `ServerError: Unknown error occured`. The item says the same happens on Aegean one-way and round-trip bugs of that run.
- **Expected:** Retrieve returns the booking (inferred; no acceptance criteria).

## Extracted Parameters & Context
- Supplier AegeanV21, credentials EGY, branch BRN197. The reporter used `ndc-supplier-integration.azurewebsites.net`; this run uses NWSTG3.
- The attachment's operation is `RetrieveBooking` (`/api/FlightBooking/RetrieveBooking`). The V2 collection's Retrieve is `api/V2/FlightBooking/Retrieve`, which is used here.
- Request: supplier, pnr, gdsPNR (and a bookingToken in V2).
- Edge cases: child + infant on the same PNR, multi-city, ticketed vs held PNR.

## Targeted API Endpoints
Search, FareConfirm, AddPassengerDetails, **Hold** (used instead of Book), **Retrieve** (`api/V2/FlightBooking/Retrieve`), CancelAfterHold.

## Test Steps
1. Search multi-city CAI→ATH 2026-12-29 + ATH→SKG 2027-01-02, 1 ADT + 1 CHD + 1 INF.
2. FareConfirm, AddPassengerDetails (infant linked to the adult).
3. Hold (the bug used Book, which issues tickets; Hold avoids ticketing in the supplier sandbox).
4. Retrieve with pnr, gdsPNR, bookingToken. Expect 200.
5. CancelAfterHold.

## Open Items
- Book (ticketed) was not run. A ticketed PNR carries `tickets`, which a held PNR does not, so the same 500 could still occur there.
- No fix description or build number; comments not retrieved.

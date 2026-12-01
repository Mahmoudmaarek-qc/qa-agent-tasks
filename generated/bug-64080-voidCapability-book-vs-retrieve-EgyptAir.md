# BUG: voidCapability differs between Book and Retrieve for the same booking (EgyptAir, AirCairo, GulfAir)

| | |
|---|---|
| Related work item | 64080 "Unify Void Capability Mapping Across All Suppliers" (User Story, New) |
| Severity (suggested) | Medium–High: a wrong capability can make a client offer or hide Void incorrectly |
| Status | Reproduced on 2026-12-01 on STG 1 (one booking, three Retrieve calls) and on STG 2 (a second booking, one Retrieve) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ and STG 2 https://ndc-integration-stg-ne-2.azurewebsites.net/ |
| Suppliers / selector | EgyptAir and AirCairo / EGY (selector assumed by the tester); GulfAir / KSA (given by the requester) |
| Bookings | EgyptAir: PNR X7PGUZ, ticket 772453756403 (MS), Booked. AirCairo: PNR 73UF59, ticket 3812408218797 (SM), Booked. GulfAir (STG 2): PNR TOLNOC, ticket 722137043663 (GF), Booked |

## Summary
For one EgyptAir booking, `POST api/V2/FlightBooking/Book` returns top-level `voidCapability: "FullVoidOnlyAllowed"`, but `POST api/V2/FlightBooking/Retrieve` on the same PNR returns `voidCapability: "None"`. Both endpoints should report the same capability for the same booking (story 64080, AC 4).

## Steps to reproduce
1. Search: `api/V2/FlightSearch/Search`, supplier EgyptAir, selector EGY, CAI-JED, 2026-12-29, 1 ADT.
2. FareConfirm on the first offer, then AddPassengerDetails (1 ADT, letters-only name "Alpha Tester", phone +90 5324817306).
3. Book: `api/V2/FlightBooking/Book` with the AddPassenger offerId and responseId, no ancillaries, no bundles. Note `voidCapability`.
4. Retrieve: `api/V2/FlightBooking/Retrieve` with supplier, credentialsSelector, pnr X7PGUZ, gdsPNR "", the bookingToken from Book, and SurName "Tester". Note `voidCapability`.
5. Repeat step 4.

## Expected
Book and Retrieve return the same `voidCapability` for the same booking.

## Actual
| Call | HTTP | voidCapability | Time (UTC) |
|---|---|---|---|
| Book | 200 | FullVoidOnlyAllowed | 2026-12-01T11:00:56Z |
| Retrieve #1 | 200 | None | 2026-12-01T11:00:59Z |
| Retrieve #2 | 200 | None | 2026-12-01T11:37:53Z |
| Retrieve #3 | 200 | None | 2026-12-01T11:37:57Z |

Retrieve stayed at "None" across about 37 minutes, so it is not a short timing flicker. Both calls return the same ticket with status Booked.

Other top-level fields also differ between the two responses: bookingToken, priceClasses, passengersList and selectedOffer (not analysed). Retrieve adds fareType, bookedCredentialsSelector, holdExpirationDate, bookingStatus and pcc. Book has emdTickets.

## Also reproduced on STG 2
Same steps on https://ndc-integration-stg-ne-2.azurewebsites.net/ (EgyptAir / EGY, CAI-JED, 1 ADT), a new booking, on 2026-12-01:

| Call | HTTP | voidCapability | Time (UTC) |
|---|---|---|---|
| Book | 200 | FullVoidOnlyAllowed | 2026-12-01T11:54:38Z |
| Retrieve | 200 | None | 2026-12-01T11:54:44Z |

PNR X7WB5X, ticket 772453756410 (MS), status Booked. The same mismatch on a second environment and a second booking points to a code-level cause, not one bad booking. Log: `void-64080/log-EgyptAir-stg2.json` (API key redacted). Booking left open.

## Also reproduced for AirCairo (STG 1)
Same steps with supplier AirCairo / EGY, CAI-JED, 1 ADT, on 2026-12-01:

| Call | HTTP | voidCapability | Time (UTC) |
|---|---|---|---|
| Book | 200 | FullVoidOnlyAllowed | 2026-12-01T12:07:34Z |
| Retrieve | 200 | None | 2026-12-01T12:07:37Z |

PNR 73UF59, ticket 3812408218797 (SM), status Booked. One Retrieve only; not re-checked later and not run on STG 2. As with EgyptAir, the Book response had an empty gdsPNR. Two suppliers with the same pattern suggest a shared code path (inference, not confirmed). Full JSON: [void-capability-64080-AirCairo.md](./void-capability-64080-AirCairo.md); log: `void-64080/log-AirCairo.json` (API key redacted). Booking left open.

## Also reproduced for GulfAir (STG 2, selector KSA)
Same flow with supplier GulfAir / KSA on https://ndc-integration-stg-ne-2.azurewebsites.net/, CAI-JED, 2026-12-29, 1 ADT, on 2026-12-01:

| Call | HTTP | voidCapability | Time (UTC) |
|---|---|---|---|
| Book | 200 | FullVoidOnlyAllowed | 2026-12-01T12:39:21Z |
| Retrieve | 200 | None | 2026-12-01T12:39:25Z |

PNR TOLNOC, ticket 722137043663 (GF), status Booked. One Retrieve only, not run on STG 1. Again the Book response had an empty gdsPNR; three suppliers now share the pattern (inference: shared code path, not confirmed). Retrieve was sent without SurName and still returned 200. Full JSON: [void-capability-64080-GulfAir-STG2.md](./void-capability-64080-GulfAir-STG2.md); log: `void-64080/log-GulfAir-stg2.json` (API key redacted). Booking left open.

## Which value is correct? (NOT CONFIRMED)
**I did not call Void and have no supplier rules or source code, so neither value is proven.** My reasoned view, for a developer to confirm:

- **"FullVoidOnlyAllowed" (Book) is more likely correct.** The ticket was issued minutes earlier, on the same day. AmadeusNDC returned "FullVoidOnlyAllowed" on both Book and Retrieve for a comparably fresh booking. A newly issued ticket normally sits inside the void window, so "None" on Retrieve looks like a missing or wrong mapping on the Retrieve path.
- **Caveat:** if EgyptAir does not allow void at all, "None" would be right and Book would be wrong. The Book response also came back with an empty gdsPNR, which hints that Book and Retrieve build the response through different code paths.
- **How to settle it:**
  1. Call Void on PNR X7PGUZ (staging, needs approval) and see whether it succeeds or is rejected.
  2. Ask the developer which code path sets the field for each endpoint.
  3. Check the EgyptAir void rule in the supplier configuration.

## Impact
A client that reads the flag after Retrieve would treat the booking as non-voidable although Book says a full void is allowed (or the reverse). This undermines the goal of 64080: one consistent representation.

## Other suppliers checked (same day, same method)
| Supplier | Book | Retrieve | Consistent |
|---|---|---|---|
| TravelportNDC | None (Hold in an earlier run) | None | Yes |
| TKConnect | None | None | Yes |
| Amadeus | None | None | Yes |
| AmadeusNDC | FullVoidOnlyAllowed | FullVoidOnlyAllowed | Yes |
| EgyptAir | FullVoidOnlyAllowed | None | **No** |
| AirCairo | FullVoidOnlyAllowed | None | **No** |
| GulfAir (STG 2 only) | FullVoidOnlyAllowed | None | **No** |

## Evidence
- Full Book and Retrieve JSON: [void-capability-64080-EgyptAir.md](./void-capability-64080-EgyptAir.md)
- Raw log: `void-64080/log-EgyptAir.json`; re-check of Retrieve: `void-64080/egyptair-recheck.json` (API key redacted)

## Cleanup
Staging bookings X7PGUZ (EgyptAir STG 1), X7WB5X (EgyptAir STG 2) 73UF59 (AirCairo STG 1) and TOLNOC (GulfAir STG 2) are left open (not voided or cancelled).

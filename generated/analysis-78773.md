# Analysis: Work Item 78773

## Work Item Summary
| Field | Value |
|---|---|
| ID | 78773 |
| Type | User Story |
| Title | Credential Routes Filter – Integration Suppliers (TravelportNDC) |
| State | New |
| Category | Core |
| Estimate | 6 hours |
| Acceptance Criteria | None (empty) |
| Repro Steps | None (empty) |
| Attachments | None |

Source: `node scripts/get-work-item.js 78773`. Comments were not returned by the script. `node scripts/sync-collection.js` produced no output; the collection file on disk was used as-is.

## Core Understanding
**Business goal (from the description):** implement Preferred Line and Restricted Line filtering in the Common Interface (CI) for Travelport, so that Preferred Line items are included in the output and Restricted Line items are excluded.

**Gaps (not defined in the story):**
- "Preferred Line" / "Restricted Line" are not defined. Assumed to be a per-credential (credentialsSelector) route configuration (airline/route/line lists), per the title "Credential Routes Filter". Not confirmed.
- Where the lists are configured (supplier credentials config, DB, app settings) and their format.
- Whether "included" means "only preferred shown" (whitelist) or "preferred are kept alongside everything else not restricted".
- Precedence when an item is both preferred and restricted.
- Which flows are filtered: Search only, or also FareConfirm, UpSelling, Book, Hold, etc.
- Behaviour when the filter removes every offer (empty result vs. error).
- "Line" may map to airline code, route (origin-destination) or something Travelport-specific. Needs clarification.
- No acceptance criteria. The tests below are proposed, not agreed.

## Extracted Parameters & Context
- Supplier: TravelportNDC (from the title).
- Credential: the story mentions "Credential Routes", so the filter is likely tied to `credentialsSelector`. The only value seen in earlier evidence in this repo is `EGY` (`generated/evidence-66327-TravelportNDC.json`); the target value for this story is not stated.
- Environment: none mentioned. `staging.postman_environment.json` / earlier evidence use `https://ndc-integration-stg-ne.azurewebsites.net/` (assumption that this is the target).
- Related request fields already in the collection (commented out in the Search body): `SearchModifiers.FilterationCriteria.RestrictedAirlines` and `PreferedAirlines` (request-level filters, not the credential-level filter this story describes). Do not confuse the two.
- Edge cases: only preferred configured; only restricted configured; both configured; item in both lists; empty lists; no config for the credential; case sensitivity of codes; multi-segment/connecting itineraries with one restricted leg; round trip / multi-city; request-level Restricted/Preferred airlines combined with credential-level config; other credentials unaffected; other suppliers unaffected.

## Targeted API Endpoints
From `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection` (base `{{requestUrl}}`):
| Request | Method | Path | Relevance |
|---|---|---|---|
| CI_FlightSearchRequest | POST | api/V2/FlightSearch/Search | Primary: filter effect on offers |
| CI_FareConfirmRequest | POST | api/V2/FlightSearch/FareConfirm | Check a restricted offer cannot be confirmed (if in scope) |
| CI_UPSelling | POST | api/V2/FlightSearch/UpSelling | If in scope |
| CI_FlightBookRequest | POST | api/V2/FlightBooking/Book | Only if the story covers booking of restricted items |

Search body fields: `supplier`, `credentialsSelector`, `searchCriteria[{origin,destination,date}]`, `passengers[{passengerTypeCode,count}]`, optional `SearchModifiers`.
The collection may not list every endpoint; confirm scope with the story owner.

## Actionable Reproduction / Test Steps
Use staging only after confirming it is the intended target. Search is read-only; avoid Book/Hold unless needed.
1. Clarify with the story owner: meaning of "line", where it is configured, precedence rules, flows in scope, empty-result behaviour.
2. Identify a TravelportNDC credential selector and a route with several airlines/lines. Record the configured Preferred and Restricted lists for it.
3. Baseline: with no Preferred/Restricted config, POST `api/V2/FlightSearch/Search` (`supplier: TravelportNDC`, the credential, one ADT, a future date). Save the full response and the set of airlines/lines returned.
4. Configure Restricted only: repeat step 3. Expect no offers containing a restricted item; all other offers unchanged vs. baseline.
5. Configure Preferred only: repeat. Expect preferred items present in the output; verify against the agreed definition (whitelist vs. keep-all).
6. Configure both with different items: expect preferred included and restricted excluded.
7. Put the same item in both lists: expect the agreed precedence (not defined yet).
8. Restrict every returned item: expect the agreed empty-result behaviour (no 500).
9. Connecting itinerary where one leg is restricted: expect the offer to be excluded (assumption; to be confirmed).
10. Repeat with a different credential selector with no config: expect unfiltered results.
11. Repeat with another supplier: expect no change.
12. Combine request-level `RestrictedAirlines` and `PreferredAirlines`: the API rejects the combination with 400 (verified on STG6). Check how the credential-level config combines with a request-level filter.
13. If FareConfirm/Book are in scope: send a restricted offer and expect rejection.
14. Capture `correlationId`, request and raw response for each step as evidence.

## Debug Run Results on STG6, V1 and V2 (isDebug: true, 2026-12-07)
Target: App Service STG6 `https://ndc-integration-stg-ne-6.azurewebsites.net/`. V1 = `POST api/FlightSearch/Search`, V2 = `POST api/V2/FlightSearch/Search` (mapping assumed, as in work item 78771). Supplier TravelportNDC, credentialsSelector `EGY`, CAI-DXB 2026-12-29, 1 ADT. Evidence: `generated/execution-78773-STG6.json`; full results in `generated/execution-78773-STG6.md`. V1 and V2 behaved identically.
These runs use the **request-level** `SearchModifiers.FilterationCriteria`. No credential-level Preferred/Restricted Line config was set or found, so the story itself is not yet verified.

Correction: earlier versions of this section reported that Preferred had no effect. That used the misspelled field `PreferedAirlines` (one r, copied from the collection's commented body), which the API silently ignores. The correct field is `PreferredAirlines`.

| CI request filter | Result | `supplierRequest` `CarrierPreference` |
|---|---|---|
| None | 200, 25 offers (QR 20, EK 5) | none |
| `RestrictedAirlines=[QR]` | 5 offers, EK only | Prohibited [QR] |
| `RestrictedAirlines=[EK,QR]` | 200, 0 offers (debug fields present) | Prohibited [EK,QR] |
| `PreferredAirlines=[EK]` | 5 offers, EK only | Permitted [EK] |
| `PreferredAirlines=[EK,QR]` | 25 offers | Permitted [EK,QR] |
| `PreferredAirlines=[XX]` | 200, 0 offers | Permitted [XX] |
| Preferred + Restricted together (any values) | 400 `NDC-INT-TEC-A0001` "Cannot use both PreferredAirlines and RestrictedAirlines together." | n/a |
| `PreferedAirlines=[EK]` (misspelled) | 200, 25 offers, ignored | none |

- Preferred is sent to Travelport as `Permitted` (marketing carrier code) and Restricted as `Prohibited`. The supplier response already excludes the restricted carrier; the Common Interface does not filter afterwards. This matches the behaviour you described for Preferred.
- Preferred acts as an include-only list (non-preferred carriers are not returned).
- Validation: carrier lists must be unique, max 50 items, 2-character uppercase alphanumeric. Lowercase, duplicates, `QRX`, whitespace, `Q@` and a string instead of an array return 400.
- Open: how the credential-level Preferred/Restricted Line config interacts with the request-level filter (and whether the mutual-exclusion rule applies to it); where that config lives. The earlier STG1 observation (filter not in `supplierRequest`) was also made with the misspelled Preferred field and is not reliable for Preferred; the Restricted result on STG1 was not rerun.

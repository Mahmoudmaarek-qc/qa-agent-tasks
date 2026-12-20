# Execution Report: Work Item 78773 (STG3 re-run after merge, TravelportNDC, V1 and V2)

- **Executed:** 2026-12-13. **Target:** https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ (STG3). **Supplier:** TravelportNDC, credentialsSelector EGY, CAI-DXB 2026-12-29, 1 ADT, `isDebug: true` unless stated.
- **Baseline:** STG6 run of 2026-12-07 (`execution-78773-STG6.md`), same cases, same inputs.
- **Versions (assumption, as before):** V1 = `POST api/FlightSearch/Search`; V2 = `POST api/V2/FlightSearch/Search`.
- **Raw data:** `generated/execution-78773-STG3.json`. Key from collection variable `Head1` (not recorded).
- **Scope limit:** only the request-level `RestrictedAirlines` / `PreferredAirlines` filters could be executed. The credential-level Preferred/Restricted Line config still cannot be set or found, so the story itself is still not verified (same as STG6).

## Verdict
**No effect from the merge on the cases that can be executed.** The executable cases give the same result on STG3 as on STG6, on both V1 and V2, including the same offer counts (baseline 25 offers: QR 20, EK 5). 8 cases remain Blocked for the same reason as on STG6.

- V1: Pass 21, Blocked 8, Observed 1
- V2: Pass 21, Blocked 8, Observed 1

## Results
| TC | Title | STG6 | STG3 V1 | STG3 V2 | Same as STG6? | Detail (STG3 V2) |
|---|---|---|---|---|---|---|
| TC-01 | Baseline Search with isDebug returns offers and debug fields | Pass | Pass | Pass | Yes | status 200, offers 25, carriers {"QR":20,"EK":5}, supplierRequest/Response present=true/true |
| TC-02 | Request RestrictedAirlines=[QR] removes QR offers, keeps others | Pass | Pass | Pass | Yes | status 200, offers 5, carriers {"EK":5}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Prohibited","carriers":["QR"]}] (baseline {"QR":20,"EK":5}) |
| TC-03 | Request PreferredAirlines=[EK] returns only preferred carrier offers (Permitted) | Pass | Pass | Pass | Yes | status 200, offers 5, carriers {"EK":5}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["EK"]}] |
| TC-04 | PreferredAirlines and RestrictedAirlines together are rejected | Pass | Pass | Pass | Yes | status 400, offers null, carriers {}, NDC-INT-TEC-A0001 [{"Name":"PredicateValidator","Value":"Cannot use both PreferredAirlines and RestrictedAirlines together."}] |
| TC-05 | Credential-level Restricted Line excludes restricted items from the CI response | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-06 | Credential-level Preferred Line items are included in the CI response | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-07 | Credential-level Preferred and Restricted both configured | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-08 | Debug output: Restricted airlines are sent to Travelport as CarrierPreference Prohibited | Pass | Pass | Pass | Yes | status 200, offers 5, carriers {"EK":5}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Prohibited","carriers":["QR"]}] |
| TC-09 | Debug output: Preferred airlines are sent to Travelport as CarrierPreference Permitted | Pass | Pass | Pass | Yes | status 200, offers 5, carriers {"EK":5}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["EK"]}] |
| TC-10 | isDebug omitted/false: filter still applied, no debug fields | Pass | Pass | Pass | Yes | status 200, offers 5, carriers {"EK":5}, supplierRequest/Response present=false/false |
| TC-11 | Restrict every returned carrier returns 200 with empty offers | Pass | Pass | Pass | Yes | status 200, offers 0, carriers {}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Prohibited","carriers":["QR","EK"]}] |
| TC-12 | Missing x-api-key is rejected | Pass | Pass | Pass | Yes | status 401 AuthenticationError |
| TC-13 | Invalid x-api-key is rejected | Pass | Pass | Pass | Yes | status 401 AuthenticationError |
| TC-14 | Same carrier in Preferred and Restricted is rejected | Pass | Pass | Pass | Yes | status 400, offers null, carriers {}, NDC-INT-TEC-A0001 |
| TC-15 | RestrictedAirlines sent as a string instead of an array | Pass | Pass | Pass | Yes | status 400, offers null, carriers {}, 1001 |
| TC-16 | Restricted carrier that is not in the results leaves the response unchanged | Pass | Pass | Pass | Yes | status 200, offers 25, carriers {"QR":20,"EK":5}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Prohibited","carriers":["XX"]}] (baseline 25) |
| TC-17 | Lowercase carrier codes in RestrictedAirlines | Pass | Pass | Pass | Yes | status 400, offers null, carriers {}, NDC-INT-TEC-A0001 [{"Name":"PredicateValidator","Value":"RestrictedAirlines must be unique, max 50 items, and 2-character uppercase alphanumeric codes."}] |
| TC-18 | Empty Restricted and Preferred arrays | Pass | Pass | Pass | Yes | status 200, offers 25, carriers {"QR":20,"EK":5} (baseline 25) |
| TC-19 | Duplicate codes in RestrictedAirlines | Pass | Pass | Pass | Yes | status 400, offers null, carriers {}, NDC-INT-TEC-A0001 [{"Name":"PredicateValidator","Value":"RestrictedAirlines must be unique, max 50 items, and 2-character uppercase alphanumeric codes."}] |
| TC-20 | Invalid code formats in RestrictedAirlines (too long, whitespace, special characters) | Pass | Pass | Pass | Yes | ["QRX"]->400/null; [" "]->400/null; ["Q@"]->400/null |
| TC-21 | Connecting itinerary where one leg carrier is restricted | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-22 | Round trip and multi-city with restricted carrier | Pass | Pass | Pass | Yes | status 200, offers 25, carriers {"EK":25}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Prohibited","carriers":["QR"]}] |
| TC-23 | Credential with no Preferred/Restricted config is unaffected | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-24 | Other supplier is unaffected by the TravelportNDC credential filter | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-25 | Request-level and credential-level filters combined | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-26 | Restricted offer cannot be confirmed downstream (FareConfirm) | Blocked | Blocked | Blocked | Yes | Not executed: needs credential-level config / second credential / mixed-carrier offer (same blocker as STG6) |
| TC-27 | PreferredAirlines=[EK,QR] returns offers of both carriers | Pass | Pass | Pass | Yes | status 200, offers 25, carriers {"QR":20,"EK":5}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["EK","QR"]}] (baseline 25) |
| TC-28 | PreferredAirlines with a carrier that has no offers returns empty offers | Pass | Pass | Pass | Yes | status 200, offers 0, carriers {}, "CarrierPreference":[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["XX"]}] |
| TC-29 | Misspelled field PreferedAirlines is ignored (collection comment uses this spelling) | Observed | Observed | Observed | Yes | status 200, offers 25, carriers {"QR":20,"EK":5} (misspelled field silently ignored) |
| TC-30 | Invalid PreferredAirlines values (lowercase, duplicate, too long) | Pass | Pass | Pass | Yes | ["ek"]->400; ["EK","EK"]->400; ["EKX"]->400 |

## Notes
- **First run had transient V1 failures.** In my first pass, V1 returned 502/503 on the first requests (the container app may scale from zero), which made most V1 cases fail. Those were infrastructure responses, not filter behaviour. I re-ran the whole suite and V1 matched V2 on every case. Only the second run is reported above and saved in the JSON.
- **Spot checks that match STG6:** Restricted [QR] is sent to Travelport as `Prohibited [QR]` and removes the 20 QR offers; Preferred [EK] is sent as `Permitted [EK]` and returns only the 5 EK offers; both together return 400 `NDC-INT-TEC-A0001`; lowercase, duplicate, over-length and special-character codes return 400; the misspelled `PreferedAirlines` is still silently ignored (TC-29, Observed).
- **TC-22** used CAI-DXB 2026-12-29 plus DXB-CAI 2027-01-05 (the return date is my choice; the STG6 run's return date was not recorded).
- **Blocked (TC-05, 06, 07, 21, 23, 24, 25, 26):** credential-level config, a second credential or a mixed-carrier connecting offer is needed. Not run.
- Search is read-only; nothing was created on STG3.

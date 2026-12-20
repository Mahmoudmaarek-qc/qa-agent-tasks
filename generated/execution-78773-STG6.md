# Execution Report – Work Item 78773 (STG6, TravelportNDC, V1 and V2)

- **Executed:** 2026-12-07 (second full run, after the Preferred field-name correction). **Target:** https://ndc-integration-stg-ne-6.azurewebsites.net/ (STG6). **Supplier:** TravelportNDC, credentialsSelector EGY, CAI-DXB 2026-12-29, 1 ADT, `isDebug: true` unless stated.
- **Versions (assumption):** V1 = `POST api/FlightSearch/Search`; V2 = `POST api/V2/FlightSearch/Search`.
- **Raw data:** `generated/execution-78773-STG6.json`. Spreadsheet: `generated/test-cases-78773-STG6.xlsx`. Key from collection variable `Head1` (not recorded).
- **Scope limit:** executed filters are request-level `RestrictedAirlines` / `PreferredAirlines`. The credential-level Preferred/Restricted Line config could not be set or found, so those cases are Blocked.

Legend: Pass; Fail; Observed (documents behaviour, no pass/fail); Blocked.

## Summary
- V1: Pass 21, Blocked 8, Observed 1
- V2: Pass 21, Blocked 8, Observed 1

V1 and V2 gave the same verdict on every case. Two cases previously 'Differs' (TC-17, TC-19) are now Pass, see Findings.

| TC | Title | V1 | V2 | Detail (V2) |
|---|---|---|---|---|
| TC-01 | Baseline Search with isDebug returns offers and debug fields | Pass | Pass | status 200, offers 25, carriers {"QR":20,"EK":5}, supplierRequest/Response present=true/true |
| TC-02 | Request RestrictedAirlines=[QR] removes QR offers, keeps others | Pass | Pass | offers 5 (baseline EK 5), carriers {"EK":5} |
| TC-03 | Request PreferredAirlines=[EK] returns only preferred carrier offers (Permitted) | Pass | Pass | offers 5 (baseline EK 5), carriers {"EK":5}, CarrierPreference=[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["EK"]}] |
| TC-04 | PreferredAirlines and RestrictedAirlines together are rejected | Pass | Pass | status 400 NDC-INT-TEC-A0001; ["Cannot use both PreferredAirlines and RestrictedAirlines together."] |
| TC-05 | Credential-level Restricted Line excludes restricted items from the CI response | Blocked | Blocked | Credential-level Preferred/Restricted Line config not located or seeded; cannot be set from the API |
| TC-06 | Credential-level Preferred Line items are included in the CI response | Blocked | Blocked | Credential-level Preferred/Restricted Line config not located or seeded; cannot be set from the API |
| TC-07 | Credential-level Preferred and Restricted both configured | Blocked | Blocked | Credential-level Preferred/Restricted Line config not located or seeded; cannot be set from the API |
| TC-08 | Debug output: Restricted airlines are sent to Travelport as CarrierPreference Prohibited | Pass | Pass | supplierRequest CarrierPreference=[{"@type":"CarrierPreference","preferenceType":"Prohibited","carriers":["QR"]}]; supplierResponse has QR=false; CI offers carriers {"EK":5} |
| TC-09 | Debug output: Preferred airlines are sent to Travelport as CarrierPreference Permitted | Pass | Pass | supplierRequest CarrierPreference=[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["EK"]}]; supplierResponse has QR=false |
| TC-10 | isDebug omitted/false: filter still applied, no debug fields | Pass | Pass | offers 5, carriers {"EK":5}, supplierRequest/Response present=false/false |
| TC-11 | Restrict every returned carrier returns 200 with empty offers | Pass | Pass | status 200, offers 0, supplierRequest/Response present=true/true |
| TC-12 | Missing x-api-key is rejected | Pass | Pass | status 401 AuthenticationError Authentication error. Please check your credentials. |
| TC-13 | Invalid x-api-key is rejected | Pass | Pass | status 401 AuthenticationError |
| TC-14 | Same carrier in Preferred and Restricted is rejected | Pass | Pass | status 400 NDC-INT-TEC-A0001; ["Cannot use both PreferredAirlines and RestrictedAirlines together."] |
| TC-15 | RestrictedAirlines sent as a string instead of an array | Pass | Pass | status 400, offers null,   |
| TC-16 | Restricted carrier that is not in the results leaves the response unchanged | Pass | Pass | offers 25 (baseline 25) |
| TC-17 | Lowercase carrier codes in RestrictedAirlines | Pass | Pass | status 400; ["RestrictedAirlines must be unique, max 50 items, and 2-character uppercase alphanumeric codes."] (updated expectation: lowercase rejected by validator) |
| TC-18 | Empty Restricted and Preferred arrays | Pass | Pass | offers 25 (baseline 25) |
| TC-19 | Duplicate codes in RestrictedAirlines | Pass | Pass | status 400; ["RestrictedAirlines must be unique, max 50 items, and 2-character uppercase alphanumeric codes."] (updated expectation: duplicates rejected by validator) |
| TC-20 | Invalid code formats in RestrictedAirlines (too long, whitespace, special characters) | Pass | Pass | ["QRX"]â†’400/null; [" "]â†’400/null; ["Q@"]â†’400/null (no 5xx; offers unchanged or 400 accepted) |
| TC-21 | Connecting itinerary where one leg carrier is restricted | Blocked | Blocked | No mixed-carrier offer on CAI-LHR/JFK/BKK/CDG 2026-12-29, so one restricted leg among different carriers cannot be tested. Same-carrier connections (QR via 2 segments) are removed whole by Restricted QR (see TC-02: baseline QR 20 offers, all connecting). |
| TC-22 | Round trip and multi-city with restricted carrier | Pass | Pass | status 200, offers 25, carriers {"EK":25}   |
| TC-27 | PreferredAirlines=[EK,QR] returns offers of both carriers | Pass | Pass | offers 25 (baseline 25), carriers {"QR":20,"EK":5}, CarrierPreference=[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["EK","QR"]}] |
| TC-28 | PreferredAirlines with a carrier that has no offers returns empty offers | Pass | Pass | status 200, offers 0, CarrierPreference=[{"@type":"CarrierPreference","preferenceType":"Permitted","carriers":["XX"]}] |
| TC-29 | Misspelled field PreferedAirlines is ignored (collection comment uses this spelling) | Observed | Observed | misspelled field PreferedAirlines: status 200, offers 25, CarrierPreference=null (silently ignored, unfiltered) |
| TC-30 | Invalid PreferredAirlines values (lowercase, duplicate, too long) | Pass | Pass | ["ek"]â†’400; ["EK","EK"]â†’400; ["EKX"]â†’400 (expected 400, same rule as RestrictedAirlines) |
| TC-23 | Credential with no Preferred/Restricted config is unaffected | Blocked | Blocked | No second credentialsSelector with known TravelportNDC credentials; credential config not available |
| TC-24 | Other supplier is unaffected by the TravelportNDC credential filter | Blocked | Blocked | Needs a credential-level filter configured to prove isolation; request-level filter does not exercise it |
| TC-25 | Request-level and credential-level filters combined | Blocked | Blocked | Credential-level config not available |
| TC-26 | Restricted offer cannot be confirmed downstream (FareConfirm) | Blocked | Blocked | Needs credential-level Restricted config; downstream scope unconfirmed |

## Findings

1. **Differs re-checked (TC-17, TC-19):** both returned 400 on V1 and V2 with the validator message 'RestrictedAirlines must be unique, max 50 items, and 2-character uppercase alphanumeric codes.' This is the same rule that gives the expected 400 in TC-15, TC-20 and TC-30 (all Pass), and the updated test cases now expect it. Verdict changed to Pass. My earlier assumption (case-insensitive match, de-duplication) was not the API's rule. If the owner wants case-insensitive or de-duplicating behaviour, raise it as a change request.
2. **Preferred = Permitted:** `PreferredAirlines=[EK]` is sent as `CarrierPreference` `{preferenceType: Permitted, carriers: [EK]}`; only 5 EK offers return.
3. **Restricted = Prohibited:** `RestrictedAirlines=[QR]` is sent as `Prohibited [QR]`; the 20 QR offers are removed and the supplier response has no QR.
4. **Mutually exclusive:** both lists together return 400 'Cannot use both PreferredAirlines and RestrictedAirlines together.' (TC-04, TC-14).
5. **TC-29 (Observed):** the misspelled `PreferedAirlines` (the collection's commented spelling) is silently ignored (200, 25 offers, no CarrierPreference). Decide whether unknown fields should be rejected; fix the collection spelling.
6. **TC-11, TC-28:** restricting every carrier, or preferring a carrier with no offers, returns 200 with empty offers.
7. **Blocked (TC-05, 06, 07, 21, 23, 24, 25, 26):** need the credential-level Preferred/Restricted Line config or a second credential; TC-21 needs a mixed-carrier connecting offer (none found).

Search is read-only; nothing was created on STG6.
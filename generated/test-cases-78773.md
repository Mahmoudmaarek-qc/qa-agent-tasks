# Test Cases – Work Item 78773

Executed on STG6 (https://ndc-integration-stg-ne-6.azurewebsites.net/), V1 (api/FlightSearch/Search) and V2 (api/V2/FlightSearch/Search). Source: `generated/analysis-78773.md`. Collection: `collections/NDC Integrations Caching - V2- Ancillaries.postman_collection`. Supplier: TravelportNDC. Debug evidence: `generated/evidence-78773-search-isDebug.json`.

Notes: the field is PreferredAirlines (two r). Preferred is sent to Travelport as CarrierPreference Permitted and Restricted as Prohibited; sending both together returns 400. The story has no acceptance criteria. Cases for the credential-level Preferred/Restricted Line need a config that has not been located; expected results marked (assumption) need owner confirmation. 'Valid in Scope' is left empty for review.

| ID | Title | Category | Priority | Status | Valid in Scope | Automation |
|---|---|---|---|---|---|---|
| TC-01 | Baseline Search with isDebug returns offers and debug fields | Positive | High | Run (Pass/Pass) |  | Yes |
| TC-02 | Request RestrictedAirlines=[QR] removes QR offers, keeps others | Positive | High | Run (Pass/Pass) |  | Yes |
| TC-03 | Request PreferredAirlines=[EK] returns only preferred carrier offers (Permitted) | Positive | High | Run (Pass/Pass) |  | Yes |
| TC-04 | PreferredAirlines and RestrictedAirlines together are rejected | Negative | High | Run (Pass/Pass) |  | Yes |
| TC-05 | Credential-level Restricted Line excludes restricted items from the CI response | Positive | High | Blocked (Blocked/Blocked) |  | Yes |
| TC-06 | Credential-level Preferred Line items are included in the CI response | Positive | High | Blocked (Blocked/Blocked) |  | Yes |
| TC-07 | Credential-level Preferred and Restricted both configured | Positive | High | Blocked (Blocked/Blocked) |  | Yes |
| TC-08 | Debug output: Restricted airlines are sent to Travelport as CarrierPreference Prohibited | Positive | High | Run (Pass/Pass) |  | Yes |
| TC-09 | Debug output: Preferred airlines are sent to Travelport as CarrierPreference Permitted | Positive | High | Run (Pass/Pass) |  | Yes |
| TC-10 | isDebug omitted/false: filter still applied, no debug fields | Positive | Medium | Run (Pass/Pass) |  | Yes |
| TC-11 | Restrict every returned carrier returns 200 with empty offers | Negative | High | Run (Pass/Pass) |  | Yes |
| TC-12 | Missing x-api-key is rejected | Negative | High | Run (Pass/Pass) |  | Yes |
| TC-13 | Invalid x-api-key is rejected | Negative | Medium | Run (Pass/Pass) |  | Yes |
| TC-14 | Same carrier in Preferred and Restricted is rejected | Negative | Medium | Run (Pass/Pass) |  | Yes |
| TC-15 | RestrictedAirlines sent as a string instead of an array | Negative | Medium | Run (Pass/Pass) |  | Yes |
| TC-16 | Restricted carrier that is not in the results leaves the response unchanged | Negative | Low | Run (Pass/Pass) |  | Yes |
| TC-17 | Lowercase carrier codes in RestrictedAirlines | Edge | Medium | Run (Pass/Pass) |  | Yes |
| TC-18 | Empty Restricted and Preferred arrays | Edge | Medium | Run (Pass/Pass) |  | Yes |
| TC-19 | Duplicate codes in RestrictedAirlines | Edge | Low | Run (Pass/Pass) |  | Yes |
| TC-20 | Invalid code formats in RestrictedAirlines (too long, whitespace, special characters) | Edge | Low | Run (Pass/Pass) |  | Yes |
| TC-21 | Connecting itinerary where one leg carrier is restricted | Edge | High | Blocked (Blocked/Blocked) |  | No |
| TC-22 | Round trip and multi-city with restricted carrier | Edge | Medium | Run (Pass/Pass) |  | Yes |
| TC-23 | Credential with no Preferred/Restricted config is unaffected | Positive | High | Blocked (Blocked/Blocked) |  | No |
| TC-24 | Other supplier is unaffected by the TravelportNDC credential filter | Positive | Medium | Blocked (Blocked/Blocked) |  | Yes |
| TC-25 | Request-level and credential-level filters combined | Edge | Medium | Blocked (Blocked/Blocked) |  | No |
| TC-26 | Restricted offer cannot be confirmed downstream (FareConfirm) | Negative | Medium | Blocked (Blocked/Blocked) |  | No |
| TC-27 | PreferredAirlines=[EK,QR] returns offers of both carriers | Positive | Medium | Run (Pass/Pass) |  | Yes |
| TC-28 | PreferredAirlines with a carrier that has no offers returns empty offers | Edge | Medium | Run (Pass/Pass) |  | Yes |
| TC-29 | Misspelled field PreferedAirlines is ignored (collection comment uses this spelling) | Edge | Medium | Run (Observed/Observed) |  | Yes |
| TC-30 | Invalid PreferredAirlines values (lowercase, duplicate, too long) | Negative | Low | Run (Pass/Pass) |  | Yes |

## TC-01 – Baseline Search with isDebug returns offers and debug fields

- **Test Case ID:** TC-01
- **Title:** Baseline Search with isDebug returns offers and debug fields
- **Category & Priority:** Positive | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Regression baseline for all filter comparisons
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. No filter configured.
- **Test Steps:**
  1. Send the Search request with the body above and no SearchModifiers.
  2. Record status, offers count, carriers (flightSegments[*].marketingCarrierCode), supplierRequest and supplierResponse.
- **Expected Result:** 200. offers non-empty; supplierRequest and supplierResponse present and non-empty; carriers include all carriers returned by Travelport.
- **Observed:** 2026-12-07 STG6: 200, 25 offers (QR 20, EK 5), carriers EK,QR.

## TC-02 – Request RestrictedAirlines=[QR] removes QR offers, keeps others

- **Test Case ID:** TC-02
- **Title:** Request RestrictedAirlines=[QR] removes QR offers, keeps others
- **Category & Priority:** Positive | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Core restricted behaviour; deterministic assertion on carriers
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus SearchModifiers.FilterationCriteria.RestrictedAirlines=["QR"].
  2. Collect carriers from flightSegments referenced by offers.
- **Expected Result:** 200. No offer contains a QR segment. EK offers remain and equal the EK offers of the baseline (5 on 2026-12-07).

## TC-03 – Request PreferredAirlines=[EK] returns only preferred carrier offers (Permitted)

- **Test Case ID:** TC-03
- **Title:** Request PreferredAirlines=[EK] returns only preferred carrier offers (Permitted)
- **Category & Priority:** Positive | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Core preferred behaviour
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus SearchModifiers.FilterationCriteria.PreferredAirlines=["EK"].
  2. Compare offers and carriers with the baseline, and read supplierRequest.
- **Expected Result:** 200. Only EK offers are returned (5 on 2026-12-07); no QR offers. supplierRequest.CatalogProductOfferingsRequest.SearchModifiersAir.CarrierPreference = [{preferenceType: Permitted, carriers: [EK]}] (the marketing carrier code).
- **Observed:** 2026-12-07 STG6 (V1, V2): 200, 5 offers, EK only; CarrierPreference Permitted [EK].

## TC-04 – PreferredAirlines and RestrictedAirlines together are rejected

- **Test Case ID:** TC-04
- **Title:** PreferredAirlines and RestrictedAirlines together are rejected
- **Category & Priority:** Negative | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Mutually exclusive validation rule
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus PreferredAirlines=["EK"] and RestrictedAirlines=["QR"].
- **Expected Result:** 400, ErrorCode NDC-INT-TEC-A0001, validator message 'Cannot use both PreferredAirlines and RestrictedAirlines together.' No offers.
- **Observed:** 2026-12-07 STG6 (V1, V2): 400 with the message above. The earlier 'Pref EK + Restr QR = 5 EK offers' result came from the misspelled field PreferedAirlines being ignored, so it was invalid.

## TC-05 – Credential-level Restricted Line excludes restricted items from the CI response

- **Test Case ID:** TC-05
- **Title:** Credential-level Restricted Line excludes restricted items from the CI response
- **Category & Priority:** Positive | High
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Main story behaviour; repeatable once config is seeded
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. Requires a Preferred/Restricted Line config for the credential (location/format not defined in story; confirm with owner). Config: Restricted = QR; no request-level filter.
- **Test Steps:**
  1. Send the baseline body with no SearchModifiers.
  2. Check carriers in the response.
- **Expected Result:** 200. No offer contains a restricted item; non-restricted offers match the baseline.

## TC-06 – Credential-level Preferred Line items are included in the CI response

- **Test Case ID:** TC-06
- **Title:** Credential-level Preferred Line items are included in the CI response
- **Category & Priority:** Positive | High
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Main story behaviour
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. Requires a Preferred/Restricted Line config for the credential (location/format not defined in story; confirm with owner). Config: Preferred = EK; no Restricted.
- **Test Steps:**
  1. Send the baseline body with no SearchModifiers.
  2. Check that all EK offers from the baseline are present.
- **Expected Result:** 200. All preferred items are in the output. Treatment of other items must match the agreed definition (open question).

## TC-07 – Credential-level Preferred and Restricted both configured

- **Test Case ID:** TC-07
- **Title:** Credential-level Preferred and Restricted both configured
- **Category & Priority:** Positive | High
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Combined acceptance scenario
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. Requires a Preferred/Restricted Line config for the credential (location/format not defined in story; confirm with owner). Config: Preferred = EK, Restricted = QR.
- **Test Steps:**
  1. Send the baseline body with no SearchModifiers.
- **Expected Result:** 200. Preferred items included, restricted items excluded, no QR segment in any offer.

## TC-08 – Debug output: Restricted airlines are sent to Travelport as CarrierPreference Prohibited

- **Test Case ID:** TC-08
- **Title:** Debug output: Restricted airlines are sent to Travelport as CarrierPreference Prohibited
- **Category & Priority:** Positive | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Assertion on supplierRequest/supplierResponse vs offers
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the request with RestrictedAirlines=["QR"].
  2. Parse supplierRequest and supplierResponse.
  3. Compare carriers in supplierResponse with carriers in the CI offers.
- **Expected Result:** supplierRequest.CatalogProductOfferingsRequest.SearchModifiersAir.CarrierPreference contains preferenceType Prohibited with carriers [QR]. supplierResponse has no QR; CI offers have no QR. Without a filter, supplierRequest has no SearchModifiersAir.
- **Observed:** 2026-12-07 STG6: confirmed for [QR] and [EK,QR]. STG1 (ndc-integration-stg-ne) behaved differently: filter not in supplierRequest, supplierResponse still held QR (filtered in CI after the response).

## TC-09 – Debug output: Preferred airlines are sent to Travelport as CarrierPreference Permitted

- **Test Case ID:** TC-09
- **Title:** Debug output: Preferred airlines are sent to Travelport as CarrierPreference Permitted
- **Category & Priority:** Positive | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Assertion on supplierRequest/supplierResponse vs offers
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the request with PreferredAirlines=["EK"] only.
  2. Parse supplierRequest and supplierResponse.
- **Expected Result:** supplierRequest...SearchModifiersAir.CarrierPreference contains {preferenceType: Permitted, carriers: [EK]} (the marketingCarrierCode values sent). supplierResponse has no QR. CI offers are EK only.
- **Observed:** 2026-12-07 STG6 (V1, V2): confirmed (Permitted [EK]; no QR in supplierResponse).

## TC-10 – isDebug omitted/false: filter still applied, no debug fields

- **Test Case ID:** TC-10
- **Title:** isDebug omitted/false: filter still applied, no debug fields
- **Category & Priority:** Positive | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Debug flag must not change filtering
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug false or omitted.
- **Test Steps:**
  1. Send the baseline body without isDebug plus RestrictedAirlines=["QR"].
- **Expected Result:** 200. Offers are filtered the same as with isDebug true. supplierRequest and supplierResponse are absent.

## TC-11 – Restrict every returned carrier returns 200 with empty offers

- **Test Case ID:** TC-11
- **Title:** Restrict every returned carrier returns 200 with empty offers
- **Category & Priority:** Negative | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Empty-result behaviour must not be an error
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus RestrictedAirlines=["EK","QR"].
- **Expected Result:** 200 (no 5xx). offers is empty; journeys, flightSegments, priceClasses and baggageDetails are empty. Whether supplierRequest/supplierResponse should be returned in debug mode is an open point.
- **Observed:** 2026-12-07 STG6: 200, offers []; supplierRequest has CarrierPreference Prohibited [EK,QR] and supplierResponse is a 486-char response with no EK/QR (debug fields present on STG6). On STG1 the same call returned no debug fields.

## TC-12 – Missing x-api-key is rejected

- **Test Case ID:** TC-12
- **Title:** Missing x-api-key is rejected
- **Category & Priority:** Negative | High
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Auth regression
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers (no x-api-key), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body without the x-api-key header.
- **Expected Result:** 401. Body has ErrorCode AuthenticationError and no offers.
- **Observed:** Related: an empty/invalid key returned 401 'Invalid authorization header' on 2026-12-07.

## TC-13 – Invalid x-api-key is rejected

- **Test Case ID:** TC-13
- **Title:** Invalid x-api-key is rejected
- **Category & Priority:** Negative | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Auth regression
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true (use an invalid key).
- **Test Steps:**
  1. Send the baseline body with x-api-key=invalid.
- **Expected Result:** 401, ErrorCode AuthenticationError, no offers.

## TC-14 – Same carrier in Preferred and Restricted is rejected

- **Test Case ID:** TC-14
- **Title:** Same carrier in Preferred and Restricted is rejected
- **Category & Priority:** Negative | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Covered by the mutual-exclusion rule
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus PreferredAirlines=["QR"] and RestrictedAirlines=["QR"].
- **Expected Result:** 400 with 'Cannot use both PreferredAirlines and RestrictedAirlines together.' (same rule as the previous case).
- **Observed:** 2026-12-07 STG6 (V1, V2): 400, same message.

## TC-15 – RestrictedAirlines sent as a string instead of an array

- **Test Case ID:** TC-15
- **Title:** RestrictedAirlines sent as a string instead of an array
- **Category & Priority:** Negative | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Input validation
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus RestrictedAirlines="QR".
- **Expected Result:** 400 with a validation error naming the field. No 5xx and no unfiltered offers returned silently.

## TC-16 – Restricted carrier that is not in the results leaves the response unchanged

- **Test Case ID:** TC-16
- **Title:** Restricted carrier that is not in the results leaves the response unchanged
- **Category & Priority:** Negative | Low
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - No side effect for non-matching items
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus RestrictedAirlines=["XX"].
- **Expected Result:** 200. Offers equal the baseline (25 on 2026-12-07).

## TC-17 – Lowercase carrier codes in RestrictedAirlines

- **Test Case ID:** TC-17
- **Title:** Lowercase carrier codes in RestrictedAirlines
- **Category & Priority:** Edge | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Case sensitivity not defined
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus RestrictedAirlines=["qr"].
- **Expected Result:** Original assumption: case-insensitive match. Actual (2026-12-07 STG6): 400, validator rule 'unique, max 50 items, 2-character uppercase alphanumeric codes'. Confirm 400 is the intended behaviour.
- **Observed:** V1, V2: 400 NDC-INT-TEC-A0001 (assumption differs; validator rule).

## TC-18 – Empty Restricted and Preferred arrays

- **Test Case ID:** TC-18
- **Title:** Empty Restricted and Preferred arrays
- **Category & Priority:** Edge | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Empty lists = no filter
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus PreferredAirlines=[] and RestrictedAirlines=[].
- **Expected Result:** 200. Offers equal the baseline.

## TC-19 – Duplicate codes in RestrictedAirlines

- **Test Case ID:** TC-19
- **Title:** Duplicate codes in RestrictedAirlines
- **Category & Priority:** Edge | Low
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Idempotent list handling
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus RestrictedAirlines=["QR","QR"].
- **Expected Result:** Original assumption: same result as [QR]. Actual (2026-12-07 STG6): 400, list must be unique. Confirm.
- **Observed:** V1, V2: 400 NDC-INT-TEC-A0001 (assumption differs; validator rule).

## TC-20 – Invalid code formats in RestrictedAirlines (too long, whitespace, special characters)

- **Test Case ID:** TC-20
- **Title:** Invalid code formats in RestrictedAirlines (too long, whitespace, special characters)
- **Category & Priority:** Edge | Low
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Input validation boundaries
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body with RestrictedAirlines=["QRX"], then [" "], then ["Q@"].
- **Expected Result:** Each returns 400 or is ignored consistently; no 5xx; no valid offers dropped.

## TC-21 – Connecting itinerary where one leg carrier is restricted

- **Test Case ID:** TC-21
- **Title:** Connecting itinerary where one leg carrier is restricted
- **Category & Priority:** Edge | High
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** No - Needs a route with known connecting offers; data-dependent
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. Use a route that returns connecting offers (e.g., choose after a baseline search).
- **Test Steps:**
  1. Run a baseline search for the route and note an offer with two carriers.
  2. Restrict one of the carriers.
  3. Check the offer.
- **Expected Result:** The whole offer is excluded when any segment carrier is restricted (assumption, to be confirmed).

## TC-22 – Round trip and multi-city with restricted carrier

- **Test Case ID:** TC-22
- **Title:** Round trip and multi-city with restricted carrier
- **Category & Priority:** Edge | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Multiple searchCriteria entries
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send two searchCriteria (CAI-DXB and DXB-CAI) with RestrictedAirlines=["QR"].
- **Expected Result:** 200. No offer contains a QR segment on any journey.

## TC-23 – Credential with no Preferred/Restricted config is unaffected

- **Test Case ID:** TC-23
- **Title:** Credential with no Preferred/Restricted config is unaffected
- **Category & Priority:** Positive | High
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** No - Needs a second credential selector (not known)
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, another credentialsSelector (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. Credential has no config.
- **Test Steps:**
  1. Send the baseline body with the other credentialsSelector.
- **Expected Result:** 200. Offers are unfiltered and equal to what the supplier returns for that credential.

## TC-24 – Other supplier is unaffected by the TravelportNDC credential filter

- **Test Case ID:** TC-24
- **Title:** Other supplier is unaffected by the TravelportNDC credential filter
- **Category & Priority:** Positive | Medium
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Supplier isolation (env default supplier AegeanV21)
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; supplier AegeanV21, credentialsSelector EGY; isDebug true.
- **Test Steps:**
  1. Send a search for AegeanV21 (route/date valid for that supplier).
- **Expected Result:** 200. Offers are not filtered by the TravelportNDC config.

## TC-25 – Request-level and credential-level filters combined

- **Test Case ID:** TC-25
- **Title:** Request-level and credential-level filters combined
- **Category & Priority:** Edge | Medium
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** No - Needs credential config seeded
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true. Requires a Preferred/Restricted Line config for the credential (location/format not defined in story; confirm with owner). Config: Restricted = QR.
- **Test Steps:**
  1. Send the baseline body plus RestrictedAirlines=["EK"].
- **Expected Result:** 200. Both filters apply: no QR and no EK offers (empty offers).

## TC-26 – Restricted offer cannot be confirmed downstream (FareConfirm)

- **Test Case ID:** TC-26
- **Title:** Restricted offer cannot be confirmed downstream (FareConfirm)
- **Category & Priority:** Negative | Medium
- **Status:** Blocked (V1: Blocked, V2: Blocked)
- **Valid in Scope:** 
- **Automation Candidate:** No - Scope unconfirmed; needs an offerId from an unfiltered search
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/FareConfirm; TravelportNDC, EGY; offerId of a restricted-carrier offer from a baseline search. Credential-level Restricted config set. Only if the story covers downstream flows.
- **Test Steps:**
  1. Take a QR offerId from the baseline search.
  2. Set Restricted = QR.
  3. Send FareConfirm with that offerId.
- **Expected Result:** Rejected with a non-5xx error (agreed code to be confirmed).

## TC-27 – PreferredAirlines=[EK,QR] returns offers of both carriers

- **Test Case ID:** TC-27
- **Title:** PreferredAirlines=[EK,QR] returns offers of both carriers
- **Category & Priority:** Positive | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Multiple preferred carriers
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus PreferredAirlines=["EK","QR"].
- **Expected Result:** 200. Same offers as the baseline (25: QR 20, EK 5). CarrierPreference Permitted [EK,QR].
- **Observed:** 2026-12-07 STG6 (V1, V2): 200, 25 offers, Permitted [EK,QR].

## TC-28 – PreferredAirlines with a carrier that has no offers returns empty offers

- **Test Case ID:** TC-28
- **Title:** PreferredAirlines with a carrier that has no offers returns empty offers
- **Category & Priority:** Edge | Medium
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Permitted list with no match
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus PreferredAirlines=["XX"].
- **Expected Result:** 200. offers is empty. CarrierPreference Permitted [XX]. No 5xx.
- **Observed:** 2026-12-07 STG6 (V1, V2): 200, 0 offers.

## TC-29 – Misspelled field PreferedAirlines is ignored (collection comment uses this spelling)

- **Test Case ID:** TC-29
- **Title:** Misspelled field PreferedAirlines is ignored (collection comment uses this spelling)
- **Category & Priority:** Edge | Medium
- **Status:** Run (V1: Observed, V2: Observed)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Documents a silent-ignore risk; the collection's commented body uses PreferedAirlines
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body plus SearchModifiers.FilterationCriteria.PreferedAirlines=["EK"] (one r).
- **Expected Result:** Observed: 200, unfiltered (25 offers), no CarrierPreference in supplierRequest; unknown field silently ignored. Decide whether this should be rejected, and fix the collection spelling to PreferredAirlines.
- **Observed:** 2026-12-07 STG6 (V1, V2): 200, 25 offers, no CarrierPreference.

## TC-30 – Invalid PreferredAirlines values (lowercase, duplicate, too long)

- **Test Case ID:** TC-30
- **Title:** Invalid PreferredAirlines values (lowercase, duplicate, too long)
- **Category & Priority:** Negative | Low
- **Status:** Run (V1: Pass, V2: Pass)
- **Valid in Scope:** 
- **Automation Candidate:** Yes - Input validation, same rule as RestrictedAirlines
- **Preconditions & Target Endpoint:** POST {{requestUrl}}api/V2/FlightSearch/Search; headers x-api-key ({{Head1}}), Client-Id NDC-Core; supplier TravelportNDC, credentialsSelector EGY (App Service STG6: https://ndc-integration-stg-ne-6.azurewebsites.net/); isDebug true.
- **Test Steps:**
  1. Send the baseline body with PreferredAirlines=["ek"], then ["EK","EK"], then ["EKX"].
- **Expected Result:** Each returns 400 (unique, max 50 items, 2-character uppercase alphanumeric codes).
- **Observed:** 2026-12-07 STG6 (V1, V2): all 400.

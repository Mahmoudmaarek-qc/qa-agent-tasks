# Execution Report: Work Item 78771 (Require an API key on every endpoint)

- **Target:** STG6 App Service `https://ndc-integration-stg-ne-6.azurewebsites.net/`
- **Date:** 2026-12-07
- **Raw results:** `generated/execution-78771-STG6.json` (every request, status, first 150 chars of body; the key is masked)
- **Test cases:** `generated/test-cases-78771.md`. Only the auth checks that are safe to run on staging were executed (see Not Run).
- **Key used:** `Head1` from the collection variables (value not recorded here). `Client-Id: NDC-Core`.

## How "V1" and "V2" were mapped (assumption)
The story names no V1 routes and the collection only has V2. The STG6 Swagger lists 63 routes with no "V1" label. I treated **V1 = the unversioned `/api/FlightSearch|FlightBooking|Bundles|Ocn` routes** and **V2 = routes containing `/v2/`**. Please confirm this is what you meant. `/api/V1/...` paths return 404.

## Verdict
**Pass for the API-key requirement on all V1 and V2 routes. Not verifiable on the SelectorManager admin routes.** For all 45 V1/V2 routes (and Settings), a missing, empty, or invalid key returns **401** `AuthenticationError`. The valid key is accepted on every route (the response is a business status, not a 401).

## Results by group
| Group | Routes | Valid key | Missing / Empty / Invalid key |
|---|---|---|---|
| V1 (unversioned): FlightSearch, FlightBooking, Bundles | 16 | Not 401 (400 for empty body, 409 on Search, 200 on Callback) | 401 on all 16 |
| V1: Ocn/Receive | 1 | 409 (XML body) | 401 on all (JSON body gives 415 for every key, so XML was used) |
| V2: FlightSearch, FlightBooking, Ancillary, Passenger, Bundles, SeatMap, Refund, Reissue | 27 | Not 401 (400 for empty body, 409 on Search, 200 on Callback) | 401 on all 27 |
| V2: Ocn/Receive | 1 | 409 (XML body) | 401 on all |
| Settings (GET/PUT) | 3 | GET: 200 / 400 | 401 on all 3 |
| SelectorManager (admin) | 15 | **401 even with the valid key** | 401 on all |

Rejection body: `{"Status":401,"ErrorCode":"AuthenticationError","ErrorMessage":"Authentication error. Please check your credentials.","Context":[{"Value":"Invalid authorization header"}]}`. No stack trace and no key echoed; the same body is used for missing and invalid keys.

## Extra checks (FareRules, V1 and V2 gave identical results)
| Check | Result |
|---|---|
| Header named `X-API-KEY` | Accepted (400, body validation) |
| Key + leading/trailing space | Accepted (400): whitespace is trimmed |
| Key upper-cased | 401 (key is case-sensitive) |
| Key lower-cased | Accepted; likely identical to the original (key has no capitals; not conclusive) |
| Key only in query string (`x-api-key`, `apiKey`) | 401 |
| Key only in body | 401 |
| Valid key without `Client-Id` | 401 |
| Valid key with wrong `Client-Id` | 401 |

## Findings and questions
1. **SelectorManager (15 routes) rejects the collection's API key** (401 with an empty body, unlike the other 401s which carry the JSON error). They probably use a different auth scheme. The story says every endpoint, so I could not confirm API-key enforcement there. Needs the correct credentials or confirmation from the story owner.
2. **`Client-Id` is also required** (401 without it or with a wrong value), which the story does not mention. Probably intended; confirm.
3. **Whitespace around the key is accepted.** Low risk; confirm it is intended.
4. **Swagger UI (`/swagger/index.html`) and the swagger JSON docs are served without a key** (200). Whether they count as exempt endpoints needs the owner's answer.
5. **V2 `RetrieveBooking` in the collection (`CI_RetreiveBooking Copy`) returns 404 on V2.** The V2 route is `/Retrieve`; `/RetrieveBooking` exists only on V1. The collection request uses `{{ReleaseUrl}}`.
6. Valid-key Search returns **409 `NDC-INT-UNC-Z9999`** with the default AegeanV21 payload (date 2027-02-20). This is not an auth failure, but the search itself was not exercised end to end.
7. `Callback` and `Settings/suppliersCredentials` return 200 with a valid key. I did not inspect the Settings body, since it may contain credentials; the key requirement is enforced on both.

## Not Run
- Revoked/expired key, supplier variations, concurrency (no key lifecycle info; out of scope).
- Valid-key calls on the mutating SelectorManager/Settings routes (PUT, POST, DELETE): skipped to avoid changing tenants, users, or settings. Their no-key/invalid-key calls were sent with nonexistent IDs and returned 401, so nothing was changed.
- Real payload Book/Hold/Void/Cancel flows: all state-changing routes were called only with an empty `{}` body, so no booking, hold, or cancellation could occur; the valid-key calls returned 400 validation.
- Duplicate-header, OPTIONS/GET method and non-existent-route cases.

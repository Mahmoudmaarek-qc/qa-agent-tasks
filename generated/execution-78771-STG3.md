# Execution Report: Work Item 78771 (Require an API key on every endpoint), STG3 re-run after merge

- **Target:** STG3 container app `https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`
- **Date:** 2026-12-13
- **Baseline:** STG6 run of 2026-12-07 (`execution-78771-STG6.md`). Same route list, same scenarios.
- **Raw results:** `generated/execution-78771-STG3.json` (224 requests, SelectorManager excluded; first 150 chars of each body; key not recorded)
- **Key used:** `Head1` from the collection variables, `Client-Id: NDC-Core`. Supplier AegeanV21 / EGY for Search.
- **Scope:** all /api/SelectorManager/ endpoints are excluded from this report and from the raw JSON at the user's request (53 requests removed).
- **Safety:** Same as the STG6 run. State-changing routes were called only with an empty `{}` body or nonexistent IDs. Valid-key calls on mutating SelectorManager/Settings routes were not sent.

## Verdict
**The API-key behaviour is unchanged after the merge.** Every V1/V2 route and the Settings routes behave exactly as in the STG6 baseline. No differences were found in the in-scope endpoints.

## Results (STG3 vs STG6)
| Check | STG6 baseline | STG3 | Same? |
|---|---|---|---|
| Valid key on the V1/V2 routes + Settings | no 401 (400 / 409 / 200) | no 401 (400 on empty body, 200 on Callback, 409 on Ocn XML) | Yes |
| Missing key, 48 non-SelectorManager routes | 401 | 401 | Yes |
| Empty key, same routes | 401 | 401 | Yes |
| Invalid key, same routes | 401 | 401 | Yes |
| Rejection body | `AuthenticationError` JSON, no key echoed | same | Yes |
| Header `X-API-KEY` (name upper-case) | accepted | accepted (400) | Yes |
| Key with leading/trailing space | accepted | accepted (400) | Yes |
| Key upper-cased / lower-cased | 401 / accepted | 401 / accepted | Yes |
| Key only in query string (`x-api-key`, `apiKey`) | 401 | 401 | Yes |
| Key only in body | 401 | 401 | Yes |
| Valid key, no `Client-Id` / wrong `Client-Id` | 401 | 401 | Yes |
| Search with real payload (CAI-ATH 2027-01-20), V1 and V2 | 200 | 200 with offers; missing and invalid key give 401 | Yes |
| Invalid key on non-existent route | 404 | 404 | Yes |
| GET / OPTIONS on a POST route, no key | not run in STG6 | 405 | New (no key bypass) |
| `/swagger/index.html` without a key | 200 | 200 | Yes |
| `/swagger/v1/swagger.json`, `/health`, `/` without a key | not checked | 404 | New (these paths do not exist here) |

## Other notes
- The "valid" Search row in the JSON uses an empty `{}` body (400), unlike STG6's default payload (409). That is a test-input difference, not a regression. The real-payload Search rows are the comparable ones.
- SelectorManager routes were excluded as requested, so nothing is reported for them.
- The first requests to STG3 returned one 502 and some curl connection errors, then it worked. The container app may scale from zero, so a first request can fail.
- Not run (same as STG6): revoked/expired key, supplier variations, concurrency, valid-key calls on mutating admin routes, real Book/Hold/Void/Cancel payloads.

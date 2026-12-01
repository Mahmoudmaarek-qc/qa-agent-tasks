---
name: void-capability-checker
description: Run after understanding a User Story or work item to verify the "voidCapability" flag across Book and Retrieve Book responses, and save a Markdown report containing the full JSON responses for both calls.
---

# Void Capability Checker (Book & Retrieve Book)

Use this skill after analyzing a User Story (or when explicitly asked to check `voidCapability`) to test Book and Retrieve Book endpoints, inspect `voidCapability`, and export a Markdown report with the complete responses.

## Prerequisites & Context
1. If a work item `<ID>` is provided and `generated/analysis-<ID>.md` exists, read it first to align supplier, environment, or booking parameters with the understood User Story.
2. Run `node scripts/sync-collection.js` (if configured) so `collections/api.postman_collection.json` has the latest Book and Retrieve Book request definitions.
3. Read `environments/staging.postman_environment.json` and `config/services-map.json` (if present) to resolve `base_url`, auth credentials, and supplier parameters.

## Execution Steps
1. **Locate Book & Retrieve Book Requests**
   - Find the **Book** request and **Retrieve Book** request inside `collections/api.postman_collection.json`.
   - Build a focused runnable Postman collection `generated/void-capability-<ID>.postman_collection.json` (or `generated/void-capability.postman_collection.json` if no ID is passed) containing both requests in sequence:
     - Request 1: **Book** (captures booking reference / ID / locator into a variable if needed for Retrieve Book).
     - Request 2: **Retrieve Book** (queries the created booking to retrieve its full response payload).

2. **Add `voidCapability` Assertions in Postman Scripts**
   - In the test scripts of both **Book** and **Retrieve Book**, check whether `voidCapability` exists anywhere in the JSON response (top-level, inside `data`, `booking`, `capabilities`, or nested objects) and log its exact value and presence.

3. **Execute via Newman**
   - Run Newman and export raw JSON results:
     ```bash
     newman run generated/void-capability-<ID>.postman_collection.json \
       -e environments/staging.postman_environment.json \
       --reporters cli,json \
       --reporter-json-export generated/void-capability-raw-<ID>.json
     ```
   - Pass required environment variables (`--env-var`) using local environment variables (`$QA_TEST_EMAIL`, `$QA_TEST_PASSWORD`, etc.) without exposing secrets in files.

4. **Inspect & Redact Responses**
   - Extract the **complete JSON response body** for both **Book** and **Retrieve Book** from the Newman output.
   - Redact only sensitive authentication tokens, passwords, or secret keys while keeping the full response structure and `voidCapability` fields intact.

5. **Write Markdown Report**
   - Save the report to `generated/void-capability-<ID>.md` (or `generated/void-capability-report.md` when run standalone without a work item ID).
   - Include these exact sections:
     - **Summary Table:** Endpoint (`Book` vs. `Retrieve Book`), HTTP Status, `voidCapability` Present (`Yes`/`No`), and `voidCapability` Value.
     - **User Story Alignment:** Brief note on how `voidCapability` aligns with or affects the analyzed User Story.
     - **Full Book Response (JSON):** Complete formatted JSON response inside a ```json block.
     - **Full Retrieve Book Response (JSON):** Complete formatted JSON response inside a ```json block.
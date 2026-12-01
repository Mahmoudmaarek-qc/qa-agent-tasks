---
name: ado-fix-verifier
description: Verify whether an Azure DevOps Bug is resolved by targeting a specific App Service URL and Supplier name, running validation tests, and generating a verification Markdown report with JSON/image proof.
---

# Bug Fix Verification & Evidence Generator

When given a Bug `<ID>`, along with optional or explicit `Supplier` name and `App Service` name/URL:

1. **Resolve Target Parameters**
   - Read `generated/analysis-<ID>.md` and `generated/repro-evidence-<ID>.md` (if available) to understand the original bug and failure signature.
   - Determine the target **App Service Base URL** and **Supplier**:
     - Prioritize the `App Service` and `Supplier-Name` explicitly provided by the user in the prompt.
     - Map the App Service name to its full URL (e.g., `orders-app-service` -> `[https://orders-app-service.azurewebsites.net](https://orders-app-service.azurewebsites.net)`) using `environments/staging.postman_environment.json` or project config.
     - Inject the `Supplier-Name` identifier into the request payload, query parameters, or headers as required by the endpoint schema.
     - If either `App Service` or `Supplier-Name` is still ambiguous after checking both the prompt and the bug description, ask the user before executing.

2. **Build & Execute Verification Suite**
   - Create `generated/verify-<ID>.postman_collection.json` containing:
     - **Original Bug Scenario:** Re-running the exact failing case to verify it now returns the expected response.
     - **Regression Check:** Ensuring valid/normal requests for that Supplier still pass.
   - Run Newman overriding `base_url` with the resolved App Service URL:
     ```bash
     newman run generated/verify-<ID>.postman_collection.json \
       -e environments/staging.postman_environment.json \
       --env-var "base_url=<RESOLVED_APP_SERVICE_URL>" \
       --reporters cli,json \
       --reporter-json-export generated/verify-raw-<ID>.json
     ```
   - *Optional UI Evidence:* If UI verification is applicable and browser tools are available, capture `generated/verify-evidence-<ID>.png`.

3. **Generate Verification Report (`generated/verification-<ID>.md`)**
   - Create a formal verification document containing:
     - **Verification Verdict:** `PASSED (Bug Resolved)` or `FAILED (Bug Persists)`.
     - **Target Environment Metadata:** Bug ID, App Service Name & URL, Supplier Name, Timestamp.
     - **Comparison Summary:** Before (Bug Response) vs. After (Current Response).
     - **Proof of Resolution (Evidence):**
       - Full sanitized HTTP Request & JSON Response body inside a ```json block.
       - Embedded screenshot `![Verification Screenshot](./verify-evidence-<ID>.png)` if captured.

4. **Report to Developer**
   - Present the verdict clearly in the chat and point to `generated/verification-<ID>.md` so it can be attached directly to the Azure DevOps ticket.
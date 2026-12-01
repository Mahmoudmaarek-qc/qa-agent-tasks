---
name: ado-bug-reproducer
description: Reproduce an Azure DevOps Bug using its extracted steps and API collection, capture concrete evidence (raw JSON response or screenshot), and generate a reproduction evidence Markdown report.
---

# Bug Reproduction & Evidence Collector

When asked to reproduce bug `<ID>`:

1. **Load Context**
   - Read `generated/analysis-<ID>.md`. If it does not exist, run the `ado-story-analyzer` workflow first to generate it.
   - Inspect `collections/api.postman_collection.json` and `environments/staging.postman_environment.json`.

2. **Execute Reproduction Steps**
   - Build a targeted single-purpose Postman collection `generated/repro-<ID>.postman_collection.json` replicating the exact payload, headers, and sequence described in the bug steps.
   - Execute via Newman (passing local secrets via `--env-var`):
     ```bash
     newman run generated/repro-<ID>.postman_collection.json \
       -e environments/staging.postman_environment.json \
       --reporters cli,json \
       --reporter-json-export generated/repro-raw-<ID>.json
     ```
   - *Optional UI Evidence:* If the bug involves a frontend/UI step and a browser automation tool (e.g., Playwright MCP) is connected, capture a screenshot and save it to `generated/evidence-<ID>.png`.

3. **Capture & Format Evidence**
   - Extract the exact HTTP Request (Method, URL, sanitized Headers, Body) and the exact HTTP Response (Status Code, Response Time, and full formatted JSON Response Body showing the bug).
   - Redact any sensitive tokens or passwords (`Authorization`, `api_key`, `password`).

4. **Generate Reproduction Report (`generated/repro-evidence-<ID>.md`)**
   - Write a detailed Markdown report containing:
     - **Reproduction Status:** `REPRODUCED` (if the bug behavior occurred) or `NOT REPRODUCED`.
     - **Execution Timestamp & Target URL.**
     - **Steps Executed.**
     - **Evidence Block:**
       - Raw JSON Response inside a ```json code block highlighting the faulty fields/error.
       - Embedded screenshot link `![Bug Screenshot](./evidence-<ID>.png)` if captured.
     - **Root Cause Observation:** Brief technical note on why the response violates expected behavior.
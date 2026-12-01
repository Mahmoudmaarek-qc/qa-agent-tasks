---
name: ado-story-analyzer
description: Fetch an Azure DevOps Bug or User Story by ID, analyze its requirements, acceptance criteria, and reproduction steps, and output a structured understanding document in Markdown.
---
## Fetching Work Item Data
When given a work item `<ID>`, run the repository script from `qa-agent/`:
```bash
node scripts/get-work-item.js <ID>
```

# Azure DevOps Work Item Analyzer

When given an Azure DevOps work item ID (Bug or User Story):

1. **Fetch Work Item Data**
   - Query Azure DevOps (via MCP or REST API) for work item `<ID>`.
   - Extract: Title, Work Item Type (Bug / User Story), State, Description, Acceptance Criteria, Reproduction Steps, System Info, and recent Comments.
   - Download or note any attached screenshots or payload examples if accessible.

2. **Map to API Context**
   - Run `node scripts/sync-collection.js` (if configured) to ensure `collections/api.postman_collection.json` is up to date.
   - Identify the target API endpoints, HTTP methods, request payloads, headers, and supplier/service context related to the work item.

3. **Generate Analysis Markdown File**
   - Save the structured analysis to `generated/analysis-<ID>.md` using the following template:
     - **Work Item Summary:** ID, Type, Title, Current Status.
     - **Core Understanding:** Clear explanation of the expected behavior vs. actual behavior (for Bugs) or business goal (for User Stories).
     - **Extracted Parameters & Context:** Mentioned Supplier name, App Service / Environment, payload fields, and edge cases.
     - **Targeted API Endpoints:** Exact endpoint paths and methods from the Postman collection.
     - **Actionable Reproduction / Test Steps:** Numbered steps ready for execution.

4. **Output Confirmation**
   - Confirm that `generated/analysis-<ID>.md` has been created and summarize the key points in the chat.
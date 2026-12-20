---
name: ado-testcase-uploader
description: Upload test cases from a CSV file to Azure DevOps as Test Case work items that are children of a given User Story. Requires the User Story number. Use when asked to upload, push or add test cases to a user story in Azure DevOps.
---
# Azure DevOps Test Case Uploader

Creates one **Test Case** work item per CSV row, each a **child** of the user story (parent-child link, never "Tested By"). Project, area path and sprint are copied from the story.

## Inputs
1. **User story number** (required). If the user did not give one, ask for it and stop. Do not guess.
2. **CSV file** with a header row. Columns recognised (case-insensitive): `Title`, `Steps / Endpoint Chain` (or `Steps`), `Expected Result`, `Priority` (High/Medium/Low or 1-4), `ID`, `Test Data` (or `Capabilities / Test Data`), `Preconditions`, `SpecReference`, `Notes`. If the user did not name a file, use the most recent `generated/*TestCases*.csv` and say which one.

## Steps (run from `qa-agent/`)
1. **Dry run** (creates nothing):
   ```bash
   node scripts/upload-test-cases.js <STORY_ID> <csv-path>
   ```
   Show the user the story title, how many rows will be created, skipped and invalid, and any warnings. Rows whose title already exists as a child Test Case of the story are skipped, so re-runs never duplicate.
2. If any row is invalid (no title), stop and report it. If warnings exist (missing steps or expected result), list them and continue only if the user already asked to upload.
3. **Create**:
   ```bash
   node scripts/upload-test-cases.js <STORY_ID> <csv-path> --apply
   ```
4. Report: number created, the new work item ids (also saved in `generated/ado-upload-<STORY_ID>.json`), anything skipped or failed, and a link pattern `https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/<id>`.

## Rules
- Needs `AZURE_DEVOPS_PAT` in the environment (and optionally `ADO_ORG`). Never print, log or write the token. If it is missing, tell the user and stop.
- The script only creates work items. It never edits or deletes existing ones. If a run fails part-way it stops; re-running skips the ones already created.
- Do not change a work item's links afterwards unless asked. Do not assign the cases to anyone.

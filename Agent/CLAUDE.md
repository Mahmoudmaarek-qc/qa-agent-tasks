# QA Automation Workspace Rules

This workspace uses three modular skills to handle Azure DevOps work items against Postman API collections:

1. **`ado-story-analyzer`**: Use when asked to read, understand, or analyze a Bug or User Story ID (`generated/analysis-<ID>.md`).
2. **`ado-bug-reproducer`**: Use when asked to reproduce a Bug ID and capture JSON/screenshot proof (`generated/repro-evidence-<ID>.md`).
3. **`ado-fix-verifier`**: Use when asked to verify if a Bug ID is fixed, especially when given a specific `Supplier-Name` and `App Service` (`generated/verification-<ID>.md`).
4. **`void-capability-checker`**: Use after understanding a User Story (or when asked to check `voidCapability`) to test Book and Retrieve Book endpoints and save a Markdown file containing both full JSON responses (`generated/void-capability-<ID>.md`).
5. **`test-case-generator`**: Use to generate structured API and functional test cases (positive, negative, edge, and supplier/flag variations) from a work item analysis and Postman collection, saved to `generated/test-cases-<ID>.md`.
## Global Rules
- Always redact sensitive tokens, passwords, and API keys from generated `.md` files.
- Never execute tests against Production URLs unless explicitly confirmed.
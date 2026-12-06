## DECIDE-1: Implementation audit: does the checklist update break the "only README.md" scope limit?

- **Step:** Implementation audit of OpenSpec change `document-greet-cli-usage` (CHECK-7).
- **Question:** Commit `8159dac` changes `README.md` and `openspec/changes/document-greet-cli-usage/checklist.md`. Does that satisfy the requirement that the implementation touches only `README.md`?
- **Requirement:** `test-plan.md`, "Must keep working": "The diff for the implementation touches only `README.md`." `design.md`, "Scope limits": "Change only `README.md`. Do not touch source, tests, `package.json`, specs or other change folders."
- **Decision:** Yes. The checklist is the workflow's verification record, not part of the implementation diff. Its first four columns are identical to the baseline committed in `24f2553`, so only the Code, Evidence and Status cells were added. CHECK-7 stands as verified.
- **Alternatives:** Read the limit literally for the whole commit and raise a finding that asks for the checklist update to be split out or reverted.
- **Rationale:** The limit protects the product, specs and other change folders from edits. None of those changed. The checklist belongs to this change and has to be filled in to record evidence.
- **What breaks if wrong:** The implementation commit holds one path more than the definition allows, and the checklist update would need to move to a separate commit. CLI behavior and documentation are unaffected.

## DECIDE-2: Acceptance round 1 readiness

- **Step:** Triage independent acceptance and CI for `document-greet-cli-usage`.
- **Question:** What needs to change when the round is marked `NOT_READY` but the tester reports no clear defect or impediment?
- **Requirement:** Preserve the approved README-only implementation and address any reproducible acceptance defect, failed required CI check, or base merge conflict.
- **Decision:** Keep revision `8159dac` and request another independent acceptance round. Preserve the draft PR state. The tester reports that it did not rerun the automated suite and gives no specific defect to fix. The round status does not identify why readiness was withheld.
- **Alternatives:** Declare the change ready based on passing CI, or change the implementation or draft state to try to clear the status. Independent readiness still needs to be established, and the reports identify no product or PR-state change that would resolve it.
- **Rationale:** [Acceptance findings](acceptance-findings.md) and [round status](acceptance-round-status.txt) establish the discrepancy. The [CI report](ci/round-1.md) records a passing test check and an informational comment about the expected draft state. The read-only PR query confirmed that PR #23 is open, draft, and mergeable into `main`, with the test check successful on the same head. [PR state output](evidence/acceptance-round-1-pr-state.log)
- **What breaks if wrong:** If readiness was withheld for a concrete defect or environment problem absent from the report, round 2 could return `NOT_READY` again. Its report would need to identify the behavior or impediment for triage.

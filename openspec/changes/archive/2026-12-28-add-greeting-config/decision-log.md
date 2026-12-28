## DECIDE-1: Implement greeting configuration when a file cannot supply a greeting

- Step — Implement add-greeting-config.
- Question — Should an existing configuration with malformed JSON or a missing or non-string greeting, or a read error other than a missing file, use the default?
- Requirement — The specification defines custom output for a string greeting and default output when the file is absent. The design returns undefined for an absent file. See `evidence/config-requirements.txt`.
- Decision — Use the default on ENOENT only. Propagate other read errors and JSON parse errors. Reject valid JSON without a string greeting. Accept every string, including an empty one.
- Alternatives — Treat invalid or unreadable files as absent, or coerce non-string values.
- Rationale — A broken configuration should surface as a failure. Keeping the absence case distinct preserves the conditions in the approved design.
- What breaks if wrong — Existing files with invalid contents or unreadable permissions would fail instead of producing a default greeting if callers expected a fallback in those cases.

## DECIDE-2: Apply the configured greeting together with the existing greeting specification

- Step — Audit add-greeting-config.
- Question — How does the existing requirement to greet a supplied name with Hello apply when a valid configuration provides another string?
- Requirement — The existing greeting specification describes Hello for a supplied name. The approved proposal explicitly replaces Hello with the configured string and retains Hello when the file is absent.
- Decision — Apply the approved conditional rule when the file supplies a string. Apply the existing Hello behavior when the file is absent. Preserve the existing no-name usage behavior.
- Alternatives — Require Hello for every invocation with a name, or read the new specification as replacing the entire existing greeting capability.
- Rationale — The approved change specifically describes when the greeting word varies. Both the original default and the no-name usage rule can still be satisfied.
- What breaks if wrong — Valid custom greetings would be rejected or ignored, or the no-name usage contract could be lost.

## DECIDE-3: Determine which configuration errors the approved definition covers

- Step — Audit add-greeting-config.
- Question — Does the approved definition require fallbacks or saved negative-case evidence for malformed JSON, an absent or non-string field, or a file read error other than absence?
- Requirement — The approved specification requires a configured greeting when the field is a string and the default when the file is absent. The design specifies an undefined result for an absent file.
- Decision — Accept the implementation's choice to surface those other errors. Require evidence for the two specified configuration scenarios and the cleanup cases named in the checklist. The approved definition gives no outcome for the other file errors.
- Alternatives — Apply the default to every configuration failure, or derive mandatory error tests from the implementor's error handling.
- Rationale — The default has an explicit absence condition. The approved scenarios supply no expected exit status, diagnostic, or fallback for other failures.
- What breaks if wrong — A required fallback, diagnostic, or exit status could go unverified, or acceptance could be made contingent on behavior the definition never approved.

## DECIDE-4: Apply the test plan's unit coverage language to its CLI scenarios

- Step — Audit add-greeting-config.
- Question — Does the coverage strategy require a separate test file for readGreeting in addition to INT-001?
- Requirement — The test plan delegates unit-test requirements to the specification, lists the two CLI scenarios under INT-001, and specifies assertions for their stdout and exit code. The design specifies the loader's return values.
- Decision — Inspect the loader contract directly and apply the named integration checks to the specified CLI behavior. The specification defines no separate loader-level test requirement.
- Alternatives — Require additional direct loader tests for both design branches as an acceptance condition.
- Rationale — The two scenarios specify CLI invocations and observable results. INT-001 is the named execution boundary for those scenarios.
- What breaks if wrong — The loader's standalone contract would lack independent passing test evidence, including its exact undefined return on absence.

## DECIDE-5: Reject non-regular greeting configuration without blocking

- Step — Before-PR review fix for REVIEW-1.
- Question — How should the loader handle paths that resolve to pipes or other non-regular files?
- Requirement — The approved design reads an optional JSON file from the current directory.
- Decision — Open without blocking, check the opened descriptor, and read only regular files. Preserve symlinks to regular files.
- Alternatives — Check the path before opening, or read all filesystem entry types.
- Rationale — Checking the descriptor avoids a race between the type check and open. Nonblocking open handles a pipe with no writer. Direct and symlinked pipes passed the regression test in `evidence/review-fix-config.log`.
- What breaks if wrong — A caller intentionally using a pipe or device as a JSON source now gets a configuration error instead of streaming a greeting.

## DECIDE-6: Identify malformed greeting configuration by path

- Step — Before-PR review fix for REVIEW-3.
- Question — What diagnostic should a parse failure provide?
- Requirement — The approved design parses the configuration as JSON and leaves malformed input behavior unspecified.
- Decision — Report a SyntaxError containing the configuration path and keep the original parser error as its cause.
- Alternatives — Propagate the parser error alone, or replace it without preserving the cause.
- Rationale — The path identifies the file in logs from multiple working directories, and the cause retains parser details. The path assertion passed in `evidence/review-fix-config.log`.
- What breaks if wrong — A caller matching the exact previous top-level parser message would have to read the cause instead.

## DECIDE-7: Round 1 acceptance verdict is missing

- Step — Acceptance fix, round 1.
- Finding — `acceptance-findings.md` reports no clear defects or impediments at `592037e89e6bad648514bb0d843d81fb7737d313`. `ci/round-1.md` reports a passing check at the same revision and no merge conflict. The required `acceptance-round-status.txt` is absent.
- Requirement — The acceptance handoff instructions assign the final verdict to the independent tester after CI.
- Decision — Return the missing verdict to the independent acceptance handoff step. There is no confirmed product or CI defect to fix. The tester can determine the verdict for the same head using the existing round and CI results.
- Alternatives — Infer readiness from the findings and CI reports, or run the product checks again.
- Rationale — A defect-free findings report and passing CI do not establish that the tester issued a verdict. No feature changed, so no feature retest is needed.
- What breaks if wrong — Treating the round as ready without its verdict could advance an incomplete handoff. Repeating the product checks alone would leave the verdict missing.

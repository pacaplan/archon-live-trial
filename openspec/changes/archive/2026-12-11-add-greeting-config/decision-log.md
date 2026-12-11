## DECIDE-1: Config values outside the approved string format

- Step — Implementation.
- Question — What should happen if greet.json parses successfully but does not supply a string greeting?
- Requirement — The new spec applies a string greeting from the current directory. The design returns undefined when the file is absent.
- Decision — Reject existing files with a missing or non-string greeting. Use any string verbatim, including an empty string, and ignore additional fields.
- Alternatives — Treat invalid values as though the file were absent, or coerce non-string values into strings.
- Rationale — The approved definition reserves the default path for absence and makes the string the greeting itself. Rejecting invalid values surfaces a config mistake without extending the config schema.
- What breaks if wrong — Existing invalid files would cause a nonzero exit in a deployment that expects to keep using Hello.
- Saved output — `evidence/config-decision-context.md`.

## DECIDE-2: Config read and parse failures

- Step — Implementation.
- Question — Which filesystem and JSON errors should trigger a default greeting?
- Requirement — The default path applies when greet.json does not exist. The design calls for a synchronous read and JSON parsing.
- Decision — Treat ENOENT from the read as absence. Let other read errors and JSON syntax errors propagate through the CLI.
- Alternatives — Fall back for all read or parse failures, or add a custom CLI error protocol.
- Rationale — Handling only absence preserves the default path while exposing broken configuration. The approved definition supplies no diagnostic or exit-code contract for other failures.
- What breaks if wrong — An unreadable or malformed config stops the CLI in a deployment that expects a greeting anyway.
- Saved output — `evidence/config-decision-context.md`.

### Audit verification

`evidence/audit-targeted-bun-test.log` verifies both config decisions through the CLI. Checklist row CHECK-3 names the tests for malformed JSON and a non-ENOENT read error. CHECK-4 names the tests for a missing or non-string greeting and a null config.

## DECIDE-3: Document the existing config failure behavior

- Step — Review round 2, applying the selected round-one answer on config errors.
- Decision — Added the approved failure requirements to the canonical greeting config spec. Malformed JSON, a missing or non-string greeting, and read failures other than file absence produce a nonzero exit, empty stdout, and a diagnostic on stderr. Malformed JSON diagnostics identify the config file path.
- Rationale — The reviewed implementation and checks establish these outcomes. The contract leaves the exact diagnostic wording and nonzero exit code flexible so callers can rely on the failure without depending on Bun's error formatting.
- Evidence — CHECK-3 and CHECK-4 link the existing verification logs. The recheck unit log covers the parse diagnostic's file path.

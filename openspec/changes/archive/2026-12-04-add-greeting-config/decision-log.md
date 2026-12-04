## DECIDE-1: Implement add-greeting-config — default and configured greeting

- Step — Implement the CLI and config reader.
- Question — Does the existing greeting specification still require “Hello” when a valid configuration supplies a greeting?
- Requirement — The approved change requires the configured string when present and “Hello” when the file is absent. The existing greeting specification describes “Hello” for the first argument.
- Decision — Apply the configured greeting in the condition defined by the change. Keep the existing default when the file is absent and keep the existing usage handling before config loading.
- Alternatives — Always print “Hello” under the existing wording, or apply the new config reader before the usage check.
- Rationale — The approved change defines the more specific greeting behavior, and the existing name requirement still applies. See `evidence/approved-greeting-requirements.log`.
- What breaks if wrong — A valid config would be ignored, or a config error could mask the existing missing-name usage message.

## DECIDE-2: Implement add-greeting-config — unusable config

- Step — Implement the config reader.
- Question — What happens when the file exists but is unreadable, malformed, or lacks a string greeting?
- Requirement — The approved spec guarantees a configured string and a default when the file does not exist. The design returns `undefined` for a missing file.
- Decision — Return `undefined` for `ENOENT`. Propagate other read errors and JSON parse errors. Reject a parsed configuration without a string greeting, while allowing all strings including an empty one.
- Alternatives — Silently use “Hello” on unusable config, or coerce non-string values into greetings.
- Rationale — This confines the fallback to the condition named in the design and avoids silently ignoring a config that exists. See `evidence/approved-greeting-requirements.log`.
- What breaks if wrong — Existing invalid config could exit with an error where someone expects a default, or a configuration error could be hidden if fallback were too broad.

- Settled in review round 1 — Keep exit 1 for unusable config. Print one error message on stderr without a stack trace and cover it in a CLI integration test.

## DECIDE-3: Audit add-greeting-config — unusable config behavior and its coverage

- Step — Audit of the implementor's work (inspection only).
- Question — Is it acceptable that an unreadable or malformed `greet.json`, or one without a string `greeting`, raises an error, with no checklist row or test for it?
- Requirement — The specs cover only a file with a string `greeting` and a missing file. The design returns `undefined` for a missing file. The definition describes no error case.
- Decision — Accept the implementor's behavior and raise no finding. No test is required for a case the definition does not describe.
- Alternatives — Require a fallback to "Hello" for unusable config, or require tests that fix the error behavior.
- Rationale — A fallback would extend the default beyond the missing-file condition in the spec and design. Tests or a defined error message would add requirements that were not approved.
- What breaks if wrong — Users with an unusable `greet.json` get an uncaught error instead of a greeting, and no test would catch a later change to that behavior.

## DECIDE-4: Audit add-greeting-config — overlap with the existing greeting spec

- Step — Audit of the implementor's work (inspection only).
- Question — The existing "Greet by name" requirement says the CLI prints `Hello, <name>!`, while the change prints a configured greeting and lists no modified capabilities. Which governs?
- Requirement — `openspec/specs/greeting/spec.md` "Greet by name"; change spec "Greeting comes from greet.json"; proposal "What Changes".
- Decision — The change's more specific requirement governs when `greet.json` supplies a string greeting. The implementation complies. The main spec is left unedited.
- Alternatives — Treat the conflict as blocking, or require a MODIFIED delta for the `greeting` capability.
- Rationale — The proposal explicitly says the configured greeting replaces "Hello", so the intended behavior is unambiguous. Editing the approved definition is outside this audit.
- What breaks if wrong — After archiving, the main specs would state "Hello" unconditionally alongside the configurable greeting, which could mislead later work.

- Settled in review round 1 — Qualify the existing greeting requirement so Hello applies when the file is absent, and document the greeting-config capability’s purpose.

## DECIDE-5: Acceptance round 1 — invalid greeting CLI diagnostic

- Step — Explore invalid configuration through the actual CLI.
- Question — What user-facing behavior is required when `greet.json` exists but its `greeting` field is not a string?
- Requirement — The approved change specifies valid string greetings and the default only when the file is absent; it does not specify invalid-config behavior.
- Reading tested — `{"greeting":42}` in the CLI's current working directory.
- Alternatives — Continue to fail with a path-specific diagnostic and runtime stack trace, or define a more user-oriented error/fallback contract.
- Rationale — Actual CLI output at `acceptance-commands/round-1/error-invalid.txt` confirms exit 1, a diagnostic naming the file, and a stack trace. No approved requirement makes either presentation correct.
- What breaks if wrong — Callers may depend on a fallback or stable concise diagnostic, while scripts currently receive exit 1 and runtime-formatted output.

## DECIDE-6: Review round 2 — one-line diagnostic at the CLI boundary

- Question — Where should config errors become single-line diagnostics, and how should line breaks within an error message be handled?
- Requirement — The reviewer selected a single error line and exit 1 for unusable config. The existing usage handling precedes config loading.
- Decision — Render errors from config loading at the CLI boundary, preserving the file path and message. Escape embedded carriage returns and newlines as literal sequences. Retain error causes for callers of the config reader.
- Alternatives — Flatten messages in the reader or print error text verbatim.
- Rationale — The output requirement applies to the command. A line break in a working-directory name can otherwise split the diagnostic across stderr lines.
- What breaks if wrong — A CLI caller expecting the path as literal multiline text receives an escaped path. A caller of the reader still receives the original error.
- Evidence — `evidence/round-2-CHECK-4.log` and `evidence/round-2-config-unit.log`.

## DECIDE-1: Implementation — Configurations without a string greeting

- **Step** — Implement the config reader.
- **Question** — What should happen when valid JSON has no string greeting?
- **Requirement** — The custom greeting applies to a string `greeting` field. The design uses `undefined` to signal that the formatter should use its default.
- **Decision** — Return `undefined` for valid JSON with a missing or non-string greeting. Use all supplied strings verbatim, including the empty string.
- **Alternatives** — Reject valid JSON with no string greeting, or convert other JSON values to strings.
- **Rationale** — A document without a string greeting supplies no replacement. Coercion could print unintended values, and rejecting otherwise valid JSON would add an error policy outside the approved scenarios.
- **What breaks if wrong** — A user expecting strict validation would see the default greeting when a field is missing or mistyped. The approved custom and missing-file scenarios would still work.
- **Verification** — `evidence/CHECK-4.log` covers the empty string, and `evidence/config-edge-cases.log` covers missing and non-string fields.

## DECIDE-2: Implementation — Config file read and parse errors

- **Step** — Implement the config reader.
- **Question** — Which errors should trigger the missing-file fallback?
- **Requirement** — An absent `greet.json` yields `undefined`. The design reads and parses the file synchronously.
- **Decision** — Treat a read error with code `ENOENT` as absence and propagate other read errors and JSON syntax errors.
- **Alternatives** — Treat every read or parse error as absence, or add a custom CLI diagnostic for invalid or unreadable configs.
- **Rationale** — The fallback is specified for absence. Propagating errors keeps a broken config visible without adding a user-facing diagnostic contract.
- **What breaks if wrong** — A caller expecting fallback for a broken config would instead see the process fail.
- **Verification** — `evidence/CHECK-4.log` covers a missing file, and `evidence/config-edge-cases.log` covers malformed JSON and a non-ENOENT read error.

## DECIDE-3: Audit: base greeting requirement and greet.json

- **Step**: Audit of the completed `add-greeting-config` implementation.
- **Question**: The base spec `openspec/specs/greeting/spec.md`, "Greet by name", requires `Hello, <name>!` with no condition, but this change requires the configured word. Which governs when `greet.json` has a string `greeting`?
- **Requirement**: `greeting-config`, "Greeting comes from greet.json". The proposal says this field replaces "Hello" and lists no modified capabilities.
- **Decision**: The approved change governs when `greet.json` has a string `greeting`. "Greet by name" still describes the output without the file. The implementation complies. No spec file was edited.
- **Alternatives**: Treat the conflict as blocking, or keep `Hello` despite the config, which would defeat the change.
- **Rationale**: The proposal and the new requirement state the intended override explicitly, so a compliant implementation needs no new requirement from the user.
- **What breaks if wrong**: If the base requirement were meant to stay unconditional, custom greetings would violate it. As written, syncing or archiving the change would leave the two main specs in tension, because the delta does not modify "Greet by name".

## DECIDE-4: Acceptance — override precedence across greeting specs — round 0
- **Step** — Coverage floor and configured greeting interaction.
- **Question** — Does the new configured greeting override the unchanged base requirement's unconditional `Hello` wording?
- **Requirement** — The approved change says a string greeting in greet.json yields `<greeting>, <name>!`; the base greeting spec still says `Hello, <name>!` without a condition.
- **Reading tested** — The approved change takes precedence when a string is configured; `Hello` remains the fallback without the config.
- **Alternatives** — Treat the base wording as unconditional, or revise/clarify the base requirement when syncing the new capability.
- **Rationale** — The proposal states that the config field replaces `Hello`, and the observed CLI output in `acceptance-commands/round-0/custom-greeting.txt` confirms that reading.
- **What breaks if wrong** — A reader applying the base wording unconditionally expects `Hello, Ada!` for the configured case, while the new requirement expects the custom greeting. The approved artifacts retain this tension; human review should decide how to reconcile the specs.

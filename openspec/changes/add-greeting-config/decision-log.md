## DECIDE-1: Apply the new greeting requirement alongside the existing CLI requirements

- **Step** — Implement the CLI integration.
- **Question** — How does the configured greeting coexist with the existing greeting and usage requirements?
- **Requirement** — The existing specification describes the Hello greeting and the missing-name usage error. The approved change specifies the output for a string greeting in the current directory and preserves Hello when the file is absent.
- **Decision** — Apply the configured greeting to named invocations when a string override is present. Keep the missing-name check before any config read and keep the original default.
- **Alternatives** — Always emit Hello to follow the old wording literally, or read configuration before validating the name.
- **Rationale** — The approved change explicitly supplies the more specific rule for named invocations, and the existing early exit already satisfies the usage requirement. See `evidence/definition-and-existing-cli.txt`.
- **Impact if wrong** — Users could receive different greeting text or could see a configuration failure in place of the existing usage message.

## DECIDE-2: Handle inputs outside the two specified configuration scenarios

- **Step** — Implement the synchronous config reader.
- **Question** — What should happen for an absent or non-string field, invalid JSON, and file read failures?
- **Requirement** — A string greeting overrides Hello, a missing file returns undefined, and other config fields are out of scope.
- **Decision** — A parsed value with no string greeting provides no override. All strings, including the empty string, are applied verbatim. Only ENOENT from the read is treated as an absent file. JSON parse failures and other read failures propagate.
- **Alternatives** — Reject parsed values without a string field, coerce non-string values, or silently use Hello for any read or parse failure.
- **Rationale** — The string condition identifies eligible overrides. The design identifies absence as the recoverable read condition. Propagating other failures keeps a broken config from being silently treated as absent. See `evidence/definition-and-existing-cli.txt`.
- **Impact if wrong** — A configuration with an unsupported field value could default when an error was expected, or an invocation could fail for malformed or unreadable configuration where fallback was expected.

## DECIDE-3: Acceptance round 1 — malformed-config CLI behavior

- **Question** — What should a user see when `greet.json` exists but contains invalid JSON?
- **Requirement** — The approved specification defines a string greeting and the absent-file default; it does not define malformed JSON behavior.
- **Reading tested** — Running the CLI with `greet.json` containing `{` throws an uncaught `SyntaxError`, prints Bun's stack trace to stderr, and exits nonzero. Evidence: `acceptance-commands/round-1/explore-malformed-cli.txt`.
- **Alternatives** — Continue to fail visibly with a concise diagnostic, fall back to `Hello`, or report a user-facing config error.
- **Rationale** — The result is observable but the approved artifacts provide no oracle for the desired failure contract. Preserve this as a human decision; no defect is asserted.
- **What breaks if wrong** — Users may receive a runtime stack trace where they expect a friendly diagnostic or fallback, or may miss an invalid configuration if fallback is chosen.

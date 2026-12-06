## DECIDE-1: Config precedence and CLI argument validation

- Step — Implement the CLI entry point.
- Question — Where should the CLI read config given the existing greeting and required-name behavior?
- Requirement — The approved change uses the configured string for named invocations and defaults to Hello when the file is absent. The existing greeting spec requires a usage error for invocations without a name.
- Decision — Keep the existing name check before reading config and apply the configured greeting to named invocations.
- Alternatives — Read config before checking the name, or apply the existing Hello example to every named invocation even when a config exists.
- Rationale — Validating the name first preserves the usage error independently of config. The approved change explicitly defines custom output for named invocations with valid config.
- What breaks if wrong — A config error could replace the usage message, or a valid custom greeting could be ignored.
- Saved evidence — `evidence/decision-basis.txt`.

## DECIDE-2: Invalid or unreadable greeting config

- Step — Implement the config reader.
- Question — How should the reader handle malformed JSON, missing or non-string greeting fields, and read errors other than a missing file?
- Requirement — The approved design returns the greeting field for a valid config and uses undefined for a missing file. The spec accepts a string greeting and leaves invalid or unreadable files unspecified.
- Decision — Treat ENOENT as the missing-file case. Propagate other read errors and JSON parse errors. Reject a missing or non-string greeting with a type error. Accept every string, including the empty string.
- Alternatives — Fall back to Hello for invalid or unreadable config, or coerce non-string values into strings.
- Rationale — The only specified fallback is for a missing file, and only strings are specified as valid greetings.
- What breaks if wrong — Users expecting a fallback could see an error for an existing invalid config and would need to correct it.
- Saved evidence — `evidence/decision-basis.txt`.

## DECIDE-3: Config failure diagnostics

- Step — Resolve before-PR finding REVIEW-1.
- Question — How should the CLI present an invalid or unreadable configuration?
- Requirement — Keep the approved configured-greeting and missing-file behavior. The approved definition leaves diagnostics for invalid files unspecified.
- Decision — Print a config-specific message with the path to stderr and exit 1. Preserve the name check before config lookup and retain underlying read and parse errors as causes.
- Alternatives — Let runtime exceptions print stack traces, or route config errors through the usage message.
- Rationale — The config path identifies the file that needs attention, and the usage message addresses missing arguments.
- What breaks if wrong — An automation script that matches the previous runtime exception text on stderr would need to update its match. The command still fails for invalid config.
- Saved evidence — `evidence/REVIEW-1-config-unit.log` covers the config diagnostics. The CLI exit handling was reviewed in code. This review round permits only unit tests.

## DECIDE-4: Underlying config error details

- Step — Resolve before-PR finding REVIEW-2.
- Question — Where should the read or parse failure reason be included?
- Requirement — Preserve the approved greeting and missing-config behavior. The approved definition leaves diagnostic text unspecified.
- Decision — Include the native error message in the config reader's path-specific message and keep the original error as its cause.
- Alternatives — Format the cause in the CLI catch block, or translate filesystem errors into a fixed set of messages.
- Rationale — The config reader has the path and operation context. The CLI can print the resulting message directly, and the native diagnostic distinguishes permissions, a directory at the config path, and malformed JSON.
- What breaks if wrong — Scripts matching the earlier exact stderr text may need to update their match. Native diagnostic wording can vary by runtime and platform.
- Saved evidence — `evidence/REVIEW-2-config-unit.log`.

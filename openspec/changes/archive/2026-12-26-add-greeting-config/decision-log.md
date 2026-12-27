## DECIDE-1: Handling valid JSON without a string greeting

- Step: Implement the config reader.
- Question: What should happen when the file contains valid JSON but supplies no string greeting?
- Requirement: A string greeting replaces Hello. The approved definition specifies Hello when the file is absent and does not define the outcome for valid JSON without a string greeting.
- Decision: Return undefined so the caller uses Hello. An empty string is a supplied greeting and is used verbatim.
- Alternatives: Reject a missing or non-string field, or coerce its value to a string.
- Rationale: The file is optional, and absent or non-string values cannot supply the configured greeting. Coercion would accept values outside the specified type. See the [config fallback tests](../../../../src/config.test.ts#L17).
- What breaks if this is wrong: Teams expecting validation errors would see a successful default greeting instead.

## DECIDE-2: Handling config parse and read errors

- Step: Implement the config reader.
- Question: Should malformed JSON or a filesystem read error fall back to Hello?
- Requirement: The approved design specifies undefined when the file does not exist. It does not specify an outcome for malformed JSON or other read failures.
- Decision: Treat ENOENT as the missing-file case. Propagate syntax errors and other filesystem errors.
- Alternatives: Treat all config failures as absence, or define custom CLI diagnostics.
- Rationale: Keeping the original error visible distinguishes a broken config from an optional file that was never supplied. See the [config parse and read error tests](../../../../src/config.test.ts#L26).
- What breaks if this is wrong: Teams expecting the CLI to keep printing Hello after a config error would get a failing invocation.

## DECIDE-3: Custom greeting versus the baseline "Greet by name" requirement

- Step: Audit of the implementation against the approved definition.
- Question: The baseline spec says the CLI prints `Hello, <name>!` for a given name. The change prints `<greeting>, <name>!` when `greet.json` supplies one. Which governs?
- Requirement: `openspec/specs/greeting/spec.md`, "Greet by name"; change spec, "Greeting comes from greet.json". The proposal lists no modified capabilities.
- Decision: The approved change governs when `greet.json` has a string `greeting`; the baseline output applies when the file is absent. The implementation is compliant, and neither the code nor the approved definition is changed.
- Alternatives: Keep printing Hello regardless of the file, which would defeat the change; or add a MODIFIED delta for "Greet by name", which changes the approved definition and needs the user's decision.
- Rationale: The proposal states that the `greeting` field replaces "Hello", so the intended precedence is unambiguous.
- What breaks if this is wrong: Anything relying on the CLI always printing Hello sees a different word in a directory with a `greet.json`. After archiving, the baseline `greeting` spec still reads as unconditional beside `greeting-config`.

- Review outcome: The reviewer chose to reconcile the specs. The baseline requirement now limits Hello to an absent file or valid JSON without a string greeting. The greeting-config spec now explains how teams configure the greeting in its Purpose section.

## DECIDE-4: One-line CLI diagnostics for a broken config

- Step: Apply the first review page's feedback.
- Requirement: The reviewer chose to keep failing with a short message that names the config file.
- Decision: Print the config reader's path-specific message on standard error and exit 1. Use different messages for read errors and malformed JSON. Escape line breaks in the message so a path containing a line break still fits on one line. Preserve the original errors as causes for callers of the reader.
- Rationale: The caller can identify the file and distinguish a read error from a syntax error in one line. See the [CLI diagnostic tests](../../../../src/cli.test.ts#L37).
- Risk: A script that parsed the previous runtime crash report loses the stack or underlying system error on standard error. The nonzero exit status is preserved.

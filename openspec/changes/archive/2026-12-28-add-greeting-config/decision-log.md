## DECIDE-1: Unspecified greet.json contents

- Step: implement
- Question: What happens when `greet.json` exists but has no string `greeting` field, is not valid JSON, or cannot be read?
- Requirement: "Greeting comes from greet.json" covers only a string `greeting` field; "Default greeting without the file" covers only a missing file.
- Decision: Valid JSON without a string `greeting` prints the default "Hello". Invalid JSON and read errors other than a missing file are not caught, so the CLI fails.
- Alternatives: fail on a missing or non-string field; print a non-string value as is; fall back to "Hello" on every error.
- Rationale: A non-string value is not a greeting word, while silently ignoring a broken or unreadable file would hide a user's mistake. Saved output: `evidence/check-4.log`.
- What breaks if it is wrong: a user with a misspelled field gets "Hello" with no warning, or a user expecting a fallback gets a failure on a broken file.

## DECIDE-2: Audit: accept the handling of unspecified greet.json contents

- Step: audit of add-greeting-config
- Question: Is it compliant that valid JSON without a string `greeting` prints "Hello", while invalid JSON or an unreadable file makes the CLI fail?
- Requirement: "Greeting comes from greet.json" and "Default greeting without the file" specify neither case. The design says `readGreeting` returns the `greeting` field, or `undefined` when the file does not exist.
- Decision: Accept it. It contradicts no approved requirement, so it is not a finding.
- Alternatives: require a failure for a missing or non-string field; require a "Hello" fallback for broken or unreadable files.
- Rationale: The default is used when there is no greeting word to apply, and a broken or unreadable file stays visible to the user. `src/config.test.ts` covers these cases at the `readGreeting` level.
- What breaks if it is wrong: a misspelled field is silently ignored, or a broken `greet.json` stops a CLI that the user expected to fall back to "Hello".

## DECIDE-3: Audit: greet.json overrides the existing "Greet by name" requirement

- Step: audit of add-greeting-config
- Question: `openspec/specs/greeting/spec.md`, "Greet by name", says the CLI prints `Hello, <name>!`. Does that conflict with a custom greeting?
- Requirement: "Greet by name" (existing spec) and "Greeting comes from greet.json" (this change). The proposal lists no modified capabilities.
- Decision: The change's requirement governs when `greet.json` has a string `greeting`; "Greet by name" applies otherwise. The implementation is compliant. No approved artifact is changed.
- Alternatives: report the implementation as breaking "Greet by name"; edit the existing requirement, which needs the user's decision.
- Rationale: Replacing "Hello" is the stated purpose of the approved change.
- What breaks if it is wrong: after archiving, the main specs still state "Hello" without the `greet.json` exception, so a later reader could treat the custom greeting as a defect.

## DECIDE-4: Byte order mark in greet.json

- Step: review fix (REVIEW-1)
- Question: Should a `greet.json` saved with a UTF-8 byte order mark be read?
- Requirement: "Greeting comes from greet.json".
- Decision: Strip one leading byte order mark before parsing.
- Alternatives: decline, leaving such a file to fail as invalid JSON.
- Rationale: The file holds a valid string `greeting` and looks correct in an editor. Saved output: `evidence/check-4.log`.
- What breaks if it is wrong: a file with a byte order mark is accepted where a failure was wanted.

## DECIDE-5: Malformed or unreadable greet.json reaches the user as an uncaught error

- Step: acceptance, exploration step 2
- Round: 1
- Question: When `greet.json` is not valid JSON, or cannot be read as a file (for example, a directory), should the CLI print its own message, or let the runtime print an uncaught error and stack trace?
- Requirement: Neither "Greeting comes from greet.json" nor "Default greeting without the file" covers this case. "Name is required" covers only the missing name.
- Reading tested: the real CLI process, not `readGreeting` alone. Truncated JSON: stdout empty, stderr an uncaught `SyntaxError` with source lines from `src/config.ts`, exit 1 (`acceptance-commands/round-1/error-malformed-json.txt`). `greet.json` as a directory: uncaught `EISDIR`, exit 1 (`error-directory-config.txt`). With no name, the usage line still wins (`error-malformed-no-name.txt`).
- Alternatives: catch the error and print one line to stderr with exit 1; fall back to "Hello" with a warning; fall back silently.
- Rationale: The earlier audit accepted failing over falling back. This entry asks a separate question, how the failure is presented, which the approved artifacts do not state. It is not decided here.
- What breaks if it is wrong: a user with a JSON typo sees an internal stack trace rather than a message that names `greet.json`.

## DECIDE-6: A dangling greet.json symlink counts as no file

- Step: acceptance, exploration step 2
- Round: 1
- Question: Does a `greet.json` that is a symlink to a missing file "not exist"?
- Requirement: "Default greeting without the file": "When `greet.json` does not exist".
- Reading tested: the CLI prints "Hello, Ada!" with exit 0 (`acceptance-commands/round-1/error-dangling-symlink.txt`). `readGreeting` maps any ENOENT to `undefined`, and a dangling link raises ENOENT.
- Alternatives: treat the dangling link as an unreadable file and fail, as with other read errors.
- Rationale: The spec does not say how links count. The current code reads them as absent, which is the reading tested, not a decision.
- What breaks if it is wrong: a team that links `greet.json` to a shared file that has moved gets "Hello" with no warning.

## DECIDE-7: An empty greeting string prints a bare comma

- Step: acceptance, exploration step 3
- Round: 1
- Question: Is `{"greeting": ""}` a string `greeting` field, so the CLI prints `, Ada!`, or should an empty string count as no greeting and print "Hello"?
- Requirement: "Greeting comes from greet.json": with a string `greeting` field, the CLI prints `<greeting>, <name>!`.
- Reading tested: the literal spec gives `, Ada!` with exit 0 (`acceptance-commands/round-1/shape-empty-greeting.txt`). The default parameter in `greet` applies only to `undefined`, so the empty string passes through.
- Alternatives: treat an empty string as no greeting and print "Hello"; reject it with an error.
- Rationale: Not decided. The spec's wording covers the case, and the output is what the spec literally says.
- What breaks if it is wrong: a user who clears the field gets `, Ada!`.

## DECIDE-8: Which text encodings greet.json may use

- Step: acceptance, exploration step 3
- Round: 1
- Question: Which encodings should `greet.json` accept? The code reads the file as UTF-8 and strips a UTF-8 byte order mark only. A UTF-16LE file with a byte order mark crashes like malformed JSON.
- Requirement: The design says `node:fs`, parsed as JSON, and names no encoding. REVIEW-1 covers only the UTF-8 byte order mark.
- Reading tested: `acceptance-commands/round-1/shape-utf16-bom.txt` shows an uncaught `SyntaxError` with exit 1. `shape-utf8-bom.txt` shows the UTF-8 byte order mark accepted.
- Alternatives: decode UTF-16 when a byte order mark says so; reject non-UTF-8 input with a clear message; state UTF-8 as the supported encoding.
- Rationale: Not decided. JSON exchanged between systems is specified as UTF-8 (RFC 8259, section 8.1), which supports UTF-8 only, but the approved artifacts do not say so.
- What breaks if it is wrong: a `greet.json` saved as UTF-16 by an editor or shell crashes the CLI, even though it looks correct to the user.

## DECIDE-1: implement: greet.json without a usable greeting

- Question: What does the CLI do when `greet.json` exists but has no string `greeting`, or cannot be read or parsed?
- Requirement: specs/greeting-config/spec.md covers only a string `greeting` and a missing file; design.md has `readGreeting` return the `greeting` field, or `undefined` without the file.
- Decision: Valid JSON without a string `greeting` prints `Hello`. Invalid JSON and read errors other than a missing file are not caught, so the CLI exits non-zero. The name check still runs first.
- Alternatives: Print a non-string value as is; fail with a custom message; fall back to `Hello` on any error.
- Rationale: The spec replaces `Hello` only for a string field, and silently ignoring a broken file would hide a mistake. Covered by `src/config.test.ts` (evidence/broader-run.log).
- If wrong: Users with a malformed config see a stack trace instead of a greeting or a friendly message, or a mistyped field is silently ignored.

## DECIDE-2: implement: main greeting spec still says Hello

- Question: `openspec/specs/greeting/spec.md`, "Greet by name", says the CLI SHALL print `Hello, <name>!`, which a custom greeting contradicts. Which holds?
- Requirement: The approved change's "Greeting comes from greet.json"; its proposal lists no modified capabilities.
- Decision: Build the approved change. Leave both specs unedited. Proposed exception for the user: narrow "Greet by name" to the case without a configured greeting.
- Alternatives: Edit the main spec or add a MODIFIED delta now.
- Rationale: The new requirement is explicit, and changing approved requirements needs the user.
- If wrong: After archiving, the two specs contradict each other until "Greet by name" is amended.

## DECIDE-3: audit: are the implementor's two recorded choices valid?

- Step: audit of add-greeting-config.
- Question: Do the choices in the two "implement" entries above (a `greet.json` without a string `greeting` prints `Hello`, broken or unreadable files exit non-zero; the main spec's "Greet by name" is left unedited) weaken or reinterpret a requirement?
- Requirement: specs/greeting-config/spec.md, both requirements; design.md, `readGreeting`; proposal.md, "Modified Capabilities: None"; openspec/specs/greeting/spec.md, "Greet by name".
- Decision: Both stand; neither is an audit finding. The approved change governs the configured-greeting case. The amendment to "Greet by name" proposed above still needs the user's decision.
- Alternatives: Report a non-string `greeting` as departing from design.md's "returns the `greeting` field"; report the unedited main spec as a finding and require a MODIFIED delta.
- Rationale: The spec replaces `Hello` only for a string field and says nothing about broken files. Editing approved requirements is not the implementor's or the auditor's call.
- If wrong: A non-string `greeting` is ignored where the user expected it printed, or the main and change specs still contradict each other after archiving.
## DECIDE-4: review-fix: byte-order mark and parse error message

- Question: Should a `greet.json` saved with a UTF-8 byte-order mark be read, and what should an invalid one report (REVIEW-1, REVIEW-2)?
- Requirement: specs/greeting-config/spec.md, "Greeting comes from greet.json"; the spec says nothing about invalid files.
- Decision: Strip a leading byte-order mark before parsing. Invalid JSON still throws `SyntaxError`, with the file's path in the message and the original error as its cause.
- Alternatives: Leave both as they were; fall back to `Hello` on a parse error.
- Rationale: A file with a mark is otherwise valid, and the path tells the user which file to fix. Covered by `src/config.test.ts` (evidence/review-fix-config.log).
- If wrong: Code matching the old parse message would no longer match it exactly.

## DECIDE-5: acceptance round 1: empty greeting string

- Step and round: acceptance, round 1, step 1 (data shapes).
- Question: Should `{"greeting": ""}` print `, Ada!` or fall back to `Hello`?
- Requirement: specs/greeting-config/spec.md, "Greeting comes from greet.json": "has a string `greeting` field" prints `<greeting>, <name>!`. The spec is silent on blank strings.
- Reading tested: the literal reading. The CLI prints `, Zoë!`, exit 0 (evidence: `acceptance-commands/round-1/step1-data-shapes.txt`, lines 13-17).
- Alternatives: treat a blank greeting as absent and print `Hello`; reject it with a message.
- Rationale: No decision is made here. The literal spec allows the observed output; a user may consider it broken.
- What breaks if wrong: A team that sets `""` gets `, Ada!` with no warning.

## DECIDE-6: acceptance round 1: non-string greeting values fall back silently

- Step and round: acceptance, round 1, step 1 (data shapes).
- Question: Should `null`, a number, or an array in the `greeting` field print `Hello` silently, or be reported to the user?
- Requirement: specs/greeting-config/spec.md, "Greeting comes from greet.json" (string field only) and "Default greeting without the file". This case is unspecified. Implementor's decision "greet.json without a usable greeting" is the current reading.
- Reading tested: as implemented. `{"greeting": null}`, `{"greeting": 1}`, `{"greeting": ["Hi"]}`, and a top-level JSON string all print `Hello, Zoë!`, exit 0 (evidence: `acceptance-commands/round-1/step1-data-shapes.txt`, lines 1-12 and 24-33). This confirms the implementor's choice; it does not settle it.
- Alternatives: print a warning on stderr; fail with a message; print the value as is.
- Rationale: Left to the user. Unchanged from the implementor's entry; this round adds observed evidence.
- What breaks if wrong: A mistyped or wrongly quoted value is silently ignored, and the output looks like the default.

## DECIDE-7: acceptance round 1: error output for a broken greet.json

- Step and round: acceptance, round 1, step 2 (error surface).
- Question: Is an uncaught stack trace with a `SyntaxError` (exit 1) the intended output for a malformed greet.json, and should a directory or unreadable `greet.json` name the file?
- Requirement: specs/greeting-config/spec.md is silent on invalid files. The review-fix decision ("byte-order mark and parse error message") names the file on parse errors only; read errors are rethrown unchanged.
- Reading tested: as implemented.
  - Malformed `{"greeting": "Hi",}`: exit 1; Bun prints a stack trace with source excerpts and the message `SyntaxError: invalid JSON in <path>/greet.json: JSON Parse error: Property name must be a string literal` (evidence: `acceptance-commands/round-1/step2-error-surface.txt`, lines 1-25).
  - `greet.json` as a directory: exit 1; the message is `EISDIR: illegal operation on a directory, read` with no path (same file, lines 26-43).
  - No name with a malformed file: `usage: greet <name>`, exit 1; the config is not read (same file, lines 44-46).
- Alternatives: a short one-line message naming the file for all read and parse errors; fall back to `Hello` with a warning.
- Rationale: Left to the user. The implementor's choice is a stated decision, and this round observed it. Whether the stack trace and the path-less EISDIR message are acceptable is a UX decision.
- What breaks if wrong: A user with a typo sees a source-level stack trace instead of which file to fix; a directory-named or unreadable `greet.json` reports no path.

## DECIDE-8: acceptance round 1: main spec "Greet by name" still conflicts (carried forward)

- Step and round: acceptance, round 1, floor F1 and step 3.
- Question: Which spec governs when greet.json sets a word? This is the implementor's open question, not decided here.
- Requirement: `openspec/specs/greeting/spec.md`, "Greet by name" (line 11): "The CLI SHALL print `Hello, <name>!` for the name given as its first argument." The change spec "Greeting comes from greet.json" requires `<greeting>, <name>!` when a string is set.
- Reading tested: the change spec governs. With greet.json set to `Hi`, the CLI prints `Hi, Ada!` (evidence: `acceptance-commands/round-1/floor-f1-custom-greeting.txt`), which contradicts the main spec line as written.
- Alternatives: amend "Greet by name" to cover only the no-config case, as the implementor proposed; or a MODIFIED delta.
- Rationale: Still the user's call. Nothing in this round changes it.
- What breaks if wrong: After archiving, the main and change specs contradict each other for every configured greeting.

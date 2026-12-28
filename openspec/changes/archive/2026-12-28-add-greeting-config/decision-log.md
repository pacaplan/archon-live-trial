## DECIDE-1: implement: greet.json without a string `greeting`

- Question: what does the CLI print when `greet.json` parses but has no `greeting` field, or a non-string one?
- Requirement: "Greeting comes from greet.json" covers only a string `greeting` field.
- Decision: `readGreeting` returns `undefined`, so the CLI prints `Hello, <name>!`.
- Alternatives: report an error and exit non-zero; print the raw value (`5, Ada!`, `null, Ada!`).
- Rationale: keeps the default output and never prints a non-word as the greeting. Tested in `src/config.test.ts` (evidence/check-4.log).
- What breaks if wrong: a user with a misspelled field or wrong type gets "Hello" with no warning.

## DECIDE-2: implement: unreadable or invalid greet.json

- Question: what does the CLI do when `greet.json` is not valid JSON, or cannot be read for a reason other than not existing?
- Requirement: none; the specs and design only cover a valid file and a missing file.
- Decision: let the error propagate, so bun prints it and exits non-zero (evidence/invalid-json.log).
- Alternatives: fall back to "Hello"; catch it and print a one-line message.
- Rationale: a broken config should not be silently ignored, and a custom error message is behavior the approved definition does not ask for.
- What breaks if wrong: the user sees a stack-style error instead of a short message.

## DECIDE-3: review fix: invalid JSON message and byte-order mark

- Question: should review findings REVIEW-1 (parse error does not name the file) and REVIEW-2 (BOM crashes the CLI) be fixed?
- Requirement: none covers invalid JSON; "Greeting comes from greet.json" applies to a BOM-prefixed file with a string `greeting`.
- Decision: fix both. Invalid JSON still exits non-zero, now as `Invalid JSON in <path>` with the parse error as its cause; a leading BOM is stripped. This amends the earlier "unreadable or invalid greet.json" decision for invalid JSON only.
- Alternatives: decline both; print a one-line message without a trace.
- Rationale: small changes that keep the failure behavior and make it diagnosable (evidence/review-before-fix.log, evidence/check-4.log).
- What breaks if wrong: anything matching the bare SyntaxError output would no longer match.

## DECIDE-4: acceptance round 1: empty-string `greeting`

- Step and round: acceptance step 3 (representation), round 1.
- Question: what does the CLI print when `greet.json` has `"greeting": ""`?
- Requirement: "Greeting comes from greet.json" applies to a "string `greeting` field" and prints `<greeting>, <name>!`. An empty string is a string, so the literal output is `, Ada!`.
- Reading tested: the literal reading. `{"greeting": ""}` prints `, Ada!` and exits 0 (evidence: acceptance-commands/round-1/step3-representation.txt, lines 1-6).
- Alternatives: treat an empty greeting as absent and print `Hello, Ada!`; or report an error and exit non-zero.
- Rationale: none recorded at implementation. The implementation's decisions cover only non-string values, and this case is a string.
- What breaks if wrong: a user who blanks the word gets a line that starts with ", " and no warning.

## DECIDE-5: acceptance round 1: empty (0-byte) `greet.json`

- Step and round: acceptance step 2 (error surface), round 1.
- Question: is an empty `greet.json` a missing config or an invalid one?
- Requirement: none. The specs cover a missing file and a file with a string `greeting`; neither covers an empty file.
- Reading tested: an empty file fails the JSON parse, so the CLI throws `Invalid JSON in <path>`, exits 1 and prints nothing to stdout (evidence: acceptance-commands/round-1/step2-invalid-and-empty.txt, lines 28-54).
- Alternatives: treat an empty file as no config and print `Hello, <name>!`; or keep the error.
- Rationale: the "unreadable or invalid greet.json" decision covers malformed content, and an empty file fails the same parse. Whether an empty file counts as "no config" is a separate product choice that this change does not make.
- What breaks if wrong: `touch greet.json` as a placeholder makes every `greet <name>` run in that directory exit 1 with a stack-style trace.

## DECIDE-6: acceptance round 1: text encoding of `greet.json`

- Step and round: acceptance step 3 (representation), round 1.
- Question: which text encodings must `greet.json` accept?
- Requirement: none. The specs and design do not name an encoding. Review fix 0c17690 strips a leading UTF-8 byte-order mark only (`src/config.ts`, the `replace(/^\uFEFF/, '')` call).
- Reading tested: the file is read as UTF-8. A UTF-16LE file that starts with a byte-order mark (bytes `ff fe`) fails with `Invalid JSON in <path>` and exits 1 (evidence: acceptance-commands/round-1/step3-representation.txt, lines 28-33).
- Alternatives: detect UTF-16 from its byte-order mark and decode it; or document UTF-8 as the only accepted encoding.
- Rationale: RFC 8259 section 8.1 requires UTF-8 for JSON text exchanged between systems, which supports the UTF-8-only reading. Acceptance did not check what any particular editor or PowerShell version writes by default, so this entry makes no claim about those tools.
- What breaks if wrong: a user whose editor saves UTF-16 sees a crash labelled "Invalid JSON", with no hint that the encoding is the problem.

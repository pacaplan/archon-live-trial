## DECIDE-1: implement: greet.json without a usable string greeting, or unreadable

- Step: implement
- Question: What happens when greet.json exists but has no string `greeting`, is not valid JSON, or cannot be read?
- Requirement: "Greeting comes from greet.json" covers only a string `greeting` field; design.md returns `undefined` only for a missing file.
- Decision: A file that parses but has no string `greeting` yields `undefined`, so the CLI prints `Hello, <name>!`. Invalid JSON and read errors other than a missing file are thrown, so the CLI fails with a non-zero exit.
- Alternatives: Print the non-string value; fail on a missing or non-string field; fall back to `Hello` on invalid JSON.
- Rationale: Hello is the documented default, and a broken file should not be silently ignored. Behavior is tested in src/config.test.ts (evidence/check-4.log).
- What breaks if wrong: A user with a mistyped field sees `Hello` with no warning, or a user with broken JSON gets a stack trace instead of a greeting or a friendly message.

## DECIDE-2: implement: existing "Greet by name" spec versus the configured greeting

- Step: implement
- Question: openspec/specs/greeting/spec.md says the CLI SHALL print `Hello, <name>!`; the change prints the configured word. Which holds?
- Requirement: "Greet by name" and the change's "Greeting comes from greet.json".
- Decision: Build the change as approved: a string greeting in greet.json replaces `Hello`; without the file, `Hello` stays. No spec was edited.
- Alternatives: Edit the change to add a MODIFIED requirement for "Greet by name".
- Rationale: The proposal states that the field replaces "Hello". Editing approved artifacts is not needed to implement it (evidence/check-1.log, evidence/check-2.log).
- What breaks if wrong: After archiving, the main specs hold two statements that disagree when greet.json is present.

## DECIDE-3: review-fix: byte order mark and invalid JSON message in greet.json

- Step: review-fix (REVIEW-1, REVIEW-2)
- Question: Should a greet.json with a leading UTF-8 byte order mark be read, and what should invalid JSON report?
- Requirement: "Greeting comes from greet.json"; the approved definition says nothing about encodings or error messages.
- Decision: Strip one leading byte order mark before parsing. Invalid JSON still fails, now with a SyntaxError that names the file and keeps the parser error as its cause.
- Alternatives: Reject a file with a byte order mark; print a one-line message and exit without a stack trace.
- Rationale: The file is valid JSON apart from the mark, and the user needs to know which file is broken. Tested in src/config.test.ts (evidence/check-4-review.log).
- What breaks if wrong: A caller relying on the earlier message text, or on a marked file being rejected, sees different behavior.

## DECIDE-4: acceptance round 1: empty-string greeting prints a leading comma

- Step: acceptance (round 1)
- Question: Should `{"greeting": ""}` print `, <name>!`, or should an empty word fall back to `Hello`?
- Requirement: "Greeting comes from greet.json": a string `greeting` field gives `<greeting>, <name>!`. An empty string is a string. The default parameter in `greet(name, greeting = 'Hello')` applies only to `undefined`.
- Reading tested: Literal reading. Running `cd <dir with {"greeting": ""}> && bun src/cli.ts Ada` prints `, Ada!` with exit 0 (evidence: acceptance-commands/round-1/e2a-empty-greeting.txt).
- Alternatives: Treat an empty string as missing and print `Hello, <name>!`; or reject it as invalid and exit non-zero.
- Rationale: Not decided by acceptance. The spec literally allows it, and no test covers it. Two individually correct pieces (`readGreeting` returns `""`, and `greet` keeps `""`) combine into this output.
- What breaks if wrong: A user who blanks the word gets a line that starts with a comma, not a greeting. The fix is a one-line choice either way, so the human session should decide.

## DECIDE-5: acceptance round 1: UTF-16 greet.json is rejected

- Step: acceptance (round 1)
- Question: Should a `greet.json` saved as UTF-16 (for example, redirected Windows PowerShell output) be read?
- Requirement: "Greeting comes from greet.json" is silent on encoding. The decision log's byte-order-mark entry strips only the UTF-8 mark.
- Reading tested: A UTF-16LE file with a `FF FE` mark gives exit 1 and `SyntaxError: invalid JSON in <path>/greet.json: JSON Parse error: Unrecognized token '�'` (evidence: acceptance-commands/round-1/e1c-utf16-with-bom.txt).
- Alternatives: Detect UTF-16 BOMs and decode them; or keep rejecting but with a shorter message.
- Rationale: Not decided by acceptance. The failure is non-zero and names the file, so it is loud, not silent. Whether encoding is in scope is a product question.
- What breaks if wrong: A user on a platform that writes UTF-16 gets a stack trace and must convert the file by hand.

## DECIDE-6: acceptance-fix: greet.json that cannot be read (ACCEPT-1, ACCEPT-2)

- Step: acceptance fix (round 1)
- Question: What should the CLI do when greet.json is a directory, a FIFO, another non-regular file, or unreadable?
- Requirement: design.md reads the file synchronously and returns `undefined` only when it does not exist; the specs are silent on unreadable files.
- Decision: Anything that is not a regular file (after following symlinks) is not read. It, and any other read error except a missing file, fails with "cannot read <path>: <reason>", keeping the original error as the cause.
- Alternatives: Fall back to `Hello`; read from a FIFO and wait for a writer.
- Rationale: Matches the earlier decision that a broken config fails loudly and names the file. Tested in src/config.test.ts and src/cli.test.ts (evidence/acceptance-1-targeted.log).
- What breaks if wrong: Someone who feeds greet.json through a FIFO or a symlink to a device now gets an error instead of the content being read.

## DECIDE-7: acceptance round 2: dangling symlink named greet.json prints the default greeting

- Step: acceptance (round 2)
- Question: When greet.json is a symbolic link whose target does not exist, should the CLI treat it as "no file" and print `Hello, <name>!`, or fail?
- Requirement: "Default greeting without the file" says "When `greet.json` does not exist". The fix's rule ("anything that is not a regular file, after following symlinks, is not read") does not say what a dangling link is. Node's existence check also reports it as absent.
- Reading tested: `ln -s ../s2c-src/missing.json greet.json`, then `cd <dir> && bun src/cli.ts Ada` prints `Hello, Ada!` with exit 0 and no warning (evidence: acceptance-commands/round-2/r2-s2c-dangling-symlink.txt). `statSync` throws ENOENT, which `readGreeting` maps to `undefined`.
- Alternatives: Treat the dangling link as an unreadable entry and fail with the "cannot read <path>" message, which matches the rule for FIFOs and directories; or print `Hello` with a warning.
- Rationale: Not decided by acceptance. The literal spec reading supports the current output, and a missing target is the same case as no file. A user who links to a moved config gets silent defaults, the same class as the accepted typo case above.
- What breaks if wrong: A user whose greet.json link points at a moved or mistyped target sees `Hello` and does not learn that their config is not being read.

## DECIDE-1: Non-string greeting and malformed JSON

- Step: implement
- Question: What happens when greet.json exists but `greeting` is not a string, or the JSON is malformed?
- Requirement: The spec covers only a string `greeting` and a missing file.
- Decision: A non-string or missing `greeting` falls back to "Hello" (readGreeting returns undefined). Malformed JSON is not caught, so the CLI fails with a parse error.
- Alternatives: Treat malformed JSON as absent; print a friendly error.
- Rationale: The spec's "string greeting field" condition implies the fallback; hiding a broken config would mislead users.
- What breaks if wrong: A user with malformed greet.json sees a stack trace instead of the default greeting.

## DECIDE-2: Review-fix: malformed greet.json and empty greeting

- Step: review-fix
- Question: Error handling for malformed/null greet.json; empty or wrong-typed greeting.
- Requirement: A string `greeting` prints `<greeting>, <name>!`; spec is silent on invalid files.
- Decision: Malformed JSON now throws an error naming the file; the CLI prints it to stderr and exits 1. `null` is treated as no greeting. Empty-string greeting is kept as written, and wrong-typed values still fall back to Hello without a warning.
- Alternatives: Treat empty strings as invalid; warn on non-string values.
- Rationale: An empty string is a string, so the approved requirement yields `, Ada!`; changing that would depart from the spec.
- What breaks if wrong: `{"greeting": ""}` prints `, Ada!`.

## DECIDE-3: Acceptance round 1: UTF-8 byte-order mark in greet.json

- Step: acceptance, round 1
- Question: Should `greet.json` saved with a UTF-8 BOM (common from some Windows editors and PowerShell) be read as its JSON content?
- Requirement: The spec says `greet.json` contains `{"greeting": "Hi"}`; it is silent on encoding and byte-order marks.
- Reading tested: The BOM is not stripped. `JSON.parse` rejects it, so the CLI prints `Invalid <abs>/greet.json: JSON Parse error: Unrecognized token` to stderr and exits 1. Evidence: `acceptance-commands/round-1/c04-bom-prefixed.txt`; `acceptance-journeys/round-1.json` JOURNEY-3.
- Alternatives: Strip a leading U+FEFF before parsing, so the file reads as `Hi, Ada!`; or keep rejecting it, as now.
- Rationale: RFC 8259 lets a parser ignore a BOM and forbids generators from adding one, so either choice is standards-compliant. The approved artifacts do not say.
- What breaks if wrong: A team member who saves greet.json from a BOM-writing editor gets an error where they expected their greeting. The error is loud and names the file, so this is not silent.

## DECIDE-4: Acceptance round 1: zero-byte greet.json

- Step: acceptance, round 1
- Question: Is an empty (zero-byte) `greet.json` an absent config or a malformed one?
- Requirement: The spec covers a string `greeting` and a missing file. The review-fix decision treats malformed JSON as an error.
- Reading tested: A zero-byte file is malformed JSON, so the CLI exits 1 with `Invalid <abs>/greet.json: JSON Parse error: Unexpected EOF`. Evidence: `acceptance-commands/round-1/c05-empty-file.txt`; JOURNEY-2.
- Alternatives: Treat an empty file as absent (default greeting, exit 0), which fits a `touch greet.json` placeholder.
- Rationale: Under the malformed-JSON decision, an empty file is not a valid config. The decision does not name this case.
- What breaks if wrong: A team that creates an empty `greet.json` as a placeholder gets a failing CLI instead of the default greeting.

## DECIDE-5: Acceptance round 1: a dangling greet.json symlink

- Step: acceptance, round 1
- Question: Is a `greet.json` that exists as a symlink but whose target is missing "absent" (default greeting) or "broken" (error, as for malformed JSON)?
- Requirement: The spec covers "`greet.json` exists" and "does not exist". It does not address symlinks.
- Reading tested: `existsSync` returns false for a dangling link, so the CLI prints `Hello, Ada!` with exit 0 and no message. Evidence: `acceptance-commands/round-1/c09-dangling-symlink.txt`; JOURNEY-4; finding ACCEPT-1 in `acceptance-findings.md`.
- Alternatives: Report an error naming the file (exit 1), matching malformed JSON; or keep the silent fallback.
- Rationale: The round-1 finding argues the change's own logged rationale ("hiding a broken config would mislead users") favours an error. Which reading the product wants is not decided by any artifact, so the human makes that call.
- What breaks if wrong: A team that shares config through a symlink that later breaks silently gets the default greeting with no indication.

## DECIDE-6: Acceptance-fix: dangling greet.json symlink

- Step: acceptance-fix (round 1, ACCEPT-1)
- Question: Is a dangling `greet.json` symlink "does not exist" (default greeting) or a broken config?
- Requirement: "When `greet.json` does not exist … print `Hello, <name>!`"; the spec is silent on dangling links.
- Decision: A directory entry named `greet.json` counts as present (checked with `lstat`). If it cannot be read, the CLI prints an error naming the file and exits 1, the same as malformed JSON. Only ENOENT on the entry itself means absent.
- Alternatives: Keep `existsSync` and treat a dangling link as absent.
- Rationale: It matches the earlier logged decision not to hide a broken config. A truly missing file still gives the default greeting.
- What breaks if wrong: A user who expects a dangling link to mean "no config" gets exit 1 instead of the default greeting. Please confirm this reading.
- Evidence: `evidence/acceptance-fix-unit.xml` (unit tests for config, greet, usage).

## DECIDE-7: Acceptance round 2: greet.json entry that cannot be stat-ed (EACCES)

- Step: acceptance, round 2
- Question: When the directory holding `greet.json` has no search permission, so the entry cannot be stat-ed, is that "does not exist" (default greeting) or an error?
- Requirement: The spec covers a file that exists with a string `greeting` and a file that does not exist. It is silent on an entry whose existence cannot be determined.
- Reading tested: The 75c114e fix (`src/config.ts`, `entryExists`) rethrows any `lstat` error other than ENOENT, so the CLI prints `EACCES: permission denied, lstat '<abs>/greet.json'` to stderr and exits 1. It has no "Invalid" prefix, unlike the parse and read errors. Before the fix (2a332b0), the same case printed `Hello, Ada!` with exit 0. Evidence: `acceptance-commands/round-2/round2-s1-unsearchable-dir.txt`; prior revision `acceptance-commands/round-2/round2-prev-2a332b0-unsearchable-dir.txt`; journey JOURNEY-11.
- Alternatives: Keep the error and wrap it with the same "Invalid <path>:" prefix as the other failures, for consistent wording; or treat any stat failure as absent, as before.
- Rationale: The acceptance-fix decision says "Only ENOENT on the entry itself means absent", which the code follows. The wording gap is a consistency question for the human.
- What breaks if wrong: A user who runs the CLI from a directory without search permission gets exit 1 with a raw error where they expected the default greeting. The error is loud and names the file, so it is not silent.

## DECIDE-8: Acceptance round 2: dangling greet.json symlink error names the link, not its target

- Step: acceptance, round 2
- Question: Should the error for a dangling `greet.json` symlink name the missing link target, or only the `greet.json` path?
- Requirement: The acceptance-fix decision requires an error that names the file, exit 1. It does not say what the error text must contain beyond the file.
- Reading tested: `greet.json -> /nonexistent/greet.json` prints `Invalid <abs>/greet.json: ENOENT: no such file or directory, open '<abs>/greet.json'` and exits 1. Node reports the path it opened (the link), so the missing target `/nonexistent/greet.json` is never named. Evidence: `acceptance-commands/round-2/round2-dangling-symlink.txt`; JOURNEY-6.
- Alternatives: Name the link target in the message (for example "greet.json is a symlink to a missing file: <target>"); or keep the Node text as now.
- Rationale: The file named is the one the user can see, and the exit is non-zero. Whether the message should point at the target is a wording decision the artifacts do not settle.
- What breaks if wrong: A user with a broken link sees "no such file" for `greet.json`, which does exist as a link, and may look in the wrong place for the missing file.

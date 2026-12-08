## DECIDE-1: check-implementor-audit: malformed or non-string greet.json content

- Step: audit of add-greeting-config
- Question: The definition only specifies a present string `greeting` and a missing file. What should happen with malformed JSON or a non-string `greeting`?
- Requirement: spec.md "Greeting comes from greet.json" (applies only to a string `greeting`); design.md (`undefined` when the file does not exist).
- Decision: Not a finding. Non-string `greeting` falling back to "Hello" is an acceptable reading of "has a string greeting field". Malformed JSON throwing (non-zero exit) is outside the specified behavior, so it is not flagged.
- Alternatives: require a graceful error message or a fallback to "Hello" on malformed JSON.
- Rationale: The definition does not specify either case, and adding error handling would be new scope.
- What breaks if wrong: A user with a malformed greet.json gets a stack trace instead of a friendly message or the default greeting.

## DECIDE-2: review-fix: invalid greet.json reports with file context (REVIEW-1) and non-string greeting stays default (REVIEW-2)

- Step: before-pr review fixes
- Question: Should invalid JSON / non-object config fail with context, and should non-string or empty `greeting` error?
- Requirement: spec.md "Greeting comes from greet.json" (string greeting) and "Default greeting without the file"; both silent on invalid content.
- Decision: Invalid JSON or a non-object top level now throws an error naming the file; the CLI prints it to stderr and exits 1. A non-string or empty `greeting` is left as is (non-string falls back to "Hello"), since erroring there adds behavior beyond the spec.
- Alternatives: throw on non-string/empty greeting; fall back to "Hello" on invalid JSON.
- Rationale: A loud, contextual failure replaces a raw stack trace without altering specified scenarios; stricter greeting validation would be new scope.
- What breaks if wrong: A user with a bad config exits 1 instead of getting a default greeting; a user with `{"greeting": ""}` still gets `, Ada!`.

## DECIDE-3: acceptance-round-1: empty greet.json file

- Step: acceptance round 1 (first pass), exploration step S3 on tested SHA f076d5d71a0f113c124cab37211d6645cdac5ad3
- Question: What should happen when `greet.json` exists but is zero bytes?
- Requirement: spec.md "Greeting comes from greet.json" and "Default greeting without the file"; both silent on an empty file. design.md: `undefined` only when the file does not exist.
- Reading tested: the empty file is treated as invalid config. The CLI prints `Invalid <path>: JSON Parse error: Unexpected EOF` to stderr and exits 1 (`acceptance-commands/round-1/s3-empty-file.txt`).
- Alternatives: treat an empty file as no config (print `Hello, <name>!`); treat it as an empty config object.
- Rationale: consistent with the review-fix rule that unparseable content fails loudly with the file path.
- What breaks if wrong: a user who creates an empty `greet.json` placeholder gets exit 1 instead of the default greeting.

## DECIDE-4: acceptance-round-1: UTF-8 byte order mark in greet.json

- Step: acceptance round 1 (first pass), exploration step S3 on tested SHA f076d5d71a0f113c124cab37211d6645cdac5ad3
- Question: Should a `greet.json` that starts with a UTF-8 BOM (written by some Windows editors) be accepted?
- Requirement: spec.md "Greeting comes from greet.json" (silent on encoding). RFC 8259 lets parsers ignore a leading BOM but does not require it.
- Reading tested: the BOM is passed to `JSON.parse`, which fails. The CLI prints `Invalid <path>: JSON Parse error: Unrecognized token` with the invisible BOM character, and exits 1 (`acceptance-commands/round-1/s3-bom-file.txt`).
- Alternatives: strip a leading BOM before parsing.
- Rationale: the spec does not mention encoding, and handling it would be new behavior.
- What breaks if wrong: a file saved with a BOM by some editors fails with exit 1, and the user sees an error that does not mention the BOM.

## DECIDE-5: acceptance-round-1: greet.json is a broken symbolic link

- Step: acceptance round 1 (first pass), exploration step S2 on tested SHA f076d5d71a0f113c124cab37211d6645cdac5ad3
- Question: Does a dangling `greet.json` symlink count as "does not exist"?
- Requirement: spec.md "Default greeting without the file" ("When `greet.json` does not exist"); design.md "`undefined` when the file does not exist".
- Reading tested: `existsSync` follows the link, so a dangling link reports as absent. The CLI silently prints `Hello, Ada!` and exits 0 (`existsSync` false; no warning).
- Alternatives: treat a dangling link as present but unreadable, so the CLI reports an error and exits 1.
- Rationale: the session report already flagged `existsSync` semantics as a product decision.
- What breaks if wrong: a user whose config link points at a missing target sees the default greeting with no indication that their config was ignored.

## DECIDE-6: acceptance-fix: top-level array in greet.json (ACCEPT-1)

- Step: acceptance round 1
- Question: Should a top-level array in greet.json be rejected like null?
- Requirement: the review-fix decision above (non-object top level rejected, exit 1, file named).
- Decision: Fixed. `readGreeting` now also rejects arrays; added unit and CLI regression tests. Result in `acceptance-fix-array.log`.
- Alternatives: leave arrays ignored silently.
- Rationale: matches the error text and the stated decision; no approved requirement changes.
- What breaks if wrong: `["Hi"]` config would again be silently ignored with exit 0.

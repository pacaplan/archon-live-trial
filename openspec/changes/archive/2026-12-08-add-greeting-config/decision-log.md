# Assumptions ledger: add-greeting-config

Created by acceptance round 1 (the implementor's audit reported that this file did not exist). Each section records one open product, scope, or design question. Entries are for the human acceptance session to decide; none has been decided here.

Tested revision for every entry: 4e8002da46e0e9e0f90558da8d3131b9bbfdf120

## DECIDE-1: Round 1, step E1: greet.json saved with a byte order mark (or as UTF-16)

- **Step and round:** E1, acceptance round 1.
- **Question:** Should a `greet.json` that begins with a byte order mark (UTF-8 BOM, or UTF-16 LE with BOM, as some Windows editors write) still supply its greeting?
- **Requirement:** `specs/greeting-config/spec.md`, "Greeting comes from greet.json": the CLI SHALL print `<greeting>, <name>!` when the file has a string `greeting` field. The spec does not mention encoding.
- **Reading tested:** The file is read as UTF-8 and passed straight to `JSON.parse` with no BOM handling. A BOM causes a parse error. The CLI prints `Invalid <path>/greet.json: JSON Parse error: Unrecognized token ...` on stderr, prints nothing on stdout, and exits 1.
- **Alternatives:** (a) strip a leading BOM and print `Hi, Ada!`; (b) keep the error (current); (c) fall back to `Hello, Ada!` with a warning.
- **Rationale:** The spec is silent. RFC 8259 section 8.1 says parsers MAY ignore a BOM. The spec's literal wording (a file with a string greeting prints it) points to (a).
- **What breaks if wrong:** A team member whose editor saves a BOM gets a hard failure on every run, instead of the greeting they configured.
- **Evidence:** `acceptance-commands/round-1/e1-bom.txt`, `acceptance-commands/round-1/e1-utf16-le-bom.txt`.

## DECIDE-2: Round 1, step E1: empty or whitespace-only greeting

- **Step and round:** E1, acceptance round 1.
- **Question:** What should the CLI print for `{"greeting": ""}` and for `{"greeting": "   "}`?
- **Requirement:** `specs/greeting-config/spec.md`, "Greeting comes from greet.json": a file with a string `greeting` field SHALL print `<greeting>, <name>!`. The empty string is a string, so the literal reading prints `, Ada!`.
- **Reading tested:** An empty or whitespace-only string is treated as absent. The CLI prints `Hello, Ada!` and exits 0. A non-empty value is printed untrimmed: `{"greeting": "  Hi "}` prints `  Hi , Ada!`.
- **Alternatives:** (a) literal, so `, Ada!`; (b) default for empty (current, from commit 4e8002d); (c) trim the value before printing as well as for the emptiness test.
- **Rationale:** Commit 4e8002d chose (b) on purpose. The implementor's audit asked for the spec to be clarified. The spec text does not exclude the empty string.
- **What breaks if wrong:** Under (a), a misconfigured file prints a leading comma with no word. Under (b), a deliberately empty setting is silently replaced by the default. The current code also trims to test emptiness but does not trim the output, so `"  Hi "` and `"   "` are treated differently.
- **Evidence:** `acceptance-commands/round-1/e1-empty-greeting.txt`, `acceptance-commands/round-1/e1-whitespace-greeting.txt`, `acceptance-commands/round-1/e1-padded-greeting.txt`.

## DECIDE-3: Round 1, step E1: greet.json present with a non-string greeting, or containing JSON null

- **Step and round:** E1, acceptance round 1.
- **Question:** What should happen when `greet.json` exists but has no usable string greeting, such as `{"greeting": 5}` or the file content `null`?
- **Requirement:** The "Greeting comes from greet.json" requirement applies only to a string `greeting`. The "Default greeting without the file" requirement applies only when the file does not exist. Neither covers this case.
- **Reading tested:** The CLI silently prints `Hello, Ada!` and exits 0, with nothing on stderr.
- **Alternatives:** (a) silent default (current); (b) default with a stderr warning; (c) error and exit 1, as for malformed JSON.
- **Rationale:** The spec is silent. Silent default is the reading the implementation chose.
- **What breaks if wrong:** A misconfigured team file looks the same as no file, so the mistake is not noticed.
- **Evidence:** `acceptance-commands/round-1/e1-numeric-greeting.txt`, `acceptance-commands/round-1/e1-null-json.txt`.

## DECIDE-4: Round 1, step E2: greet.json that exists but cannot be used

- **Step and round:** E2, acceptance round 1.
- **Question:** When `greet.json` exists but cannot be parsed or read, should the CLI fail or fall back to the default?
- **Requirement:** Neither requirement covers an existing file that is malformed or unreadable.
- **Reading tested:** The CLI fails. stdout is empty, stderr has one line that names the file and the cause, and the exit code is 1. Malformed JSON prints `Invalid <path>/greet.json: JSON Parse error: ...`. A directory named `greet.json` prints `Cannot read <path>/greet.json: EISDIR ...`. A file with mode 000 prints `Cannot read <path>/greet.json: EACCES ...`. No stack trace is shown.
- **Alternatives:** (a) fall back to `Hello, Ada!`, as for a missing file; (b) warn on stderr and fall back; (c) fail with exit 1 (current).
- **Rationale:** The spec is silent. The implementation chose (c), so a typo is visible instead of silently ignored.
- **What breaks if wrong:** Under (c), one trailing comma makes every `greet` run in that directory fail. Under (a) or (b), the typo is hidden or only a warning, and the team gets the default greeting.
- **Evidence:** `acceptance-commands/round-1/e2-malformed-json.txt`, `acceptance-commands/round-1/e2-greet-json-is-directory.txt`, `acceptance-commands/round-1/e2-greet-json-unreadable.txt`.

## DECIDE-5: acceptance-fix round 1: ACCEPT-1 stale evidence for CHECK-1 and CHECK-2

- **Step:** acceptance fix, round 1.
- **Question:** Should I rerun INT-001 (`src/cli.test.ts`) at the current head to refresh CHECK-1 and CHECK-2?
- **Requirement:** This step forbids running integration, end-to-end or full suites. The next acceptance round and CI cover them. The checklist says a row whose code changed and whose check was not rerun is `not verified`.
- **Decision:** I did not rerun INT-001. CHECK-1 and CHECK-2 stay `not verified`, which is accurate. The product behavior is not in doubt: the tester observed `Hi, Ada!` and `Hello, Ada!`, both exit 0, at 4e8002d. I corrected the conflicting claim in `implementation-complete.md`. I asked for a retest in `acceptance-retest-reason.txt`.
- **Alternatives:** Run `bun test src/cli.test.ts` now and mark both rows `verified`. This would clear the finding, but it breaks the step's rule against running integration tests.
- **Rationale:** Following the explicit prohibition and keeping the checklist truthful matters more than closing the finding in this round.
- **What breaks if wrong:** If the user wanted the rerun, the two rows stay `not verified` until the next round or CI runs INT-001. Nothing in the product behaves wrongly.

## DECIDE-6: Round 2, retest reason: INT-001 rerun versus the acceptance envelope

- **Step and round:** acceptance round 2 (retest of the recorded ACCEPT-1).
- **Question:** `acceptance-retest-reason.txt` asks for an INT-001 (`src/cli.test.ts`) run at the current head. The acceptance rules say not to run automated suites. Which one applies?
- **Requirement:** the retest reason ("recheck what it names"); the acceptance step's out-of-scope rule against running automated suites or linters.
- **Reading tested:** I did not run `bun test`. I rechecked the behaviors INT-001 asserts (custom greeting, default greeting, and the malformed-file CLI exit) by running the real CLI by hand at 4e8002da46e0e9e0f90558da8d3131b9bbfdf120, from fixtures in scratch. This is the RR-1 to RR-3 set in `exploration-plan.md`.
- **Alternatives:** (a) run `bun test src/cli.test.ts` here and mark the rows verified; (b) leave the INT-001 evidence refresh to the current-head CI and a later fix step.
- **Rationale:** the rule against suites is explicit and applies to this step. The behavior is the same whether a person or the suite checks it. The evidence record in the checklist cannot be updated from this step in any case, because tracked artifacts may not be modified.
- **What breaks if wrong:** if the user expected acceptance to refresh the INT-001 evidence, ACCEPT-1 stays open until a fix step runs INT-001 at head and updates CHECK-1 and CHECK-2. The product is not at fault. Current-head CI, which the workflow waits for, runs `bun test` at this revision and will show the INT-001 result.
- **Evidence:** `acceptance-commands/round-2/rr1-custom-greeting.txt`, `rr2-no-config.txt`, `rr3-malformed-json.txt`.

## DECIDE-7: acceptance-fix round 2: ACCEPT-1 still open, decision needed from the user

- **Step:** acceptance fix, round 2.
- **Question:** ACCEPT-1 can only be cleared by running INT-001 (`bun test src/cli.test.ts`) at the current head. The acceptance step bars me from running integration tests, and the tester may not run them or edit tracked artifacts. Which of them should run it?
- **Requirement:** Acceptance-fix rules say not to run integration, end-to-end or full suites here, because the next acceptance round and CI cover them. verify-behavior.md says a row whose code changed and whose check was not rerun must be `not verified`.
- **Decision:** I made no change. CHECK-1 and CHECK-2 stay `not verified`, and `implementation-complete.md` already says so (corrected in round 1). The tester's round-2 hand checks match the spec: `Hi, Ada!`, `Hello, Ada!` and the malformed-file error all behave correctly. Only the recorded evidence is stale.
- **Alternatives:** (a) Run `bun test src/cli.test.ts` now, a 2-test file, and mark both rows `verified`. (b) Let CI's run of INT-001 supply the evidence. (c) Allow the next fix step to run it.
- **Rationale:** I did not override an explicit prohibition on my own authority. The decision on which of these to allow belongs to the user.
- **What breaks if wrong:** If the prohibition is not meant to cover this check, the loop repeats every round: ACCEPT-1 stays open and the change is never reported ready. The product is unaffected.

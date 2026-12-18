## DECIDE-1: continue-implementation: acceptance live run for CHECK-6 (supersedes "implement: live test not run")

- Question: run the opt-in live test for CHECK-6?
- Requirement: proposal.md's success criterion needs the real `gh issue create` run; CHECK-6 names the command, and the test plan allows 2 live runs for that test.
- Decision: ran it (first run opened and closed #30).
- Alternatives: leave CHECK-6 not verified.
- Rationale: only a real run confirms the `gh` output format.
- If wrong: one extra issue opened and closed on `pacaplan/archon-live-trial`.

## DECIDE-2: resolve-findings: second live run and live-run allowance

- Question: the test plan says "Live runs: 2" for the live test and "Live runs: 1" under Acceptance limits; which applies, and may the live test be rerun?
- Requirement: test-plan.md, "Live test" and "Acceptance limits".
- Decision: the 2-run cap for the live test applies; the 1 is the acceptance total. After the audit made `src/live-issue.test.ts` change (exact success line, cleanup in `finally`), I recorded a second `automated` line in `live-runs.md` and reran once (`evidence/live-test.log`, issue #31 opened and closed). No further live run is needed.
- Alternatives: reuse the first run's evidence for the changed test.
- Rationale: the first run exercised the old test code, and the audit asked for output naming the issue and title.
- If wrong: acceptance may assume a third run exists; it does not.

## DECIDE-3: resolve-findings: local CLI tests with a fake `gh`

- Question: how to show the CLI's stderr and exit-code wiring without network?
- Requirement: design.md plan steps 3 and 4; CHECK-5.
- Decision: added `src/cli.test.ts`, which runs `bun src/cli.ts` with a fake `gh` script first on PATH in a temp directory removed afterwards. It also covers `greet <name>` and the usage message at the process level (CHECK-9).
- Alternatives: inspection only.
- Rationale: fast, local, and fails if the wiring breaks (`evidence/targeted-tests.log`).
- If wrong: tests could pass against a fake that differs from real `gh`; the live run (`evidence/live-test.log`) covers the real output.

## DECIDE-4: acceptance round 1: which live allowance applies to acceptance

- Step and round: acceptance round 1, live-run budgeting.
- Question: is the acceptance live allowance 1 or 2?
- Requirement: test-plan.md, "Acceptance limits" says `Live runs: 1 (acceptance, one live test ...)`. The "Live test" section says `Live runs: 2 automated runs`.
- Reading tested: acceptance allowance is 1, from the acceptance-limits line. The 2 is the automated cap for the live test, which the implementor already spent (two `automated` lines in live-runs.md).
- Alternatives: read 2 as the acceptance allowance (the implementor's count); or make zero live runs.
- Rationale: the acceptance-limits line is the envelope line for acceptance, and the round used one live run, logged as `acceptance round 1 | FL-1`.
- What breaks if wrong: second-run behaviour against live `gh` is not exercised, so a duplicate-issue or second-run defect would stay unseen this round.

## DECIDE-5: acceptance round 1: live check run through the CLI, not the live test file

- Step and round: acceptance round 1, FL-1 live check.
- Question: does the acceptance live run have to be `RUN_LIVE_ISSUE_TEST=1 bun test src/live-issue.test.ts`?
- Requirement: test-plan.md, "Live test" names that command. Acceptance rules forbid running automated suites.
- Reading tested: the live check is the proposal's observation, `bun src/cli.ts --issue Ada`, then `gh issue view` for the title, then close. I ran exactly that, with each command recorded in acceptance-commands/round-1, and closed issue #33 myself.
- Alternatives: run the test file (not done, suite out of scope); skip the live run and name it a limitation (not done, the floor needs the live outcome).
- What breaks if wrong: the test file's own `finally` cleanup was not exercised by acceptance. The implementor's runs (#30, #31) covered it, but that is their evidence, not mine.

## DECIDE-6: acceptance round 1: exit message when gh succeeds but prints no issue URL

- Step and round: acceptance round 1, exploration step E1.
- Question: should the CLI's exit-1 message say that an issue may already exist?
- Requirement: design.md, plan step 3, says "print an error to stderr and exit 1". It sets no wording.
- Reading tested: the message is `Could not find the issue number in the gh output.` (src/issue.ts). It does not say whether an issue was created (evidence: acceptance-commands/round-1/e1-gh-success-without-url-and-gh-missing.txt).
- Alternatives: say that an issue may have been created and to check the repo before retrying; or keep the current wording.
- Rationale: a user who retries after this message can open a duplicate issue on the shared repo. The wording is a product call, so it is left to the human. See ACCEPT-1 for the related cleanup gap.
- What breaks if wrong: duplicate greeting issues on pacaplan/archon-live-trial after a retry.

## DECIDE-7: acceptance round 1: cleanup when the issue number cannot be read

- Step and round: acceptance round 1, exploration step E1, linked to ACCEPT-1.
- Question: when `gh` has created an issue but the CLI cannot read its number, who closes it, and how?
- Requirement: test-plan.md, "Acceptance limits": "Every test must close any issue it opens."
- Reading tested: the envelope requires closure in this case too. Today the live test closes only `if (number)` (src/live-issue.test.ts), so the issue stays open. Both a fallback lookup (for example by title) and a hard failure with a manual cleanup note satisfy the envelope only partly; the choice is a design decision left to the human.
- Alternatives: search open issues by title and close matches in `finally`; make the CLI emit the issue number in another way; accept the gap and document it.
- What breaks if wrong: an open greeting issue remains on pacaplan/archon-live-trial after a failed live run.

## DECIDE-8: acceptance-fix: ACCEPT-1 cleanup when the CLI reports no issue number

- Step: acceptance-fix, round 1.
- Question: how should the live test close an issue it opened when the CLI cannot read the number from `gh` output?
- Requirement: test-plan.md, "Acceptance limits": every test must close any issue it opens.
- Decision: fixed in `src/live-issue.test.ts`. It records the open issues before the run, and in `finally` closes the reported number plus any new open issue titled `Greeting issue for Ada` that was not there before. The CLI behavior (exit 1, stderr message) is unchanged. Regression test: `src/live-cleanup.test.ts` (fake `gh`, no network; `evidence/acceptance-fix-tests.log`: 15 pass, 0 fail).
- Alternatives: make the CLI print the raw `gh` output on failure; leave as an accepted low-likelihood gap.
- Rationale: it removes the unclosed-issue risk without changing approved CLI behavior. An end-to-end regression of the live flow needs a real issue; the fake-`gh` test covers the cleanup logic without an outside effect.
- If wrong: a concurrent run on the same repo opening an identically titled issue could have it closed by this test.
- Live re-verification: both allowed live runs are used (`live-runs.md`), so CHECK-6 and CHECK-7 are `not verified` after the test change. A human decision is needed: allow one more live run to reverify, or accept the local evidence.

## DECIDE-9: review-fix: REVIEW-1 and REVIEW-2 in the live test cleanup

- Step: review-fix.
- Question: how should `src/live-issue.test.ts` clean up when the baseline listing fails or a close fails?
- Requirement: test-plan.md, "Acceptance limits": every test must close any issue it opens, and must not touch other issues.
- Decision: fixed both. `openIssues()` returns null when `gh issue list` fails or its output is not JSON, and the limit is 1000. With no baseline the sweep by title is skipped and only the reported number is closed. Every issue is closed before asserting; the test's own failure is rethrown unchanged, and a failed close is asserted only when the test body passed. Local regression tests in `src/live-cleanup.test.ts` (`evidence/review-fix-tests.log`: 18 pass, 0 fail).
- Alternatives: the reviewer's suggested `expect(failed).toEqual([])` inside `finally`; it would still replace the test's own failure, so I used try/catch/rethrow.
- Rationale: avoids closing issues from earlier runs or other people, and avoids leaking issues after one failed close.
- If wrong: an issue opened without a reported number during a failed baseline listing stays open.
- Live re-verification: both live runs are used (`live-runs.md`), so CHECK-6 and CHECK-7 stay `not verified`; a human must decide whether to allow another live run.

## DECIDE-10: acceptance round 2: exploration sizing when the revision changes only test code

- Step and round: acceptance round 2, sizing of exploration (exploration-plan.md).
- Question: the diff since the last tested revision touches only test files. Does the change move a seam that earns exploration steps?
- Requirement: acceptance preparation, "After a fix": size from the diff; "a valid scope with no product changes sizes to zero additional steps".
- Reading tested: `src/cli.ts`, `src/issue.ts` and `src/issue.test.ts` are unchanged, so no product seam moved and the product adds zero steps. The live test's cleanup is test code, but it owns which issues get closed (an identity or ownership seam). That seam gets one code-reading step (E1).
- Alternatives: zero steps (no product change); a live cleanup run (not allowed, the allowance is spent); running `src/live-cleanup.test.ts` (an automated suite, out of scope).
- Rationale: the envelope cares about the cleanup, and reading the code answers the question. A run would add nothing the reading does not already settle, and the only settling runs are out of scope or out of allowance.
- What breaks if wrong: if the cleanup behaves differently against the real gh (for example, the listing output shape differs), this round does not see it. The round-1 live check and the implementor's live runs predate the cleanup change.

## DECIDE-11: acceptance round 2: whether a read-only `gh issue list` on the live repo counts as live use

- Step and round: acceptance round 2, floor and end-of-round checks.
- Question: may acceptance call `gh issue list --repo pacaplan/archon-live-trial` to re-check open issues, given the live allowance is spent?
- Requirement: test-plan.md, "Acceptance limits": "Live use of the existing `gh` login is allowed only to open and close issues on `pacaplan/archon-live-trial` through the live test above."
- Reading tested: the allowance reads as limiting all live calls to the repo, read or write. No live gh call was made this round.
- Alternatives: a read-only listing (it changes nothing, so it may be allowed); skip it.
- Rationale: the envelope names only open and close, and the live allowance is spent. The round-1 end-of-round check was empty, and the round did not create any issue.
- What breaks if wrong: the current open-issue state on the repo is not confirmed for round 2. A stray open issue from earlier work would not be seen here. The human handoff check covers it.

## DECIDE-12: acceptance round 2: what the test reports when the post-run listing fails after a no-number success

- Step and round: acceptance round 2, exploration step E1, linked to ACCEPT-2.
- Question: when gh has created an issue, the CLI cannot read its number, and the second listing also fails, what should the live test report?
- Requirement: test-plan.md, "Acceptance limits": every test must close any issue it opens, and check after acceptance that none is still open.
- Reading tested: the current code closes nothing and reports only `expected undefined to be defined` (src/live-issue.test.ts, `finally`). Options: (a) fail with a message that an issue may be open and must be closed by hand; (b) retry the listing before giving up; (c) keep the current silent behavior and rely on the post-acceptance check.
- Alternatives: as above.
- Rationale: option (c) keeps the gap silent, so it does not meet the envelope's intent. Options (a) and (b) both change the test's behavior, and the choice is a design call for the human.
- What breaks if wrong: an open greeting issue stays on pacaplan/archon-live-trial after a failed live run, with no message from the test. See ACCEPT-2 in acceptance-findings.md.

## DECIDE-13: acceptance-fix round 2: ACCEPT-2 reporting when an opened issue cannot be found

- Step: acceptance-fix, round 2.
- Question: what should the live test report when no issue number was reported and the baseline or post-run listing fails?
- Requirement: test-plan.md, "Acceptance limits": every test must close any issue it opens; none may be silently left open.
- Decision: option (a) from the earlier entry. `src/live-issue.test.ts` now prints and appends to the test failure: `An issue may still be open on pacaplan/archon-live-trial ... Close any open "Greeting issue for Ada" issue by hand.` It does this only when no number was reported and the cleanup could not use both listings. No retry, and CLI behavior is unchanged. Regression tests in `src/live-cleanup.test.ts` (`evidence/acceptance-fix-r2-tests.log`: 21 pass, 0 fail), covering post-run listing failure, baseline failure, and no warning when the issue was confirmed.
- Alternatives: retry the listing; keep it silent.
- Rationale: smallest change that stops the silent gap without guessing at retries; it can warn when gh failed before creating anything.
- If wrong: a false "may still be open" message after a failed run in which nothing was created.
- Live re-verification: both live runs are used (`live-runs.md`), so CHECK-6 and CHECK-7 stay `not verified`. A human decides whether to allow another live run.

## DECIDE-14: acceptance round 3: a failed close after a failed body

- Step and round: acceptance round 3, exploration step E2, linked to ACCEPT-3 in acceptance-findings.md.
- Question: when the test body fails, the reported issue is open, and `gh issue close` also fails, should the live test say the issue may still be open?
- Requirement: test-plan.md, "Acceptance limits": every test must close any issue it opens, and none may be silently left open. The round-2 decision (acceptance-fix) applied this to the no-number case only.
- Reading tested: `src/live-issue.test.ts` at eb11946. A failed close is asserted only when the body passed (line 58). Only the no-number warning (lines 52-55) says anything about an open issue.
- Alternatives: (a) add the may-still-be-open message to the failure whenever any close fails, as the round-2 fix does for the no-number case; (b) keep the close-failure silent when the body failed, and rely on the log line and the post-acceptance open-issue check; (c) assert the close failure even when the body failed, which would replace the body's own failure (rejected by the review-fix, which wanted the body's failure shown).
- Rationale: (b) leaves an open issue with only a log line. (a) keeps the body's failure visible and adds the signal, and is a small change in the same place. Choosing between them is a test-design call, so it is left to the human.
- What breaks if wrong: with (b), an open greeting issue can remain on the shared repo with no message from the test. With (a), a false "may still be open" message appears when a close fails on an issue that is in fact closed. Acceptance does not decide this.

## fix-pr: live test cleanup restricted to this run's issue (PR comment on `src/live-issue.test.ts` line 48, coderabbitai)

- Step: fix-pr.
- Question: how to stop the live test's fallback sweep from closing another caller's issue titled `Greeting issue for Ada`?
- Requirement: test-plan.md, "Acceptance limits": one issue opened and closed, no other changes.
- Decision: fixed without touching the CLI or its approved title/body. The live test passes a per-run unique name (`Ada <8 hex chars>`) to `--issue`, asserts the title equals `Greeting issue for <that name>`, and the fallback sweep matches that exact title only. It also now warns that an issue may still be open when no number was reported and nothing matching was found, and when a close fails. Tests: `src/live-cleanup.test.ts`, 23 pass overall (`evidence/fix-pr-tests.log`). The comment's "per-run ownership marker" is met by the unique name in the title; adding a marker to the issue body would change the approved CLI behavior.
- Alternatives: add a marker to the body in `issueCreateArgs`.
- Rationale: stays within approved CLI behavior.
- If wrong: the live test still expects the title to contain `Ada`; a real `gh` that mangles names with a space would fail the live test.
- Live re-verification: both live runs are used (`live-runs.md`), so CHECK-6 and CHECK-7 stay `not verified` after this test change. A human decides whether to allow another live run.
- Not acted on: the top-level comment asking for a follow-up rename of `issueCreateArgs` to `createIssueArgs` is informational and outside the approved scope.

## DECIDE-15: review round 2: retry the issue listing once before warning

- Step: review round 2, answer on DECIDE-7 ("Retry the listing before warning").
- Question: how should the live test treat a single transient failure of `gh issue list`?
- Requirement: test-plan.md, "Acceptance limits": every test must close any issue it opens.
- Decision: `openIssues()` in `src/live-issue.test.ts` now tries the listing twice, and returns null only when both attempts fail. The CLI and approved behavior are unchanged. Local fake-`gh` tests in `src/live-cleanup.test.ts` cover a transient baseline failure and a transient post-run failure, and persistent failures still warn (`evidence/review-round2-tests.log`: 25 pass, 0 fail).
- Alternatives: more retries or a delay; keep the warning on the first failure.
- Rationale: matches the reviewer's choice, small and local.
- If wrong: two quick failures in a row still warn, and a retry adds one `gh` call to a failing run.
- Live re-verification: the reviewer did not authorize a live run, so CHECK-6 and CHECK-7 stay `not verified`.

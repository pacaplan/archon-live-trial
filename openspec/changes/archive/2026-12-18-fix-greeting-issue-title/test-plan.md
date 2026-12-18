# Test plan: fix the greeting issue title

## Outcome check

- Local unit test (`bun test`, no network): `issueCreateArgs('Ada')` returns arguments whose title contains `Ada`, whose body contains `Ada`, whose repo is `pacaplan/archon-live-trial`, and that include no `--json` or `--jq`. The number parser returns `42` for `https://github.com/pacaplan/archon-live-trial/issues/42`.
- Live test: `RUN_LIVE_ISSUE_TEST=1 bun test src/live-issue.test.ts` opens one issue with `bun src/cli.ts --issue Ada`, sees exit 0 and `Opened issue #<number>.`, reads the title back with `gh issue view` and expects it to contain `Ada`. It then closes the issue in `finally`.

### Live test: `src/live-issue.test.ts`

- Live effects: one run opens one issue on `pacaplan/archon-live-trial` and closes it in the same test, with a cleanup comment. Setup needs the authenticated `gh` already on the machine. Nothing else changes.
- Live runs: 2 automated runs.
- Live in CI: no. The CI workflow does not set `RUN_LIVE_ISSUE_TEST`, so the live test is skipped there.

## Must keep working

- `bun test` passes in full without `RUN_LIVE_ISSUE_TEST`, including `src/greet.test.ts` and `src/usage.test.ts`.
- `bun src/cli.ts Ada` prints `Hello, Ada!` and exits 0. `bun src/cli.ts` with no arguments prints `usage: greet <name>` to stderr and exits 1.

## Acceptance limits

- Allowed: local `bun test` and `bun src/cli.ts` runs. Live use of the existing `gh` login is allowed only to open and close issues on `pacaplan/archon-live-trial` through the live test above.
- No paid services. No new credentials or secrets, and no reading or printing of tokens. No changes to outside systems other than issues on `pacaplan/archon-live-trial`.
- Every test must close any issue it opens. After acceptance, check that no issue opened by this work is still open on `pacaplan/archon-live-trial`. Close any that remains.
- Authorized effects: opening and closing issues on `pacaplan/archon-live-trial`, and nothing else.
- Live runs: 1 (acceptance, one live test; the work item gives no number, so the total equals the number of live tests).
- Remove any temporary files created during testing. Leave no stray files in the worktree beyond the planned changes.

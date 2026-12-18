# Proposal: fix the greeting issue title

## Outcome

When `greet --issue <name>` opens an issue for a person on `pacaplan/archon-live-trial`, the issue title includes that person's name (for example, `Greeting issue for Ada`). Today the title is the fixed text `Greeting issue`, so the name appears only in the body.

## Failure to remove

`src/cli.ts` passes `--title 'Greeting issue'` to `gh issue create` whatever name is given. `src/live-issue.test.ts` (the live test, run only when `RUN_LIVE_ISSUE_TEST=1`) expects the title to contain `Ada` after `bun src/cli.ts --issue Ada`. It fails on the current code.

Related fault on the same path: `gh issue create` has no `--json` or `--jq` option, so the command passes flags `gh` rejects. Opening an issue therefore fails with a `gh` usage error before it can create one, and the title could not be observed at all. The fix must make the command create the issue so that the title can be checked.

## How to observe the fix

- Success: with `RUN_LIVE_ISSUE_TEST=1`, `bun src/cli.ts --issue Ada` exits 0 and prints `Opened issue #<number>.`. `gh issue view <number> --repo pacaplan/archon-live-trial --json title` then reports a title containing `Ada`. The live test in `src/live-issue.test.ts` passes.
- No change: the title is still `Greeting issue` with no name, or the command still exits non-zero with a `gh` flag error.
- A local check that needs no network: a unit test of the title and argument building (a pure function) shows that the title contains the name.

## Scope

Only the `--issue` path of the CLI. Plain `greet <name>` output, the usage message and exit codes stay as they are. Nothing in `openspec/specs/` is created or edited.

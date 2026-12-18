# Design: fix the greeting issue title

The work item gives no plan. This one fills the gaps from the repository.

## Plan

1. In `src/cli.ts`, or in a small helper module used by it, build the issue title from the name as `Greeting issue for <name>`. Keep the body `Greeting requested for <name>.`.
2. Expose the argument list for `gh issue create` through a pure function, for example `issueCreateArgs(name)` in `src/issue.ts`. It takes the name and returns the full `gh` argument array. This lets a local unit test check the title without a network call. Keep `--repo pacaplan/archon-live-trial` and the body as they are.
3. Remove `--json number --jq .number` from the arguments, because `gh issue create` does not support them (verified with `gh issue create --help`, gh 2.88.1). `gh issue create` prints the new issue's URL on stdout. Take the issue number from the trailing `/issues/<number>` of that URL and keep the existing success output `Opened issue #<number>.`. If no number can be found in the output, print an error to stderr and exit 1.
4. Keep the existing failure handling: when `gh` exits non-zero, print its stderr (or `Could not open the greeting issue.`) and exit with its status.
5. Add a local test, for example `src/issue.test.ts`, covering `issueCreateArgs`: the title includes the name, the body includes the name, the repo is `pacaplan/archon-live-trial`, and there is no `--json` or `--jq`. Add a test for the number parser on a sample URL.
6. Leave `src/live-issue.test.ts` as is. It already opens one issue and closes it in `finally`. Adjust it only if the work needs it, and keep its cleanup guarantee: every issue it opens is closed.

## Behavior changes

- Observable change: the issue title now includes the name, and `--issue` now succeeds where it failed on the `gh` flag error. Both are required by the work item, and the evidence points to one reasonable result. The existing live test expects the name in the title, the success line `Opened issue #<number>.` and the body text.
- The exact title wording (`Greeting issue for <name>`) is the one choice left open. The old title was `Greeting issue` and the test only needs the name in it, so appending the name keeps the old text. This does not need a product decision.
- If the implementor finds that any further observable change is needed, the rule is: if the repository evidence (tests, docs, comments, specs) points to one reasonable result, make the change and record it in the decision log as a forced change. If there are multiple reasonable outcomes, write the question and the options in the blocked record and stop.
- Maintenance implementation never creates or edits specs. Do not touch `openspec/specs/`.

## Departures

None from a plan in the work item, since it gave no steps. Step 3 goes beyond the title because the repository makes the title unobservable otherwise (`gh` rejects the flags).

# Design: document greet CLI usage

## Plan

The work item asks for a README update and gives no further plan.

1. Add a short section to `README.md` that documents how to use the CLI:
   - From the repository root, run `bun src/cli.ts <name>` (the form `AGENTS.md` uses). `package.json` names the command `greet` and points its `bin` entry at `src/cli.ts`, so the spec's `greet <name>` is the same program.
   - With a name as the first argument, it prints `Hello, <name>!` and exits 0. An example is `bun src/cli.ts Ada`, which prints `Hello, Ada!`.
   - With no name, it prints `usage: greet <name>` to standard error and exits 1.
2. Document the test command: `bun test`, run from the repository root. It is the `test` script in `package.json`.
3. Keep the existing README text about the live-trial fixture. Place the new content so that it reads naturally with it.

## Decisions

- Document only behavior that exists and that the greeting spec states. The `greet.json` greeting from the open `add-greeting-config` change is not implemented, so the README must not describe it as available.
- Give no install or linking steps. `package.json` marks the package private, and the repository describes no way to install `greet` on `PATH`. Do not claim that a bare `greet` command works in a fresh checkout.

## Behavior changes

None are intended. A necessary observable change is in scope only if the evidence points to one reasonable result. Use this definition and the repository's tests, docs, comments and any relevant existing specs as evidence; specs are not required. If a change is forced and has one reasonable outcome, record it in the decision log. If there are multiple reasonable outcomes, write the question and the options in the blocked record and stop. Maintenance implementation never creates or edits specs.

## Departures from the plan

None.

## Scope limits

Change only `README.md`. Do not touch source, tests, `package.json`, specs or other change folders.

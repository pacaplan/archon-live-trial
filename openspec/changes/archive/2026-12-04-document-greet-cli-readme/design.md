# Design: document the greet CLI in the README

## Plan

The work item states the goal and the sources to stay consistent with. It gives no steps, so these are filled from the repository.

1. In `README.md`, add a section about the `greet` CLI. Keep the existing title and all existing fixture text as it is.
2. Document how to run it from a checkout: `bun src/cli.ts <name>`, with the example `bun src/cli.ts Ada`, which prints `Hello, Ada!`.
3. Document the two behaviors in `openspec/specs/greeting/spec.md`:
   - With a name as the first argument, the CLI prints `Hello, <name>!` and exits 0.
   - With no name, it prints `usage: greet <name>` to standard error and exits 1.
4. Document the test command: `bun test`. This is what the `test` script in `package.json` runs, and what `AGENTS.md` and CI use.

## Constraints

- The spec and the usage line call the command `greet`, and `package.json` declares a `greet` bin pointing at `src/cli.ts`. The package is private and the repository has no install or link step, so do not tell readers that `greet` is already on their `PATH`, and do not invent install instructions. Show `bun src/cli.ts` as the command to run.
- Document only what the CLI does now. `greet.json` and a configurable greeting belong to the unimplemented `add-greeting-config` change and must not appear as CLI behavior.
- The existing README sentences about the fixture, including the mention of `add-greeting-config`, are outside this work. Leave them unchanged.

## Behavior changes

None are intended. A necessary observable change is in scope only if the evidence points to one reasonable result. Use this definition and repository tests, docs, comments and any relevant existing specs as evidence without requiring specs. If a change is forced, record it in the decision log. If there are multiple reasonable outcomes, write the question and the options in the blocked record and stop. Maintenance implementation never creates or edits specs.

## Departures from the work item

None.

## Scope

Edit only `README.md`. Do not touch `src/`, `package.json`, `AGENTS.md`, CI, specs or other change folders.

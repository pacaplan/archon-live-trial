# Design: extract greeting format helper

## Plan

The work item gives no step-by-step plan beyond "isolate the greeting formatting in a small named helper". The steps below fill in the details.

1. In `src/greet.ts`, add a small helper `formatGreeting(name: string): string` that returns `` `Hello, ${name}!` ``. Keep it module-private (not exported) so the public surface does not change.
2. Change `greet(name)` to `return formatGreeting(name);`. Keep `greet`'s signature and export as they are.
3. Leave `src/cli.ts`, `src/usage.ts` and the usage behavior untouched. Leave `src/greet.test.ts` unchanged. Do not add a test for the private helper; the existing test covers it through `greet`.
4. Verify with `bun test src/greet.test.ts`, then full `bun test`, and the CLI output for `Ada`, plus the no-name usage path.

## Behavior changes

None are intended. If the implementor finds that any observable change is forced (output, stream, exit code), they must record it in the decision log. If more than one reasonable outcome exists, they must write the question and the options in the blocked record and stop. Maintenance implementation never creates or edits specs.

## Departures from the plan

None. The repository allows every step as written.

## Scope limits

Touch only `src/greet.ts`. Do not touch specs, the existing `openspec/changes/*` changes, `package.json`, or other files. Add no dependencies.

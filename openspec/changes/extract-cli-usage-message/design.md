# Design: extract CLI usage message

## Plan (from the work item)

1. Add `src/usage.ts` exporting `usageMessage()`. It returns the current usage string, `usage: greet <name>`, with no trailing newline. `console.error` supplies the newline, as it does today.
2. In `src/cli.ts`, import `usageMessage` from `./usage.ts`. The existing import style uses the `.ts` extension. Replace the string literal in the no-name `console.error(...)` call with `usageMessage()`. Leave the `process.exit(1)` and the greeting path unchanged.
3. Add focused tests for the helper in `src/usage.test.ts`. Assert that `usageMessage()` returns exactly `usage: greet <name>`. Keep `src/greet.test.ts` and any existing behavior tests passing unchanged.
4. Verify both CLI invocations and `bun test`.

## Behavior changes

None are intended. If the implementor finds that any observable change is forced (output, stream, exit code), they must record it in the decision log. If more than one reasonable outcome exists, they must write the question and the options in the blocked record and stop. Maintenance implementation never creates or edits specs.

## Departures from the plan

None. The repository allows every step as written.

## Scope limits

Touch only `src/usage.ts`, `src/usage.test.ts` and `src/cli.ts`. Do not touch specs, the existing `openspec/changes/add-greeting-config` change, or other files.

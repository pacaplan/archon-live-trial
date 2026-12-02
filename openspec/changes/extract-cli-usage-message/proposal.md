# Proposal: extract CLI usage message

## Outcome

Refactor only. The CLI usage string moves from `src/cli.ts` into a small exported helper `usageMessage()` in a new `src/usage.ts`. `src/cli.ts` calls it on the no-name path. User-visible behavior does not change.

## Behavior to preserve

- `bun src/cli.ts` with no name exits 1, writes exactly `usage: greet <name>` (plus the trailing newline from `console.error`) to stderr, and writes nothing to stdout.
- `bun src/cli.ts Ada` writes exactly `Hello, Ada!` to stdout and exits 0.
- Output streams and exit codes stay byte-for-byte the same as before the change.

## How to observe it

- Run both CLI invocations before and after the change. Compare stdout, stderr and the exit code. They must be identical.
- `bun test` passes, including the new focused tests for `usageMessage()`.
- Success looks different from no change in the source only: `src/usage.ts` exists and exports `usageMessage()`, and `src/cli.ts` no longer holds the usage literal.

Source: https://github.com/pacaplan/archon-live-trial/issues/14 (saved work item). No specs are assumed or edited.

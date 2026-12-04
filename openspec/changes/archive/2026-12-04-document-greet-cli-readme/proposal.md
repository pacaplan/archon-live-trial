# Proposal: document the greet CLI in the README

## Outcome

Documentation only. `README.md` documents how the existing `greet` CLI behaves and which command runs its tests. No code, test, configuration or spec changes.

The work item asks for the documentation to be consistent with `openspec/specs/greeting/spec.md` and `package.json`.

## Observation that distinguishes success from no change

Today `README.md` describes only the live-trial fixture. It gives no invocation, output, error behavior or test command.

After the change, a reader of `README.md` alone can tell:

- how to run the CLI from a checkout: `bun src/cli.ts <name>`;
- that it prints `Hello, <name>!` for the name given as its first argument and exits 0;
- that with no name it prints `usage: greet <name>` to standard error and exits 1;
- that the tests are run with `bun test`.

Running each documented command in the repository produces the documented result.

## Source

Saved work item; it names no tracker issue.

# Proposal: document greet CLI usage

## Outcome

`README.md` documents what the existing greet CLI does and the command users run to test it. The documentation agrees with `openspec/specs/greeting/spec.md` and `package.json`. This is a documentation change only. CLI behavior does not change.

## The gap to remove

Today `README.md` describes the repository as a live-trial fixture. It does not say how to run the CLI, what it prints, how it fails without a name, or how to run the tests.

## How to observe success

A reader of `README.md` alone can find all of the following. With no change, none of them is there.

- Running the CLI with a name (`greet <name>`) prints `Hello, <name>!` and exits 0.
- Running it with no name prints `usage: greet <name>` to standard error and exits 1.
- The command that tests the CLI is `bun test`, which is what the `test` script in `package.json` runs.

Each documented command, run from the repository root, gives the documented result.

Source: the saved work item (a text request with no tracker issue).

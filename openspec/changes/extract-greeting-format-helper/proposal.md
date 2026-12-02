# Proposal: extract greeting format helper

## Outcome

Refactor only. In `src/greet.ts`, the greeting template moves into a small named helper, `formatGreeting(name)`. The exported `greet(name)` calls it. User-visible behavior does not change.

## Behavior to preserve

- `bun src/cli.ts Ada` writes exactly `Hello, Ada!\n` to stdout, nothing to stderr, and exits 0.
- `bun src/cli.ts` with no name keeps its usage behavior: exit 1, `usage: greet <name>\n` on stderr, empty stdout.
- `greet('Ada')` still returns `Hello, Ada!`. The public exports of `src/greet.ts` and the CLI interface stay the same. No dependencies are added.

## How to observe it

- Capture stdout, stderr and the exit code of both CLI invocations before and after the change. They must be byte-for-byte identical.
- The existing `src/greet.test.ts` passes unchanged.
- Success differs from no change only in the source: `src/greet.ts` has a named helper that holds the template literal, and `greet` delegates to it.

Source: https://github.com/pacaplan/archon-live-trial/issues/19 (saved work item). No specs are assumed or edited.

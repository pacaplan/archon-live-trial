# Test plan: document greet CLI usage

## Outcome check

- Read `README.md` and confirm that it states the invocation, the greeting output with exit 0, the no-name usage line on standard error with exit 1, and the test command.
- Compare those statements with `openspec/specs/greeting/spec.md` (both requirements) and with the `bin` and `test` entries in `package.json`. There must be no contradiction and no claim of unimplemented behavior.
- From the repository root, run the documented commands:
  - `bun src/cli.ts Ada` writes `Hello, Ada!` to standard output, nothing to standard error, and exits 0.
  - `bun src/cli.ts` writes nothing to standard output, writes `usage: greet <name>` to standard error, and exits 1.
  - `bun test` passes.
- Check the rendered Markdown source so that `<name>` is inside code spans or code blocks and is not hidden as an HTML tag.

## Must keep working

- `bun test` passes.
- The existing README information about the live-trial fixture and its link stay.
- The diff for the implementation touches only `README.md`.

## Acceptance limits

The work item gives no limits, so these apply.

- Local testing only: reading repository files, and running `bun src/cli.ts` and `bun test` in the worktree.
- No paid use, and no credentials or secrets.
- No changes to outside systems.
- Cleanup: remove any temporary files created for output captures. Leave no stray files in the worktree.

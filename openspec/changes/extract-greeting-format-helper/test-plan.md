# Test plan: extract greeting format helper

## Outcome check

- Focused test: `bun test src/greet.test.ts` passes unchanged, asserting `greet('Ada')` is `Hello, Ada!`.
- CLI, with name: run `bun src/cli.ts Ada` and capture stdout, stderr and the exit code separately. Expect stdout equal to `Hello, Ada!\n`, empty stderr and exit code 0.
- Optionally, capture the same outputs on the base commit first and compare them byte for byte.

## Must keep working

- CLI, no name: `bun src/cli.ts` gives empty stdout, stderr equal to `usage: greet <name>\n`, and exit code 1.
- Full `bun test` passes, including `src/usage.test.ts`.
- Output streams, exit codes and the public exports are unchanged. `package.json` is unchanged and has no new dependencies.

## Acceptance limits

- Local repository testing only: `bun test` and `bun src/cli.ts` runs in the worktree.
- No paid services, no credentials or secrets, and no network use.
- No changes to outside systems beyond what the work item allows.
- Cleanup: remove any temporary files or directories created for captures. Leave no stray files in the worktree beyond the planned source change.

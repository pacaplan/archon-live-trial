# Test plan: extract CLI usage message

## Outcome check

- Unit: `src/usage.test.ts` asserts `usageMessage()` returns exactly `usage: greet <name>`.
- CLI, no name: run `bun src/cli.ts` and capture stdout, stderr and the exit code separately. Expect an empty stdout, stderr equal to `usage: greet <name>\n`, and exit code 1.
- CLI, with name: run `bun src/cli.ts Ada`. Expect stdout equal to `Hello, Ada!\n`, empty stderr and exit code 0.
- Optionally, capture the same outputs on the base commit first and compare them byte for byte.

## Must keep working

- `bun test` passes in full, including the existing `src/greet.test.ts`.
- Output streams and exit codes are unchanged.

## Acceptance limits

- Local repository testing only: `bun test` and `bun src/cli.ts` runs in the worktree.
- No paid services, no credentials or secrets, and no network use.
- No writes to outside systems beyond this issue and its trial PR, per the work item.
- Cleanup: remove any temporary files or directories created for captures. Leave no stray files in the worktree beyond the planned source changes.

# Test plan: document the greet CLI in the README

## Outcome check

Read the new README text, then run each documented command from the repository root, capturing stdout, stderr and the exit code separately:

- `bun src/cli.ts Ada`: stdout `Hello, Ada!`, empty stderr, exit 0.
- `bun src/cli.ts`: empty stdout, stderr `usage: greet <name>`, exit 1.
- `bun test`: all tests pass, exit 0.

Every statement in the README about the CLI must match these results, `openspec/specs/greeting/spec.md` and `package.json`. The README must not describe `greet.json`, a configurable greeting, or install steps the repository does not support.

No new automated test is needed for a documentation change.

## Must keep working

- `bun test` passes.
- The existing README fixture text is unchanged.
- The diff for the implementation touches no code, tests, configuration or specs; the only documentation file edited is `README.md`.

## Acceptance limits

The work item gives no limits, so these apply:

- Local testing only, in the worktree.
- No paid use.
- No changes to outside systems.
- No credentials or secrets.
- Cleanup: remove any temporary files created while capturing output.

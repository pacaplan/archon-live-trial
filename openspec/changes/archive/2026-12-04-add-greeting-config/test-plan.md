## Coverage Strategy

Specifications remain the source of unit-test requirements. This plan records only additional integration and end-to-end obligations, the acceptance testing envelope, and exceptional human-only obligations.

## Integration Tests

### INT-001: The CLI reads greet.json from its working directory

- Covers: "Greeting comes from greet.json", "Default greeting without the file"
- Boundary: the CLI process and the real filesystem
- Setup: a temporary directory, with and without a `greet.json`
- Action: run `bun <repo>/src/cli.ts Ada` with the temporary directory as the working directory
- Assertions: standard output and the exit code match the spec
- Execution: `bun test`

### INT-002: The CLI reports unusable greeting config on one line

- Covers the review-round decision to preserve the failure exit code and show a single diagnostic.
- Set up a temporary working directory with malformed JSON or a non-string `greeting` in `greet.json`.
- Run `bun <repo>/src/cli.ts Ada` and assert exit 1, empty stdout, and exactly one stderr line naming the config file and describing the error.
- Execution: `bun test`

## End-to-End Tests

None. The integration tests run the CLI itself.

## Acceptance Testing Envelope

- Environments and sandboxes: the run's worktree and temporary directories.
- Credentials and secrets: none are needed.
- Authorized effects: local files under the worktree and temporary directories, removed when done.
- Off limits: anything outside the worktree and temporary directories.
- Permitted substitutes: None.
- Known risk areas: None known.

## Human-Only Testing

None.

## Coverage Map

| Requirement or journey | INT | E2E | HT |
| --- | --- | --- | --- |
| Greeting comes from greet.json | INT-001 | — | — |
| Default greeting without the file | INT-001 | — | — |
| One-line diagnostic for unusable greeting config | INT-002 | — | — |

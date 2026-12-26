# Greeting configuration verification checklist

| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | With `{"greeting": "Hi"}` in `greet.json` in the current working directory, the CLI prints `Hi, Ada!` for `Ada` and exits 0. | `specs/greeting-config/spec.md`, “Greeting comes from greet.json” | Automated integration test INT-001 runs `bun <repo>/src/cli.ts Ada` from a temporary working directory containing `greet.json`, asserts stdout and exit code, and removes the fixture directory even if the test fails. |
| CHECK-2 | With no `greet.json` in the current working directory, the CLI prints `Hello, Ada!` for `Ada` and exits 0. | `specs/greeting-config/spec.md`, “Default greeting without the file”. `test-plan.md`, INT-001. | Automated integration test INT-001 runs `bun <repo>/src/cli.ts Ada` from a temporary working directory without `greet.json`, asserts stdout and exit code, and removes the fixture directory even if the test fails. |

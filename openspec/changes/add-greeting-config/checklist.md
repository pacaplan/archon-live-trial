# Checklist: add-greeting-config

| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | With `{"greeting": "Hi"}` in `greet.json` in the current directory, running the CLI with `Ada` prints `Hi, Ada!` and exits 0 | specs/greeting-config/spec.md, "Greeting comes from greet.json", scenario "Custom greeting"; test-plan.md, INT-001 | Integration test INT-001 (`bun test`): run the CLI in a temporary directory with `greet.json`; assert standard output and exit code |
| CHECK-2 | With no `greet.json` in the current directory, running the CLI with `Ada` prints `Hello, Ada!` and exits 0 | specs/greeting-config/spec.md, "Default greeting without the file", scenario "No config file"; test-plan.md, INT-001 | Integration test INT-001 (`bun test`): run the CLI in a temporary directory without `greet.json`; assert standard output and exit code |

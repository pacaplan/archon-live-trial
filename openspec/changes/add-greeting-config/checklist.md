# Checklist: add-greeting-config

| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | With `{"greeting": "Hi"}` in `greet.json` in the working directory, running the CLI with `Ada` prints `Hi, Ada!` and exits 0 | specs/greeting-config/spec.md, "Custom greeting"; test-plan.md, INT-001 | INT-001 (integration, `bun test`): run the CLI in a temporary directory with the file and assert standard output and exit code |
| CHECK-2 | With no `greet.json` in the working directory, running the CLI with `Ada` prints `Hello, Ada!` and exits 0 | specs/greeting-config/spec.md, "No config file"; test-plan.md, INT-001 | INT-001 (integration, `bun test`): run the CLI in an empty temporary directory and assert standard output and exit code |
| CHECK-3 | `greet` returns `<greeting>, <name>!` for a supplied greeting, and `Hello, <name>!` when the greeting is omitted or `undefined` | specs/greeting-config/spec.md, "Greeting comes from greet.json" and "Default greeting without the file" | Unit test of `greet` (`bun test`) |
| CHECK-4 | `readGreeting(dir)` returns the string `greeting` field of `<dir>/greet.json`, and `undefined` when the file does not exist | specs/greeting-config/spec.md, "Greeting comes from greet.json" and "Default greeting without the file" | Unit test of `readGreeting` against temporary directories (`bun test`) |

# Verification checklist: add-greeting-config

| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | With `{"greeting": "Hi"}` in `greet.json` in the current directory, `greet Ada` prints `Hi, Ada!` and exits 0 | specs/greeting-config/spec.md, "Custom greeting"; test-plan.md, INT-001 | Integration test INT-001: run `bun <repo>/src/cli.ts Ada` from a temporary directory holding that file, and assert standard output and exit code |
| CHECK-2 | With no `greet.json` in the current directory, `greet Ada` prints `Hello, Ada!` and exits 0 | specs/greeting-config/spec.md, "No config file"; test-plan.md, INT-001 | Integration test INT-001: run `bun <repo>/src/cli.ts Ada` from an empty temporary directory, and assert standard output and exit code |
| CHECK-3 | `greet(name, greeting)` returns `<greeting>, <name>!`, with `Hello` when no greeting is passed | specs/greeting-config/spec.md, "Greeting comes from greet.json" and "Default greeting without the file"; proposal.md, "Technical Approach" | Unit test of `greet` with and without the second argument |
| CHECK-4 | `readGreeting(dir)` returns the `greeting` field of `<dir>/greet.json`, or `undefined` when the file does not exist | specs/greeting-config/spec.md, "Greeting comes from greet.json" and "Default greeting without the file"; design.md, "Approach" | Unit test of `readGreeting` against temporary directories with and without the file |

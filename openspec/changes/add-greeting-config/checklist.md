# Checklist: add-greeting-config

| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | With `{"greeting": "Hi"}` in `greet.json` in the working directory, running the CLI with `Ada` prints `Hi, Ada!` and exits 0 | specs/greeting-config/spec.md, "Custom greeting"; test-plan.md, INT-001 | Integration test INT-001, case with `greet.json` in a temporary working directory (`bun test`) |
| CHECK-2 | With no `greet.json` in the working directory, running the CLI with `Ada` prints `Hello, Ada!` and exits 0 | specs/greeting-config/spec.md, "No config file"; test-plan.md, INT-001 | Integration test INT-001, case with an empty temporary working directory (`bun test`) |
| CHECK-3 | `greet(name, greeting)` returns `<greeting>, <name>!`, with `Hello` as the default greeting | design.md, "Approach"; proposal.md, "Technical Approach" | Unit test of `greet` with and without the second argument |
| CHECK-4 | `readGreeting(dir)` returns the `greeting` field of `<dir>/greet.json`, or `undefined` when the file does not exist | design.md, "Approach" | Unit test of `readGreeting` against temporary directories with and without the file |
| CHECK-5 | The change reads no other config field, and adds no flag or environment variable that names another config file | proposal.md, "Out of Scope" | Inspection of `src/cli.ts` and `src/config.ts` |

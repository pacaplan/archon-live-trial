| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | `greet(name, greeting)` returns `<greeting>, <name>!`, and uses "Hello" when no greeting is given | design.md, "Approach"; proposal.md, "Technical Approach" | Unit test of `greet` in `src/greet.ts` |
| CHECK-2 | `readGreeting(dir)` returns the string `greeting` field of `<dir>/greet.json` | specs/greeting-config/spec.md, "Greeting comes from greet.json" | Unit test of `readGreeting` with a temporary directory holding `{"greeting": "Hi"}` |
| CHECK-3 | `readGreeting(dir)` returns `undefined` when `<dir>/greet.json` does not exist | specs/greeting-config/spec.md, "Default greeting without the file"; design.md, "Approach" | Unit test of `readGreeting` with an empty temporary directory |
| CHECK-4 | With `{"greeting": "Hi"}` in `greet.json` in the working directory, `greet Ada` prints `Hi, Ada!` and exits 0 | specs/greeting-config/spec.md, "Custom greeting"; test-plan.md, INT-001 | INT-001 via `bun test` |
| CHECK-5 | With no `greet.json` in the working directory, `greet Ada` prints `Hello, Ada!` and exits 0 | specs/greeting-config/spec.md, "No config file"; test-plan.md, INT-001 | INT-001 via `bun test` |
| CHECK-6 | The CLI reads the config synchronously with `node:fs` from `process.cwd()`, and offers no flag or environment variable naming another config file | proposal.md, "Technical Approach" and "Out of Scope"; design.md, "Decisions" | Inspection of `src/cli.ts` and `src/config.ts` |

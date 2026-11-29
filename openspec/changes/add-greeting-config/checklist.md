# Verification checklist

| ID | Behavior | Spec reference | How to verify |
|---|---|---|---|
| CHECK-1 | The CLI reads `greet.json` from its working directory and prints the configured greeting. | `specs/greeting-config/spec.md`, “Custom greeting” | Automated integration test `INT-001`. Start the CLI with `Ada` in a temporary working directory containing `greet.json` with `{"greeting":"Hi"}`. Assert stdout is `Hi, Ada!\n` and the exit code is `0`. |
| CHECK-2 | The CLI uses `Hello` when `greet.json` is absent from its working directory. | `specs/greeting-config/spec.md`, “No config file” | Automated integration test `INT-001`. Start the CLI with `Ada` in a temporary working directory without `greet.json`. Assert stdout is `Hello, Ada!\n` and the exit code is `0`. |
| CHECK-3 | `greet` formats a supplied greeting and defaults to `Hello` when the second argument is omitted or `undefined`. | `design.md`, “Approach” | Formatter unit test. Call `greet` with `Ada` and `Hi`, with `Ada` alone, and with `Ada` and `undefined`. Assert the exact returned strings, including punctuation. |
| CHECK-4 | `readGreeting(dir)` returns the string field from `<dir>/greet.json` and returns `undefined` when the file is missing. | `design.md`, “Approach” | Config reader unit test. Pass a temporary directory to `readGreeting` with a valid config fixture and with no config file. Assert the configured string and `undefined`, respectively. |

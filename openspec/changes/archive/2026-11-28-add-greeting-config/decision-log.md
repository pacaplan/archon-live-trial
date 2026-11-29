## DECIDE-1: Handle invalid or unreadable configuration

- Step — Implement `add-greeting-config`.
- Question — How should the loader handle a present file with invalid JSON, a missing or non-string greeting, or a read error?
- Requirement — The spec accepts a string greeting, and the design returns `undefined` when the file is absent.
- Decision — Return `undefined` on `ENOENT`; propagate other read and parse errors and throw a type error for a missing or non-string greeting.
- Alternatives — Fall back to `Hello` for invalid configuration, or coerce a supplied non-string greeting to text.
- Rationale — The approved definition ties the default to an absent file and defines a string contract for custom greetings. An error keeps invalid configuration visible. The targeted unit result is in `evidence/invalid-config.txt`.
- If wrong — Users expecting a fallback for invalid or unreadable files will see the CLI exit with an error until they correct or remove the file.
- Settled in review round 1. The reviewer chose to keep the error behavior and add tests for a missing greeting in `{}` and a file that the process cannot read. Both cases are covered in `src/config.test.ts`. Evidence is in `evidence/review-round-2-config-unit.txt`.

## DECIDE-2: Audit: accept an error for a present config without a string greeting

- Step — Audit of the `add-greeting-config` implementation.
- Question — Is it valid to fail on a present `greet.json` that is invalid, unreadable, or lacks a string `greeting`? In particular, should `{}` print `Hello` instead?
- Requirement — The spec defines output for a string `greeting` and defaults to `Hello` when the file does not exist. `design.md` says `readGreeting(dir)` returns the `greeting` field, or `undefined` when the file does not exist. The proposal calls the file optional.
- Decision — Accept the implementation. The approved definition does not specify these cases, so no code change or finding is required.
- Alternatives — Return `undefined` for a valid object with no `greeting`, which a literal reading of "returns the `greeting` field" also allows; or fall back to `Hello` for any invalid config.
- Rationale — The only default the spec requires is for an absent file, and the declared result is a string or the absent-file `undefined`. Failing does not weaken either requirement. `invalid-config.txt` covers invalid JSON and a numeric greeting only; the missing-field and non-`ENOENT` read-error paths were checked by reading `src/config.ts`, not by a test.
- If wrong — A `greet.json` such as `{}` makes the CLI exit with an error where the user expected `Hello, <name>!`.

## DECIDE-3: Audit: the configured greeting takes precedence over the existing "Greet by name" requirement

- Step — Audit of the `add-greeting-config` implementation.
- Question — `openspec/specs/greeting/spec.md` requires `Hello, <name>!` for a given name, without qualification. Does that conflict with printing the configured greeting?
- Requirement — Existing "Greet by name"; added "Greeting comes from greet.json"; the proposal says the field replaces "Hello" and lists no modified capabilities.
- Decision — The added requirement governs when `greet.json` supplies a string greeting; "Greet by name" continues to describe the output without the file. Leave the approved specs unchanged.
- Alternatives — Treat the overlap as blocking, or amend the existing requirement with a modified-capability delta, which would change the approved definition.
- Rationale — The change's purpose is explicit, so only one implementation satisfies its intent.
- If wrong — Nothing changes in the code, but after archiving, the main specs would hold an unqualified `Hello` requirement beside the configurable one until its wording is qualified.
- Settled in review round 1. The reviewer chose to scope the base greeting rule and its scenario to runs without `greet.json` and fill in the archived capability's purpose. The changes are in the live specs under `openspec/specs/`.

## DECIDE-4: Acceptance observation: malformed config at CLI boundary

- Step — Acceptance round 0 for `add-greeting-config` at `c6a7af28490645396f8b19cca8dfead99c2a1e09`.
- Question — Should malformed `greet.json` terminate `greet Ada`, or should it fall back to the default greeting?
- Requirement — The approved spec defines string greetings and default behavior when the file is absent; malformed-file behavior is unspecified.
- Reading tested — `greet.json` containing `{` causes the CLI to emit no stdout, exit 1, and print a SyntaxError naming the absolute config path. Evidence: `acceptance-commands/round-0/explore-malformed.txt`.
- Alternatives — Fail with a path-specific error; or treat malformed config as absent and print `Hello, Ada!`.
- Rationale — The run confirms the implementation's chosen behavior but does not resolve the product expectation.
- What breaks if wrong — Callers relying on a default greeting may stop when an existing config is malformed.

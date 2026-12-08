## DECIDE-1: Implementation — configuration errors

- Step — Implement `readGreeting` and connect it to the CLI.
- Question — What happens when the file exists but cannot supply a string, or the read fails?
- Requirement — A string from the working directory's `greet.json` is used verbatim. A missing config returns `undefined` and yields the default greeting. See `evidence/approved-config-requirements.txt`.
- Decision — Interpret a read that returns `ENOENT` as a missing file. For other read errors, malformed JSON, and JSON without a string `greeting`, fail with a diagnostic that identifies the config path and exit 1. Keep empty strings valid. Keep the existing required-name check before loading config, as shown in `evidence/pre-change-cli.txt`.
- Alternatives — Fall back to Hello for unusable config, allow non-string values to reach the formatter, or let errors surface as uncaught exceptions.
- Rationale — The design reserves the default for missing files, and the spec accepts every string. An explicit diagnostic tells the caller where to fix a config problem. Preserving the order of the required-name check keeps the existing usage behavior.
- What breaks if wrong — A caller that expects a successful default greeting from invalid config will now receive an error. If an unresolved symlink is intended to count as a present file, the underlying `ENOENT` will instead select the default greeting.

## DECIDE-2: Audit — configured greeting precedence

- Step — Reconcile the change with the existing greeting specification.
- Question — Which greeting applies when the existing spec calls for `Hello` and the working directory supplies a string greeting?
- Requirement — `openspec/specs/greeting/spec.md` defines `Hello` for a named invocation. The approved proposal and `specs/greeting-config/spec.md` specify a configured greeting and retain `Hello` when the file is absent.
- Decision — Apply the config-specific rule when `greet.json` supplies a string, including an empty string. Apply the existing default to named invocations with no config.
- Alternatives — Apply the existing `Hello` rule to every named invocation, or treat the two requirements as a blocker.
- Rationale — The approved change explicitly describes when to replace `Hello` and when to retain it. Both scenarios have a defined outcome.
- What breaks if wrong — A configuration may change the output of a caller that expects `Hello` unconditionally, or a configured caller may lose the approved override.

## DECIDE-3: Audit — configuration failure behavior

- Step — Review the configuration reader and CLI error handling against the approved change and the implementation decision above.
- Question — May a present but unusable config fall back to the default, and how does the reader interpret `ENOENT` from the synchronous read?
- Requirement — `design.md` assigns `undefined` to the missing-file case. `specs/greeting-config/spec.md` specifies a string greeting for valid config and `Hello` when the file is absent.
- Decision — Accept the recorded policy that `ENOENT` means there is no resolvable config file. For other read errors, malformed JSON, or absence of a string greeting in the parsed JSON, retain a path-specific diagnostic on stderr and exit status 1. Treat the CLI outcome as an implementation claim that requires evidence.
- Alternatives — Use `Hello` for unusable config, let the exception surface directly, or inspect directory entries separately to distinguish a broken symlink from an absent file.
- Rationale — The approved fallback concerns an absent file. A synchronous read distinguishes that case from other read failures, and the diagnostic identifies what needs correction when an existing config cannot supply a greeting.
- What breaks if wrong — Callers expecting `Hello` with an invalid file receive a failure. Callers expecting an error for a broken symlink receive `Hello` when the read reports `ENOENT`.

## DECIDE-4: Audit — required-name validation order

- Step — Review the existing usage requirement at the CLI entry point after adding configuration loading.
- Question — Does a configuration error take precedence when the invocation omits the name?
- Requirement — `openspec/specs/greeting/spec.md` requires `usage: greet <name>` on stderr and exit status 1 when no name is given. The change specifies how to select the greeting for a named invocation.
- Decision — Validate the name before loading config. The required usage message applies even when the working directory contains malformed config.
- Alternatives — Load the config before checking arguments, or scope the usage behavior to working directories with valid or absent config.
- Rationale — The existing usage requirement applies whenever the argument is omitted. The approved change provides no exception for configuration errors.
- What breaks if wrong — Callers can receive a config diagnostic in place of the required usage message for an invocation with no arguments.

## DECIDE-5: Before-PR review — config file type and absence

- Step — Address the config read findings.
- Question — Which filesystem entries count as an optional config file?
- Requirement — Read the working directory's `greet.json` as JSON, and use the default when that file does not exist.
- Decision — Open nonblocking and check that the open descriptor identifies a regular file. Keep symlinks to regular files usable. After `ENOENT`, check the directory entry with `lstatSync` and treat an existing dangling symlink as a read failure. This supersedes the earlier interpretation of `ENOENT` for that case.
- Alternatives — Inspect the file type before opening, or treat a dangling symlink as equivalent to no config entry.
- Rationale — Nonblocking open avoids waiting for a FIFO writer. Checking the descriptor classifies the entry actually opened. Looking up the directory entry preserves the distinction between an absent config and a broken explicit reference.
- What breaks if wrong — A workflow sourcing JSON through a FIFO will receive a read diagnostic. A workflow that used a dangling symlink to opt into the default will receive exit status 1.
- Evidence — `evidence/before-pr-review-unit.log` records the FIFO, symlink, and absent-file unit tests.

## DECIDE-6: Before-PR review — config decoding and diagnostics

- Step — Address the encoding and diagnostic findings.
- Question — What should happen when a file cannot be decoded as UTF-8 or the underlying failure contains control characters?
- Requirement — Parse the config as JSON, use a valid string verbatim, and identify the config path on failure.
- Decision — Reject invalid UTF-8 during decoding. Preserve the previous treatment of a UTF-8 BOM by leaving it for JSON.parse to handle. Include the underlying error message in config diagnostics and escape control characters in stderr diagnostics.
- Alternatives — Decode with replacement characters, omit cause details, or emit the cause verbatim.
- Rationale — Strict decoding prevents corrupt bytes from becoming a successful greeting. Cause details distinguish read failures. Escaping controls keeps a config-controlled path or parser diagnostic on one readable line.
- What breaks if wrong — Legacy-encoded config that previously succeeded with replacement characters now fails. A consumer matching raw stderr exactly will need to account for the appended reason or escaped controls.
- Evidence — `evidence/before-pr-review-unit.log` records the strict-decoding and diagnostic formatter tests.

## DECIDE-7: Before-PR review — config installed during lookup

- Step — Resolve the stale read failure when config is installed concurrently.
- Question — How should the loader reconcile a missing-file open error with a subsequent lookup that sees the entry?
- Requirement — Use a readable config when present and fall back when the file is absent.
- Decision — Retry once if opening the config reports `ENOENT` and the directory entry now exists. If the entry is absent after either failed read, return the default. If the second attempt still fails with the entry present, report the current read error.
- Alternatives — Report the first error immediately, or retry without a fixed bound.
- Rationale — One retry handles ordinary atomic installation and bounds the work for a persistently dangling symlink or a repeatedly replaced config.
- What breaks if wrong — A config that appears only after the final lookup may miss that invocation. Repeated concurrent replacement can still produce a read error after the retry.
- Evidence — `evidence/before-pr-review-round-2-unit.log` records the concurrent installation, missing-file, and dangling-symlink unit tests.

## DECIDE-8: Review finding REVIEW-1, before the pull request: Config reads can block indefinitely or exhaust memory

- Question: Must this finding be fixed before the change is accepted? (src/config.ts:8, medium quality)
- Requirement: the quality review instructions.
- Step: before the pull request review handoff.
- Decision: Declined to fix: Fixed the FIFO hang with a nonblocking open and a regular-file check. Large regular files can still exhaust memory. A fixed size limit would reject valid configurations and needs approval as a requirement change. The reviewer accepted it.
- Alternatives: fix or leave the finding open.
- What breaks if wrong: If greet.json resolves to a named pipe with no writer, readFileSync blocks before the CLI can print a greeting or an error. A file that supplies a large or continuous stream can also exhaust memory because the entire input is buffered before JSON validation.
- Rationale: suggested fix: Use a nonblocking open, require a regular file, and enforce a byte limit while reading. Import constants, openSync, fstatSync, readSync, and closeSync from node:fs, then replace the read inside the existing try block with:
const fd = openSync(configPath, constants.O_RDONLY | constants.O_NONBLOCK);
try {
  if (!fstatSync(fd).isFile()) throw new Error('Expected a regular file');
  const limit = 1024 * 1024;
  const buffer = Buffer.allocUnsafe(limit + 1);
  let size = 0;
  while (size < buffer.length) {
    const count = readSync(fd, buffer, size, buffer.length - size, null);
    if (count === 0) break;
    size += count;
  }
  if (size > limit) throw new Error('Config exceeds 1 MiB');
  contents = buffer.toString('utf8', 0, size);
} finally {
  closeSync(fd);
}; fixer declined: Fixed the FIFO hang with a nonblocking open and a regular-file check. Large regular files can still exhaust memory. A fixed size limit would reject valid configurations and needs approval as a requirement change.; reviewer accepted: The nonblocking open and descriptor type check address the FIFO hang and reject other nonregular files before reading. Large regular files can still exhaust memory. A fixed size cap would change which configurations are accepted.. Result: review/before-pr.md

## DECIDE-9: Review finding REVIEW-2, before the pull request: A working-directory config can inject terminal controls

- Question: Must this finding be fixed before the change is accepted? (src/cli.ts:12, medium security)
- Requirement: the security review instructions.
- Step: before the pull request review handoff.
- Decision: Declined to fix: Escaping terminal controls on stdout would change the configured string. The approved output rule applies to every string and has no terminal exception. The terminal-control risk remains. The reviewer accepted it.
- Alternatives: fix or leave the finding open.
- What breaks if wrong: Someone who controls a shared checkout can supply its greet.json. readGreeting accepts any string, greet interpolates it, and console.log passes the result directly to the terminal. When another user runs greet from that checkout, embedded terminal controls can erase or rewrite visible output and make the command appear to have printed something else.
- Rationale: suggested fix: Escape control characters at the terminal output boundary. Replace the log statement with:
const message = greet(name, readGreeting(process.cwd()));
const output = process.stdout.isTTY
  ? message.replace(/[\x00-\x1f\x7f-\x9f]/gu, char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'))
  : message;
console.log(output);; fixer declined: Escaping terminal controls on stdout would change the configured string. The approved output rule applies to every string and has no terminal exception. The terminal-control risk remains.; reviewer accepted: The terminal-control risk remains. Escaping stdout would alter configured strings under the approved verbatim-output rule.. Result: review/before-pr.md

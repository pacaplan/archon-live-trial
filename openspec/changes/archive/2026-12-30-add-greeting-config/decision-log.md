## DECIDE-1: Implement greeting config error handling

- Step — Implement add-greeting-config.
- Question — When should a config read or parse failure use the default greeting?
- Requirement — The spec requires a custom greeting for a string field and Hello when the file is absent. The design maps the absent file to undefined.
- Decision — Use the default for a missing file. Surface JSON parse failures, missing or non-string greeting fields, and other filesystem errors as errors.
- Alternatives — Fall back to Hello for invalid or unreadable files, or coerce non-string values into strings.
- Rationale — Reporting errors exposes unusable config and preserves the spec's string contract. The approved scenarios and config control flow are captured in `evidence/check-4-inspection.txt`.
- If wrong — Callers expecting a fallback for invalid or unreadable files will receive a failed CLI invocation.

## DECIDE-2: Audit UTF-8 greeting config with a byte order mark

- Step — Audit add-greeting-config against the approved definition.
- Question — Does a local `greet.json` with a leading UTF-8 byte order mark and a valid string `greeting` fall under the custom-greeting requirement?
- Requirement — The greeting-config spec requires the CLI to use the string `greeting` from `greet.json` in the current directory. The proposal and design require parsing that file and passing the greeting to `greet`.
- Decision — Treat one leading UTF-8 byte order mark as an encoding signature. Apply the custom-greeting requirement to the JSON content after that signature. Keep the implementor's error policy for genuinely malformed or unreadable config and config without a string greeting.
- Alternatives — Reject any leading byte order mark as a JSON syntax error, or fall back to `Hello` when one is present.
- Rationale — The file is local and edited by users. Its leading encoding signature does not change the string field in the JSON content. A fallback would discard that field and would extend the absence scenario to a present config file.
- If wrong — Consumers relying on a leading byte order mark to make an otherwise usable file fail would see their configured greeting printed.

## DECIDE-3: Reject non-regular greeting config files

- Step — Resolve REVIEW-1 before the pull request.
- Question — How should the CLI handle a named pipe or other special file at the config path?
- Requirement — Read the local JSON config synchronously and use its string greeting.
- Decision — Open without blocking, verify that the opened descriptor points to a regular file, and close it after reading or rejecting it.
- Alternatives — Read from the special file as a stream, or check the path before opening it.
- Rationale — A named pipe can wait indefinitely for a writer. Checking the descriptor validates the object that will actually be read. The passing no-writer regression is in `evidence/review-fix-int-001.log`.
- If wrong — A caller providing config through a FIFO or special file receives an error instead of a greeting.

## DECIDE-4: Report dangling greeting config symlinks

- Step — Resolve REVIEW-3 before the pull request.
- Question — Does a dangling symlink count as absent configuration?
- Requirement — Default to Hello when there is no config file in the current directory.
- Decision — After an open fails with ENOENT, check the directory entry without following symlinks. Use the default only when the entry is absent.
- Alternatives — Treat all ENOENT errors as absence, or reject all symlinks.
- Rationale — A dangling symlink is a present entry with an unavailable target. Preserving the diagnostic exposes broken shared config paths. The default and dangling-link cases pass in `evidence/review-fix-int-001.log`.
- If wrong — Callers who deliberately use a dangling link to select the default now receive an error.

## DECIDE-5: Handle config creation after the first open

- Step — Resolve REVIEW-4 before the pull request.
- Question — Which filesystem observation should decide the greeting when the config path changes between open and inspection?
- Requirement — Use the configured greeting when the file is available and Hello when it is absent. A dangling symlink is a config error.
- Decision — Use the first open's missing-file result for non-symlinks. Retry the nonblocking open once if inspection finds a symlink, then use that open's result.
- Alternatives — Retry for any entry found, or propagate the first open error whenever inspection sees an entry.
- Rationale — The first open gives a consistent point at which to decide absence for ordinary files. A symlink is the exceptional case because its target may be unavailable even while the entry exists. The regression tests in `evidence/review-fix-4-tests.log` cover both a new regular file and a newly available symlink target.
- If wrong — An invocation that expects to pick up an ordinary file created after its first open will emit Hello for that invocation.

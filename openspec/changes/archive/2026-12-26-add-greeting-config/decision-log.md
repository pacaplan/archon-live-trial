## DECIDE-1: Implement add-greeting-config — Existing greeting and argument handling

**Question.** How does the configured greeting interact with the existing CLI behavior?

**Requirement.** The existing greeting spec requires a name and a usage error when it is missing. The approved change requires the configured greeting for a supplied name when a valid config exists, and Hello when the file is absent.

**Decision.** Apply the approved greeting rules after the existing name check. Read config only when the CLI has a name to greet.

**Alternatives.** Read config before checking the name, or always print Hello under the existing greeting requirement.

**Rationale.** Checking the name first preserves the usage error even if the directory has an invalid config. The change specifies when the greeting differs from the existing default. See `evidence/greeting-baseline-spec.md`, `evidence/cli-baseline.txt`, and `evidence/greeting-config-definition.md`.

**What breaks if wrong.** A config error could mask the existing missing-name outcome, or a valid config could fail to customize the greeting.

## DECIDE-2: Implement add-greeting-config — Invalid or unreadable config

**Question.** What should happen when the file cannot provide the required string for a reason other than absence?

**Requirement.** The spec defines a valid string and an absent file. The design returns undefined when the file does not exist.

**Decision.** Return undefined on ENOENT. Propagate other read errors and JSON parse errors. Reject a parsed config without a string greeting.

**Alternatives.** Default to Hello for invalid or unreadable files, or coerce non-string values into greeting strings.

**Rationale.** This confines the fallback to the condition named in the design and keeps the string requirement explicit. See `evidence/greeting-config-definition.md`.

**What breaks if wrong.** Callers relying on silent fallback for invalid or inaccessible files would see a CLI error.

## DECIDE-3: Implementation audit — Existing missing-name outcome

**Question.** Does the existing no-name error need CLI evidence in this change?

**Requirement.** The proposal lists no modified capabilities. The existing greeting spec requires `usage: greet <name>` on stderr and exit 1 when no name is supplied. The new spec defines the greeting for an invocation with a name.

**Decision.** Apply the new greeting rules after validating the name, and require evidence for the existing no-name outcome at the CLI entry point touched by the change. That outcome also applies when reading the config would fail.

**Alternatives.** Limit the audit to the two greeting scenarios, or allow config loading to determine the outcome of a no-name invocation.

**Rationale.** The new lookup can fail and is wired into the CLI entry point. A test of the usage string cannot show whether the CLI prints it to stderr and exits 1 before trying to read config.

**What breaks if wrong.** The audit could require CLI error evidence beyond the intended scope, or a config error could mask the required usage error.

## DECIDE-4: Implementation audit — JSON input and config error coverage

**Question.** Does the approved definition require normalizing a byte-order mark or specify an outcome for malformed, unreadable, or structurally invalid config?

**Requirement.** The proposal calls for parsing the file as JSON. The spec defines the greeting when the file contains a string greeting and the default when the file is absent. The design describes a synchronous read and the absence result.

**Decision.** Treat ordinary JSON parsing as compliant. Byte-order mark normalization is optional under this definition. The implementor's choice to surface non-absence errors is compatible with the approved requirements, which specify no separate expected outcome for those inputs.

**Alternatives.** Require the CLI to normalize a byte-order mark before parsing, or specify a fallback or particular failure result for invalid or unreadable config.

**Rationale.** The approved definition sets no encoding-normalization or diagnostic contract. The absent-file case already has an explicit default and its own integration test.

**What breaks if wrong.** Teams using files with a byte-order mark could lose customization, or an intended contract for invalid or unreadable config could go untested.

## DECIDE-5: Before-PR review — Special filesystem entries

**Question.** What should the loader do when the config path opens a special filesystem entry?

**Requirement.** The approved change reads a JSON file in the working directory and defaults when the file is absent.

**Decision.** Open with nonblocking mode and check the opened descriptor. Treat an entry that is not a regular file as an invalid config. Follow symlinks to regular files.

**Alternatives.** Treat a special entry as absent, or check its type by path before opening.

**Rationale.** The opened descriptor check avoids substituting Hello for an invalid entry and checks the same object that is read. See `evidence/review-fix-config.log` and `evidence/review-fix-int-001.log`.

**What breaks if wrong.** A caller that supplies JSON through a named pipe at the config path receives a config error instead of a greeting. The approved definition describes a config file and does not specify a pipe protocol.

## DECIDE-6: Review finding REVIEW-1, before the pull request: Reading greet.json can hang the CLI or exhaust memory

- Question: Must this finding be fixed before the change is accepted? (src/config.ts:7, medium quality)
- Requirement: the quality review instructions.
- Step: before the pull request review handoff.
- Decision: Declined to fix: The prior fix handles named pipes and devices. Large regular files can still exhaust memory. A 64 KiB cap would reject valid configurations that the approved spec requires the CLI to accept. Resolving the remaining risk with a size cap requires an approved limit and an error policy. The reviewer accepted it.
- Alternatives: fix or leave the finding open.
- What breaks if wrong: If greet.json is a named pipe with no writer, readFileSync blocks while opening it. If it resolves to a device that never returns EOF or is a sufficiently large regular file, readFileSync keeps allocating before JSON validation runs. The CLI can hang indefinitely or run out of memory before printing a greeting.
- Rationale: suggested fix: Replace the file-loading block with a nonblocking open, a regular-file check on the opened descriptor, and a bounded read. For example, import `closeSync`, `constants`, `fstatSync`, `openSync`, and `readSync` from `node:fs`, then use `let fd: number; try { fd = openSync(join(dir, 'greet.json'), constants.O_RDONLY | constants.O_NONBLOCK); } catch (error) { if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined; throw error; } let contents: string; try { if (!fstatSync(fd).isFile()) throw new TypeError('greet.json must be a regular file'); const limit = 64 * 1024; const buffer = Buffer.alloc(limit + 1); let length = 0; while (length < buffer.length) { const count = readSync(fd, buffer, length, buffer.length - length, null); if (count === 0) break; length += count; } if (length > limit) throw new RangeError('greet.json exceeds 64 KiB'); contents = buffer.toString('utf8', 0, length); } finally { closeSync(fd); }` before parsing `contents`.; fixer fixed: The loader opens the config in nonblocking mode and rejects non-regular files before reading. Very large regular files can still exhaust memory. A fixed size cap needs approval because it would reject otherwise valid configurations.; reviewer rejected: The nonblocking open and descriptor check address the named-pipe and device cases. A sufficiently large regular file still passes the check, and readFileSync can exhaust memory before JSON parsing. The finding remains partially unresolved.; fixer declined: The prior fix handles named pipes and devices. Large regular files can still exhaust memory. A 64 KiB cap would reject valid configurations that the approved spec requires the CLI to accept. Resolving the remaining risk with a size cap requires an approved limit and an error policy.; reviewer accepted: The loader now handles named pipes and devices. Large regular files can still exhaust memory, but the proposed 64 KiB cap would reject configurations allowed by the stated specification. The decline is justified pending an approved size limit and error behavior.. Result: review/before-pr.md

## DECIDE-7: Before-PR review — Terminal output policy

The reviewer accepted emitting valid greeting strings verbatim under the current spec. If the project adopts a terminal output policy, it needs to decide which control characters to escape and whether escaping applies only to interactive terminals. That policy decision is outside the approved change and does not block the draft. See `review/before-pr.md` (REVIEW-2).

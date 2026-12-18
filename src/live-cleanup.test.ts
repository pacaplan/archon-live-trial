import { afterEach, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Regression for ACCEPT-1, REVIEW-1 and REVIEW-2: cleanup of the live test, run against a fake `gh` (no network).
const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

// `listBefore` / `listAfter` are the `gh issue list` outputs before and after `issue create` (null = the listing fails).
const runLiveTest = (opts: { listBefore: string | null; listAfter: string | null; closeFails?: string; failListOnce?: 'before' | 'after' }) => {
  const dir = mkdtempSync(join(tmpdir(), 'live-cleanup-'));
  dirs.push(dir);
  const calls = join(dir, 'calls');
  // `__TITLE__` in a listing stands for the title this run's `issue create` was given.
  const list = (out: string | null) => (out === null ? 'exit 1' : `printf '%s\\n' '${out}' | sed "s/__TITLE__/$(cat "${dir}/title" 2>/dev/null)/g"`);
  writeFileSync(join(dir, 'gh'), `#!/bin/sh
echo "$1 $2 $3" >> "${calls}"
case "$2" in
  create) touch "${dir}/opened"; while [ $# -gt 0 ]; do [ "$1" = --title ] && printf %s "$2" > "${dir}/title"; shift; done; echo created;;
  list) phase=before; [ -f "${dir}/opened" ] && phase=after
    if [ "$phase" = "${opts.failListOnce ?? ''}" ] && [ ! -f "${dir}/failed" ]; then touch "${dir}/failed"; exit 1; fi
    if [ -f "${dir}/opened" ]; then ${list(opts.listAfter)}; else ${list(opts.listBefore)}; fi;;
  close) [ "$3" = "${opts.closeFails ?? ''}" ] && exit 1;;
esac
exit 0
`);
  chmodSync(join(dir, 'gh'), 0o755);
  const r = spawnSync('bun', ['test', 'src/live-issue.test.ts'], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, RUN_LIVE_ISSUE_TEST: '1' },
  });
  return { status: r.status, output: r.stdout + r.stderr, calls: existsSync(calls) ? readFileSync(calls, 'utf8') : '' };
};

const issue = (n: number) => `{"number":${n},"title":"__TITLE__"}`;
const other = (n: number) => `{"number":${n},"title":"Greeting issue for Ada"}`; // another caller's issue

test('closes an issue opened without a readable number', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${issue(77)}]` });
  expect(r.status).not.toBe(0); // the live test itself fails: no number was reported
  expect(r.calls).toContain('issue close 77');
});

test('does not close pre-existing or unknown issues when the baseline listing fails', () => {
  const r = runLiveTest({ listBefore: null, listAfter: `[${issue(55)}]` });
  expect(r.calls).not.toContain('issue close');
});

test('does not close an issue that was already open before the run', () => {
  const r = runLiveTest({ listBefore: `[${other(55)}]`, listAfter: `[${other(55)}, ${issue(77)}]` });
  expect(r.calls).toContain('issue close 77');
  expect(r.calls).not.toContain('issue close 55');
});

test('a failed close does not stop the remaining issues from being closed or hide the first failure', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${issue(77)}, ${issue(78)}]`, closeFails: '77' });
  expect(r.calls).toContain('issue close 77');
  expect(r.calls).toContain('issue close 78');
  expect(r.status).not.toBe(0);
  // The test's own failure (exit status check) is reported, not the cleanup failure.
  expect(r.output).toContain('expect(received).toBe(expected)');
  expect(r.output).not.toContain('expect(received).toEqual(expected)');
});

test('says an issue may still be open when no number is reported and the post-run listing fails (ACCEPT-2)', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: null });
  expect(r.status).not.toBe(0);
  expect(r.output).toContain('An issue may still be open');
});

test('says an issue may still be open when no number is reported and the baseline listing failed', () => {
  const r = runLiveTest({ listBefore: null, listAfter: '[]' });
  expect(r.output).toContain('An issue may still be open');
});

test('does not raise the may-be-open warning when the cleanup could confirm the issue', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${issue(77)}]` });
  expect(r.output).not.toContain('An issue may still be open');
});

test('does not close another caller\'s issue with a similar title that appears during the run', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${other(66)}, ${issue(77)}]` });
  expect(r.calls).toContain('issue close 77');
  expect(r.calls).not.toContain('issue close 66');
});

test('warns that cleanup is unresolved when both listings succeed but none matches this run', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${other(66)}]` });
  expect(r.calls).not.toContain('issue close');
  expect(r.output).toContain('An issue may still be open');
});

test('retries a transient baseline listing failure and still closes the issue it opened', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${issue(77)}]`, failListOnce: 'before' });
  expect(r.calls).toContain('issue close 77');
  expect(r.output).not.toContain('An issue may still be open');
});

test('retries a transient post-run listing failure and does not warn', () => {
  const r = runLiveTest({ listBefore: '[]', listAfter: `[${issue(77)}]`, failListOnce: 'after' });
  expect(r.calls).toContain('issue close 77');
  expect(r.output).not.toContain('An issue may still be open');
});

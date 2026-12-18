import { afterAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

const cli = (args: string[], fakeGh?: string) => {
  let env = process.env;
  if (fakeGh !== undefined) {
    const dir = mkdtempSync(join(tmpdir(), 'fake-gh-'));
    dirs.push(dir);
    writeFileSync(join(dir, 'gh'), `#!/bin/sh\n${fakeGh}\n`);
    chmodSync(join(dir, 'gh'), 0o755);
    env = { ...process.env, PATH: `${dir}:${process.env.PATH}` };
  }
  return spawnSync('bun', ['src/cli.ts', ...args], { encoding: 'utf8', env });
};

test('greet <name> prints the greeting and exits 0', () => {
  const r = cli(['Ada']);
  expect(r.stdout).toBe('Hello, Ada!\n');
  expect(r.status).toBe(0);
});

test('no arguments prints usage to stderr and exits 1', () => {
  const r = cli([]);
  expect(r.stderr.trim()).toBe('usage: greet <name>');
  expect(r.status).toBe(1);
});

test('--issue passes the name in the title and prints the opened issue', () => {
  const log = join(mkdtempSync(join(tmpdir(), 'gh-args-')), 'args');
  dirs.push(dirname(log));
  const r = cli(['--issue', 'Ada'], `echo "$@" > ${log}; echo https://github.com/pacaplan/archon-live-trial/issues/42`);
  expect(r.stdout).toBe('Opened issue #42.\n');
  expect(readFileSync(log, 'utf8')).toContain('--title Greeting issue for Ada');
  expect(r.status).toBe(0);
});

test('--issue exits 1 with an error on stderr when gh prints no issue number', () => {
  const r = cli(['--issue', 'Ada'], 'echo created');
  expect(r.stdout).toBe('');
  expect(r.stderr).not.toBe('');
  expect(r.status).toBe(1);
});

test('--issue prints gh stderr and exits with its status when gh fails', () => {
  const r = cli(['--issue', 'Ada'], 'echo boom >&2; exit 3');
  expect(r.stderr.trim()).toBe('boom');
  expect(r.status).toBe(3);
});

test('--issue uses the default message when gh fails silently', () => {
  const r = cli(['--issue', 'Ada'], 'exit 2');
  expect(r.stderr.trim()).toBe('Could not open the greeting issue.');
  expect(r.status).toBe(2);
});

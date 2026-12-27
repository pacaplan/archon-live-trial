import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('./cli.ts', import.meta.url));
let cwd: string;

beforeEach(() => {
  cwd = realpathSync(mkdtempSync(join(tmpdir(), 'greet-cli-')));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

test('INT-001 prints the configured greeting from the working directory', () => {
  writeFileSync(join(cwd, 'greet.json'), JSON.stringify({ greeting: 'Hi' }));

  const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe('Hi, Ada!\n');
});

test('INT-001 prints the default greeting when greet.json is absent', () => {
  const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe('Hello, Ada!\n');
});

test('INT-001 reports malformed greet.json on one line', () => {
  const path = join(cwd, 'greet.json');
  writeFileSync(path, '{');

  const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });

  expect(result.exitCode).toBe(1);
  expect(result.stdout.toString()).toBe('');
  expect(result.stderr.toString()).toBe(`Invalid JSON in ${path}\n`);
});

test('INT-001 reports unreadable greet.json on one line', () => {
  const path = join(cwd, 'greet.json');
  mkdirSync(path);

  const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });

  expect(result.exitCode).toBe(1);
  expect(result.stdout.toString()).toBe('');
  expect(result.stderr.toString()).toBe(`Cannot read ${path} (EISDIR)\n`);
});

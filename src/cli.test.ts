import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
let cwd: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

test('INT-001 prints the configured greeting from the working directory', () => {
  writeFileSync(join(cwd, 'greet.json'), '{"greeting":"Hi"}');
  const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });

  expect(result.stdout.toString()).toBe('Hi, Ada!\n');
  expect(result.exitCode).toBe(0);
});

test('INT-001 prints the default greeting when the working directory has no config', () => {
  const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });

  expect(result.stdout.toString()).toBe('Hello, Ada!\n');
  expect(result.exitCode).toBe(0);
});

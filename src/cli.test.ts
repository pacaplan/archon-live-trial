import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cliPath = join(import.meta.dir, 'cli.ts');
let cwd: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

test('INT-001 uses the greeting from the working directory', () => {
  writeFileSync(join(cwd, 'greet.json'), JSON.stringify({ greeting: 'Hi' }));

  const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe('Hi, Ada!\n');
});

test('INT-001 uses Hello without a config file', () => {
  const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe('Hello, Ada!\n');
});

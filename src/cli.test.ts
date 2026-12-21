import { afterEach, beforeEach, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('./cli.ts', import.meta.url));
let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function runCli() {
  return spawnSync(process.execPath, [cliPath, 'Ada'], {
    cwd: dir,
    encoding: 'utf8',
    timeout: 5_000,
  });
}

test('INT-001 uses the greeting from the working directory', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting":"Hi"}');

  const result = runCli();
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(0);
  expect(result.stdout).toBe('Hi, Ada!\n');
});

test('INT-001 defaults to Hello when greet.json is absent', () => {
  const result = runCli();
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(0);
  expect(result.stdout).toBe('Hello, Ada!\n');
});

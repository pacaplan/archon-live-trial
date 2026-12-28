import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function greetAda() {
  const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd: dir });
  return { stdout: result.stdout.toString(), exitCode: result.exitCode };
}

test('INT-001: prints the greeting from greet.json', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": "Hi"}');
  expect(greetAda()).toEqual({ stdout: 'Hi, Ada!\n', exitCode: 0 });
});

test('INT-001: prints Hello without greet.json', () => {
  expect(greetAda()).toEqual({ stdout: 'Hello, Ada!\n', exitCode: 0 });
});

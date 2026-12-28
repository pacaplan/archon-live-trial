import { afterAll, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = mkdtempSync(join(tmpdir(), 'greet-cli-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function runCli(config?: string) {
  const cwd = mkdtempSync(join(root, 'case-'));
  if (config !== undefined) writeFileSync(join(cwd, 'greet.json'), config);
  const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], { cwd });
  return { stdout: result.stdout.toString(), exitCode: result.exitCode };
}

test('INT-001: prints the greeting from greet.json', () => {
  expect(runCli('{"greeting": "Hi"}')).toEqual({ stdout: 'Hi, Ada!\n', exitCode: 0 });
});

test('INT-001: prints Hello without greet.json', () => {
  expect(runCli()).toEqual({ stdout: 'Hello, Ada!\n', exitCode: 0 });
});

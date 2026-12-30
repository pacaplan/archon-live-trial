import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function runIn(config?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'greet-cli-'));
  try {
    if (config !== undefined) writeFileSync(join(dir, 'greet.json'), config);
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], { cwd: dir });
    return { exitCode: result.exitCode, stdout: result.stdout.toString() };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('INT-001: prints the greeting from greet.json in the working directory', () => {
  expect(runIn('{"greeting": "Hi"}')).toEqual({ exitCode: 0, stdout: 'Hi, Ada!\n' });
});

test('INT-001: prints Hello without greet.json', () => {
  expect(runIn()).toEqual({ exitCode: 0, stdout: 'Hello, Ada!\n' });
});

import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test.each([
  ['custom greeting', '{"greeting":"Hi"}', 'Hi, Ada!\n'],
  ['default greeting without config', undefined, 'Hello, Ada!\n'],
])('INT-001 %s', (_scenario, config, expectedOutput) => {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-test-'));
  try {
    if (config !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), config);
    }

    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], {
      cwd,
      stdout: 'pipe',
      stderr: 'pipe',
    });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(expectedOutput);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

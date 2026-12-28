import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test.each([
  { scenario: 'uses the greeting in greet.json', greeting: 'Hi', stdout: 'Hi, Ada!\n' },
  { scenario: 'uses the default when greet.json is absent', greeting: undefined, stdout: 'Hello, Ada!\n' },
])('INT-001 $scenario', ({ greeting, stdout }) => {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
  try {
    if (greeting !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), JSON.stringify({ greeting }));
    }
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], { cwd });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(stdout);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

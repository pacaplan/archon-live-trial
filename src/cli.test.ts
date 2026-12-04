import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cliPath = join(import.meta.dir, 'cli.ts');

for (const { description, greeting, stdout } of [
  { description: 'uses the configured greeting', greeting: 'Hi', stdout: 'Hi, Ada!\n' },
  { description: 'uses the default without a config file', stdout: 'Hello, Ada!\n' },
]) {
  test(`INT-001 ${description}`, () => {
    const cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
    try {
      if (greeting !== undefined) {
        writeFileSync(join(cwd, 'greet.json'), JSON.stringify({ greeting }));
      }
      const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });
      expect(result.stdout.toString()).toBe(stdout);
      expect(result.exitCode).toBe(0);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}

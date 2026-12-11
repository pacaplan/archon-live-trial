import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));

test.each([
  ['uses the configured greeting from its working directory', '{"greeting":"Hi"}', 'Hi, Ada!\n'],
  ['uses the default greeting without a config file', undefined, 'Hello, Ada!\n'],
] as const)('INT-001 %s', (_name, config, stdout) => {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
  try {
    if (config !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), config);
    }
    const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(stdout);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

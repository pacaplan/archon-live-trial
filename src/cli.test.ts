import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));

test.each([
  ['reads greet.json from the working directory', '{"greeting":"Hi"}', 'Hi, Ada!'],
  ['uses Hello when greet.json is absent', undefined, 'Hello, Ada!'],
])('INT-001 %s', (_name, config, greeting) => {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-'));
  try {
    if (config !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), config);
    }

    const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(`${greeting}\n`);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

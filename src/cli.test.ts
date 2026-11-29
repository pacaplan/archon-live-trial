import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
let cwd: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

test.each([
  ['uses the greeting from the working directory', '{"greeting":"Hi"}', 'Hi, Ada!\n'],
  ['uses Hello when the config file is absent', undefined, 'Hello, Ada!\n'],
])('INT-001 %s', (_scenario, config, stdout) => {
  if (config !== undefined) {
    writeFileSync(join(cwd, 'greet.json'), config);
  }
  const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });
  expect(result.stdout.toString()).toBe(stdout);
  expect(result.exitCode).toBe(0);
});

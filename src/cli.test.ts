import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));
let root: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

test.each([
  { label: 'uses the working directory config', dir: 'custom', greeting: 'Hi', stdout: 'Hi, Ada!\n' },
  { label: 'uses the default without config', dir: 'default', greeting: undefined, stdout: 'Hello, Ada!\n' },
])('INT-001: $label', ({ dir, greeting, stdout }) => {
  const cwd = join(root, dir);
  mkdirSync(cwd);
  if (greeting !== undefined) {
    writeFileSync(join(cwd, 'greet.json'), JSON.stringify({ greeting }));
  }

  const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });
  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe(stdout);
});

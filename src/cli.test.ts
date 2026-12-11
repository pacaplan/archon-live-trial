import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));

function runCli(setup: (configPath: string) => void) {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
  try {
    setup(join(cwd, 'greet.json'));
    return Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test.each([
  ['uses the configured greeting from its working directory', '{"greeting":"Hi"}', 'Hi, Ada!\n'],
  ['uses the default greeting without a config file', undefined, 'Hello, Ada!\n'],
] as const)('INT-001 %s', (_name, config, stdout) => {
  const result = runCli((configPath) => {
    if (config !== undefined) {
      writeFileSync(configPath, config);
    }
  });
  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe(stdout);
});

test.each([
  ['fails on malformed config JSON', '{', 'SyntaxError'],
  ['fails when the config greeting is missing', '{}', 'must contain a string greeting'],
  ['fails when the config greeting is not a string', '{"greeting":42}', 'must contain a string greeting'],
  ['fails when the config is null', 'null', 'must contain a string greeting'],
  ['fails when the config path is a directory', undefined, 'EISDIR'],
] as const)('INT-001 %s', (_name, config, diagnostic) => {
  const result = runCli((configPath) => {
    if (config === undefined) {
      mkdirSync(configPath);
    } else {
      writeFileSync(configPath, config);
    }
  });
  expect(result.exitCode).toBeGreaterThan(0);
  expect(result.stdout.toString()).toBe('');
  expect(result.stderr.toString()).toContain(diagnostic);
});

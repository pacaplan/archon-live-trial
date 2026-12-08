import { afterEach, beforeEach, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
let cwd: string;
let configPath: string;

beforeEach(() => {
  cwd = mkdtempSync(join(realpathSync(tmpdir()), 'greet-cli-'));
  configPath = join(cwd, 'greet.json');
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
  expect(existsSync(cwd)).toBe(false);
});

function runCli(...args: string[]) {
  return Bun.spawnSync([process.execPath, cli, ...args], { cwd, stderr: 'pipe' });
}

test('INT-001 prints the configured greeting from the working directory', () => {
  writeFileSync(configPath, '{"greeting":"Hi"}');
  const result = runCli('Ada');

  expect(result.stdout.toString()).toBe('Hi, Ada!\n');
  expect(result.exitCode).toBe(0);
});

test('INT-001 prints the default greeting when the working directory has no config', () => {
  const result = runCli('Ada');

  expect(result.stdout.toString()).toBe('Hello, Ada!\n');
  expect(result.exitCode).toBe(0);
});

test.each(['no config', 'malformed config'])(
  'prints usage and exits 1 without a name with %s',
  (fixture) => {
    if (fixture === 'malformed config') writeFileSync(configPath, '{');

    const result = runCli();

    expect(result.stdout.toString()).toBe('');
    expect(result.stderr.toString()).toBe('usage: greet <name>\n');
    expect(result.exitCode).toBe(1);
  },
);

test.each([
  ['malformed JSON', '{', 'Invalid JSON in'],
  ['a missing greeting', '{}', 'Expected a string greeting in'],
  ['a non-string greeting', '{"greeting":1}', 'Expected a string greeting in'],
  ['a config read failure', null, 'Cannot read'],
] as const)('reports %s on stderr and exits 1', (_fixture, contents, diagnostic) => {
  if (contents === null) {
    mkdirSync(configPath);
  } else {
    writeFileSync(configPath, contents);
  }

  const result = runCli('Ada');
  const stderr = result.stderr.toString();
  const message = `${diagnostic} ${configPath}`;

  expect(result.stdout.toString()).toBe('');
  if (contents === '{') {
    expect(stderr.startsWith(message + ' (')).toBe(true);
    expect(stderr).toMatch(/\(.+\)\n$/);
  } else {
    const detail = contents === null ? ' (Expected a regular file)' : '';
    expect(stderr).toBe(message + detail + '\n');
  }
  expect(result.exitCode).toBe(1);
});

import { expect, test } from 'bun:test';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));

const customConfig = '{"greeting":"Hi"}';

function withWorkingDirectory(config: string | undefined, run: (cwd: string) => void) {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-'));
  try {
    if (config !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), config);
    }
    run(cwd);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test.each([
  ['reads greet.json from the working directory', customConfig, 'Hi, Ada!'],
  ['uses Hello when greet.json is absent', undefined, 'Hello, Ada!'],
])('INT-001 %s', (_name, config, greeting) => {
  withWorkingDirectory(config, (cwd) => {
    const result = Bun.spawnSync([process.execPath, cli, 'Ada'], { cwd });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(`${greeting}\n`);
  });
});

test.each([
  ['present', customConfig],
  ['absent', undefined],
])('INT-001 removes the working directory after failure with greet.json %s', (_state, config) => {
  let failedDirectory: string | undefined;
  try {
    expect(() => withWorkingDirectory(config, (cwd) => {
      failedDirectory = cwd;
      expect(existsSync(join(cwd, 'greet.json'))).toBe(config !== undefined);
      throw new Error('forced integration test failure');
    })).toThrow('forced integration test failure');
    expect(failedDirectory).toBeDefined();
    expect(existsSync(failedDirectory!)).toBe(false);
  } finally {
    if (failedDirectory !== undefined) {
      rmSync(failedDirectory, { recursive: true, force: true });
    }
  }
});

test('exits with usage on stderr when no name is given', () => {
  withWorkingDirectory(undefined, (cwd) => {
    const result = Bun.spawnSync([process.execPath, cli], { cwd });
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toBe('usage: greet <name>\n');
  });
});

import { expect, test } from 'bun:test';
import { existsSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const customConfig = '{"greeting":"Hi"}';

function runCli(cwd: string) {
  return Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], {
    cwd,
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: 2000,
  });
}

function withWorkingDirectory(config: string | undefined, check: (cwd: string) => void) {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-test-'));
  try {
    if (config !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), config);
    }
    check(cwd);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test.each([
  ['custom greeting', customConfig, 'Hi, Ada!\n'],
  ['custom greeting with a UTF-8 BOM', `\uFEFF${customConfig}`, 'Hi, Ada!\n'],
  ['default greeting without config', undefined, 'Hello, Ada!\n'],
])('INT-001 %s', (_scenario, config, expectedOutput) => {
  withWorkingDirectory(config, (cwd) => {
    const result = runCli(cwd);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(expectedOutput);
  });
});

test.skipIf(process.platform === 'win32')('INT-001 rejects a config named pipe without a writer', () => {
  withWorkingDirectory(undefined, (cwd) => {
    const fifo = Bun.spawnSync(['mkfifo', join(cwd, 'greet.json')]);
    expect(fifo.exitCode).toBe(0);

    const result = runCli(cwd);
    expect(result.exitCode).toBe(1);
    expect(result.stdout.toString()).toBe('');
    expect(result.stderr.toString()).toContain('greet.json must be a regular file');
  });
});

test.skipIf(process.platform === 'win32')('INT-001 reports a dangling config symlink', () => {
  withWorkingDirectory(undefined, (cwd) => {
    symlinkSync('missing.json', join(cwd, 'greet.json'));

    const result = runCli(cwd);
    expect(result.exitCode).toBe(1);
    expect(result.stdout.toString()).toBe('');
    expect(result.stderr.toString()).toContain('ENOENT');
  });
});

test.each([
  ['custom greeting', customConfig],
  ['default greeting without config', undefined],
])('INT-001 cleans up after a failed %s check', (_scenario, config) => {
  let cwd = '';
  expect(() => withWorkingDirectory(config, (dir) => {
    cwd = dir;
    expect(existsSync(cwd)).toBe(true);
    expect(existsSync(join(cwd, 'greet.json'))).toBe(config !== undefined);
    throw new Error('forced check failure');
  })).toThrow('forced check failure');
  expect(existsSync(cwd)).toBe(false);
});

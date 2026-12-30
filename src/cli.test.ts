import { expect, test } from 'bun:test';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function runIn(config?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'greet-cli-'));
  try {
    if (config !== undefined) writeFileSync(join(dir, 'greet.json'), config);
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], { cwd: dir });
    return { exitCode: result.exitCode, stdout: result.stdout.toString() };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('INT-001: prints the greeting from greet.json in the working directory', () => {
  expect(runIn('{"greeting": "Hi"}')).toEqual({ exitCode: 0, stdout: 'Hi, Ada!\n' });
});

test('INT-001: prints Hello without greet.json', () => {
  expect(runIn()).toEqual({ exitCode: 0, stdout: 'Hello, Ada!\n' });
});

// Runs the CLI in its own process so that a blocking read is killed instead of hanging the suite.
test('exits with an error naming the file when greet.json is a FIFO', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'greet-cli-')));
  try {
    const path = join(dir, 'greet.json');
    expect(Bun.spawnSync(['mkfifo', path]).exitCode).toBe(0);
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], {
      cwd: dir,
      timeout: 3000,
    });
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain(`cannot read ${path}: not a regular file`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

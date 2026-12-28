import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

test('readGreeting identifies the path of malformed JSON', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-config-'));
  try {
    const path = join(cwd, 'greet.json');
    writeFileSync(path, '{');
    expect(() => readGreeting(cwd)).toThrow(new SyntaxError(`Invalid JSON in ${path}`));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test.skipIf(process.platform === 'win32')('readGreeting rejects a pipe and a symlink to a pipe without waiting for a writer', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-config-'));
  try {
    const path = join(cwd, 'greet.json');
    const pipe = join(cwd, 'pipe');
    const readInChild = () => Bun.spawnSync([
      process.execPath, '-e',
      `import { readGreeting } from './config.ts'; readGreeting(process.argv[1]);`, cwd,
    ], { cwd: import.meta.dir, timeout: 2000 });

    expect(Bun.spawnSync(['mkfifo', path]).exitCode).toBe(0);
    const direct = readInChild();
    expect(direct.exitCode).toBe(1);
    expect(direct.stderr.toString()).toContain(`${path} must resolve to a regular file`);

    rmSync(path);
    expect(Bun.spawnSync(['mkfifo', pipe]).exitCode).toBe(0);
    symlinkSync(pipe, path);
    const linked = readInChild();
    expect(linked.exitCode).toBe(1);
    expect(linked.stderr.toString()).toContain(`${path} must resolve to a regular file`);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

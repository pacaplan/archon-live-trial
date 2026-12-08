import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-cli-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run() {
  const p = Bun.spawnSync(['bun', cli, 'Ada'], { cwd: dir });
  return { out: p.stdout.toString(), code: p.exitCode };
}

test('INT-001 custom greeting from greet.json', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": "Hi"}');
  expect(run()).toEqual({ out: 'Hi, Ada!\n', code: 0 });
});

test('INT-001 default greeting without greet.json', () => {
  expect(run()).toEqual({ out: 'Hello, Ada!\n', code: 0 });
});

test('non-string greeting in greet.json falls back to Hello', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": 5}');
  expect(run()).toEqual({ out: 'Hello, Ada!\n', code: 0 });
});

test('malformed greet.json prints an error naming the file and exits 1', () => {
  writeFileSync(join(dir, 'greet.json'), '{bad');
  const p = Bun.spawnSync(['bun', cli, 'Ada'], { cwd: dir });
  expect(p.exitCode).toBe(1);
  expect(p.stderr.toString()).toContain('greet.json');
});

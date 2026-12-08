import { afterEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
const dirs: string[] = [];

function tmp() {
  const d = mkdtempSync(join(tmpdir(), 'greet-'));
  dirs.push(d);
  return d;
}

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function run(dir: string, ...args: string[]) {
  const p = Bun.spawnSync(['bun', cli, ...args], { cwd: dir });
  return { out: p.stdout.toString(), err: p.stderr.toString(), code: p.exitCode };
}

test('INT-001 custom greeting from greet.json', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":"Hi"}');
  expect(run(d, 'Ada')).toMatchObject({ out: 'Hi, Ada!\n', code: 0 });
});

test('INT-001 default greeting without greet.json', () => {
  expect(run(tmp(), 'Ada')).toMatchObject({ out: 'Hello, Ada!\n', code: 0 });
});

test('CLI without a name prints usage to stderr and exits 1', () => {
  expect(run(tmp())).toMatchObject({ out: '', err: 'usage: greet <name>\n', code: 1 });
});

test('CLI reports invalid greet.json on stderr and exits 1', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{');
  const r = run(d, 'Ada');
  expect(r.out).toBe('');
  expect(r.err).toContain('greet.json');
  expect(r.code).toBe(1);
});

test('CLI rejects a top-level array greet.json with exit 1', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '["Hi"]');
  const r = run(d, 'Ada');
  expect(r.out).toBe('');
  expect(r.err).toContain('must contain a JSON object');
  expect(r.code).toBe(1);
});

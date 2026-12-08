import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');
let withCfg: string;
let withoutCfg: string;

beforeAll(() => {
  withCfg = mkdtempSync(join(tmpdir(), 'greet-cfg-'));
  withoutCfg = mkdtempSync(join(tmpdir(), 'greet-nocfg-'));
  writeFileSync(join(withCfg, 'greet.json'), '{"greeting":"Hi"}');
});
afterAll(() => {
  rmSync(withCfg, { recursive: true, force: true });
  rmSync(withoutCfg, { recursive: true, force: true });
});

const run = (cwd: string) => {
  const p = Bun.spawnSync(['bun', cli, 'Ada'], { cwd });
  return { out: p.stdout.toString(), code: p.exitCode };
};

test('INT-001: uses greeting from greet.json', () => {
  expect(run(withCfg)).toEqual({ out: 'Hi, Ada!\n', code: 0 });
});

test('INT-001: defaults to Hello without greet.json', () => {
  expect(run(withoutCfg)).toEqual({ out: 'Hello, Ada!\n', code: 0 });
});

import { expect, test } from 'bun:test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = join(import.meta.dir, 'cli.ts');

function run(dir: string) {
  const p = Bun.spawnSync(['bun', cli, 'Ada'], { cwd: dir });
  return { out: p.stdout.toString(), code: p.exitCode };
}

test('INT-001 custom greeting from greet.json', () => {
  const d = mkdtempSync(join(tmpdir(), 'greet-'));
  writeFileSync(join(d, 'greet.json'), '{"greeting":"Hi"}');
  expect(run(d)).toEqual({ out: 'Hi, Ada!\n', code: 0 });
});

test('INT-001 default greeting without greet.json', () => {
  const d = mkdtempSync(join(tmpdir(), 'greet-'));
  expect(run(d)).toEqual({ out: 'Hello, Ada!\n', code: 0 });
});

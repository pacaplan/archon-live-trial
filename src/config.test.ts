import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

test.each(['{}', '{"greeting":42}', 'null'])(
  'returns undefined for JSON without a string greeting: %s',
  (contents) => {
    writeFileSync(join(dir, 'greet.json'), contents);

    expect(readGreeting(dir)).toBeUndefined();
  },
);

test('surfaces invalid JSON', () => {
  writeFileSync(join(dir, 'greet.json'), '{');

  expect(() => readGreeting(dir)).toThrow(SyntaxError);
});

test('surfaces read failures other than a missing file', () => {
  mkdirSync(join(dir, 'greet.json'));

  expect(() => readGreeting(dir)).toThrow();
});

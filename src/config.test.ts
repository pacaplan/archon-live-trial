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

test('names the config file and preserves the cause for invalid JSON', () => {
  const path = join(dir, 'greet.json');
  writeFileSync(path, '{');

  expect.assertions(2);
  try {
    readGreeting(dir);
  } catch (error) {
    expect(error).toBeInstanceOf(SyntaxError);
    expect(error).toMatchObject({
      message: `Invalid JSON in ${path}`,
      cause: expect.any(SyntaxError),
    });
  }
});

test('surfaces read failures other than a missing file', () => {
  mkdirSync(join(dir, 'greet.json'));

  expect(() => readGreeting(dir)).toThrow();
});

import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

test('returns the configured greeting', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting":"Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
});

test('returns undefined when greet.json is absent', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test('reports the config path and preserves the cause for malformed JSON', () => {
  const path = join(dir, 'greet.json');
  writeFileSync(path, '{');
  expect.assertions(3);
  try {
    readGreeting(dir);
  } catch (error) {
    expect(error).toBeInstanceOf(SyntaxError);
    expect((error as SyntaxError).message).toContain(`${path} is not valid JSON`);
    expect((error as SyntaxError).cause).toBeInstanceOf(SyntaxError);
  }
});

test.each([
  ['a missing greeting', '{}'],
  ['a non-string greeting', '{"greeting":42}'],
  ['a null config', 'null'],
])('rejects %s', (_name, config) => {
  writeFileSync(join(dir, 'greet.json'), config);
  expect(() => readGreeting(dir)).toThrow(TypeError);
});

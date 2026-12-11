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

test.each([
  ['malformed JSON', '{', SyntaxError],
  ['a missing greeting', '{}', TypeError],
  ['a non-string greeting', '{"greeting":42}', TypeError],
  ['a null config', 'null', TypeError],
] as const)('rejects %s', (_name, config, errorType) => {
  writeFileSync(join(dir, 'greet.json'), config);
  expect(() => readGreeting(dir)).toThrow(errorType);
});

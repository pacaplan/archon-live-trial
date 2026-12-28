import { afterAll, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const root = mkdtempSync(join(tmpdir(), 'greet-config-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function dirWith(content?: string): string {
  const dir = mkdtempSync(join(root, 'case-'));
  if (content !== undefined) writeFileSync(join(dir, 'greet.json'), content);
  return dir;
}

test('returns the greeting field of greet.json', () => {
  expect(readGreeting(dirWith('{"greeting": "Hi"}'))).toBe('Hi');
});

test('returns undefined without greet.json', () => {
  expect(readGreeting(dirWith())).toBeUndefined();
});

test('returns undefined without a string greeting field', () => {
  for (const content of ['{}', '{"greeting": 5}', '{"greeting": null}', 'null']) {
    expect(readGreeting(dirWith(content))).toBeUndefined();
  }
});

test('throws on invalid JSON', () => {
  expect(() => readGreeting(dirWith('{'))).toThrow(SyntaxError);
});

test('throws when greet.json cannot be read', () => {
  const dir = dirWith();
  mkdirSync(join(dir, 'greet.json'));
  expect(() => readGreeting(dir)).toThrow('EISDIR');
});

test('reads a greet.json saved with a byte order mark', () => {
  expect(readGreeting(dirWith('\uFEFF{"greeting": "Hi"}'))).toBe('Hi');
});

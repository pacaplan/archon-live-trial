import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

test('reads the greeting field', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": "Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
});

test('returns undefined without the file', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test('returns undefined when greeting is not a string', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": 5}');
  expect(readGreeting(dir)).toBeUndefined();
});

test('throws an error naming the file for malformed JSON', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": "Hi",}');
  expect(() => readGreeting(dir)).toThrow(join(dir, 'greet.json'));
});

test('returns undefined when greet.json is null', () => {
  writeFileSync(join(dir, 'greet.json'), 'null');
  expect(readGreeting(dir)).toBeUndefined();
});

test('throws an error naming the file for a dangling greet.json symlink', () => {
  symlinkSync(join(dir, 'missing.json'), join(dir, 'greet.json'));
  expect(() => readGreeting(dir)).toThrow(join(dir, 'greet.json'));
});

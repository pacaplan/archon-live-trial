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

const writeConfig = (text: string) => writeFileSync(join(dir, 'greet.json'), text);

test('returns the greeting field of greet.json', () => {
  writeConfig('{"greeting": "Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
});

test('returns undefined without greet.json', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test.each(['{}', '{"greeting": 5}', 'null'])('returns undefined without a string greeting: %s', (text) => {
  writeConfig(text);
  expect(readGreeting(dir)).toBeUndefined();
});

test('reads a greet.json that starts with a UTF-8 byte order mark', () => {
  writeConfig('\uFEFF{"greeting": "Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
});

test('throws on invalid JSON, naming the file', () => {
  writeConfig('{');
  expect(() => readGreeting(dir)).toThrow(SyntaxError);
  expect(() => readGreeting(dir)).toThrow(`invalid JSON in ${join(dir, 'greet.json')}: `);
});

test('throws when greet.json is a directory, naming the file', () => {
  mkdirSync(join(dir, 'greet.json'));
  expect(() => readGreeting(dir)).toThrow(`cannot read ${join(dir, 'greet.json')}: not a regular file`);
});

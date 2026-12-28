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

test('reads the greeting from greet.json', () => {
  writeFileSync(join(dir, 'greet.json'), '{"greeting": "Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
});

test('returns undefined without greet.json', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test.each(['{}', 'null', '{"greeting": 5}', '{"greeting": null}'])(
  'returns undefined without a string greeting: %s',
  (json) => {
    writeFileSync(join(dir, 'greet.json'), json);
    expect(readGreeting(dir)).toBeUndefined();
  },
);

test('names the file when the JSON is invalid', () => {
  writeFileSync(join(dir, 'greet.json'), '{');
  expect(() => readGreeting(dir)).toThrow(`Invalid JSON in ${join(dir, 'greet.json')}`);
});

test('reads a greet.json that starts with a byte-order mark', () => {
  writeFileSync(join(dir, 'greet.json'), '\uFEFF{"greeting": "Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
});

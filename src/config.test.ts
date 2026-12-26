import { afterAll, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function read(content: string) {
  writeFileSync(join(dir, 'greet.json'), content);
  return readGreeting(dir);
}

test('returns undefined without greet.json', () => {
  expect(readGreeting(join(dir, 'missing'))).toBeUndefined();
});

test('returns a string greeting', () => {
  expect(read('{"greeting": "Hi"}')).toBe('Hi');
});

test('returns undefined without a string greeting', () => {
  for (const content of ['{}', '{"greeting": 1}', 'null']) {
    expect(read(content)).toBeUndefined();
  }
});

test('reads a greet.json saved with a byte-order mark', () => {
  expect(read('\uFEFF{"greeting": "Hi"}')).toBe('Hi');
});

test('throws on invalid JSON, naming the file', () => {
  expect(() => read('{')).toThrow(SyntaxError);
  expect(() => read('{')).toThrow(`invalid JSON in ${join(dir, 'greet.json')}`);
});

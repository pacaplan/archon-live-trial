import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

let dir: string;
let file: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  file = join(dir, 'greet.json');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

test('reads the greeting field and handles a missing file', () => {
  expect(readGreeting(dir)).toBeUndefined();
  writeFileSync(file, '{"greeting":"Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
  writeFileSync(file, '{"greeting":""}');
  expect(readGreeting(dir)).toBe('');
});

test('uses the default when valid JSON supplies no string greeting', () => {
  for (const contents of ['{}', '{"greeting":42}', 'null']) {
    writeFileSync(file, contents);
    expect(readGreeting(dir)).toBeUndefined();
  }
});

test('reports the path and original syntax error for malformed JSON', () => {
  writeFileSync(file, '{');
  const read = () => readGreeting(dir);
  expect(read).toThrow(SyntaxError);
  expect(read).toThrow(expect.objectContaining({
    message: expect.stringContaining(file),
    cause: expect.any(SyntaxError),
  }));
});

test('propagates read errors other than a missing file', () => {
  mkdirSync(file);
  expect(() => readGreeting(dir)).toThrow(expect.objectContaining({ code: 'EISDIR' }));
});

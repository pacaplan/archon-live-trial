import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

let dir: string;
let configPath: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  configPath = join(dir, 'greet.json');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

test('returns the greeting string from greet.json', () => {
  writeFileSync(configPath, '{"greeting":"Welcome"}');
  expect(readGreeting(dir)).toBe('Welcome');

  writeFileSync(configPath, '{"greeting":""}');
  expect(readGreeting(dir)).toBe('');
});

test('returns undefined when greet.json is absent', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test.each(['{}', '{"greeting":42}', 'null'])('ignores config without a string greeting: %s', (contents) => {
  writeFileSync(configPath, contents);
  expect(readGreeting(dir)).toBeUndefined();
});

test('reports the config path and parser cause for invalid JSON', () => {
  writeFileSync(configPath, '{');
  expect(() => readGreeting(dir)).toThrow(SyntaxError);
  expect(() => readGreeting(dir)).toThrow(expect.objectContaining({
    message: expect.stringContaining(`Invalid JSON in ${configPath}:`),
    cause: expect.any(SyntaxError),
  }));
});

test('propagates a file read failure other than ENOENT', () => {
  mkdirSync(configPath);
  expect(() => readGreeting(dir)).toThrow(expect.objectContaining({ code: 'EISDIR' }));
});

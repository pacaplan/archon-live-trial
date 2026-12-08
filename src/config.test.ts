import { afterEach, beforeEach, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
  expect(existsSync(dir)).toBe(false);
});

test('reads a configured string verbatim', () => {
  writeFileSync(configPath, '{"greeting":"Hi"}');
  expect(readGreeting(dir)).toBe('Hi');
  writeFileSync(configPath, '{"greeting":""}');
  expect(readGreeting(dir)).toBe('');
});

test('returns undefined when the config file is absent', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test('reports malformed JSON with the config path', () => {
  writeFileSync(configPath, '{');
  expect(() => readGreeting(dir)).toThrow(`Invalid JSON in ${configPath}`);
});

test.each(['null', '[]', '{}', '{"greeting":1}'])(
  'reports a missing or non-string greeting in %s',
  (contents) => {
    writeFileSync(configPath, contents);
    expect(() => readGreeting(dir)).toThrow(`Expected a string greeting in ${configPath}`);
  },
);

test('reports a non-missing read failure with the config path', () => {
  mkdirSync(configPath);
  expect(() => readGreeting(dir)).toThrow(`Cannot read ${configPath}`);
});

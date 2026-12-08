import { afterEach, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const dirs: string[] = [];
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'greet-'));
  dirs.push(d);
  return d;
};

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

test('reads the greeting field', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":"Hi"}');
  expect(readGreeting(d)).toBe('Hi');
});

test('returns undefined without the file', () => {
  expect(readGreeting(tmp())).toBeUndefined();
});

test('returns undefined for a non-string greeting', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":5}');
  expect(readGreeting(d)).toBeUndefined();
});

test('throws with the file path for invalid JSON', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":');
  expect(() => readGreeting(d)).toThrow(join(d, 'greet.json'));
});

test('throws for a non-object top level', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), 'null');
  expect(() => readGreeting(d)).toThrow('must contain a JSON object');
});

test('throws for a top-level array', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '["Hi"]');
  expect(() => readGreeting(d)).toThrow('must contain a JSON object');
});

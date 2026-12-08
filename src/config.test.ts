import { afterAll, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const dirs: string[] = [];
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'greet-'));
  dirs.push(d);
  return d;
};
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

test('returns the greeting from greet.json', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":"Hi"}');
  expect(readGreeting(d)).toBe('Hi');
});

test('returns undefined without greet.json', () => {
  expect(readGreeting(tmp())).toBeUndefined();
});

test('returns undefined when greeting is not a string', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":5}');
  expect(readGreeting(d)).toBeUndefined();
});

test('throws an error naming the file for malformed JSON', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{oops');
  expect(() => readGreeting(d)).toThrow(join(d, 'greet.json'));
});

test('returns undefined for null JSON', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), 'null');
  expect(readGreeting(d)).toBeUndefined();
});

test('returns undefined for an empty greeting', () => {
  const d = tmp();
  writeFileSync(join(d, 'greet.json'), '{"greeting":""}');
  expect(readGreeting(d)).toBeUndefined();
});

test('throws when greet.json cannot be read', () => {
  const d = tmp();
  mkdirSync(join(d, 'greet.json'));
  expect(() => readGreeting(d)).toThrow(join(d, 'greet.json'));
});

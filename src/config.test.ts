import { expect, test } from 'bun:test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const tmp = () => mkdtempSync(join(tmpdir(), 'greet-'));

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

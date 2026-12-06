import { afterEach, expect, mock, spyOn, test } from 'bun:test';
import * as fs from 'node:fs';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const dir = join('workspace', 'project');
const path = join(dir, 'greet.json');

afterEach(() => {
  mock.restore();
});

test('reports the config path and parser diagnostic when JSON is malformed', () => {
  spyOn(fs, 'readFileSync').mockReturnValue('{');

  expect(() => readGreeting(dir)).toThrow(`Invalid JSON in ${path}`);
  expect(() => readGreeting(dir)).toThrow(/^Invalid JSON in .+greet\.json: \S/);
});

test.each([
  ['EACCES', 'permission denied'],
  ['EISDIR', 'is a directory'],
])('reports the config path and read failure %s', (code, message) => {
  const cause = Object.assign(new Error(message), { code });
  spyOn(fs, 'readFileSync').mockImplementation(() => {
    throw cause;
  });

  expect(() => readGreeting(dir)).toThrow(`Cannot read ${path}: ${message}`);
});

test.each(['{}', '{"greeting":12}'])('reports the config path for invalid greeting data %s', (contents) => {
  spyOn(fs, 'readFileSync').mockReturnValue(contents);

  expect(() => readGreeting(dir)).toThrow(`Expected a string greeting in ${path}`);
});

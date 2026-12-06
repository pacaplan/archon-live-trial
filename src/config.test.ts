import { afterEach, expect, mock, spyOn, test } from 'bun:test';
import * as fs from 'node:fs';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const dir = join('workspace', 'project');
const path = join(dir, 'greet.json');

afterEach(() => {
  mock.restore();
});

test('reports the config path when JSON is malformed', () => {
  spyOn(fs, 'readFileSync').mockReturnValue('{');

  expect(() => readGreeting(dir)).toThrow(`Invalid JSON in ${path}`);
});

test('reports the config path when the file is unreadable', () => {
  const cause = Object.assign(new Error('permission denied'), { code: 'EACCES' });
  spyOn(fs, 'readFileSync').mockImplementation(() => {
    throw cause;
  });

  expect(() => readGreeting(dir)).toThrow(`Cannot read ${path}`);
});

test.each(['{}', '{"greeting":12}'])('reports the config path for invalid greeting data %s', (contents) => {
  spyOn(fs, 'readFileSync').mockReturnValue(contents);

  expect(() => readGreeting(dir)).toThrow(`Expected a string greeting in ${path}`);
});

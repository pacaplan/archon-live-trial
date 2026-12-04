import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

test('readGreeting names an unreadable config file and preserves the read error', () => {
  const dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  const path = join(dir, 'greet.json');
  expect.assertions(1);

  try {
    mkdirSync(path);
    readGreeting(dir);
  } catch (error) {
    expect(error).toMatchObject({
      message: expect.stringContaining(`${path} could not be read:`),
      cause: expect.objectContaining({ code: 'EISDIR' }),
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('readGreeting names the config file in parse and validation errors', () => {
  const dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  const path = join(dir, 'greet.json');
  expect.assertions(2);

  try {
    writeFileSync(path, '{"greeting":"Hi",}');
    try {
      readGreeting(dir);
    } catch (error) {
      expect(error).toMatchObject({
        message: `${path} is not valid JSON`,
        cause: expect.any(SyntaxError),
      });
    }

    writeFileSync(path, '{"greeting":42}');
    expect(() => readGreeting(dir)).toThrow(`${path} must contain a string greeting`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

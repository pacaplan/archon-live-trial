import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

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

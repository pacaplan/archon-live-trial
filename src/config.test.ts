import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

test('rejects a non-regular greet.json before reading it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  try {
    mkdirSync(join(dir, 'greet.json'));
    expect(() => readGreeting(dir)).toThrow('greet.json must be a regular file');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

test('reads greeting strings and returns undefined for missing config', () => {
  const dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  try {
    const configPath = join(dir, 'greet.json');
    writeFileSync(configPath, JSON.stringify({ greeting: 'Hi' }));
    expect(readGreeting(dir)).toBe('Hi');

    writeFileSync(configPath, JSON.stringify({ greeting: '' }));
    expect(readGreeting(dir)).toBe('');

    unlinkSync(configPath);
    expect(readGreeting(dir)).toBeUndefined();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('reports invalid config instead of using the default greeting', () => {
  const dir = mkdtempSync(join(tmpdir(), 'greet-invalid-config-'));
  try {
    const configPath = join(dir, 'greet.json');
    writeFileSync(configPath, '{');
    expect(() => readGreeting(dir)).toThrow(SyntaxError);

    writeFileSync(configPath, JSON.stringify({ greeting: 42 }));
    expect(() => readGreeting(dir)).toThrow(TypeError);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

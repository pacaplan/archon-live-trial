import { afterEach, beforeEach, expect, spyOn, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
  writeFileSync(configPath, '{"greeting":"Olá 👋"}');
  expect(readGreeting(dir)).toBe('Olá 👋');
});

test('returns undefined when the config file is absent', () => {
  expect(readGreeting(dir)).toBeUndefined();
});

test('retries when config is installed after the initial open fails', () => {
  const pendingConfig = join(dir, 'pending.json');
  writeFileSync(pendingConfig, '{"greeting":"Hi"}');
  const openSync = fs.openSync;
  const open = spyOn(fs, 'openSync').mockImplementationOnce((path, flags, mode) => {
    try {
      return openSync(path, flags, mode);
    } catch (error) {
      renameSync(pendingConfig, configPath);
      throw error;
    }
  });

  try {
    expect(readGreeting(dir)).toBe('Hi');
    expect(open).toHaveBeenCalledTimes(2);
  } finally {
    open.mockRestore();
  }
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

test('rejects a config pipe with no writer', () => {
  expect(Bun.spawnSync(['mkfifo', configPath]).exitCode).toBe(0);
  // Isolate the synchronous loader call so a blocking regression can be killed.
  const modulePath = join(import.meta.dir, 'config.ts');
  const script = `
    import { readGreeting } from ${JSON.stringify(modulePath)};
    try {
      readGreeting(${JSON.stringify(dir)});
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  `;
  const result = spawnSync(process.execPath, ['-e', script], {
    encoding: 'utf8',
    timeout: 3_000,
    killSignal: 'SIGKILL',
  });
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(1);
  expect(result.stderr).toBe(`Cannot read ${configPath}\n`);
});

test('reads a symlink to a regular config file', () => {
  const target = join(dir, 'shared.json');
  writeFileSync(target, '{"greeting":"Hi"}');
  symlinkSync(target, configPath);
  expect(readGreeting(dir)).toBe('Hi');
});

test('reports a dangling config symlink as a read failure', () => {
  symlinkSync(join(dir, 'missing.json'), configPath);
  expect(() => readGreeting(dir)).toThrow(`Cannot read ${configPath}`);
});

test('rejects invalid UTF-8 inside a JSON string', () => {
  const bytes = Buffer.concat([Buffer.from('{"greeting":"'), Buffer.from([0xe9]), Buffer.from('"}')]);
  writeFileSync(configPath, bytes);
  expect(() => readGreeting(dir)).toThrow(`Invalid UTF-8 in ${configPath}`);
});

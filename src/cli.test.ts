import { expect, test } from 'bun:test';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cliPath = join(import.meta.dir, 'cli.ts');

for (const { name, contents, stdout, error, exitCode } of [
  {
    name: 'INT-001 uses the configured greeting',
    contents: '{"greeting":"Hi"}',
    stdout: 'Hi, Ada!\n',
    exitCode: 0,
  },
  {
    name: 'INT-001 uses the default without a config file',
    stdout: 'Hello, Ada!\n',
    exitCode: 0,
  },
  {
    name: 'INT-002 reports malformed config on one line',
    contents: '{"greeting":"Hi",}',
    stdout: '',
    error: 'is not valid JSON',
    exitCode: 1,
  },
  {
    name: 'INT-002 reports a non-string greeting on one line',
    contents: '{"greeting":42}',
    stdout: '',
    error: 'must contain a string greeting',
    exitCode: 1,
  },
]) {
  test(name, () => {
    const cwd = mkdtempSync(join(realpathSync(tmpdir()), 'greet-cli-'));
    const configPath = join(cwd, 'greet.json');
    try {
      if (contents !== undefined) {
        writeFileSync(configPath, contents);
      }
      const result = Bun.spawnSync([process.execPath, cliPath, 'Ada'], { cwd });
      expect(result.stdout.toString()).toBe(stdout);
      expect(result.stderr.toString()).toBe(error ? `${configPath} ${error}\n` : '');
      expect(result.exitCode).toBe(exitCode);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}

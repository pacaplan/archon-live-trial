import { expect, test } from 'bun:test';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function withGreetingFixture(greeting: string | undefined, run: (cwd: string) => void) {
  const cwd = mkdtempSync(join(tmpdir(), 'greet-cli-'));
  try {
    if (greeting !== undefined) {
      writeFileSync(join(cwd, 'greet.json'), JSON.stringify({ greeting }));
    }
    run(cwd);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
    expect(existsSync(cwd)).toBe(false);
  }
}

const cases = [
  {
    scenario: 'uses the greeting in greet.json',
    greeting: 'Hi',
    stdout: 'Hi, Ada!\n',
    fixture: 'with greet.json',
  },
  {
    scenario: 'uses the default when greet.json is absent',
    greeting: undefined,
    stdout: 'Hello, Ada!\n',
    fixture: 'without greet.json',
  },
];

test.each(cases)('INT-001 $scenario', ({ greeting, stdout }) => {
  withGreetingFixture(greeting, (cwd) => {
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), 'Ada'], { cwd });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe(stdout);
  });
});

test.each(cases)('INT-001 removes the fixture $fixture when the test body fails', ({ greeting }) => {
  const failure = new Error('simulated test failure');
  expect(() => withGreetingFixture(greeting, () => {
    throw failure;
  })).toThrow(failure);
});

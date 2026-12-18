import { afterAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Regression for ACCEPT-1: the live test must close an issue it opened even when the CLI never reports its number.
const dir = mkdtempSync(join(tmpdir(), 'live-cleanup-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

test('the live test closes an issue opened without a readable number', () => {
  const calls = join(dir, 'calls');
  writeFileSync(join(dir, 'gh'), `#!/bin/sh
echo "$1 $2 $3" >> "${calls}"
case "$2" in
  create) echo created;;
  list) if [ -f "${dir}/opened" ]; then echo '[{"number":77,"title":"Greeting issue for Ada"}]'; else echo '[]'; fi;;
esac
[ "$2" = create ] && touch "${dir}/opened"
exit 0
`);
  chmodSync(join(dir, 'gh'), 0o755);
  const r = spawnSync('bun', ['test', 'src/live-issue.test.ts'], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, RUN_LIVE_ISSUE_TEST: '1' },
  });
  expect(r.status).not.toBe(0); // the live test itself fails: no number was reported
  expect(readFileSync(calls, 'utf8')).toContain('issue close 77');
});

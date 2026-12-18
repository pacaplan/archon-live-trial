import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

if (process.env.RUN_LIVE_ISSUE_TEST === '1') {
  test('an issue opened for a greeting names the person', () => {
    const opened = spawnSync('bun', ['src/cli.ts', '--issue', 'Ada'], { encoding: 'utf8' });
    expect(opened.status).toBe(0);
    const match = opened.stdout.match(/#(\d+)/);
    expect(match).not.toBeNull();
    const number = match![1]!;
    try {
      const issue = spawnSync('gh', ['issue', 'view', number, '--repo', 'pacaplan/archon-live-trial', '--json', 'title', '--jq', '.title'], { encoding: 'utf8' });
      expect(issue.status).toBe(0);
      expect(issue.stdout.trim()).toContain('Ada');
    } finally {
      spawnSync('gh', ['issue', 'close', number, '--repo', 'pacaplan/archon-live-trial', '--comment', 'Acceptance live test cleanup.'], { encoding: 'utf8' });
    }
  });
}

import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

const REPO = 'pacaplan/archon-live-trial';

if (process.env.RUN_LIVE_ISSUE_TEST === '1') {
  test('an issue opened for a greeting names the person', () => {
    const opened = spawnSync('bun', ['src/cli.ts', '--issue', 'Ada'], { encoding: 'utf8' });
    console.log(`cli exit=${opened.status} stdout=${JSON.stringify(opened.stdout)} stderr=${JSON.stringify(opened.stderr)}`);
    const number = opened.stdout.match(/^Opened issue #(\d+)\.$/m)?.[1];
    try {
      expect(opened.status).toBe(0);
      expect(number).toBeDefined();
      const issue = spawnSync('gh', ['issue', 'view', number!, '--repo', REPO, '--json', 'title', '--jq', '.title'], { encoding: 'utf8' });
      console.log(`issue #${number} title=${JSON.stringify(issue.stdout.trim())}`);
      expect(issue.status).toBe(0);
      expect(issue.stdout.trim()).toContain('Ada');
    } finally {
      if (number) {
        const closed = spawnSync('gh', ['issue', 'close', number, '--repo', REPO, '--comment', 'Acceptance live test cleanup.'], { encoding: 'utf8' });
        console.log(`close #${number} exit=${closed.status}`);
        expect(closed.status).toBe(0);
      }
    }
  });
}

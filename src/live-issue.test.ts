import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

const REPO = 'pacaplan/archon-live-trial';
const TITLE = 'Greeting issue for Ada';

const openIssues = (): { number: number; title: string }[] => {
  const listed = spawnSync('gh', ['issue', 'list', '--repo', REPO, '--state', 'open', '--limit', '100', '--json', 'number,title'], { encoding: 'utf8' });
  return listed.status === 0 ? JSON.parse(listed.stdout || '[]') : [];
};

const close = (number: string) => {
  const closed = spawnSync('gh', ['issue', 'close', number, '--repo', REPO, '--comment', 'Acceptance live test cleanup.'], { encoding: 'utf8' });
  console.log(`close #${number} exit=${closed.status}`);
  return closed.status;
};

if (process.env.RUN_LIVE_ISSUE_TEST === '1') {
  test('an issue opened for a greeting names the person', () => {
    const before = new Set(openIssues().map((i) => i.number));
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
      // Close the issue the CLI reported, and any issue this run opened whose number the CLI never reported.
      const toClose = new Set<string>(number ? [number] : []);
      for (const i of openIssues()) {
        if (!before.has(i.number) && i.title === TITLE) toClose.add(String(i.number));
      }
      for (const n of toClose) expect(close(n)).toBe(0);
    }
  });
}

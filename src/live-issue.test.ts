import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

const REPO = 'pacaplan/archon-live-trial';
// A name unique to this run, so the title identifies this run's issue and nobody else's.
const NAME = `Ada ${randomUUID().slice(0, 8)}`;
const TITLE = `Greeting issue for ${NAME}`;

// null when the listing fails twice, so a failed baseline is never mistaken for "no open issues". One retry absorbs a transient failure.
const openIssues = (): { number: number; title: string }[] | null => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const listed = spawnSync('gh', ['issue', 'list', '--repo', REPO, '--state', 'open', '--limit', '1000', '--json', 'number,title'], { encoding: 'utf8' });
    if (listed.status !== 0) continue;
    try {
      return JSON.parse(listed.stdout);
    } catch {
      continue;
    }
  }
  return null;
};

const close = (number: string) => {
  const closed = spawnSync('gh', ['issue', 'close', number, '--repo', REPO, '--comment', 'Acceptance live test cleanup.'], { encoding: 'utf8' });
  console.log(`close #${number} exit=${closed.status}`);
  return closed.status;
};

if (process.env.RUN_LIVE_ISSUE_TEST === '1') {
  test('an issue opened for a greeting names the person', () => {
    const baseline = openIssues();
    const before = baseline && new Set(baseline.map((i) => i.number));
    const opened = spawnSync('bun', ['src/cli.ts', '--issue', NAME], { encoding: 'utf8' });
    console.log(`cli exit=${opened.status} stdout=${JSON.stringify(opened.stdout)} stderr=${JSON.stringify(opened.stderr)}`);
    const number = opened.stdout.match(/^Opened issue #(\d+)\.$/m)?.[1];
    let failure: unknown;
    let unconfirmed: string | undefined;
    try {
      expect(opened.status).toBe(0);
      expect(number).toBeDefined();
      const issue = spawnSync('gh', ['issue', 'view', number!, '--repo', REPO, '--json', 'title', '--jq', '.title'], { encoding: 'utf8' });
      console.log(`issue #${number} title=${JSON.stringify(issue.stdout.trim())}`);
      expect(issue.status).toBe(0);
      expect(issue.stdout.trim()).toContain('Ada');
      expect(issue.stdout.trim()).toBe(TITLE);
    } catch (error) {
      failure = error;
    } finally {
      // Close the issue the CLI reported, and (only with a trusted baseline) any new issue this run opened without a reported number.
      const toClose = new Set<string>(number ? [number] : []);
      const after = before ? openIssues() : null;
      if (before && after) {
        for (const i of after) {
          if (!before.has(i.number) && i.title === TITLE) toClose.add(String(i.number));
        }
      }
      // No reported number and no trusted before/after listing: an issue may have been opened and cannot be found.
      if (!number && !(before && after)) {
        unconfirmed = `An issue may still be open on ${REPO}: its number was not reported and the issue listing failed. Close any open issue titled "${TITLE}" by hand.`;
        console.error(unconfirmed);
      }
      const failed = [...toClose].filter((n) => close(n) !== 0);
      if (!number && toClose.size === 0 && !unconfirmed) {
        unconfirmed = `An issue may still be open on ${REPO}: no issue titled "${TITLE}" was found to close. Close it by hand if it exists.`;
        console.error(unconfirmed);
      }
      if (failed.length > 0) {
        unconfirmed = `${unconfirmed ? `${unconfirmed}\n` : ''}Could not close issue(s) ${failed.map((n) => `#${n}`).join(', ')} on ${REPO}; close by hand.`;
        console.error(unconfirmed);
      }
      // A failed close must not hide the test's own failure.
      if (failure === undefined) expect(failed).toEqual([]);
    }
    if (failure !== undefined) {
      if (unconfirmed) (failure instanceof Error ? failure : new Error(String(failure))).message += `\n${unconfirmed}`;
      throw failure;
    }
  });
}

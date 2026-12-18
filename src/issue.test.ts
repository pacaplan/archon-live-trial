import { expect, test } from 'bun:test';
import { interpretIssueResult, issueCreateArgs, parseIssueNumber } from './issue.ts';

const value = (args: string[], flag: string) => args[args.indexOf(flag) + 1];

test('issueCreateArgs puts the name in the title and body', () => {
  const args = issueCreateArgs('Ada');
  expect(value(args, '--title')).toContain('Ada');
  expect(value(args, '--body')).toContain('Ada');
  expect(value(args, '--repo')).toBe('pacaplan/archon-live-trial');
});

test('issueCreateArgs has no --json or --jq', () => {
  const args = issueCreateArgs('Ada');
  expect(args).not.toContain('--json');
  expect(args).not.toContain('--jq');
});

test('parseIssueNumber reads the number from an issue URL', () => {
  expect(parseIssueNumber('https://github.com/pacaplan/archon-live-trial/issues/42\n')).toBe('42');
  expect(parseIssueNumber('no url here')).toBeNull();
});

test('interpretIssueResult reports success from the URL', () => {
  const out = interpretIssueResult({ status: 0, stdout: 'https://github.com/pacaplan/archon-live-trial/issues/42\n', stderr: '' });
  expect(out).toEqual({ ok: true, message: 'Opened issue #42.' });
});

test('interpretIssueResult fails with exit 1 when no number is found', () => {
  const out = interpretIssueResult({ status: 0, stdout: 'created', stderr: '' });
  expect(out.ok).toBe(false);
  if (!out.ok) expect(out.code).toBe(1);
});

test('interpretIssueResult passes through gh stderr and status', () => {
  expect(interpretIssueResult({ status: 4, stdout: '', stderr: 'boom' })).toEqual({ ok: false, message: 'boom', code: 4 });
  expect(interpretIssueResult({ status: 2, stdout: '', stderr: '' })).toEqual({ ok: false, message: 'Could not open the greeting issue.', code: 2 });
});

export const ISSUE_REPO = 'pacaplan/archon-live-trial';

export function issueCreateArgs(name: string): string[] {
  return [
    'issue', 'create', '--repo', ISSUE_REPO,
    '--title', `Greeting issue for ${name}`,
    '--body', `Greeting requested for ${name}.`,
  ];
}

export function parseIssueNumber(output: string): string | null {
  const match = output.trim().match(/\/issues\/(\d+)\s*$/);
  return match ? match[1]! : null;
}

export type GhResult = { status: number | null; stdout: string; stderr: string };
export type IssueOutcome = { ok: true; message: string } | { ok: false; message: string; code: number };

export function interpretIssueResult(result: GhResult): IssueOutcome {
  if (result.status !== 0) {
    return { ok: false, message: result.stderr || 'Could not open the greeting issue.', code: result.status ?? 1 };
  }
  const number = parseIssueNumber(result.stdout);
  if (number === null) {
    return { ok: false, message: 'Could not find the issue number in the gh output.', code: 1 };
  }
  return { ok: true, message: `Opened issue #${number}.` };
}

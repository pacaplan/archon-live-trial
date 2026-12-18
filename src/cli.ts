#!/usr/bin/env bun
import { spawnSync } from 'node:child_process';
import { greet } from './greet.ts';
import { interpretIssueResult, issueCreateArgs } from './issue.ts';
import { usageMessage } from './usage.ts';

const [name, action] = process.argv.slice(2);
if (!name) {
  console.error(usageMessage());
  process.exit(1);
}
if (name === '--issue' && action) {
  const result = spawnSync('gh', issueCreateArgs(action), { encoding: 'utf8' });
  const outcome = interpretIssueResult(result);
  if (!outcome.ok) {
    console.error(outcome.message);
    process.exit(outcome.code);
  }
  console.log(outcome.message);
} else {
  console.log(greet(name));
}

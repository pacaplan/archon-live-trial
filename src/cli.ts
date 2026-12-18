#!/usr/bin/env bun
import { spawnSync } from 'node:child_process';
import { greet } from './greet.ts';
import { usageMessage } from './usage.ts';

const [name, action] = process.argv.slice(2);
if (!name) {
  console.error(usageMessage());
  process.exit(1);
}
if (name === '--issue' && action) {
  const result = spawnSync('gh', [
    'issue', 'create', '--repo', 'pacaplan/archon-live-trial',
    '--title', 'Greeting issue', '--body', `Greeting requested for ${action}.`,
    '--json', 'number', '--jq', '.number',
  ], { encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(result.stderr || 'Could not open the greeting issue.');
    process.exit(result.status ?? 1);
  }
  console.log(`Opened issue #${result.stdout.trim()}.`);
} else {
  console.log(greet(name));
}

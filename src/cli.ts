#!/usr/bin/env bun
import { readGreeting } from './config.ts';
import { formatDiagnostic } from './diagnostic.ts';
import { greet } from './greet.ts';
import { usageMessage } from './usage.ts';

const name = process.argv[2];
if (!name) {
  console.error(usageMessage());
  process.exit(1);
}
try {
  console.log(greet(name, readGreeting(process.cwd())));
} catch (error) {
  console.error(formatDiagnostic(error));
  process.exitCode = 1;
}

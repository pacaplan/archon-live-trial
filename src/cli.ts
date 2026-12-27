#!/usr/bin/env bun
import { readGreeting } from './config.ts';
import { greet } from './greet.ts';
import { usageMessage } from './usage.ts';

const name = process.argv[2];
if (!name) {
  console.error(usageMessage());
  process.exit(1);
}
let greeting: string | undefined;
try {
  greeting = readGreeting(process.cwd());
} catch (error) {
  if (!(error instanceof Error)) throw error;
  console.error(error.message.replaceAll('\r', '\\r').replaceAll('\n', '\\n'));
  process.exit(1);
}

console.log(greet(name, greeting));

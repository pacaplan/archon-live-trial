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
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
console.log(greet(name, greeting));

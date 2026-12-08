#!/usr/bin/env bun
import { greet } from './greet.ts';
import { readGreeting } from './config.ts';
import { usageMessage } from './usage.ts';

const name = process.argv[2];
if (!name) {
  console.error(usageMessage());
  process.exit(1);
}
try {
  console.log(greet(name, readGreeting(process.cwd())));
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}

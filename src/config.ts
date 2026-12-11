import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }

  const config = JSON.parse(contents) as { greeting?: unknown } | null;
  const greeting = config?.greeting;
  if (typeof greeting !== 'string') {
    throw new TypeError(`${path} must contain a string greeting`);
  }
  return greeting;
}

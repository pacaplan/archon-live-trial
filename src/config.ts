import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(path, 'utf8');
  } catch (error) {
    const cause = error as NodeJS.ErrnoException;
    if (cause.code === 'ENOENT') {
      return undefined;
    }
    throw new Error(`Cannot read ${path}: ${cause.message}`, { cause });
  }

  let config: { greeting?: unknown } | null;
  try {
    config = JSON.parse(contents);
  } catch (cause) {
    throw new Error(`Invalid JSON in ${path}: ${(cause as SyntaxError).message}`, { cause });
  }
  if (typeof config?.greeting !== 'string') {
    throw new TypeError(`Expected a string greeting in ${path}`);
  }
  return config.greeting;
}

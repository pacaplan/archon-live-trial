import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(path, 'utf8');
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code === 'ENOENT') {
      return undefined;
    }
    throw new Error(`Cannot read ${path}`, { cause });
  }

  let config: { greeting?: unknown } | null;
  try {
    config = JSON.parse(contents);
  } catch (cause) {
    throw new Error(`Invalid JSON in ${path}`, { cause });
  }
  if (typeof config?.greeting !== 'string') {
    throw new TypeError(`Expected a string greeting in ${path}`);
  }
  return config.greeting;
}

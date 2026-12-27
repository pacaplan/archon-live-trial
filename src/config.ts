import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(path, 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw new Error(`Cannot read ${path}`, { cause: error });
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new SyntaxError(`Invalid JSON in ${path}`, { cause: error });
  }
  if (typeof config === 'object' && config !== null && 'greeting' in config) {
    if (typeof config.greeting === 'string') {
      return config.greeting;
    }
  }
  return undefined;
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(path, 'utf8');
  } catch (error) {
    const code = error instanceof Error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : undefined;
    if (code === 'ENOENT') {
      return undefined;
    }
    const reason = code ? ` (${code})` : '';
    throw new Error(`Cannot read ${path}${reason}`, { cause: error });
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

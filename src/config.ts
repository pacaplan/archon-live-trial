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
    throw error;
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    throw new SyntaxError(`Invalid JSON in ${path}: ${error.message}`, { cause: error });
  }

  if (config && typeof config === 'object' && 'greeting' in config &&
      typeof config.greeting === 'string') {
    return config.greeting;
  }
  return undefined;
}

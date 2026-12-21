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
    const detail = error instanceof Error ? error.message : String(error);
    throw new SyntaxError(`Invalid JSON in ${path}: ${detail}`, { cause: error });
  }
  if (typeof config !== 'object' || config === null || !('greeting' in config)) {
    return undefined;
  }
  return typeof config.greeting === 'string' ? config.greeting : undefined;
}

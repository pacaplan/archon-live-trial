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
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`${path} could not be read: ${reason}`, { cause: error });
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new Error(`${path} is not valid JSON`, { cause: error });
  }
  if (typeof config === 'object' && config !== null && 'greeting' in config &&
      typeof config.greeting === 'string') {
    return config.greeting;
  }
  throw new Error(`${path} must contain a string greeting`);
}

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const configPath = resolve(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(configPath, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }

  let config: { greeting?: unknown } | null;
  try {
    config = JSON.parse(contents) as typeof config;
  } catch (error) {
    throw new SyntaxError(`Invalid JSON in ${configPath}: ${(error as SyntaxError).message}`, { cause: error });
  }
  if (typeof config?.greeting !== 'string') {
    throw new TypeError(`${configPath} must contain a string greeting`);
  }
  return config.greeting;
}

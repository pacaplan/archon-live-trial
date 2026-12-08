import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const configPath = join(dir, 'greet.json');
  let contents: string;
  try {
    contents = readFileSync(configPath, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw new Error(`Cannot read ${configPath}`, { cause: error });
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new Error(`Invalid JSON in ${configPath}`, { cause: error });
  }

  if (config && typeof config === 'object' && 'greeting' in config && typeof config.greeting === 'string') {
    return config.greeting;
  }
  throw new Error(`Expected a string greeting in ${configPath}`);
}

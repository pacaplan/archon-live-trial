import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  let contents: string;
  try {
    contents = readFileSync(join(dir, 'greet.json'), 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }

  const config: { greeting?: unknown } | null = JSON.parse(contents.replace(/^\uFEFF/, ''));
  if (typeof config?.greeting !== 'string') {
    throw new Error('greet.json must contain a string greeting field');
  }
  return config.greeting;
}

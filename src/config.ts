import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  let text: string;
  try {
    text = readFileSync(join(dir, 'greet.json'), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
  const greeting: unknown = JSON.parse(text.replace(/^\uFEFF/, ''))?.greeting;
  return typeof greeting === 'string' ? greeting : undefined;
}

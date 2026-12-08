import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const file = join(dir, 'greet.json');
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw new Error(`Cannot read ${file}: ${(e as Error).message}`, { cause: e });
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new Error(`Invalid ${file}: ${(e as Error).message}`, { cause: e });
  }
  const greeting = (raw as { greeting?: unknown } | null)?.greeting;
  return typeof greeting === 'string' && greeting.trim() ? greeting : undefined;
}

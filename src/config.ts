import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const file = join(dir, 'greet.json');
  if (!existsSync(file)) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`Invalid ${file}: ${(e as Error).message}`, { cause: e });
  }
  const greeting = (data as { greeting?: unknown } | null)?.greeting;
  return typeof greeting === 'string' ? greeting : undefined;
}

import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function entryExists(file: string): boolean {
  try {
    lstatSync(file);
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw e;
  }
}

export function readGreeting(dir: string): string | undefined {
  const file = join(dir, 'greet.json');
  if (!entryExists(file)) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`Invalid ${file}: ${(e as Error).message}`, { cause: e });
  }
  const greeting = (data as { greeting?: unknown } | null)?.greeting;
  return typeof greeting === 'string' ? greeting : undefined;
}

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const file = join(dir, 'greet.json');
  if (!existsSync(file)) return undefined;
  const { greeting } = JSON.parse(readFileSync(file, 'utf8'));
  return typeof greeting === 'string' ? greeting : undefined;
}

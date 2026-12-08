import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const file = join(dir, 'greet.json');
  if (!existsSync(file)) return undefined;
  let config: unknown;
  try {
    config = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`Invalid ${file}: ${(e as Error).message}`, { cause: e });
  }
  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    throw new Error(`Invalid ${file}: must contain a JSON object`);
  }
  const { greeting } = config as { greeting?: unknown };
  return typeof greeting === 'string' ? greeting : undefined;
}

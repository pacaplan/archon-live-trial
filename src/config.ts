import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let fd: number;
  try {
    fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT' &&
        lstatSync(path, { throwIfNoEntry: false }) === undefined) {
      return undefined;
    }
    throw error;
  }

  let contents: string;
  try {
    if (!fstatSync(fd).isFile()) {
      throw new Error('greet.json must be a regular file');
    }
    contents = readFileSync(fd, 'utf8');
  } finally {
    closeSync(fd);
  }

  const config: { greeting?: unknown } | null = JSON.parse(contents.replace(/^\uFEFF/, ''));
  if (typeof config?.greeting !== 'string') {
    throw new Error('greet.json must contain a string greeting field');
  }
  return config.greeting;
}

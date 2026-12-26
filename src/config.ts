import { closeSync, constants, fstatSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  let fd: number;
  try {
    fd = openSync(join(dir, 'greet.json'), constants.O_RDONLY | constants.O_NONBLOCK);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }

  let contents: string;
  try {
    if (!fstatSync(fd).isFile()) {
      throw new TypeError('greet.json must be a regular file');
    }
    contents = readFileSync(fd, 'utf8');
  } finally {
    closeSync(fd);
  }

  const config = JSON.parse(contents);
  if (typeof config?.greeting !== 'string') {
    throw new TypeError('greet.json must contain a string greeting');
  }
  return config.greeting;
}

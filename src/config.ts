import { closeSync, constants, fstatSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function readGreeting(dir: string): string | undefined {
  const path = join(dir, 'greet.json');
  let fd: number;
  try {
    fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }

  let contents: string;
  try {
    if (!fstatSync(fd).isFile()) {
      throw new TypeError(`${path} must resolve to a regular file`);
    }
    contents = readFileSync(fd, 'utf8');
  } finally {
    closeSync(fd);
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new SyntaxError(`Invalid JSON in ${path}`, { cause: error });
  }
  if (config && typeof config === 'object' && 'greeting' in config && typeof config.greeting === 'string') {
    return config.greeting;
  }
  throw new TypeError(`${path} must contain a string greeting field`);
}

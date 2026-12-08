import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function readRegularFile(path: string): Buffer {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    if (!fstatSync(fd).isFile()) throw new Error('Expected a regular file');
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
}

function isAbsent(path: string): boolean {
  try {
    lstatSync(path);
    return false;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return true;
    throw new Error('Cannot inspect ' + path, { cause: error });
  }
}

function readOptionalConfig(path: string): Buffer | undefined {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return readRegularFile(path);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        if (isAbsent(path)) return undefined;
        // The entry may have appeared since open failed.
        if (attempt === 0) continue;
      }
      throw new Error(`Cannot read ${path}`, { cause: error });
    }
  }
}

export function readGreeting(dir: string): string | undefined {
  const configPath = join(dir, 'greet.json');
  const bytes = readOptionalConfig(configPath);
  if (bytes === undefined) return undefined;

  let contents: string;
  try {
    contents = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch (error) {
    throw new Error(`Invalid UTF-8 in ${configPath}`, { cause: error });
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new Error(`Invalid JSON in ${configPath}`, { cause: error });
  }

  if (config && typeof config === 'object' && 'greeting' in config && typeof config.greeting === 'string') {
    return config.greeting;
  }
  throw new Error(`Expected a string greeting in ${configPath}`);
}

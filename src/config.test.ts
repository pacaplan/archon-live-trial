import { expect, spyOn, test } from 'bun:test';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

const cases = [
  ['a new config file', false, undefined],
  ['a newly available symlink target', true, 'Hi'],
] as const;

for (const [scenario, useSymlink, expected] of cases) {
  test.skipIf(useSymlink && process.platform === 'win32')(`readGreeting handles ${scenario} after ENOENT`, () => {
    const dir = fs.mkdtempSync(join(tmpdir(), 'greet-race-test-'));
    try {
      const path = join(dir, 'greet.json');
      const target = useSymlink ? join(dir, 'shared.json') : path;
      if (useSymlink) {
        fs.symlinkSync(target, path, 'file');
      }

      const openSync = fs.openSync;
      const open = spyOn(fs, 'openSync');
      try {
        open.mockImplementationOnce((...args) => {
          try {
            return openSync(...args);
          } catch (error) {
            fs.writeFileSync(target, '{"greeting":"Hi"}');
            throw error;
          }
        });
        expect(readGreeting(dir)).toBe(expected);
        expect(open).toHaveBeenCalledTimes(useSymlink ? 2 : 1);
      } finally {
        open.mockRestore();
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
}

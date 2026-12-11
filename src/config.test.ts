import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readGreeting } from './config.ts';

test.each([
  ['malformed JSON', '{', SyntaxError],
  ['a missing greeting', '{}', TypeError],
  ['a non-string greeting', '{"greeting":42}', TypeError],
  ['a null config', 'null', TypeError],
] as const)('rejects %s', (_name, config, errorType) => {
  const dir = mkdtempSync(join(tmpdir(), 'greet-config-'));
  try {
    writeFileSync(join(dir, 'greet.json'), config);
    expect(() => readGreeting(dir)).toThrow(errorType);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

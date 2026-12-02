import { expect, test } from 'bun:test';
import { usageMessage } from './usage.ts';

test('returns the exact CLI usage message', () => {
  expect(usageMessage()).toBe('usage: greet <name>');
});

import { expect, test } from 'bun:test';
import { formatDiagnostic } from './diagnostic.ts';

test('includes the underlying reason in a config diagnostic', () => {
  const error = new Error('Cannot read /tmp/greet.json', { cause: new Error('Permission denied') });
  expect(formatDiagnostic(error)).toBe('Cannot read /tmp/greet.json (Permission denied)');
});

test('escapes terminal controls in the diagnostic and underlying reason', () => {
  const error = new Error('Cannot read /tmp/\x1b/greet.json', { cause: new Error('Bad byte\n\u009b') });
  expect(formatDiagnostic(error)).toBe('Cannot read /tmp/\\u001b/greet.json (Bad byte\\u000a\\u009b)');
});

test('keeps a plain diagnostic when there is no underlying error', () => {
  expect(formatDiagnostic(new Error('Expected a string greeting'))).toBe('Expected a string greeting');
});

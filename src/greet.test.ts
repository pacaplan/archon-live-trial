import { expect, test } from 'bun:test';
import { greet } from './greet.ts';

test('greets by name', () => {
  expect(greet('Ada')).toBe('Hello, Ada!');
});

test('uses the supplied greeting verbatim', () => {
  expect(greet('Ada', 'Welcome')).toBe('Welcome, Ada!');
  expect(greet('Ada', '')).toBe(', Ada!');
});

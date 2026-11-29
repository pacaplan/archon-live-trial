import { expect, test } from 'bun:test';
import { greet } from './greet.ts';

test('formats custom and default greetings', () => {
  expect(greet('Ada', 'Hi')).toBe('Hi, Ada!');
  expect(greet('Ada', '')).toBe(', Ada!');
  expect(greet('Ada')).toBe('Hello, Ada!');
  expect(greet('Ada', undefined)).toBe('Hello, Ada!');
});

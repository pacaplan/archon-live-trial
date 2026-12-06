import { expect, test } from 'bun:test';
import { greet } from './greet.ts';

test('greets by name', () => {
  expect(greet('Ada')).toBe('Hello, Ada!');
});

test('greets with a custom greeting', () => {
  expect(greet('Ada', 'Hi')).toBe('Hi, Ada!');
});

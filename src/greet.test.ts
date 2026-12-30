import { expect, test } from 'bun:test';
import { greet } from './greet.ts';

test('greets by name', () => {
  expect(greet('Ada')).toBe('Hello, Ada!');
});

test('greets with the given word', () => {
  expect(greet('Ada', 'Hi')).toBe('Hi, Ada!');
});

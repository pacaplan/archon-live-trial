import { expect, test } from 'bun:test';
import { greet } from './greet.ts';

test('greets by name', () => {
  expect(greet('Ada')).toBe('Hello, Ada!');
});

test('uses the supplied greeting', () => {
  expect(greet('Ada', 'Hi')).toBe('Hi, Ada!');
});

test('defaults to Hello when the greeting is undefined', () => {
  expect(greet('Ada', undefined)).toBe('Hello, Ada!');
});

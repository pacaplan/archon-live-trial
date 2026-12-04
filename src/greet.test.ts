import { expect, test } from 'bun:test';
import { greet } from './greet.ts';

test('greets by name with the default or supplied greeting', () => {
  expect(greet('Ada')).toBe('Hello, Ada!');
  expect(greet('Ada', 'Hi')).toBe('Hi, Ada!');
});

function formatGreeting(name: string): string {
  return `Hello, ${name}!`;
}

export function greet(name: string): string {
  return formatGreeting(name);
}

export function formatDiagnostic(error: unknown): string {
  let message = error instanceof Error ? error.message : String(error);
  if (error instanceof Error && error.cause instanceof Error) {
    message += ' (' + error.cause.message + ')';
  }
  return message.replace(/[\x00-\x1f\x7f-\x9f]/gu, (char) =>
    '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'),
  );
}

/**
 * What a console message may say about a failure: what kind of failure it was, never its text. A failed
 * request can quote the row it refused (names, notes) and an exception's message can quote what it was
 * working on. So only a short code or name goes out: a database or HTTP code, or an exception's kind.
 */
const SHORT_CODE = /^[A-Za-z0-9_.-]{1,40}$/;

export function errorKind(err: unknown): string {
  if (err === null) return 'null';
  if (typeof err !== 'object') return typeof err;
  const { code, status, name } = err as { code?: unknown; status?: unknown; name?: unknown };
  // A DOMException's `code` is a legacy number (8, 0) that says little; its name (NotAllowedError) is the kind.
  if (typeof DOMException !== 'undefined' && err instanceof DOMException && SHORT_CODE.test(err.name)) return err.name;
  if ((typeof code === 'string' || typeof code === 'number') && SHORT_CODE.test(String(code))) return String(code);
  if (typeof status === 'number') return `HTTP ${status}`;
  if (err instanceof Error) return typeof name === 'string' && SHORT_CODE.test(name) ? name : 'Error';
  return 'unknown';
}

/** Logs a warning with the kind of failure only. */
export function logKind(where: string, err: unknown): void {
  console.warn(`${where}: ${errorKind(err)}`);
}

export type Result = { ok: true } | { ok: false; offline: boolean };
type Err = { message?: string; status?: number; statusCode?: string | number } | null;

/** A network failure (no connection) is "offline"; anything else is the server refusing. */
export function classify(error: Err): Result {
  if (!error) return { ok: true };
  const offline =
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    /failed to fetch|networkerror|network request failed|load failed/i.test(error.message ?? '');
  return { ok: false, offline };
}

/**
 * Like classify. For an upload, "already exists" (409) is success: the path holds the photo id, so the
 * object is the one we meant to send (a retry after a lost response).
 */
export function classifyStorage(error: Err, isUpload: boolean): Result {
  if (isUpload && error && (Number(error.statusCode) === 409 || error.status === 409 || /already exists|duplicate/i.test(error.message ?? ''))) {
    return { ok: true };
  }
  return classify(error);
}

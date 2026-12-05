// Password recovery: reading what Supabase Auth's emailed link brings back in the address. The link's token is
// created, checked, expired and used up by Supabase Auth; the app stores nothing of it.

function paramsOf(href: string): { hash: URLSearchParams; query: URLSearchParams } | null {
  try {
    const url = new URL(href);
    return { hash: new URLSearchParams(url.hash.replace(/^#\/?/, '').replace(/^\?/, '')), query: url.searchParams };
  } catch { return null; }
}

/** True when the address is a password-reset link coming back (the `type=recovery` Supabase adds). */
export function isRecoveryLink(href: string): boolean {
  const p = paramsOf(href);
  return p !== null && (p.hash.get('type') === 'recovery' || p.query.get('type') === 'recovery');
}

/**
 * A link Supabase Auth refused (expired, already used, or not a real link) comes back with the reason in the
 * address (#error=access_denied&error_code=otp_expired). Those cases can't be told apart safely, so one message covers them.
 */
export function isRefusedLink(href: string): boolean {
  const p = paramsOf(href);
  if (!p) return false;
  return Boolean(p.hash.get('error') ?? p.hash.get('error_code') ?? p.query.get('error') ?? p.query.get('error_code'));
}

/**
 * True when the address carries a session or a one-time code from any email link (sign-up confirmation, email
 * change, invite, magic link or reset): access/refresh tokens, or a token_hash or code. None of these may be left
 * in the address bar or the history.
 */
export function hasAuthParams(href: string): boolean {
  const p = paramsOf(href);
  if (!p) return false;
  return ['access_token', 'refresh_token', 'token_hash', 'code'].some((k) => p.hash.has(k) || p.query.has(k));
}

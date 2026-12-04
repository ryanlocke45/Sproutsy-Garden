import { describe, expect, it } from 'vitest';
import { hasAuthParams, isRecoveryLink, isRefusedLink } from '@/lib/passwordReset';

describe('reset link in the address', () => {
  it('recognises a recovery link', () => {
    expect(isRecoveryLink('http://localhost:5173/#access_token=abc&refresh_token=d&type=recovery')).toBe(true);
    expect(isRecoveryLink('http://localhost:5173/?type=recovery')).toBe(true);
    expect(isRecoveryLink('http://localhost:5173/#/profile')).toBe(false);
    expect(isRecoveryLink('not a url')).toBe(false);
  });
  it('recognises a link Supabase refused', () => {
    expect(isRefusedLink('http://localhost:5173/#error=access_denied&error_code=otp_expired&error_description=x')).toBe(true);
    expect(isRefusedLink('http://localhost:5173/?error_code=otp_expired')).toBe(true);
    expect(isRefusedLink('http://localhost:5173/#/home')).toBe(false);
  });

  it('sees tokens or codes from any email link', () => {
    expect(hasAuthParams('http://localhost:5173/#access_token=a&refresh_token=b&type=signup')).toBe(true);
    expect(hasAuthParams('http://localhost:5173/?token_hash=abc&type=email')).toBe(true);
    expect(hasAuthParams('http://localhost:5173/?code=abc')).toBe(true);
    expect(hasAuthParams('http://localhost:5173/#/calendar')).toBe(false);
  });
});

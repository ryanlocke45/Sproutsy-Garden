import { describe, expect, it } from 'vitest';
import { errorKind } from '@/lib/safeLog';

describe('errorKind', () => {
  it('returns a short code, never the message', () => {
    expect(errorKind({ code: 'invalid_credentials', message: 'ann@example.com is wrong' })).toBe('invalid_credentials');
    expect(errorKind({ status: 400, message: 'secret text' })).toBe('HTTP 400');
  });
  it('returns the exception name, never its text', () => {
    expect(errorKind(new TypeError('ann@example.com'))).toBe('TypeError');
    expect(errorKind('ann@example.com')).toBe('string');
    expect(errorKind(null)).toBe('null');
  });
  it('a DOMException (camera, storage) gives its name, not its old numeric code', () => {
    expect(errorKind(new DOMException('Permission denied by ann', 'NotAllowedError'))).toBe('NotAllowedError');
    expect(errorKind(new DOMException('no camera', 'NotFoundError'))).toBe('NotFoundError');
  });
  it('ignores a code that is long or has odd characters', () => {
    expect(errorKind({ code: 'a b c@example.com' })).toBe('unknown');
  });
});

import { describe, expect, it } from 'vitest';
import { unsentBeforeSignOut } from '@/lib/signOutCheck';

describe('unsentBeforeSignOut', () => {
  it('returns the count when it can be counted', async () => {
    expect(await unsentBeforeSignOut(async () => 0)).toBe(0);
    expect(await unsentBeforeSignOut(async () => 3)).toBe(3);
  });
  it("returns 'unknown' when counting throws, so the person is asked rather than wiped", async () => {
    expect(await unsentBeforeSignOut(async () => { throw new Error('no store'); })).toBe('unknown');
  });
});

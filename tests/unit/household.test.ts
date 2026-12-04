import { describe, expect, it } from 'vitest';
import { DISPLAY_NAME_MAX, HOUSEHOLD_NAME_MAX, actionError, formatCode, joinResult, nameProblem, normalizeCode } from '../../src/lib/household';

describe('invite codes', () => {
  it('are accepted with or without the dash, in any case, with stray spaces', () => {
    expect(normalizeCode('abcd-2345')).toBe('ABCD2345');
    expect(normalizeCode(' abcd 2345 ')).toBe('ABCD2345');
    expect(normalizeCode('ABCD2345')).toBe('ABCD2345');
  });
  it('are shown as XXXX-XXXX', () => {
    expect(formatCode('abcd2345')).toBe('ABCD-2345');
    expect(formatCode('ABCD-2345')).toBe('ABCD-2345');
    expect(formatCode('abc')).toBe('ABC');
  });
});

describe('names use the database limits, counted in characters after trimming', () => {
  it('household name 1-60', () => {
    expect(nameProblem('   ', HOUSEHOLD_NAME_MAX)).toBe('empty');
    expect(nameProblem('a'.repeat(60), HOUSEHOLD_NAME_MAX)).toBeNull();
    expect(nameProblem('a'.repeat(61), HOUSEHOLD_NAME_MAX)).toBe('long');
    expect(nameProblem(`  ${'a'.repeat(60)}  `, HOUSEHOLD_NAME_MAX)).toBeNull();
  });
  it('display name 1-40, an emoji counts once', () => {
    expect(nameProblem('', DISPLAY_NAME_MAX)).toBe('empty');
    expect(nameProblem('🌱'.repeat(40), DISPLAY_NAME_MAX)).toBeNull();
    expect(nameProblem('🌱'.repeat(41), DISPLAY_NAME_MAX)).toBe('long');
  });
});

describe('join_household_with_code answers', () => {
  it('reads ok and error from the data', () => {
    expect(joinResult({ ok: true, household_id: 'h' })).toEqual({ ok: true, householdId: 'h' });
    for (const error of ['invalid_code', 'already_member', 'household_full', 'too_many_attempts', 'owner_has_members'] as const) {
      expect(joinResult({ ok: false, error })).toEqual({ ok: false, error });
    }
  });
  it('maps an unknown or malformed answer to failed', () => {
    expect(joinResult({ ok: false, error: 'something_new' })).toEqual({ ok: false, error: 'failed' });
    expect(joinResult({ ok: false })).toEqual({ ok: false, error: 'failed' });
    expect(joinResult({ ok: true })).toEqual({ ok: false, error: 'failed' }); // no household to move to
    expect(joinResult(null)).toEqual({ ok: false, error: 'failed' });
    expect(joinResult('ok')).toEqual({ ok: false, error: 'failed' });
  });
});

describe('errors the database raises', () => {
  it('keep their names', () => {
    for (const m of ['household_full', 'not_owner', 'not_member', 'owner_cannot_leave', 'invalid_name']) expect(actionError({ message: m })).toBe(m);
  });
  it('anything else is failed, and a request that never arrived is offline', () => {
    expect(actionError({ message: 'permission denied for table x' })).toBe('failed');
    expect(actionError({ message: 'TypeError: Failed to fetch' })).toBe('offline');
    expect(actionError(null)).toBe('failed');
  });
});

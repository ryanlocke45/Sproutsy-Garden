import { describe, expect, it } from 'vitest';
import { PASSWORD_MIN_LENGTH, passwordChecks, passwordProblem } from '@/lib/passwordRules';

const failed = (pw: string) => passwordChecks(pw).filter((c) => !c.ok).map((c) => c.rule);

describe('password rules', () => {
  it('needs at least 10 characters', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(10);
    expect(failed('short1!')).toEqual(['length']);
    expect(passwordProblem('short1!')).toBe('length');
  });

  it('needs a special character', () => {
    expect(failed('Garden2026')).toEqual(['special']);
    expect(passwordProblem('Garden2026')).toBe('special');
  });

  it('needs a letter and a digit', () => {
    expect(failed('Gardenwalls!')).toEqual(['letterDigit']);
    expect(failed('1234567890!')).toEqual(['letterDigit']);
    expect(passwordProblem('Gardenwalls!')).toBe('letterDigit');
  });

  it('does not count a space as a special character', () => {
    expect(failed('Garden 2026')).toEqual(['special']);
  });

  it('accepts a password that meets every rule', () => {
    expect(failed('Sproutsy-2026')).toEqual([]);
    expect(passwordProblem('Sproutsy-2026')).toBeNull();
  });

  it('reports every rule as unmet for an empty password', () => {
    expect(failed('')).toEqual(['length', 'letterDigit', 'special']);
  });
});

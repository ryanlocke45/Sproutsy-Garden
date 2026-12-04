// The same password rules as SpendFolio: at least 10 characters, a letter and a digit, a special character.
export const PASSWORD_MIN_LENGTH = 10;

export type PasswordRule = 'length' | 'letterDigit' | 'special';

const SPECIAL = /[^A-Za-z0-9\s]/;
const LETTER = /[A-Za-z]/;
const DIGIT = /\d/;

export function passwordChecks(password: string): { ok: boolean; rule: PasswordRule }[] {
  return [
    { ok: password.length >= PASSWORD_MIN_LENGTH, rule: 'length' },
    { ok: LETTER.test(password) && DIGIT.test(password), rule: 'letterDigit' },
    { ok: SPECIAL.test(password), rule: 'special' },
  ];
}

/** The first rule the password breaks, or null when it meets all of them. */
export function passwordProblem(password: string): PasswordRule | null {
  return passwordChecks(password).find((c) => !c.ok)?.rule ?? null;
}

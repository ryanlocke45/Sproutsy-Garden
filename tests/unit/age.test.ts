import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ageLabel } from '../../src/lib/age';
import { ZONES, useZone } from './factories';

describe.each(ZONES)('age in %s', (zone) => {
  useZone(zone, { beforeAll, afterAll });
  const day = (a: string, on: string) => ageLabel(a, 'day', on);

  it('counts the acquisition day as Day 1', () => {
    expect(day('2026-12-04', '2026-12-04')).toEqual({ label: 'Day 1', days: 1, before: false });
    expect(day('2026-12-04', '2026-12-20').label).toBe('Day 17');
    expect(day('2026-12-04', '2027-03-02').label).toBe('Day 89');
  });
  it('switches to months from 90 days', () => {
    expect(day('2026-12-04', '2027-03-03')).toEqual({ label: '2 months', days: 90, before: false });
    expect(day('2026-12-04', '2027-04-10').label).toBe('4 months');
  });
  it('month boundaries', () => {
    expect(day('2026-12-04', '2027-04-03').label).toBe('3 months');
    expect(day('2026-12-04', '2027-04-04').label).toBe('4 months');
    expect(day('2026-12-04', '2027-11-03').label).toBe('10 months');
    expect(day('2026-12-04', '2027-11-04').label).toBe('11 months');
  });
  it('years and plural forms', () => {
    expect(day('2025-12-04', '2026-11-04').label).toBe('11 months');
    expect(day('2025-12-04', '2026-12-03').label).toBe('11 months');
    expect(day('2025-12-04', '2026-12-04').label).toBe('1 year');
    expect(day('2025-09-01', '2026-12-04').label).toBe('1 year 3 months');
    expect(day('2025-11-01', '2026-12-04').label).toBe('1 year 1 month');
    expect(day('2024-11-01', '2026-12-04').label).toBe('2 years 1 month');
    expect(day('2024-12-04', '2026-12-04').label).toBe('2 years');
    expect(day('2024-09-01', '2026-12-04').label).toBe('2 years 3 months');
  });
  it('keeps days as the Day number even when labelled in months', () => {
    expect(day('2026-12-04', '2027-04-10').days).toBe(128);
  });
  it('handles Feb 29 in a leap year', () => {
    expect(day('2028-02-29', '2028-05-29').label).toBe('3 months');
    expect(day('2028-02-29', '2028-05-28').label).toBe('2 months');
    expect(day('2028-02-29', '2029-02-28').label).toBe('11 months');
    expect(day('2028-02-29', '2029-03-01').label).toBe('1 year');
  });
  it('before it joined', () => {
    expect(day('2026-12-04', '2026-11-01')).toEqual({ label: 'Before it joined your garden', days: null, before: true });
  });
  it('approximate month precision', () => {
    expect(ageLabel('2026-10-01', 'month', '2026-12-04')).toEqual({ label: 'about 2 months', days: null, before: false });
    expect(ageLabel('2026-12-01', 'month', '2026-12-04').label).toBe('about 1 month');
    expect(ageLabel('2026-11-15', 'month', '2026-12-04').label).toBe('about 1 month');
    expect(ageLabel('2025-09-01', 'month', '2026-12-04').label).toBe('about 1 year 3 months');
    expect(ageLabel('2025-12-01', 'month', '2026-12-04').label).toBe('about 1 year');
  });
  it('approximate year precision', () => {
    expect(ageLabel('2024-06-01', 'year', '2026-12-04').label).toBe('about 2 years 11 months');
    expect(ageLabel('2026-01-01', 'year', '2026-12-04').label).toBe('about 11 months');
    expect(ageLabel('2026-01-01', 'year', '2026-01-20').label).toBe('about 1 month');
    expect(ageLabel('2025-03-01', 'year', '2026-12-04').label).toBe('about 1 year 11 months');
    expect(ageLabel('2024-01-01', 'year', '2026-01-10')).toEqual({ label: 'about 2 years', days: null, before: false });
  });
  it('approximate dates before the period are before', () => {
    expect(ageLabel('2026-12-01', 'month', '2026-11-30')).toMatchObject({ before: true, days: null });
  });
});

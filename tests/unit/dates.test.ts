import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { addDays, dayOf, diffDays, isDay, periodStart, today } from '../../src/lib/dates';
import { ZONES, useZone } from './factories';

describe.each(ZONES)('dates in %s', (zone) => {
  useZone(zone, { beforeAll, afterAll });

  it('adds days across DST changes', () => {
    expect(addDays('2027-03-13', 1)).toBe('2027-03-14');
    expect(addDays('2027-03-14', 1)).toBe('2027-03-15');
    expect(addDays('2027-11-06', 1)).toBe('2027-11-07');
    expect(addDays('2027-04-04', 1)).toBe('2027-04-05');
    expect(addDays('2027-09-25', 1)).toBe('2027-09-26');
  });
  it('adds across month, year and leap boundaries, and negative n', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2026-12-04', 0)).toBe('2026-12-04');
  });
  it('diffs days', () => {
    expect(diffDays('2027-11-06', '2027-11-08')).toBe(2);
    expect(diffDays('2027-03-13', '2027-03-15')).toBe(2);
    expect(diffDays('2027-03-15', '2027-03-13')).toBe(-2);
    expect(diffDays('2026-12-04', '2026-12-04')).toBe(0);
    expect(diffDays('2027-01-01', '2028-01-01')).toBe(365);
    expect(diffDays('2028-01-01', '2029-01-01')).toBe(366);
  });
  it('today reads the local calendar day', () => {
    expect(today(new Date(2027, 2, 14, 0, 30))).toBe('2027-03-14');
    expect(today(new Date(2027, 2, 14, 23, 59))).toBe('2027-03-14');
    expect(today(new Date(2027, 0, 5, 9))).toBe('2027-01-05');
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('dayOf gives the local day of a timestamp', () => {
    expect(dayOf('2026-12-04T15:00:00')).toBe('2026-12-04');
    expect(dayOf('2026-12-04T00:10:00')).toBe('2026-12-04');
    expect(dayOf(new Date(2026, 11, 4, 23, 50).toISOString())).toBe('2026-12-04');
  });
  it('dayOf of a Z timestamp just after UTC midnight is the local day', () => {
    const expected = zone === 'America/Toronto' ? '2026-12-04' : '2026-12-05';
    expect(dayOf('2026-12-05T02:30:00Z')).toBe(expected);
  });
});

describe('isDay and periodStart', () => {
  it('isDay: a real calendar day written YYYY-MM-DD', () => {
    for (const d of ['2026-12-04', '2024-02-29', '1900-01-01']) expect(isDay(d), d).toBe(true);
    for (const d of ['2026-02-30', '2025-02-29', '2026-13-01', '2026-00-10', '2026-1-01', '-01-01', 'abcd-01-01', '2026-12-04T00:00', '']) expect(isDay(d), d).toBe(false);
  });

  it('periodStart: a month or year acquisition is stored as the first day of that period (R4)', () => {
    expect(periodStart('2024-03-17', 'day')).toBe('2024-03-17');
    expect(periodStart('2024-03-17', 'month')).toBe('2024-03-01');
    expect(periodStart('2024-03-17', 'year')).toBe('2024-01-01');
  });
});

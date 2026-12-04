import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checkStatus, isDueOn, nextCheck, snoozeUntil } from '../../src/lib/schedule';
import { ZONES, ev, plant, useZone } from './factories';

describe.each(ZONES)('schedule in %s', (zone) => {
  useZone(zone, { beforeAll, afterAll });
  const p = plant({ waterEveryDays: 7, createdAt: '2026-12-04T15:00:00' });

  it('is due the day it is added when there are no events', () => {
    expect(nextCheck(p, [])).toBe('2026-12-04');
  });
  it('anchors on the latest watered or skipped event', () => {
    expect(nextCheck(p, [ev('watered', '2026-12-04'), ev('skipped', '2026-12-08')])).toBe('2026-12-15');
    expect(nextCheck(p, [ev('skipped', '2026-12-08'), ev('watered', '2026-12-04')])).toBe('2026-12-15');
  });
  it('crosses DST with plain calendar days', () => {
    expect(nextCheck(plant({ waterEveryDays: 3 }), [ev('watered', '2027-03-13')])).toBe('2027-03-16');
  });
  it('late', () => {
    expect(checkStatus(p, [ev('watered', '2026-12-01')], '2026-12-10')).toEqual({ nextCheck: '2026-12-08', state: 'late', daysLate: 2 });
  });
  it('due', () => {
    expect(checkStatus(p, [ev('watered', '2026-12-01')], '2026-12-08')).toEqual({ nextCheck: '2026-12-08', state: 'due', daysLate: 0 });
  });
  it('upcoming', () => {
    expect(checkStatus(p, [ev('watered', '2026-12-01')], '2026-12-05')).toEqual({ nextCheck: '2026-12-08', state: 'upcoming', daysLate: 0 });
  });
  it('snoozed when snoozedUntil is after today, whatever the date', () => {
    const e = [ev('watered', '2026-12-01')];
    expect(checkStatus({ ...p, snoozedUntil: '2026-12-11' }, e, '2026-12-10').state).toBe('snoozed');
    expect(checkStatus({ ...p, snoozedUntil: '2026-12-11' }, e, '2026-12-05').state).toBe('snoozed');
  });
  it('ignores a snooze on or before today', () => {
    const e = [ev('watered', '2026-12-01')];
    expect(checkStatus({ ...p, snoozedUntil: '2026-12-10' }, e, '2026-12-10').state).toBe('late');
    expect(checkStatus({ ...p, snoozedUntil: '2026-12-09' }, e, '2026-12-10').state).toBe('late');
  });
  it('isDueOn is true for due and late, false for upcoming and snoozed', () => {
    const e = [ev('watered', '2026-12-01')];
    expect(isDueOn(p, e, '2026-12-08')).toBe(true);
    expect(isDueOn(p, e, '2026-12-10')).toBe(true);
    expect(isDueOn(p, e, '2026-12-07')).toBe(false);
    expect(isDueOn({ ...p, snoozedUntil: '2026-12-11' }, e, '2026-12-10')).toBe(false);
  });
  it('snoozeUntil is always on + 1', () => {
    expect(snoozeUntil('2026-12-10')).toBe('2026-12-11');
    expect(snoozeUntil('2026-12-31')).toBe('2027-01-01');
  });
});

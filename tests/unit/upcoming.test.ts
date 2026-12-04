import { describe, expect, it } from 'vitest';
import { upcomingChecks } from '@/lib/upcoming';
import { stubActions } from '@/lib/gardenActions';
import { ev, plant } from './factories';

const TODAY = '2026-12-04';

describe('upcomingChecks', () => {
  it('groups plants by the day they are next checked, for 14 days', () => {
    const a = plant({ id: 'a', createdAt: '2026-12-04T09:00:00' }); // no events: first check on its first day (today)
    const b = plant({ id: 'b' });
    const c = plant({ id: 'c' });
    const events = new Map([
      ['b', [{ ...ev('watered', '2026-12-02'), plantId: 'b' }]], // next 2026-12-09
      ['c', [{ ...ev('watered', '2026-12-01'), plantId: 'c' }]], // next 2026-12-08
    ]);
    const out = upcomingChecks([a, b, c], events, TODAY);
    expect(out.map((d) => [d.day, d.plantIds])).toEqual([['2026-12-04', ['a']], ['2026-12-08', ['c']], ['2026-12-09', ['b']]]);
  });

  it('lists late plants under today and marks them late', () => {
    const p = plant({ id: 'p' });
    const out = upcomingChecks([p], new Map([['p', [ev('watered', '2026-11-20')]]]), TODAY);
    expect(out).toEqual([{ day: TODAY, plantIds: ['p'], lateIds: ['p'] }]);
  });

  it('moves a snoozed plant to the day it was snoozed to', () => {
    const p = plant({ id: 'p', snoozedUntil: '2026-12-05' });
    const out = upcomingChecks([p], new Map([['p', [ev('watered', '2026-11-20')]]]), TODAY);
    expect(out).toEqual([{ day: '2026-12-05', plantIds: ['p'], lateIds: [] }]);
  });

  it('leaves out checks beyond day 14 and archived plants', () => {
    const far = plant({ id: 'far' });
    const archived = plant({ id: 'old', archivedAt: '2026-12-01T00:00:00Z' });
    const events = new Map([['far', [ev('watered', '2026-12-04')]]]); // next 2026-12-11: inside
    expect(upcomingChecks([far, archived], events, TODAY).map((d) => d.day)).toEqual(['2026-12-11']);
    const wide = plant({ id: 'w', waterEveryDays: 30 });
    expect(upcomingChecks([wide], new Map([['w', [ev('watered', '2026-12-04')]]]), TODAY)).toEqual([]);
    // the 14th day (today + 13) is in, the 15th is out
    const edge = plant({ id: 'e', waterEveryDays: 13 });
    expect(upcomingChecks([edge], new Map([['e', [ev('watered', '2026-12-04')]]]), TODAY).map((d) => d.day)).toEqual(['2026-12-17']);
    const out = plant({ id: 'o', waterEveryDays: 14 });
    expect(upcomingChecks([out], new Map([['o', [ev('watered', '2026-12-04')]]]), TODAY)).toEqual([]);
  });
});

describe('GardenActions stub', () => {
  it('throws not implemented until a later task implements it', () => {
    expect(() => stubActions.water(['p'], TODAY)).toThrow('not implemented');
    expect(() => stubActions.addPlant({ speciesId: null, customSpecies: 'x', categoryId: 'c' })).toThrow('not implemented');
  });
});

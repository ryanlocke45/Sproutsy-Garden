import type { CareEvent, Plant } from '../../src/lib/types';

export function plant(over: Partial<Plant> = {}): Plant {
  return {
    id: 'p1', householdId: 'h1', categoryId: 'c1', speciesId: null, customSpecies: null, nickname: null,
    acquiredOn: '2026-12-04', acquiredPrecision: 'day', waterEveryDays: 7, snoozedUntil: null, notes: '',
    coverPhotoId: null, archivedAt: null, createdBy: 'u1', createdAt: '2026-12-04T15:00:00', updatedAt: '2026-12-04T15:00:00',
    ...over,
  };
}

export function ev(kind: CareEvent['kind'], occurredOn: string): CareEvent {
  return { id: `${kind}-${occurredOn}`, householdId: 'h1', plantId: 'p1', kind, occurredOn, note: null, createdBy: 'u1', createdAt: `${occurredOn}T12:00:00` };
}

export const ZONES = ['America/Toronto', 'Pacific/Auckland'] as const;

export function useZone(zone: string, hooks: { beforeAll: (f: () => void) => void; afterAll: (f: () => void) => void }) {
  const original = process.env.TZ;
  hooks.beforeAll(() => { process.env.TZ = zone; });
  hooks.afterAll(() => {
    if (original === undefined) delete process.env.TZ; else process.env.TZ = original;
  });
}

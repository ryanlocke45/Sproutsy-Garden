import { addDays } from './dates';
import { nextCheck } from './schedule';
import type { CareEvent, Day, Plant } from './types';

export type UpcomingDay = { day: Day; plantIds: string[]; lateIds: string[] };

/** The day a plant is next asked about: its next check, pushed later by a snooze, never before today. */
export function checkDay(plant: Plant, events: CareEvent[], today: Day): { day: Day; late: boolean } {
  let day = nextCheck(plant, events);
  if (plant.snoozedUntil !== null && plant.snoozedUntil > day) day = plant.snoozedUntil;
  if (day < today) return { day: today, late: true };
  return { day, late: false };
}

/** Checks for `days` days starting today, grouped by day. Late checks are listed under today. Archived plants are left out. */
export function upcomingChecks(plants: Plant[], eventsByPlant: Map<string, CareEvent[]>, today: Day, days = 14): UpcomingDay[] {
  const last = addDays(today, days - 1);
  const byDay = new Map<Day, UpcomingDay>();
  for (const p of plants) {
    if (p.archivedAt !== null) continue;
    const { day, late } = checkDay(p, eventsByPlant.get(p.id) ?? [], today);
    if (day > last) continue;
    const entry = byDay.get(day) ?? { day, plantIds: [], lateIds: [] };
    entry.plantIds.push(p.id);
    if (late) entry.lateIds.push(p.id);
    byDay.set(day, entry);
  }
  return [...byDay.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}

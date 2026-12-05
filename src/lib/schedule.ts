import { addDays, dayOf, diffDays } from './dates';
import type { CareEvent, Day, Plant } from './types';

export type CheckState = 'late' | 'due' | 'snoozed' | 'upcoming';

export function nextCheck(plant: Pick<Plant, 'waterEveryDays' | 'createdAt'>, events: CareEvent[]): Day {
  let anchor: Day | null = null;
  for (const e of events) {
    if ((e.kind === 'watered' || e.kind === 'skipped') && (anchor === null || e.occurredOn > anchor)) {
      anchor = e.occurredOn;
    }
  }
  return anchor === null ? dayOf(plant.createdAt) : addDays(anchor, plant.waterEveryDays);
}

export function checkStatus(
  plant: Plant,
  events: CareEvent[],
  on: Day,
): { nextCheck: Day; state: CheckState; daysLate: number } {
  const next = nextCheck(plant, events);
  const daysLate = Math.max(0, diffDays(next, on));
  let state: CheckState;
  if (plant.snoozedUntil !== null && plant.snoozedUntil > on) state = 'snoozed';
  else if (next < on) state = 'late';
  else if (next === on) state = 'due';
  else state = 'upcoming';
  return { nextCheck: next, state, daysLate };
}

export function isDueOn(plant: Plant, events: CareEvent[], on: Day): boolean {
  const { state } = checkStatus(plant, events, on);
  return state === 'due' || state === 'late';
}

export function snoozeUntil(on: Day): Day {
  return addDays(on, 1);
}

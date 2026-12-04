import type { Day } from './types';

const MS_PER_DAY = 86_400_000;

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

function toUtc(d: Day): number {
  const [y, m, day] = d.split('-').map(Number);
  return Date.UTC(y, m - 1, day);
}

function fromUtc(ms: number): Day {
  const t = new Date(ms);
  return `${pad(t.getUTCFullYear(), 4)}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

function localDay(d: Date): Day {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The local calendar day of `now`. */
export function today(now: Date = new Date()): Day {
  return localDay(now);
}

/** The local calendar day of an ISO timestamp. */
export function dayOf(iso: string): Day {
  return localDay(new Date(iso));
}

export function addDays(d: Day, n: number): Day {
  return fromUtc(toUtc(d) + n * MS_PER_DAY);
}

export function diffDays(from: Day, to: Day): number {
  return Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
}

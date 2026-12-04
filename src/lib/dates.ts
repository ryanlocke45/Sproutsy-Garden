import type { Day, Precision } from './types';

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

/** A real calendar day written YYYY-MM-DD (2026-02-30 is not one). */
export function isDay(d: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return false;
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return t.getUTCFullYear() === +m[1] && t.getUTCMonth() === +m[2] - 1 && t.getUTCDate() === +m[3];
}

/** An approximate acquisition date is stored as the start of its month or year (R4). */
export function periodStart(d: Day, precision: Precision): Day {
  return precision === 'year' ? `${d.slice(0, 4)}-01-01` : precision === 'month' ? `${d.slice(0, 7)}-01` : d;
}

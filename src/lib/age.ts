import { diffDays } from './dates';
import type { Day, Precision } from './types';

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

/** Completed calendar months from `from` to `on` (on >= from). */
function completedMonths(from: Day, on: Day): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [oy, om, od] = on.split('-').map(Number);
  return (oy - fy) * 12 + (om - fm) - (od < fd ? 1 : 0);
}

function monthsLabel(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(plural(years, 'year'));
  if (rest > 0) parts.push(plural(rest, 'month'));
  return parts.join(' ');
}

export function ageLabel(
  acquiredOn: Day,
  precision: Precision,
  on: Day,
): { label: string; days: number | null; before: boolean } {
  const before = { label: 'Before it joined your garden', days: null, before: true };

  if (precision !== 'day') {
    const start = precision === 'year' ? `${acquiredOn.slice(0, 4)}-01-01` : `${acquiredOn.slice(0, 7)}-01`;
    if (on < start) return before;
    const months = Math.max(1, completedMonths(start, on));
    return { label: `about ${monthsLabel(months)}`, days: null, before: false };
  }

  const diff = diffDays(acquiredOn, on);
  if (diff < 0) return before;
  const days = diff + 1;
  if (days < 90) return { label: `Day ${days}`, days, before: false };
  return { label: monthsLabel(completedMonths(acquiredOn, on)), days, before: false };
}

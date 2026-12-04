import { DEFAULT_WATER_EVERY, type NewPlantInput } from '@/lib/gardenActions';
import type { Day, Precision } from '@/lib/types';

/** The optional fields, as typed (strings until they are saved). */
export type Details = {
  nickname: string; precision: Precision; acquiredDay: Day; acquiredMonth: string; acquiredYear: string;
  lastWatered: string; every: string; notes: string;
};

export function freshDetails(today: Day): Details {
  return {
    nickname: '', precision: 'day', acquiredDay: today, acquiredMonth: String(Number(today.slice(5, 7))), acquiredYear: today.slice(0, 4),
    lastWatered: '', every: String(DEFAULT_WATER_EVERY), notes: '',
  };
}

/** What addPlant gets. Anything malformed is passed on as it is, and addPlant refuses it with the right message. */
export function detailsInput(d: Details): Pick<NewPlantInput, 'nickname' | 'acquiredOn' | 'acquiredPrecision' | 'lastWateredOn' | 'waterEveryDays' | 'notes'> {
  const year = d.acquiredYear.trim();
  const acquiredOn = d.precision === 'day' ? d.acquiredDay
    : d.precision === 'month' ? `${year}-${d.acquiredMonth.padStart(2, '0')}-01` : `${year}-01-01`;
  return {
    nickname: d.nickname, acquiredOn, acquiredPrecision: d.precision, lastWateredOn: d.lastWatered || undefined,
    waterEveryDays: d.every.trim() === '' ? Number.NaN : Number(d.every), notes: d.notes,
  };
}

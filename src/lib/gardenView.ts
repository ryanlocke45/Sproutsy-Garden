import { displayName, fold, type Species } from '@/data/species';
import { addDays } from './dates';
import { byCodePoint } from './order';
import { checkStatus } from './schedule';
import { checkDay } from './upcoming';
import type { CareEvent, Category, Day, Plant, PlantPhoto } from './types';

// My Garden's list (spec §5.5): which plants show, in what order, and what each card says. Pure: the screen gives it
// the plants, rooms and species, so it is the same on every device and testable without a browser.

export type GardenSort = 'az' | 'oldest' | 'newest';
export type GardenPlace = 'all' | 'indoor' | 'outdoor';
export type GardenLayout = 'grid' | 'list';
export type ViewOptions = { query: string; sort: GardenSort; place: GardenPlace; categoryId: string | null; archived: boolean };
export type ViewContext = { categories: Category[]; species: (id: string) => Species | undefined };

export const GARDEN_SORTS: readonly GardenSort[] = ['az', 'oldest', 'newest'];
export const GARDEN_LAYOUTS: readonly GardenLayout[] = ['grid', 'list'];

/** By the name on the card, ignoring case and accents; then by the exact name and the id (code points: every device agrees). */
function byName(a: { key: string; name: string; id: string }, b: { key: string; name: string; id: string }): number {
  return byCodePoint(a.key, b.key) || byCodePoint(a.name, b.name) || byCodePoint(a.id, b.id);
}

/**
 * The plants to show: archived ones only with `archived` (and then only they), in the place and room asked for, whose
 * nickname, species common or scientific name, or custom name contains the query (ignoring case and accents), sorted
 * A–Z by the name on the card, or by acquisition date (oldest or newest first; ties by name A–Z).
 */
export function viewPlants(plants: Plant[], opts: ViewOptions, ctx: ViewContext): Plant[] {
  const outdoor = new Map(ctx.categories.map((c) => [c.id, c.isOutdoor]));
  const query = fold(opts.query);
  const shown = plants.filter((p) => {
    if ((p.archivedAt !== null) !== opts.archived) return false;
    if (opts.categoryId !== null && p.categoryId !== opts.categoryId) return false;
    if (opts.place !== 'all') {
      const isOutdoor = outdoor.get(p.categoryId);
      if (isOutdoor === undefined || isOutdoor !== (opts.place === 'outdoor')) return false;
    }
    if (query === '') return true;
    const species = p.speciesId ? ctx.species(p.speciesId) : undefined;
    return [p.nickname, species?.common, species?.scientific, p.customSpecies].some((n) => n && fold(n).includes(query));
  });
  const keyed = shown.map((p) => { const name = displayName(p); return { p, name, key: fold(name), id: p.id }; });
  keyed.sort((a, b) => {
    if (opts.sort !== 'az' && a.p.acquiredOn !== b.p.acquiredOn) {
      const older = a.p.acquiredOn < b.p.acquiredOn ? -1 : 1;
      return opts.sort === 'oldest' ? older : -older;
    }
    return byName(a, b);
  });
  return keyed.map((k) => k.p);
}

// ---- what a card says ----

/** The plant's cover photo among its photos on the phone, or null (no cover, or its row isn't on the phone yet). */
export function coverPhoto(plant: Plant, photos: PlantPhoto[] | undefined): PlantPhoto | null {
  if (plant.coverPhotoId === null) return null;
  return photos?.find((ph) => ph.id === plant.coverPhotoId) ?? null;
}

/** The day of the latest watering (a skip is not one), or null when it has never been watered. */
export function lastWatered(events: CareEvent[]): Day | null {
  let last: Day | null = null;
  for (const e of events) if (e.kind === 'watered' && (last === null || e.occurredOn > last)) last = e.occurredOn;
  return last;
}

/**
 * The card's next check, from the same schedule as Home and the Calendar: the day it was due when it is late, today
 * when it is due, otherwise the day it will be asked about (a snooze pushes it). `attention` is the dot (due or late).
 * An archived plant has no checks.
 */
export function cardCheck(plant: Plant, events: CareEvent[], today: Day): { day: Day; late: boolean; attention: boolean } | null {
  if (plant.archivedAt !== null) return null;
  const status = checkStatus(plant, events, today);
  if (status.state === 'late') return { day: status.nextCheck, late: true, attention: true };
  if (status.state === 'due') return { day: today, late: false, attention: true };
  return { day: checkDay(plant, events, today).day, late: false, attention: false };
}

/** "Dec 4"; "Dec 4, 2025" when it isn't this year. Built from the day's own numbers, so no time zone can move it. */
export function shortDate(day: Day, today: Day): string {
  const [y, m, d] = day.split('-').map(Number);
  const year = y !== Number(today.slice(0, 4)) ? { year: 'numeric' as const } : {};
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...year });
}

/** "today", "tomorrow" or the short date. */
export function relativeDay(day: Day, today: Day, words: { today: string; tomorrow: string }): string {
  if (day === today) return words.today;
  if (day === addDays(today, 1)) return words.tomorrow;
  return shortDate(day, today);
}

// ---- the view and sort this device remembers ----

// Only these two choices are kept, under the app's own prefix; nothing about the person or their plants.
export const GARDEN_VIEW_KEY = 'plant_garden_view';
export const GARDEN_SORT_KEY = 'plant_garden_sort';
type Prefs = { view: GardenLayout; sort: GardenSort };
type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void };

function deviceStorage(): Store | null {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
}

function pick<T extends string>(raw: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.find((a) => a === raw) ?? fallback;
}

/** The view and sort chosen last on this device; grid and A–Z when nothing valid is stored or storage can't be read. */
export function readGardenPrefs(storage: Pick<Store, 'getItem'> | null = deviceStorage()): Prefs {
  const read = (key: string) => { try { return storage?.getItem(key) ?? null; } catch { return null; } };
  return { view: pick(read(GARDEN_VIEW_KEY), GARDEN_LAYOUTS, 'grid'), sort: pick(read(GARDEN_SORT_KEY), GARDEN_SORTS, 'az') };
}

/** Remembers one choice; a device that won't store it just starts from the defaults next time. */
export function saveGardenPref<K extends keyof Prefs>(which: K, value: Prefs[K], storage: Pick<Store, 'setItem'> | null = deviceStorage()): void {
  try { storage?.setItem(which === 'view' ? GARDEN_VIEW_KEY : GARDEN_SORT_KEY, value); } catch { /* storage unavailable or full */ }
}

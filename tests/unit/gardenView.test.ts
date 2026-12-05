import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { speciesById } from '../../src/data/species';
import {
  GARDEN_SORT_KEY, GARDEN_VIEW_KEY, cardCheck, coverPhoto, lastWatered, readGardenPrefs, saveGardenPref, shortDate, viewPlants, type ViewOptions,
} from '../../src/lib/gardenView';
import type { Category, PlantPhoto } from '../../src/lib/types';
import { ZONES, ev, plant, useZone } from './factories';

const cat = (id: string, name: string, isOutdoor: boolean, position: number): Category => ({ id, householdId: 'h1', name, isOutdoor, position });
const categories = [cat('living', 'Living Room', false, 0), cat('kitchen', 'Kitchen', false, 1), cat('yard', 'Outdoor Garden', true, 2)];
const ctx = { categories, species: speciesById };

// Pothos (Epipremnum aureum), Swiss cheese plant (Monstera deliciosa), Basil (Ocimum basilicum) are in the species list.
const pothos = plant({ id: 'pothos', speciesId: 'epipremnum-aureum', categoryId: 'living', acquiredOn: '2025-06-01' });
const fernando = plant({ id: 'fernando', speciesId: 'monstera-deliciosa', nickname: 'Fernando', categoryId: 'kitchen', acquiredOn: '2024-03-01', acquiredPrecision: 'month' });
const cutting = plant({ id: 'cutting', customSpecies: 'Grandma’s cutting', categoryId: 'yard', acquiredOn: '2026-11-30' });
const basil = plant({ id: 'basil', speciesId: 'ocimum-basilicum', categoryId: 'yard', acquiredOn: '2025-06-01' });
const gone = plant({ id: 'gone', speciesId: 'ficus-lyrata', categoryId: 'living', acquiredOn: '2023-01-01', archivedAt: '2026-10-01T10:00:00Z' });
const all = [pothos, fernando, cutting, basil, gone];

const opts = (over: Partial<ViewOptions> = {}): ViewOptions => ({ query: '', sort: 'az', place: 'all', categoryId: null, archived: false, ...over });
const ids = (o: Partial<ViewOptions>, plants = all) => viewPlants(plants, opts(o), ctx).map((p) => p.id);

describe('viewPlants: sort', () => {
  it('A–Z by the name shown on the card (nickname, else common name, else custom name), ignoring case and accents', () => {
    // Basil, Fernando (a nickname beats "Swiss cheese plant"), Grandma’s cutting, Pothos
    expect(ids({ sort: 'az' })).toEqual(['basil', 'fernando', 'cutting', 'pothos']);
    const lower = plant({ id: 'lower', nickname: 'aloe vera', customSpecies: 'x', categoryId: 'living' });
    const accent = plant({ id: 'accent', nickname: 'Émile', customSpecies: 'x', categoryId: 'living' });
    expect(ids({ sort: 'az' }, [pothos, accent, lower])).toEqual(['lower', 'accent', 'pothos']);
  });

  it('oldest first by acquisition date, ties broken by name', () => {
    expect(ids({ sort: 'oldest' })).toEqual(['fernando', 'basil', 'pothos', 'cutting']);
  });

  it('newest first by acquisition date, ties still broken by name A–Z', () => {
    expect(ids({ sort: 'newest' })).toEqual(['cutting', 'basil', 'pothos', 'fernando']);
  });

  it('breaks name ties by code point (the same on every device), then by id, never by input order', () => {
    const a = plant({ id: 'a', nickname: 'Fern', customSpecies: 'x', categoryId: 'living' });
    const b = plant({ id: 'b', nickname: 'fern', customSpecies: 'x', categoryId: 'living' });
    const c = plant({ id: 'c', nickname: 'Fern', customSpecies: 'x', categoryId: 'living' });
    // "Fern" (F is 0x46) before "fern" (f is 0x66); the two "Fern" by id.
    expect(ids({ sort: 'az' }, [b, c, a])).toEqual(['a', 'c', 'b']);
    expect(ids({ sort: 'az' }, [c, a, b])).toEqual(['a', 'c', 'b']);
    const astral = plant({ id: 'astral', nickname: 'Fern 🌿', customSpecies: 'x', categoryId: 'living' });
    const bmp = plant({ id: 'bmp', nickname: 'Fern ￮', customSpecies: 'x', categoryId: 'living' });
    // U+FFEE sorts before U+1F33F by code point (UTF-16 `<` would put the emoji's surrogate 0xD83C first).
    expect(ids({ sort: 'az' }, [astral, bmp])).toEqual(['bmp', 'astral']);
  });

  it('does not change the list it is given', () => {
    const input = [...all];
    viewPlants(input, opts({ sort: 'newest' }), ctx);
    expect(input).toEqual(all);
  });
});

describe('viewPlants: filters', () => {
  it('indoor and outdoor follow the place of the plant\'s category', () => {
    expect(ids({ place: 'indoor' })).toEqual(['fernando', 'pothos']);
    expect(ids({ place: 'outdoor' })).toEqual(['basil', 'cutting']);
    expect(ids({ place: 'all' })).toEqual(['basil', 'fernando', 'cutting', 'pothos']);
  });

  it('a plant whose category this phone doesn\'t know is shown under All only', () => {
    const lost = plant({ id: 'lost', nickname: 'Lost', customSpecies: 'x', categoryId: 'deleted-room' });
    expect(ids({ place: 'all' }, [lost])).toEqual(['lost']);
    expect(ids({ place: 'indoor' }, [lost])).toEqual([]);
    expect(ids({ place: 'outdoor' }, [lost])).toEqual([]);
  });

  it('by category', () => {
    expect(ids({ categoryId: 'yard' })).toEqual(['basil', 'cutting']);
    expect(ids({ categoryId: 'kitchen' })).toEqual(['fernando']);
    expect(ids({ categoryId: 'kitchen', place: 'outdoor' })).toEqual([]);
  });

  it('archived plants appear only with archived: true, and then only they do', () => {
    expect(ids({})).not.toContain('gone');
    expect(ids({ query: 'fig' })).toEqual([]);
    expect(ids({ archived: true })).toEqual(['gone']);
    expect(ids({ archived: true, place: 'indoor', query: 'ficus' })).toEqual(['gone']);
    expect(ids({ archived: true, place: 'outdoor' })).toEqual([]);
  });
});

describe('viewPlants: search', () => {
  it('matches the nickname, the common name, the scientific name and the custom name', () => {
    expect(ids({ query: 'fern' })).toEqual(['fernando']); // nickname
    expect(ids({ query: 'swiss cheese' })).toEqual(['fernando']); // common name behind the nickname
    expect(ids({ query: 'Epipremnum' })).toEqual(['pothos']); // scientific
    expect(ids({ query: 'ocimum' })).toEqual(['basil']);
    expect(ids({ query: 'grandma' })).toEqual(['cutting']); // custom name
  });

  it('ignores case, accents, apostrophes and the spaces around the query, and matches inside a word', () => {
    expect(ids({ query: '  POTHOS ' })).toEqual(['pothos']);
    expect(ids({ query: 'grandmas' })).toEqual(['cutting']);
    expect(ids({ query: 'DELICIÖSA' })).toEqual(['fernando']);
    expect(ids({ query: 'thos' })).toEqual(['pothos']);
  });

  it('an empty query matches everything; nothing matching gives an empty list', () => {
    expect(ids({ query: '   ' })).toHaveLength(4);
    expect(ids({ query: 'cactus' })).toEqual([]);
  });

  it('combines with the filters and the sort', () => {
    const second = plant({ id: 'second', speciesId: 'epipremnum-aureum', nickname: 'Pothos too', categoryId: 'yard', acquiredOn: '2020-01-01' });
    expect(ids({ query: 'pothos', sort: 'oldest' }, [...all, second])).toEqual(['second', 'pothos']);
    expect(ids({ query: 'pothos', place: 'outdoor' }, [...all, second])).toEqual(['second']);
  });
});

/** A localStorage stand-in. */
function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
  };
}

describe('remembered view and sort', () => {
  it('start as grid and A–Z when nothing is stored', () => {
    expect(readGardenPrefs(memoryStorage())).toEqual({ view: 'grid', sort: 'az' });
  });

  it('come back as stored', () => {
    expect(readGardenPrefs(memoryStorage({ [GARDEN_VIEW_KEY]: 'list', [GARDEN_SORT_KEY]: 'newest' }))).toEqual({ view: 'list', sort: 'newest' });
  });

  it('a stored value that is not one of the choices falls back, each on its own', () => {
    expect(readGardenPrefs(memoryStorage({ [GARDEN_VIEW_KEY]: 'tiles', [GARDEN_SORT_KEY]: 'oldest' }))).toEqual({ view: 'grid', sort: 'oldest' });
    expect(readGardenPrefs(memoryStorage({ [GARDEN_VIEW_KEY]: 'list', [GARDEN_SORT_KEY]: '{"az":1}' }))).toEqual({ view: 'list', sort: 'az' });
    expect(readGardenPrefs(memoryStorage({ [GARDEN_SORT_KEY]: 'toString' }))).toEqual({ view: 'grid', sort: 'az' });
  });

  it('storage that can\'t be read (private mode, blocked) gives the defaults; a failed write is not an error', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(readGardenPrefs(broken)).toEqual({ view: 'grid', sort: 'az' });
    expect(() => saveGardenPref('view', 'list', broken)).not.toThrow();
    expect(readGardenPrefs(null)).toEqual({ view: 'grid', sort: 'az' });
  });

  it('keeps only the view and the sort, under app-prefixed keys', () => {
    const s = memoryStorage();
    saveGardenPref('view', 'list', s);
    saveGardenPref('sort', 'oldest', s);
    expect(Object.fromEntries(s.data)).toEqual({ [GARDEN_VIEW_KEY]: 'list', [GARDEN_SORT_KEY]: 'oldest' });
    expect(GARDEN_VIEW_KEY).toMatch(/^plant_/);
    expect(GARDEN_SORT_KEY).toMatch(/^plant_/);
    expect(readGardenPrefs(s)).toEqual({ view: 'list', sort: 'oldest' });
  });
});

describe.each(ZONES)('what a card says, in %s', (zone) => {
  useZone(zone, { beforeAll, afterAll });
  const p = plant({ waterEveryDays: 7, createdAt: '2026-12-04T15:00:00' });

  it('last watered is the latest watering; a skip is not a watering; none is null', () => {
    expect(lastWatered([ev('watered', '2026-11-20'), ev('watered', '2026-12-01'), ev('skipped', '2026-12-03')])).toBe('2026-12-01');
    expect(lastWatered([ev('skipped', '2026-12-03')])).toBeNull();
    expect(lastWatered([])).toBeNull();
  });

  it('the next check and the attention dot come from the schedule (due and late have the dot)', () => {
    const e = [ev('watered', '2026-12-01')]; // next check 2026-12-08
    expect(cardCheck(p, e, '2026-12-05')).toEqual({ day: '2026-12-08', late: false, attention: false });
    expect(cardCheck(p, e, '2026-12-08')).toEqual({ day: '2026-12-08', late: false, attention: true });
    expect(cardCheck(p, e, '2026-12-10')).toEqual({ day: '2026-12-08', late: true, attention: true });
    // A plant with no events is due the day it was added.
    expect(cardCheck(p, [], '2026-12-04')).toEqual({ day: '2026-12-04', late: false, attention: true });
  });

  it('a snooze moves the next check to the snooze day and takes the dot away', () => {
    const e = [ev('watered', '2026-12-01')];
    expect(cardCheck({ ...p, snoozedUntil: '2026-12-11' }, e, '2026-12-10')).toEqual({ day: '2026-12-11', late: false, attention: false });
  });

  it('an archived plant has no next check', () => {
    expect(cardCheck({ ...p, archivedAt: '2026-12-04T16:00:00Z' }, [], '2026-12-10')).toBeNull();
  });

  it('dates read "Dec 4", with the year only when it is not this year', () => {
    expect(shortDate('2026-12-04', '2026-12-10')).toBe('Dec 4');
    expect(shortDate('2027-01-02', '2026-12-30')).toBe('Jan 2, 2027');
    expect(shortDate('2025-12-04', '2026-01-03')).toBe('Dec 4, 2025');
    // Around the spring-forward night the day is still the day (no Date arithmetic across the change).
    expect(shortDate('2027-03-14', '2027-03-14')).toBe('Mar 14');
  });
});

describe('coverPhoto', () => {
  const photo = (id: string, plantId = 'pothos'): PlantPhoto => ({
    id, householdId: 'h1', plantId, path: `${plantId}/${id}.jpg`, thumbPath: `${plantId}/${id}_thumb.jpg`,
    takenAt: '2026-12-01T10:00:00Z', caption: null, createdBy: 'u1', createdAt: '2026-12-01T10:00:00Z',
  });

  it('is the photo the plant names as its cover, not just its first photo', () => {
    const withCover = { ...pothos, coverPhotoId: 'b' };
    expect(coverPhoto(withCover, [photo('a'), photo('b')])?.id).toBe('b');
  });

  it('is null with no cover, a cover that is not on the phone yet, or no photos at all', () => {
    expect(coverPhoto({ ...pothos, coverPhotoId: null }, [photo('a')])).toBeNull();
    expect(coverPhoto({ ...pothos, coverPhotoId: 'gone' }, [photo('a')])).toBeNull();
    expect(coverPhoto({ ...pothos, coverPhotoId: 'a' }, undefined)).toBeNull();
  });
});

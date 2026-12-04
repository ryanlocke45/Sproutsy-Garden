import { localAll, wipeGeneration } from './local/db';
import { WipedError, commitChange, type LocalChange, type OutboxOp } from './local/outbox';
import { logKind } from './safeLog';
import { isDay, periodStart, today as todayOf } from './dates';
import { byCodePoint } from './order';
import { PhotoError, preparePhoto as realPreparePhoto, type PreparedPhoto } from './photos';
import { speciesById } from '@/data/species';
import { copy } from '@/copy';
import type { CareEvent, Category, Day, Plant, PlantPhoto, Precision } from './types';

// What the garden's screens can change, and how (the phone copy and the outbox). Apart from React so it can be tested;
// GardenProvider (garden.tsx) makes one for the household shown.

export type NewPlantInput = {
  speciesId: string | null;
  customSpecies: string | null;
  nickname?: string;
  categoryId: string;
  /** From the camera or the library; prepared (upright, scaled, JPEG) before it is stored. */
  photo?: Blob;
  acquiredOn?: Day;
  acquiredPrecision?: Precision;
  lastWateredOn?: Day;
  waterEveryDays?: number;
  notes?: string;
};

export type PlantPatch = Partial<Pick<Plant,
  'nickname' | 'categoryId' | 'speciesId' | 'customSpecies' | 'acquiredOn' | 'acquiredPrecision' | 'waterEveryDays' | 'notes' | 'coverPhotoId'>>;

/** Each action writes locally, enqueues and triggers a drain. Tasks 8, 9, 11 and 12 implement the ones their screens need (createGardenActions). */
export interface GardenActions {
  addPlant(input: NewPlantInput): Promise<string>;
  /** Returns the photo id; sets coverPhotoId when the plant had none. */
  addPhoto(plantId: string, file: Blob): Promise<string>;
  updatePlant(id: string, patch: PlantPatch): Promise<void>;
  setArchived(id: string, archived: boolean): Promise<void>;
  deletePlant(id: string): Promise<void>;
  /** Also clears snoozedUntil. */
  water(plantIds: string[], on: Day, note?: string): Promise<void>;
  /** Also clears snoozedUntil. */
  skip(plantId: string, on: Day): Promise<void>;
  snooze(plantId: string, on: Day): Promise<void>;
  addCategory(name: string, isOutdoor: boolean): Promise<string>;
  updateCategory(id: string, patch: Partial<Pick<Category, 'name' | 'isOutdoor'>>): Promise<void>;
  reorderCategories(idsInOrder: string[]): Promise<void>;
  deleteCategory(id: string, moveTo: string): Promise<void>;
}

const notImplemented = (): never => { throw new Error(copy.common.notImplemented); };

export const stubActions: GardenActions = {
  addPlant: notImplemented, addPhoto: notImplemented, updatePlant: notImplemented, setArchived: notImplemented,
  deletePlant: notImplemented, water: notImplemented, skip: notImplemented, snooze: notImplemented,
  addCategory: notImplemented, updateCategory: notImplemented, reorderCategories: notImplemented, deleteCategory: notImplemented,
};

// ---- categories (rooms) ----

/** The database allows 1-40 characters (char_length counts characters, so an emoji is one). */
export const CATEGORY_NAME_MAX = 40;
export type CategoryNameProblem = 'empty' | 'long' | 'duplicate';
export type CategoryErrorKind = CategoryNameProblem | 'last' | 'same' | 'missing' | 'no_household' | 'wiped';

export class CategoryError extends Error {
  constructor(readonly kind: CategoryErrorKind) { super(kind); this.name = 'CategoryError'; }
}

const nameKey = (name: string) => name.trim().toLowerCase();

/**
 * What is wrong with a room name, or null. Names are trimmed. A second room whose name differs only in case is refused,
 * as joining a household with "bring my plants" treats such rooms as one (lower(name) in join_household_with_code).
 */
export function categoryNameProblem(name: string, categories: Category[], exceptId?: string): CategoryNameProblem | null {
  const trimmed = name.trim();
  if (trimmed === '') return 'empty';
  if ([...trimmed].length > CATEGORY_NAME_MAX) return 'long';
  const key = nameKey(trimmed);
  return categories.some((c) => c.id !== exceptId && nameKey(c.name) === key) ? 'duplicate' : null;
}

// ---- plants ----

/** The database's limits (supabase/migrations/20261205000200_garden.sql), counted as it counts characters. */
export const PLANT_LIMITS = { customSpecies: 80, nickname: 60, notes: 2000, everyMin: 1, everyMax: 365 } as const;
export const DEFAULT_WATER_EVERY = 7;
export type PlantErrorKind =
  | 'no_name' | 'name_long' | 'nickname_long' | 'notes_long' | 'frequency' | 'acquired_year' | 'acquired_date' | 'watered_date'
  | 'room' | 'photo' | 'no_household' | 'signed_out' | 'wiped';

/** The oldest acquisition year accepted (the database takes any date; nobody's houseplant is older). */
export const FIRST_YEAR = 1900;

export class PlantError extends Error {
  /** `photo`: what was wrong with the photo, for a 'photo' refusal. */
  constructor(readonly kind: PlantErrorKind, readonly photo?: PhotoError['kind']) { super(kind); this.name = 'PlantError'; }
}

const chars = (s: string) => [...s].length;

/** The new plant's own fields, checked and tidied (names trimmed, dates as stored), or the first problem. */
export function checkNewPlant(input: NewPlantInput, today: Day): Pick<Plant,
  'speciesId' | 'customSpecies' | 'nickname' | 'acquiredOn' | 'acquiredPrecision' | 'waterEveryDays' | 'notes'> {
  const speciesId = input.speciesId !== null && speciesById(input.speciesId) ? input.speciesId : null;
  const custom = speciesId ? null : input.customSpecies?.trim() || null;
  if (!speciesId && !custom) throw new PlantError('no_name');
  if (custom && chars(custom) > PLANT_LIMITS.customSpecies) throw new PlantError('name_long');
  const nickname = input.nickname?.trim() || null;
  if (nickname && chars(nickname) > PLANT_LIMITS.nickname) throw new PlantError('nickname_long');
  const notes = input.notes?.trim() ?? '';
  if (chars(notes) > PLANT_LIMITS.notes) throw new PlantError('notes_long');
  const every = input.waterEveryDays ?? DEFAULT_WATER_EVERY;
  if (!Number.isInteger(every) || every < PLANT_LIMITS.everyMin || every > PLANT_LIMITS.everyMax) throw new PlantError('frequency');
  const precision = input.acquiredPrecision ?? 'day';
  const acquired = input.acquiredOn ?? today;
  const year = /^\d{4}-/.test(acquired) ? Number(acquired.slice(0, 4)) : Number.NaN;
  const yearOk = year >= FIRST_YEAR && year <= Number(today.slice(0, 4));
  // Only a year (or a month and year) typed: a missing or impossible year has its own words.
  if (precision !== 'day' && !yearOk) throw new PlantError('acquired_year');
  if (!isDay(acquired) || !yearOk || periodStart(acquired, precision) > today) throw new PlantError('acquired_date');
  if (input.lastWateredOn !== undefined && (!isDay(input.lastWateredOn) || input.lastWateredOn > today)) throw new PlantError('watered_date');
  return {
    speciesId, customSpecies: custom, nickname, acquiredOn: periodStart(acquired, precision), acquiredPrecision: precision,
    waterEveryDays: every, notes,
  };
}

/**
 * The actions that are built so far (Task 8: categories, Task 9: addPlant); the rest stay stubs until their tasks. Each one reads the
 * phone copy, then writes it and queues its ops in one transaction, then asks for a send (`drain`). A wipe (household
 * switch or sign-out) while it runs makes it fail with 'wiped' and leaves nothing behind.
 * A change to an existing row is an `update` op with only the fields that changed: two phones changing different
 * things about one row don't undo each other, and a row another member deleted is not brought back. (A partial upsert
 * can't do this: Postgres checks NOT NULL and CHECK on the row it would insert even when the id exists.)
 */
export function createGardenActions(
  householdId: string | null, drain: () => Promise<unknown>,
  deps: { userId?: string | null; preparePhoto?: (file: Blob) => Promise<PreparedPhoto> } = {},
): GardenActions {
  const prepare = deps.preparePhoto ?? realPreparePhoto;
  const commit = async (change: LocalChange, ops: OutboxOp[], generation: number, wiped: () => Error = () => new CategoryError('wiped')) => {
    try {
      await commitChange(change, ops, generation);
    } catch (e) {
      if (e instanceof WipedError) throw wiped();
      throw e;
    }
    void drain().catch((e: unknown) => logKind('garden: send', e));
  };
  /** The household's rooms on this phone, read after noting the wipe generation. */
  const read = async () => {
    if (!householdId) throw new CategoryError('no_household');
    const generation = wipeGeneration();
    const snap = await localAll(householdId);
    return { hid: householdId, generation, categories: snap.categories, plants: snap.plants };
  };
  const byPosition = (list: Category[]) => [...list].sort(compareCategories);

  return {
    ...stubActions,

    async addPlant(input) {
      if (!householdId) throw new PlantError('no_household');
      // The author is recorded on every row (created_by is also set by the database); never saved without one.
      if (!deps.userId) throw new PlantError('signed_out');
      const hid = householdId;
      const author = deps.userId;
      const day = todayOf();
      const plant = checkNewPlant(input, day); // refused here, before anything is read or written
      const generation = wipeGeneration();
      const { categories } = await localAll(hid);
      if (!categories.some((c) => c.id === input.categoryId)) throw new PlantError('room');
      let photo: PreparedPhoto | null = null;
      if (input.photo) {
        try {
          photo = await prepare(input.photo);
        } catch (e) {
          if (!(e instanceof PhotoError)) throw e; // a bug is not a bad photo: it is reported as a failed save
          logKind('add plant: photo', { code: e.kind });
          throw new PlantError('photo', e.kind);
        }
      }

      const now = new Date().toISOString();
      const id = crypto.randomUUID();
      const photoId = photo ? crypto.randomUUID() : null;
      const row: Plant = {
        id, householdId: hid, categoryId: input.categoryId, ...plant, snoozedUntil: null, coverPhotoId: photoId,
        archivedAt: null, createdBy: author, createdAt: now, updatedAt: now,
      };
      const put: NonNullable<LocalChange['put']> = [{ table: 'plants', row }];
      const blobs: NonNullable<LocalChange['blobs']> = [];
      // In this order (spec §5.6). The storage rule needs the plant on the server first: the uploads are keyed by the
      // plant (the plant's folder), and the photo row and the watering wait for it (waitsFor), whatever the queue order.
      const ops: OutboxOp[] = [{
        kind: 'upsert', table: 'plants',
        row: {
          id, household_id: hid, category_id: row.categoryId, species_id: row.speciesId, custom_species: row.customSpecies,
          nickname: row.nickname, acquired_on: row.acquiredOn, acquired_precision: row.acquiredPrecision,
          water_every_days: row.waterEveryDays, notes: row.notes, cover_photo_id: photoId,
        },
      }];
      if (photo && photoId) {
        const path = `${id}/${photoId}.jpg`;
        const thumbPath = `${id}/${photoId}_thumb.jpg`;
        const photoRow: PlantPhoto = { id: photoId, householdId: hid, plantId: id, path, thumbPath, takenAt: now, caption: null, createdBy: row.createdBy, createdAt: now };
        put.push({ table: 'plant_photos', row: photoRow });
        blobs.push({ path: thumbPath, blob: photo.thumb }, { path, blob: photo.full });
        ops.push(
          { kind: 'upload', path: thumbPath },
          { kind: 'upload', path },
          { kind: 'upsert', table: 'plant_photos', row: { id: photoId, household_id: hid, plant_id: id, path, thumb_path: thumbPath, taken_at: now, caption: null } },
        );
      }
      if (input.lastWateredOn !== undefined) {
        const event: CareEvent = {
          id: crypto.randomUUID(), householdId: hid, plantId: id, kind: 'watered', occurredOn: input.lastWateredOn, note: null,
          createdBy: row.createdBy, createdAt: now,
        };
        put.push({ table: 'care_events', row: event });
        ops.push({ kind: 'upsert', table: 'care_events', row: { id: event.id, household_id: hid, plant_id: id, kind: 'watered', occurred_on: event.occurredOn, note: null } });
      }
      await commit({ put, blobs }, ops, generation, () => new PlantError('wiped'));
      return id;
    },

    async addCategory(name, isOutdoor) {
      const { hid, generation, categories } = await read();
      const problem = categoryNameProblem(name, categories);
      if (problem) throw new CategoryError(problem);
      const row: Category = {
        id: crypto.randomUUID(), householdId: hid, name: name.trim(), isOutdoor,
        position: categories.reduce((max, c) => Math.max(max, c.position + 1), 0),
      };
      await commit({ put: [{ table: 'categories', row }] }, [{
        kind: 'upsert', table: 'categories',
        row: { id: row.id, household_id: hid, name: row.name, is_outdoor: isOutdoor, position: row.position },
      }], generation);
      return row.id;
    },

    async updateCategory(id, patch) {
      const { hid, generation, categories } = await read();
      const current = categories.find((c) => c.id === id);
      if (!current) throw new CategoryError('missing');
      const fields: Record<string, unknown> = {};
      const next = { ...current };
      if (patch.name !== undefined) {
        const problem = categoryNameProblem(patch.name, categories, id);
        if (problem) throw new CategoryError(problem);
        next.name = patch.name.trim();
        fields.name = next.name;
      }
      if (patch.isOutdoor !== undefined) { next.isOutdoor = patch.isOutdoor; fields.is_outdoor = patch.isOutdoor; }
      if (Object.keys(fields).length === 0) return;
      await commit({ put: [{ table: 'categories', row: next }] }, [{ kind: 'update', table: 'categories', id, householdId: hid, patch: fields }], generation);
    },

    async reorderCategories(idsInOrder) {
      const { hid, generation, categories } = await read();
      const known = new Map(categories.map((c) => [c.id, c]));
      const seen = new Set<string>();
      const ordered: Category[] = [];
      for (const id of idsInOrder) {
        const c = known.get(id);
        if (c && !seen.has(id)) { ordered.push(c); seen.add(id); }
      }
      // A room this list didn't know of (added on another phone meanwhile) keeps its place after the others.
      for (const c of byPosition(categories)) if (!seen.has(c.id)) ordered.push(c);
      const moved = ordered.map((c, position) => ({ ...c, position })).filter((c) => c.position !== known.get(c.id)!.position);
      if (moved.length === 0) return;
      await commit(
        { put: moved.map((row) => ({ table: 'categories' as const, row })) },
        moved.map((c): OutboxOp => ({ kind: 'update', table: 'categories', id: c.id, householdId: hid, patch: { position: c.position } })),
        generation,
      );
    },

    async deleteCategory(id, moveTo) {
      const { hid, generation, categories, plants } = await read();
      const room = categories.find((c) => c.id === id);
      if (!room) throw new CategoryError('missing');
      if (categories.length <= 1) throw new CategoryError('last');
      if (moveTo === id) throw new CategoryError('same');
      const target = categories.find((c) => c.id === moveTo);
      if (!target) throw new CategoryError('missing');
      const now = new Date().toISOString();
      const moving = plants.filter((p) => p.categoryId === id);
      // One op, sent as the database function delete_category: on the server, in one step, it moves every plant still in
      // the room (plants this phone has never seen too, and never undoing another member's move of a plant out of it) and
      // deletes the room. If the chosen room is gone by then, the plants go to the first remaining room and the person is
      // told (room notices); the last room is never deleted. It waits while a queued change of one of these plants, or of
      // the room they go to, is held, so it never runs ahead of them.
      await commit({
        put: moving.map((p) => ({ table: 'plants' as const, row: { ...p, categoryId: moveTo, updatedAt: now } })),
        remove: [{ table: 'categories', id }],
      }, [{
        kind: 'delete_category', householdId: hid, id, moveTo,
        after: [...moving.map((p) => p.id), moveTo], names: { room: room.name, moveTo: target.name },
      }], generation);
    },
  };
}

/**
 * House order. Ties (two phones reordering at once) are broken by name, then id, in a fixed code-point order (not the
 * phone's language rules), so every phone shows the same list, as the database orders it (`name COLLATE "C"`).
 */
export function compareCategories(a: Category, b: Category): number {
  return a.position - b.position || byCodePoint(a.name, b.name) || byCodePoint(a.id, b.id);
}


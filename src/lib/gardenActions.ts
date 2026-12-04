import { localAll, wipeGeneration } from './local/db';
import { WipedError, commitChange, type LocalChange, type OutboxOp } from './local/outbox';
import { logKind } from './safeLog';
import { copy } from '@/copy';
import type { Category, Day, Plant, Precision } from './types';

// What the garden's screens can change, and how (the phone copy and the outbox). Apart from React so it can be tested;
// GardenProvider (garden.tsx) makes one for the household shown.

export type NewPlantInput = {
  speciesId: string | null;
  customSpecies: string | null;
  nickname?: string;
  categoryId: string;
  photo?: File;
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

/**
 * The actions that are built so far (Task 8: categories); the rest stay stubs until their tasks. Each one reads the
 * phone copy, then writes it and queues its ops in one transaction, then asks for a send (`drain`). A wipe (household
 * switch or sign-out) while it runs makes it fail with 'wiped' and leaves nothing behind.
 * A change to an existing row is an `update` op with only the fields that changed: two phones changing different
 * things about one row don't undo each other, and a row another member deleted is not brought back. (A partial upsert
 * can't do this: Postgres checks NOT NULL and CHECK on the row it would insert even when the id exists.)
 */
export function createGardenActions(householdId: string | null, drain: () => Promise<unknown>): GardenActions {
  const commit = async (change: LocalChange, ops: OutboxOp[], generation: number) => {
    try {
      await commitChange(change, ops, generation);
    } catch (e) {
      if (e instanceof WipedError) throw new CategoryError('wiped');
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

/** Unicode code-point order (as Postgres's "C" collation orders UTF-8 text); `<` on strings compares UTF-16 units instead. */
export function byCodePoint(a: string, b: string): number {
  const x = Array.from(a, (c) => c.codePointAt(0)!);
  const y = Array.from(b, (c) => c.codePointAt(0)!);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
  return x.length - y.length;
}

/**
 * House order. Ties (two phones reordering at once) are broken by name, then id, in a fixed code-point order (not the
 * phone's language rules), so every phone shows the same list, as the database orders it (`name COLLATE "C"`).
 */
export function compareCategories(a: Category, b: Category): number {
  return a.position - b.position || byCodePoint(a.name, b.name) || byCodePoint(a.id, b.id);
}


import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from './auth';
import { localAll, wipeGeneration } from './local/db';
import { GARDEN_CHANGED, drainOutbox } from './local/sync';
import { OUTBOX_CHANGED, WipedError, commitChange, type LocalChange, type OutboxOp } from './local/outbox';
import { realRemote } from './supabase';
import { today as todayOf } from './dates';
import { logKind } from './safeLog';
import { copy } from '@/copy';
import type { CareEvent, Category, Day, Member, Plant, PlantPhoto, Precision } from './types';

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
      if (!categories.some((c) => c.id === id)) throw new CategoryError('missing');
      if (categories.length <= 1) throw new CategoryError('last');
      if (moveTo === id) throw new CategoryError('same');
      if (!categories.some((c) => c.id === moveTo)) throw new CategoryError('missing');
      const now = new Date().toISOString();
      const moving = plants.filter((p) => p.categoryId === id);
      // Order matters: the server refuses to delete a category any plant still points at (foreign key). So the plants
      // this phone knows of go first, then a move on the server for any it doesn't know of, then the delete, which waits
      // (never failing) while one of those plant changes is held.
      const ops: OutboxOp[] = [
        ...moving.map((p): OutboxOp => ({ kind: 'update', table: 'plants', id: p.id, householdId: hid, patch: { category_id: moveTo } })),
        { kind: 'move_plants', householdId: hid, from: id, to: moveTo, after: moving.map((p) => p.id) },
        { kind: 'delete', table: 'categories', id, householdId: hid },
      ];
      await commit({
        put: moving.map((p) => ({ table: 'plants' as const, row: { ...p, categoryId: moveTo, updatedAt: now } })),
        remove: [{ table: 'categories', id }],
      }, ops, generation);
    },
  };
}

/** House order; ties (two phones reordering at once) are broken by name, then id, so every phone shows the same list. */
export function compareCategories(a: Category, b: Category): number {
  return a.position - b.position || a.name.localeCompare(b.name) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

export type Garden = {
  categories: Category[];
  plants: Plant[];
  eventsByPlant: Map<string, CareEvent[]>;
  photosByPlant: Map<string, PlantPhoto[]>;
  members: Member[];
  today: Day;
  actions: GardenActions;
};

const EMPTY = { categories: [] as Category[], plants: [] as Plant[], events: [] as CareEvent[], photos: [] as PlantPhoto[], members: [] as Member[] };

function groupBy<T extends { plantId: string }>(rows: T[]): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const list = out.get(r.plantId);
    if (list) list.push(r); else out.set(r.plantId, [r]);
  }
  return out;
}

const GardenContext = createContext<Garden | null>(null);

/** The current local day. Updates at local midnight and when the app is brought back. */
function useToday(): Day {
  const [day, setDay] = useState<Day>(() => todayOf());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => setDay((d) => { const t = todayOf(); return t === d ? d : t; });
    const arm = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      timer = setTimeout(() => { refresh(); arm(); }, Math.max(1000, next.getTime() - now.getTime()));
    };
    const onResume = () => { if (document.visibilityState === 'visible') { refresh(); clearTimeout(timer); arm(); } };
    arm();
    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('focus', onResume);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onResume); window.removeEventListener('focus', onResume); };
  }, []);
  return day;
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const { householdId } = useAuth();
  const [data, setData] = useState(EMPTY);
  const today = useToday();
  // Offline, the send waits for the phone to come back online (sync listens for that).
  const actions = useMemo(() => createGardenActions(householdId, async () => {
    if (navigator.onLine !== false) await drainOutbox(realRemote);
  }), [householdId]);

  useEffect(() => {
    if (!householdId) { setData(EMPTY); return; }
    let alive = true;
    let latest = 0;
    const read = () => {
      const mine = ++latest;
      localAll(householdId).then((snap) => {
        if (alive && mine === latest) setData({ categories: snap.categories, plants: snap.plants, events: snap.events, photos: snap.photos, members: snap.members });
      }).catch((e: unknown) => logKind('garden: read local copy', e));
    };
    read();
    window.addEventListener(GARDEN_CHANGED, read);
    window.addEventListener(OUTBOX_CHANGED, read);
    return () => { alive = false; window.removeEventListener(GARDEN_CHANGED, read); window.removeEventListener(OUTBOX_CHANGED, read); };
  }, [householdId]);

  const value = useMemo<Garden>(() => ({
    categories: [...data.categories].sort(compareCategories),
    plants: data.plants,
    eventsByPlant: groupBy(data.events),
    photosByPlant: groupBy(data.photos),
    members: data.members,
    today,
    actions,
  }), [data, today, actions]);

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden(): Garden {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGarden must be used inside GardenProvider');
  return ctx;
}

import type { CareEvent, Category, Member, Plant, PlantPhoto } from '../types';

export type RowTable = 'categories' | 'plants' | 'care_events' | 'plant_photos';
export type Snapshot = { categories: Category[]; plants: Plant[]; events: CareEvent[]; photos: PlantPhoto[]; members: Member[] };

type Row = { id: string; householdId: string };
type RowOf = { categories: Category; plants: Plant; care_events: CareEvent; plant_photos: PlantPhoto };

const DB_NAME = 'plant-app';
const VERSION = 1;
const ROW_TABLES: RowTable[] = ['categories', 'plants', 'care_events', 'plant_photos'];

let opened: Promise<IDBDatabase> | null = null;
// Bumped by forgetAll (and by stopWrites). Work that started before a wipe checks it so it can't write back afterwards.
let generation = 0;
export const wipeGeneration = () => generation;
// Set by stopWrites, cleared by the wipe that follows it: no change is saved in between (KI-21).
let writesStopped = false;
/** Whether a person's change may be saved now (false from the start of a household switch until its wipe). */
export const writesOpen = () => !writesStopped;

/**
 * A household switch is about to count the unsent changes and wipe the phone copy: from now until that wipe, every
 * change is refused (and a pull or send in progress can't write back), so none can be saved after the count and then
 * wiped without being counted.
 */
export function stopWrites(): void {
  generation++;
  writesStopped = true;
}

/**
 * Lets changes be saved again without a wipe: the person chose to stay signed in, or a switch's wipe failed and the
 * phone copy is still the old household's. The generation stays bumped, so work that started before the stop still
 * can't write back.
 */
export function resumeWrites(): void {
  writesStopped = false;
}

function open(): Promise<IDBDatabase> {
  opened ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const t of ROW_TABLES) db.createObjectStore(t, { keyPath: 'id' }).createIndex('household', 'householdId');
      db.createObjectStore('members', { keyPath: 'userId' }).createIndex('household', 'householdId');
      db.createObjectStore('photo_blobs');
      db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('meta');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { opened = null; reject(req.error); };
  });
  return opened;
}

export function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function finished(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Runs `fn` in one transaction over `stores` and resolves when it has committed. */
export async function inTx<T>(stores: string[], fn: (tx: IDBTransaction) => Promise<T> | T): Promise<T> {
  const db = await open();
  const tx = db.transaction(stores, 'readwrite');
  const committed = finished(tx);
  let result: T;
  try {
    result = await fn(tx);
  } catch (e) {
    try { tx.abort(); } catch { /* already finished */ }
    await committed.catch(() => undefined);
    throw e;
  }
  await committed;
  return result;
}

/** Fires a browser event; a no-op where there is no window (unit tests in Node). */
export function emit(name: string): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(name));
}

const byHousehold = (tx: IDBTransaction, store: string, householdId: string) =>
  done(tx.objectStore(store).index('household').getAll(householdId));

export async function localAll(householdId: string): Promise<Snapshot> {
  const db = await open();
  const tx = db.transaction([...ROW_TABLES, 'members'], 'readonly');
  const [categories, plants, events, photos, members] = await Promise.all([
    byHousehold(tx, 'categories', householdId), byHousehold(tx, 'plants', householdId),
    byHousehold(tx, 'care_events', householdId), byHousehold(tx, 'plant_photos', householdId),
    byHousehold(tx, 'members', householdId),
  ]);
  return {
    categories, plants, events, photos,
    members: members.map(({ householdId: _h, ...m }) => m as Member),
  };
}

export async function localPut<T extends RowTable>(table: T, row: RowOf[T]): Promise<void> {
  await inTx([table], (tx) => { tx.objectStore(table).put(row); });
}

export async function localDelete(table: RowTable, id: string): Promise<void> {
  await inTx([table], (tx) => { tx.objectStore(table).delete(id); });
}

/**
 * Replaces this household's local copy with `snapshot`, except rows whose id is in `keepIds`
 * (they have unsent changes: the local version stays, and a row deleted locally is not brought back).
 */
export async function localReplaceHousehold(
  householdId: string, snapshot: Snapshot, keepIds: Set<string>, expectedGeneration: number = generation,
): Promise<void> {
  const incoming: Record<RowTable, Row[]> = {
    categories: snapshot.categories, plants: snapshot.plants, care_events: snapshot.events, plant_photos: snapshot.photos,
  };
  await inTx([...ROW_TABLES, 'members'], async (tx) => {
    if (expectedGeneration !== generation) return; // the phone was wiped (sign-out) while this was fetched
    for (const t of ROW_TABLES) {
      const store = tx.objectStore(t);
      const current = await byHousehold(tx, t, householdId);
      for (const r of current as Row[]) if (!keepIds.has(r.id)) store.delete(r.id);
      for (const r of incoming[t]) if (!keepIds.has(r.id)) store.put(r);
    }
    const members = tx.objectStore('members');
    for (const m of await byHousehold(tx, 'members', householdId)) members.delete((m as { userId: string }).userId);
    for (const m of snapshot.members) members.put({ ...m, householdId });
  });
}

export async function blobGet(path: string): Promise<Blob | undefined> {
  const db = await open();
  return done(db.transaction('photo_blobs').objectStore('photo_blobs').get(path));
}
/**
 * Keeps a photo on the phone. With `expectedGeneration`, nothing is written if the phone copy was wiped (sign-out,
 * household switch) since then: a photo fetched for the old garden isn't left behind.
 */
export async function blobPut(path: string, blob: Blob, expectedGeneration: number = generation): Promise<void> {
  await inTx(['photo_blobs'], (tx) => {
    if (expectedGeneration !== generation) return;
    tx.objectStore('photo_blobs').put(blob, path);
  });
}
/** Whether any of these photos is not kept on the phone. */
export async function blobsMissing(paths: string[]): Promise<boolean> {
  if (paths.length === 0) return false;
  const db = await open();
  const store = db.transaction('photo_blobs').objectStore('photo_blobs');
  const keys = await Promise.all(paths.map((path) => done(store.getKey(path))));
  return keys.some((k) => k === undefined);
}
export async function blobDelete(path: string): Promise<void> {
  await inTx(['photo_blobs'], (tx) => { tx.objectStore('photo_blobs').delete(path); });
}

/** Wipes everything on this phone (sign-out, household switch). Changes are saved again once it is done. */
export async function forgetAll(): Promise<void> {
  generation++;
  const db = await open();
  const names = Array.from(db.objectStoreNames);
  await inTx(names, (tx) => { for (const n of names) tx.objectStore(n).clear(); });
  writesStopped = false;
}

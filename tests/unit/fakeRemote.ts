import type { DeleteCategoryResult, Remote, RemoteResult } from '../../src/lib/local/sync';
import type { RoomsResult } from '../../src/lib/local/rehome';
import type { Snapshot } from '../../src/lib/local/db';
import { byCodePoint } from '../../src/lib/gardenActions';

export type SentCall = { kind: string; table?: string; row?: Record<string, unknown>; id?: string; path?: string; from?: string; to?: string };

/** A remote that stores rows by id (like the database) and can be told to go offline or refuse. */
export class FakeRemote implements Remote {
  rows: Record<string, Map<string, Record<string, unknown>>> = {
    categories: new Map(), plants: new Map(), care_events: new Map(), plant_photos: new Map(),
  };
  objects = new Map<string, Blob>();
  calls: SentCall[] = [];
  mode: 'ok' | 'offline' | 'refuse' = 'ok';
  members: Snapshot['members'] = [];
  snapshotData: Snapshot | null = null;
  /** Rows whose upserts and deletes are refused (a change the server keeps refusing). */
  refuseIds = new Set<string>();
  /** Storage paths whose uploads are refused. */
  refusePaths = new Set<string>();
  /**
   * Behaves like the database's foreign key and category trigger: a category with plants can't be deleted, and a plant
   * can't be put in a category that doesn't exist. Off by default (most tests don't seed categories).
   */
  foreignKeys = false;
  /** The caller's household, as my_household_id() answers it (delete_category checks it). */
  myHousehold = 'h1';
  /** Reading the rooms (categories) fails as if offline, while everything else answers. */
  offlineRoomsRead = false;

  private result(): RemoteResult {
    if (this.mode === 'offline') return { ok: false, offline: true };
    if (this.mode === 'refuse') return { ok: false, offline: false };
    return { ok: true };
  }
  private refused: RemoteResult = { ok: false, offline: false };
  async upsert(table: string, row: object) {
    this.calls.push({ kind: 'upsert', table, row: row as Record<string, unknown> });
    const r = this.result();
    const id = (row as { id: string }).id;
    if (r.ok && this.refuseIds.has(id)) return this.refused;
    const merged = { ...this.rows[table].get(id), ...row } as Record<string, unknown>;
    // As the database's category trigger: 23503, which the real remote reports as room_missing (KI-19).
    if (r.ok && this.foreignKeys && table === 'plants' && !this.rows.categories.has(merged.category_id as string)) return { ok: false, offline: false, refusal: 'room_missing' } as const;
    if (r.ok && this.foreignKeys && table === 'categories' && (merged.name === undefined || merged.household_id === undefined)) return this.refused; // NOT NULL on insert
    if (r.ok) this.rows[table].set(id, merged);
    return r;
  }
  async update(table: string, id: string, householdId: string, patch: object) {
    this.calls.push({ kind: 'update', table, id, row: patch as Record<string, unknown> });
    const r = this.result();
    if (!r.ok) return r;
    if (this.refuseIds.has(id)) return this.refused;
    const row = this.rows[table].get(id);
    if (!row || row.household_id !== householdId) return r; // no such row in that household: nothing to change
    const merged = { ...row, ...patch } as Record<string, unknown>;
    if (this.foreignKeys && table === 'plants' && !this.rows.categories.has(merged.category_id as string)) return this.refused;
    this.rows[table].set(id, merged);
    return r;
  }
  async remove(table: string, id: string, householdId?: string) {
    this.calls.push({ kind: 'delete', table, id });
    const r = this.result();
    if (r.ok && this.refuseIds.has(id)) return this.refused;
    const row = this.rows[table].get(id);
    if (!r.ok || !row) return r;
    if (householdId !== undefined && row.household_id !== householdId) return r; // another household's row: nothing matches
    if (this.foreignKeys && table === 'categories' && [...this.rows.plants.values()].some((p) => p.category_id === id)) return this.refused;
    this.rows[table].delete(id);
    return r;
  }
  /** Mirrors the database function delete_category (supabase/migrations/20261205000300_delete_category.sql). */
  async deleteCategory(householdId: string, id: string, moveTo: string): Promise<DeleteCategoryResult> {
    this.calls.push({ kind: 'delete_category', id, to: moveTo });
    if (this.mode !== 'ok' || this.refuseIds.has(id)) return { ok: false, offline: this.mode === 'offline' };
    if (householdId !== this.myHousehold) return { ok: true, outcome: { kind: 'not_in_household' } };
    const rooms = [...this.rows.categories.values()].filter((c) => c.household_id === householdId);
    if (!rooms.some((c) => c.id === id)) return { ok: true, outcome: { kind: 'already_deleted' } };
    const others = rooms.filter((c) => c.id !== id);
    const target = others.find((c) => c.id === moveTo)
      ?? [...others].sort((a, b) => (a.position as number) - (b.position as number) || byCodePoint(String(a.name), String(b.name)) || byCodePoint(String(a.id), String(b.id)))[0];
    if (!target) return { ok: true, outcome: { kind: 'last_category' } };
    let moved = 0;
    for (const p of this.rows.plants.values()) {
      if (p.household_id === householdId && p.category_id === id) { p.category_id = target.id; moved++; }
    }
    this.rows.categories.delete(id);
    return { ok: true, outcome: { kind: 'deleted', movedTo: target.id as string, movedToName: target.name as string, fallback: target.id !== moveTo, moved } };
  }
  async upload(path: string, blob: Blob) {
    this.calls.push({ kind: 'upload', path });
    const r = this.refusePaths.has(path) ? this.refused : this.result();
    if (r.ok) this.objects.set(path, blob);
    return r;
  }
  async removeObjects(paths: string[]) {
    this.calls.push({ kind: 'remove_object', path: paths.join(',') });
    const r = this.result();
    if (r.ok) paths.forEach((p) => this.objects.delete(p));
    return r;
  }
  async download(path: string) { return this.objects.get(path) ?? null; }
  async categories(householdId: string): Promise<RoomsResult> {
    this.calls.push({ kind: 'categories' });
    if (this.mode === 'offline' || this.offlineRoomsRead) return { ok: false, offline: true };
    if (this.mode === 'refuse') return { ok: false, offline: false };
    const rooms = [...this.rows.categories.values()].filter((c) => c.household_id === householdId);
    return { ok: true, rooms: rooms.map((c) => ({ id: c.id as string, name: c.name as string, position: c.position as number })) };
  }
  /** The rows set in `snapshotData`, else the household's rows as stored here (as the real snapshot reads them). */
  async snapshot(householdId: string): Promise<Snapshot> {
    if (this.snapshotData) return this.snapshotData;
    const camel = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()), v]));
    const of = <T,>(table: string) => [...this.rows[table].values()].filter((r) => r.household_id === householdId).map((r) => camel(r) as T);
    return { categories: of('categories'), plants: of('plants'), events: of('care_events'), photos: of('plant_photos'), members: this.members };
  }
}

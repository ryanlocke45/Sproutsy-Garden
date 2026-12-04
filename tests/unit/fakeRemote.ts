import type { Remote, RemoteResult } from '../../src/lib/local/sync';
import type { Snapshot } from '../../src/lib/local/db';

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
  /**
   * Behaves like the database's foreign key and category trigger: a category with plants can't be deleted, and a plant
   * can't be put in a category that doesn't exist. Off by default (most tests don't seed categories).
   */
  foreignKeys = false;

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
    if (r.ok && this.foreignKeys && table === 'plants' && !this.rows.categories.has(merged.category_id as string)) return this.refused;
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
  async movePlants(householdId: string, from: string, to: string) {
    this.calls.push({ kind: 'move_plants', from, to });
    const r = this.result();
    if (!r.ok) return r;
    const moving = [...this.rows.plants.values()].filter((p) => p.household_id === householdId && p.category_id === from);
    if (moving.length > 0 && this.foreignKeys && !this.rows.categories.has(to)) return this.refused;
    for (const p of moving) p.category_id = to;
    return r;
  }
  async upload(path: string, blob: Blob) {
    this.calls.push({ kind: 'upload', path });
    const r = this.result();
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
  async snapshot(): Promise<Snapshot> {
    if (this.snapshotData) return this.snapshotData;
    throw new Error('no snapshot set');
  }
}

import type { Remote, RemoteResult } from '../../src/lib/local/sync';
import type { Snapshot } from '../../src/lib/local/db';

export type SentCall = { kind: string; table?: string; row?: Record<string, unknown>; id?: string; path?: string };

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

  private result(): RemoteResult {
    if (this.mode === 'offline') return { ok: false, offline: true };
    if (this.mode === 'refuse') return { ok: false, offline: false };
    return { ok: true };
  }
  async upsert(table: string, row: object) {
    this.calls.push({ kind: 'upsert', table, row: row as Record<string, unknown> });
    const r = this.result();
    if (r.ok) this.rows[table].set((row as { id: string }).id, { ...this.rows[table].get((row as { id: string }).id), ...row });
    return r;
  }
  async remove(table: string, id: string) {
    this.calls.push({ kind: 'delete', table, id });
    const r = this.result();
    if (r.ok) this.rows[table].delete(id);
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

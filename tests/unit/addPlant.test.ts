import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { copy } from '../../src/copy';
import { blobGet, forgetAll, localAll, localPut, resumeWrites, stopWrites } from '../../src/lib/local/db';
import { allEntries, enqueue, heldEntries, type OutboxOp } from '../../src/lib/local/outbox';
import { drainOutbox } from '../../src/lib/local/sync';
import { PlantError, createGardenActions } from '../../src/lib/gardenActions';
import { today as todayOf } from '../../src/lib/dates';
import { PhotoError, type PreparedPhoto } from '../../src/lib/photos';
import type { Category } from '../../src/lib/types';
import { FakeRemote } from './fakeRemote';

const H = 'h1';
const ME = 'u1';
const cat = (id: string, name: string, position: number): Category => ({ id, householdId: H, name, isOutdoor: false, position });
const ROOMS = [cat('c1', 'Living Room', 0), cat('c2', 'Kitchen', 1), cat('c3', 'Bedroom', 2)];

let remote: FakeRemote;
let drains = 0;
let prepared = 0;
const fakePrepare = async (file: Blob): Promise<PreparedPhoto> => {
  prepared++;
  if (file.size === 0) throw new PhotoError('unreadable');
  return { full: new Blob(['full'], { type: 'image/jpeg' }), thumb: new Blob(['thumb'], { type: 'image/jpeg' }), width: 1500, height: 2000 };
};
const actions = () => createGardenActions(H, async () => { drains++; }, { userId: ME, preparePhoto: fakePrepare });
const photo = () => new Blob(['camera bytes'], { type: 'image/jpeg' });
const ops = async (): Promise<OutboxOp[]> => (await allEntries()).sort((a, b) => a.id - b.id).map((e) => e.op);

async function seedRooms(rooms: Category[] = ROOMS) {
  for (const c of rooms) {
    await localPut('categories', c);
    remote.rows.categories.set(c.id, { id: c.id, household_id: H, name: c.name, is_outdoor: false, position: c.position });
  }
}

beforeEach(async () => {
  await forgetAll();
  remote = new FakeRemote();
  remote.foreignKeys = true;
  drains = 0;
  prepared = 0;
});

describe('addPlant', () => {
  it('addPlant with photo and lastWateredOn enqueues plant, 2 uploads, photo row, event in that order', async () => {
    await seedRooms();
    const id = await actions().addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c2', photo: photo(), lastWateredOn: '2026-12-01' });

    const queued = await ops();
    expect(queued.map((o) => (o.kind === 'upsert' ? `upsert ${o.table}` : o.kind))).toEqual([
      'upsert plants', 'upload', 'upload', 'upsert plant_photos', 'upsert care_events',
    ]);
    const [plantOp, thumbOp, fullOp, photoOp, eventOp] = queued as [
      Extract<OutboxOp, { kind: 'upsert' }>, Extract<OutboxOp, { kind: 'upload' }>, Extract<OutboxOp, { kind: 'upload' }>,
      Extract<OutboxOp, { kind: 'upsert' }>, Extract<OutboxOp, { kind: 'upsert' }>,
    ];
    const photoId = photoOp.row.id as string;
    expect(plantOp.row).toEqual({
      id, household_id: H, category_id: 'c2', species_id: 'epipremnum-aureum', custom_species: null, nickname: null,
      acquired_on: todayOf(), acquired_precision: 'day', water_every_days: 7, notes: '', cover_photo_id: photoId,
    });
    expect(plantOp.row).not.toHaveProperty('created_by'); // R8
    expect(thumbOp.path).toBe(`${id}/${photoId}_thumb.jpg`);
    expect(fullOp.path).toBe(`${id}/${photoId}.jpg`);
    expect(photoOp.row).toMatchObject({ household_id: H, plant_id: id, path: `${id}/${photoId}.jpg`, thumb_path: `${id}/${photoId}_thumb.jpg` });
    expect(eventOp.row).toMatchObject({ household_id: H, plant_id: id, kind: 'watered', occurred_on: '2026-12-01', note: null });
    expect(drains).toBe(1);
    expect(prepared).toBe(1);

    // The phone copy has all of it, and both images are kept on the phone (they show offline).
    const local = await localAll(H);
    expect(local.plants).toEqual([expect.objectContaining({
      id, categoryId: 'c2', speciesId: 'epipremnum-aureum', coverPhotoId: photoId, acquiredOn: todayOf(), acquiredPrecision: 'day',
      waterEveryDays: 7, createdBy: ME, archivedAt: null, snoozedUntil: null,
    })]);
    expect(local.photos).toEqual([expect.objectContaining({ id: photoId, plantId: id, path: `${id}/${photoId}.jpg`, thumbPath: `${id}/${photoId}_thumb.jpg` })]);
    expect(local.events).toEqual([expect.objectContaining({ plantId: id, kind: 'watered', occurredOn: '2026-12-01' })]);
    expect(await (await blobGet(`${id}/${photoId}.jpg`))?.text()).toBe('full');
    expect(await (await blobGet(`${id}/${photoId}_thumb.jpg`))?.text()).toBe('thumb');

    // Sent in that order, and all of it reaches the server.
    expect(await drainOutbox(remote)).toEqual({ sent: 5, held: 0 });
    expect(remote.calls.map((c) => c.kind)).toEqual(['upsert', 'upload', 'upload', 'upsert', 'upsert']);
    expect(remote.rows.plants.get(id)).toMatchObject({ category_id: 'c2', cover_photo_id: photoId });
    expect([...remote.objects.keys()].sort()).toEqual([`${id}/${photoId}.jpg`, `${id}/${photoId}_thumb.jpg`]);
    expect(remote.rows.plant_photos.has(photoId)).toBe(true);
    expect(remote.rows.care_events.size).toBe(1);
  });

  it('with only a custom name: one plant upsert with the defaults (acquired today, precision day, every 7 days)', async () => {
    await seedRooms();
    const id = await actions().addPlant({ speciesId: null, customSpecies: '  Grandma’s cutting ', categoryId: 'c1' });
    expect(await ops()).toEqual([{
      kind: 'upsert', table: 'plants',
      row: {
        id, household_id: H, category_id: 'c1', species_id: null, custom_species: 'Grandma’s cutting', nickname: null,
        acquired_on: todayOf(), acquired_precision: 'day', water_every_days: 7, notes: '', cover_photo_id: null,
      },
    }]);
    expect(prepared).toBe(0);
  });

  it('keeps the optional details, and stores a month or year acquisition as the start of that period (R4)', async () => {
    await seedRooms();
    const a = actions();
    const month = await a.addPlant({
      speciesId: 'monstera-deliciosa', customSpecies: null, categoryId: 'c3', nickname: ' Monty ', acquiredOn: '2025-03-17',
      acquiredPrecision: 'month', waterEveryDays: 10, notes: 'From the market',
    });
    const year = await a.addPlant({ speciesId: null, customSpecies: 'Cactus', categoryId: 'c3', acquiredOn: '2019-08-02', acquiredPrecision: 'year' });
    const rows = Object.fromEntries((await localAll(H)).plants.map((p) => [p.id, p]));
    expect(rows[month]).toMatchObject({ nickname: 'Monty', acquiredOn: '2025-03-01', acquiredPrecision: 'month', waterEveryDays: 10, notes: 'From the market' });
    expect(rows[year]).toMatchObject({ acquiredOn: '2019-01-01', acquiredPrecision: 'year' });
  });

  it('refuses what the database would refuse, before anything is written', async () => {
    await seedRooms();
    const a = actions();
    const attempt = async (input: Parameters<ReturnType<typeof actions>['addPlant']>[0]) => {
      try { await a.addPlant(input); return 'saved'; } catch (e) { return e instanceof PlantError ? e.kind : String(e); }
    };
    const base = { speciesId: null, customSpecies: 'Fern', categoryId: 'c1' };
    expect(await attempt({ ...base, customSpecies: '   ' })).toBe('no_name');
    expect(await attempt({ ...base, customSpecies: null, speciesId: 'not-a-species' })).toBe('no_name');
    expect(await attempt({ ...base, customSpecies: 'x'.repeat(81) })).toBe('name_long');
    expect(await attempt({ ...base, nickname: 'n'.repeat(61) })).toBe('nickname_long');
    expect(await attempt({ ...base, notes: 'n'.repeat(2001) })).toBe('notes_long');
    for (const every of [0, 366, 2.5, Number.NaN]) expect(await attempt({ ...base, waterEveryDays: every })).toBe('frequency');
    expect(await attempt({ ...base, acquiredOn: '2999-01-01' })).toBe('acquired_date');
    expect(await attempt({ ...base, acquiredOn: '2026-02-30' })).toBe('acquired_date');
    expect(await attempt({ ...base, lastWateredOn: '2999-01-01' })).toBe('watered_date');
    expect(await attempt({ ...base, categoryId: 'gone' })).toBe('room');
    expect(await attempt({ ...base, photo: new Blob([]) })).toBe('photo');
    expect(await ops()).toEqual([]);
    expect((await localAll(H)).plants).toEqual([]);
    // 61 characters counted as the database counts them: an emoji is one.
    expect(await attempt({ ...base, nickname: '🌿'.repeat(60) })).toBe('saved');
  });

  it('a year outside 1900 to this year, or none, gets its own message; a day before 1900 is refused too', async () => {
    await seedRooms();
    const a = actions();
    const attempt = async (input: Parameters<typeof a.addPlant>[0]) => {
      try { await a.addPlant(input); return 'saved'; } catch (e) { return e instanceof PlantError ? e.kind : String(e); }
    };
    const base = { speciesId: null, customSpecies: 'Fern', categoryId: 'c1' };
    const thisYear = Number(todayOf().slice(0, 4));
    for (const acquiredOn of ['1899-01-01', `${thisYear + 1}-01-01`, '-01-01', 'abcd-01-01', '20-01-01']) {
      expect(await attempt({ ...base, acquiredPrecision: 'year', acquiredOn }), acquiredOn).toBe('acquired_year');
    }
    expect(await attempt({ ...base, acquiredPrecision: 'month', acquiredOn: '1899-05-01' })).toBe('acquired_year');
    expect(await attempt({ ...base, acquiredPrecision: 'month', acquiredOn: '-05-01' })).toBe('acquired_year');
    expect(await attempt({ ...base, acquiredPrecision: 'day', acquiredOn: '1899-12-31' })).toBe('acquired_date');
    expect(await ops()).toEqual([]);
    expect(await attempt({ ...base, acquiredPrecision: 'year', acquiredOn: '1900-01-01' })).toBe('saved');
    expect(await attempt({ ...base, acquiredPrecision: 'year', acquiredOn: `${thisYear}-01-01` })).toBe('saved');
    // Its own words: not the "in the future" message.
    expect(copy.add.errors.acquired_year).not.toBe(copy.add.errors.acquired_date);
    expect(copy.add.errors.acquired_year).not.toMatch(/future/i);
  });

  it('a photo problem keeps its kind and logs only that; any other failure is not called a bad photo', async () => {
    await seedRooms();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const failing = (err: Error) => createGardenActions(H, async () => undefined, { userId: ME, preparePhoto: async () => { throw err; } });
      const input = { speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c1', photo: photo() };
      const refused = await failing(new PhotoError('encode')).addPlant(input).catch((e: unknown) => e);
      expect(refused).toBeInstanceOf(PlantError);
      expect(refused).toMatchObject({ kind: 'photo', photo: 'encode' });
      expect(warn.mock.calls).toEqual([['add plant: photo: encode']]);
      const bug = new TypeError('cannot read properties of undefined');
      expect(await failing(bug).addPlant(input).catch((e: unknown) => e)).toBe(bug);
      expect(await ops()).toEqual([]);
    } finally { warn.mockRestore(); }
  });

  it('with no one signed in, a plant is refused (never saved with no author)', async () => {
    await seedRooms();
    const anonymous = createGardenActions(H, async () => undefined, {});
    await expect(anonymous.addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c1' })).rejects.toMatchObject({ kind: 'signed_out' });
    expect(await ops()).toEqual([]);
    expect(copy.add.errors.signed_out).toMatch(/sign in/i);
  });

  it('a household switch or sign-out that stops writes while the photo is prepared: refused, nothing written (KI-21)', async () => {
    await seedRooms();
    let release!: () => void;
    const slow = (file: Blob) => new Promise<PreparedPhoto>((resolve) => { release = () => resolve(fakePrepare(file)); });
    const a = createGardenActions(H, async () => { drains++; }, { userId: ME, preparePhoto: slow });
    const saving = a.addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c2', photo: photo() });
    await new Promise((r) => setTimeout(r, 10));
    stopWrites();
    release();
    await expect(saving).rejects.toMatchObject({ kind: 'wiped' });
    resumeWrites();
    expect(await ops()).toEqual([]);
    expect((await localAll(H)).plants).toEqual([]);
    expect(drains).toBe(0);
  });

  it('the photo row and the watering wait for their plant: a refused plant holds nothing back wrongly and sends nothing early (KI-5)', async () => {
    await seedRooms();
    const id = await actions().addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c2', photo: photo(), lastWateredOn: todayOf() });
    remote.refuseIds.add(id);
    expect(await drainOutbox(remote)).toEqual({ sent: 0, held: 0 });
    // Only the plant was tried: its uploads (the storage rule needs the plant first), photo row and event waited.
    expect(remote.calls.map((c) => c.kind)).toEqual(['upsert']);
    expect((await allEntries()).every((e) => e.attempts === (e.rowId === id && e.op.kind === 'upsert' ? 1 : 0))).toBe(true);
    for (let i = 0; i < 4; i++) await drainOutbox(remote);
    expect((await heldEntries()).map((e) => e.op.kind)).toEqual(['upsert']); // only the plant is held; the rest wait, unspent
    expect((await allEntries()).length).toBe(5);
    remote.refuseIds.delete(id);
    const { retryHeld } = await import('../../src/lib/local/outbox');
    await retryHeld();
    expect(await drainOutbox(remote)).toEqual({ sent: 5, held: 0 });
  });

  it('a photo row waits for its own file: a refused upload sends no photo row ahead of it, but the watering goes (KI-5)', async () => {
    await seedRooms();
    const id = await actions().addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c2', photo: photo(), lastWateredOn: todayOf() });
    const plant = (await localAll(H)).plants.find((p) => p.id === id)!;
    const full = `${id}/${plant.coverPhotoId}.jpg`;
    remote.refusePaths.add(full);
    expect(await drainOutbox(remote)).toEqual({ sent: 3, held: 0 }); // the plant, the thumbnail and the watering
    expect(remote.calls.map((c) => c.kind)).toEqual(['upsert', 'upload', 'upload', 'upsert']);
    expect(remote.rows.plant_photos.size).toBe(0);
    expect(remote.rows.care_events.size).toBe(1); // a watering needs the plant, not its photo
    const waiting = (await allEntries()).map((e) => [e.op.kind, e.attempts]);
    expect(waiting).toEqual([['upload', 1], ['upsert', 0]]); // the photo row used no attempt
    remote.refusePaths.delete(full);
    expect(await drainOutbox(remote)).toEqual({ sent: 2, held: 0 });
    expect(remote.objects.has(full)).toBe(true);
    expect(remote.rows.plant_photos.size).toBe(1);
  });

  it('a photo row never goes before its file, even when the file waits behind a held change to its plant', async () => {
    await seedRooms();
    const id = await actions().addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c2' });
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    remote.refuseIds.add(id);
    await enqueue([
      { kind: 'update', table: 'plants', id, householdId: H, patch: { nickname: 'Sprout' } },
      { kind: 'upload', path: `${id}/ph1.jpg` },
      { kind: 'upsert', table: 'plant_photos', row: { id: 'ph1', household_id: H, plant_id: id, path: `${id}/ph1.jpg`, thumb_path: null, taken_at: new Date().toISOString(), caption: null } },
    ]);
    remote.calls.length = 0;
    expect(await drainOutbox(remote)).toEqual({ sent: 0, held: 0 });
    expect(remote.calls.map((c) => c.kind)).toEqual(['update']); // the upload waits behind the plant's change, the photo row behind the upload
    expect(remote.rows.plant_photos.size).toBe(0);
  });

  it('a watering does not wait behind a held change to a plant that is already on the server', async () => {
    await seedRooms();
    const id = await actions().addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c2' });
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 }); // the plant is on the server
    remote.refuseIds.add(id); // a later change to it is refused
    await enqueue([
      { kind: 'update', table: 'plants', id, householdId: H, patch: { nickname: 'Sprout' } },
      { kind: 'upsert', table: 'care_events', row: { id: 'e1', household_id: H, plant_id: id, kind: 'watered', occurred_on: todayOf(), note: null } },
    ]);
    remote.calls.length = 0;
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(remote.calls.map((c) => c.kind)).toEqual(['update', 'upsert']);
    expect(remote.rows.care_events.has('e1')).toBe(true);
    expect((await allEntries()).map((e) => [e.op.kind, e.attempts])).toEqual([['update', 1]]);
  });
});

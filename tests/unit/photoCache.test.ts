import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { blobGet, blobPut, blobsMissing, forgetAll } from '../../src/lib/local/db';
import { cachedPhoto } from '../../src/lib/local/photoCache';
import { FakeRemote } from './fakeRemote';

// A stored photo for My Garden (and later the timeline): from the phone first, else fetched once and kept on the phone.

const PATH = 'p1/ph1_thumb.jpg';
let remote: FakeRemote;
let downloads: string[];
beforeEach(async () => {
  await forgetAll();
  remote = new FakeRemote();
  downloads = [];
  const real = remote.download.bind(remote);
  remote.download = async (path: string) => { downloads.push(path); return real(path); };
});

describe('cachedPhoto', () => {
  it('a photo kept on the phone is used without fetching it', async () => {
    await blobPut(PATH, new Blob(['local']));
    expect(await (await cachedPhoto(PATH, remote))?.text()).toBe('local');
    expect(downloads).toEqual([]);
  });

  it('a photo not on the phone is fetched once, then kept on the phone', async () => {
    remote.objects.set(PATH, new Blob(['server']));
    expect(await (await cachedPhoto(PATH, remote))?.text()).toBe('server');
    expect(await (await blobGet(PATH))?.text()).toBe('server');
    expect(await (await cachedPhoto(PATH, remote))?.text()).toBe('server');
    expect(downloads).toEqual([PATH]);
  });

  it('two cards asking at once share one fetch', async () => {
    remote.objects.set(PATH, new Blob(['server']));
    const [a, b] = await Promise.all([cachedPhoto(PATH, remote), cachedPhoto(PATH, remote)]);
    expect(await a?.text()).toBe('server');
    expect(await b?.text()).toBe('server');
    expect(downloads).toEqual([PATH]);
  });

  it('a photo that can\'t be fetched (offline, missing) gives null, keeps nothing and is asked for again next time', async () => {
    expect(await cachedPhoto(PATH, remote)).toBeNull();
    expect(await blobGet(PATH)).toBeUndefined();
    remote.objects.set(PATH, new Blob(['later']));
    expect(await (await cachedPhoto(PATH, remote))?.text()).toBe('later');
    expect(downloads).toEqual([PATH, PATH]);
  });

  it('a fetch that finishes after a sign-out or household switch wiped the phone is not kept (no other garden\'s photo left behind)', async () => {
    let release!: () => void;
    remote.download = async () => { await new Promise<void>((r) => { release = r; }); return new Blob(['old household']); };
    const pending = cachedPhoto(PATH, remote);
    await new Promise((r) => setTimeout(r, 10));
    await forgetAll();
    release();
    await pending;
    expect(await blobGet(PATH)).toBeUndefined();
  });
});

describe('blobsMissing', () => {
  it('says whether any of the photos is not on the phone', async () => {
    await blobPut('a_thumb.jpg', new Blob(['a']));
    await blobPut('b_thumb.jpg', new Blob(['b']));
    expect(await blobsMissing(['a_thumb.jpg', 'b_thumb.jpg'])).toBe(false);
    expect(await blobsMissing(['a_thumb.jpg', 'c_thumb.jpg'])).toBe(true);
    expect(await blobsMissing([])).toBe(false);
  });
});

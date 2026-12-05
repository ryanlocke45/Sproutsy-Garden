import { describe, expect, it, vi } from 'vitest';
import { asksThePerson, keepOfflineStorage } from '@/lib/keepStorage';

const CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/120 Mobile Safari/537.36';
const FIREFOX = 'Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0';
const FIREFOX_IOS = 'Mozilla/5.0 (iPhone) AppleWebKit/605 FxiOS/120 Mobile/15E148 Safari/605';

describe('keepOfflineStorage', () => {
  it('asks the browser to keep the offline copy', async () => {
    const persist = vi.fn(async () => true);
    expect(await keepOfflineStorage({ storage: { persisted: async () => false, persist }, userAgent: CHROME })).toBe(true);
    expect(persist).toHaveBeenCalledOnce();
  });
  it('does not ask again when storage is already kept', async () => {
    const persist = vi.fn(async () => true);
    expect(await keepOfflineStorage({ storage: { persisted: async () => true, persist }, userAgent: CHROME })).toBe(true);
    expect(persist).not.toHaveBeenCalled();
  });
  it('does not ask in Firefox, which would ask the person', async () => {
    const persist = vi.fn(async () => true);
    expect(asksThePerson(FIREFOX)).toBe(true);
    expect(asksThePerson(FIREFOX_IOS)).toBe(false);
    expect(await keepOfflineStorage({ storage: { persisted: async () => false, persist }, userAgent: FIREFOX })).toBe(false);
    expect(persist).not.toHaveBeenCalled();
  });
  it('never throws', async () => {
    const storage = { persisted: async () => { throw new Error('no'); }, persist: async () => true };
    expect(await keepOfflineStorage({ storage, userAgent: CHROME })).toBe(false);
    expect(await keepOfflineStorage({ userAgent: CHROME })).toBe(false);
  });
});

// The offline copy (IndexedDB) and changes still waiting to upload live in browser storage that a browser, or the phone
// when it runs short of space, may clear. Asking for "persistent storage" protects a change made offline and not yet
// uploaded; uploaded records are safe either way.
//
// Asked only where no question is shown to the person (owner, 29 Nov 2026, P3-26): Firefox asks the person, so it isn't
// asked there. Browsers that decide on their own, and the phone apps' web views, are asked; asking costs nothing.

type StorageLike = { persisted?: () => Promise<boolean>; persist?: () => Promise<boolean> };

/** Firefox (Gecko) asks the person before keeping storage; Firefox on iPhone is Safari's engine and doesn't. */
export function asksThePerson(userAgent: string): boolean {
  return /\bFirefox\//.test(userAgent) && !/\bFxiOS\//.test(userAgent);
}

/** True when the browser keeps the storage (already, or now that it was asked). Never throws. */
export async function keepOfflineStorage(env: { storage?: StorageLike; userAgent: string }): Promise<boolean> {
  const { storage } = env;
  if (!storage?.persist || !storage.persisted) return false;
  try {
    if (await storage.persisted()) return true;
    if (asksThePerson(env.userAgent)) return false;
    return await storage.persist();
  } catch {
    return false;
  }
}

import { resumeWrites, stopWrites } from './local/db';

/** How many changes are still unsent, or 'unknown' when they couldn't be counted (then the person is asked all the same). */
export async function unsentBeforeSignOut(count: () => Promise<number>): Promise<number | 'unknown'> {
  try { return await count(); } catch { return 'unknown'; }
}

/**
 * Before signing out: one send (`send`), then no change can be saved any more (stopWrites), then the unsent changes are
 * counted. So nothing saved after the count can be wiped by the sign-out without the person being told (KI-21). The
 * sign-out's wipe lets changes be saved again; if the person chooses to stay signed in instead, call staySignedIn.
 */
export async function countBeforeSignOut(send: () => Promise<void>, count: () => Promise<number>): Promise<number | 'unknown'> {
  await send();
  stopWrites();
  return unsentBeforeSignOut(count);
}

/** The person stayed signed in (or the sign-out failed): changes are saved again. */
export const staySignedIn = resumeWrites;

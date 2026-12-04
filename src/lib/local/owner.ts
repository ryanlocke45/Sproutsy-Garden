import { done, forgetAll, inTx } from './db';

const KEY = 'owner';

/**
 * The phone copy belongs to one person. When someone else signs in on this phone, whatever the previous person
 * left (their garden, their unsent changes) is wiped before anything is shown or sent. The same person coming
 * back keeps their copy, so changes made before a session expired are not lost.
 * A copy with no recorded owner (made before this was recorded) is claimed as it is.
 */
export async function claimLocalCopy(userId: string): Promise<{ wiped: boolean }> {
  const owner = await inTx(['meta'], (tx) => done(tx.objectStore('meta').get(KEY)) as Promise<string | undefined>);
  let wiped = false;
  if (owner && owner !== userId) { await forgetAll(); wiped = true; }
  if (owner !== userId) await inTx(['meta'], (tx) => { tx.objectStore('meta').put(userId, KEY); });
  return { wiped };
}

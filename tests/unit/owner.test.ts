import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { claimLocalCopy } from '@/lib/local/owner';
import { allEntries, enqueue } from '@/lib/local/outbox';
import { localAll, localPut } from '@/lib/local/db';
import { plant } from './factories';

describe('claimLocalCopy', () => {
  it('keeps the copy for the same person and wipes it for another', async () => {
    expect((await claimLocalCopy('user-a')).wiped).toBe(false);
    await localPut('plants', plant({ id: 'pa', householdId: 'ha' }));
    await enqueue([{ kind: 'delete', table: 'plants', id: 'pa' }]);

    expect((await claimLocalCopy('user-a')).wiped).toBe(false); // A returns after an expired session
    expect((await localAll('ha')).plants).toHaveLength(1);
    expect(await allEntries()).toHaveLength(1);

    expect((await claimLocalCopy('user-b')).wiped).toBe(true); // B signs in on the same phone
    expect((await localAll('ha')).plants).toHaveLength(0);
    expect(await allEntries()).toHaveLength(0);
    expect((await claimLocalCopy('user-b')).wiped).toBe(false);
  });
});

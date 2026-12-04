// The local Supabase stack for the database tests: URL and keys, throwaway users and signed-in clients.
// Keys are never committed: they come from QA_SUPABASE_URL / QA_SUPABASE_ANON_KEY / QA_SUPABASE_SERVICE_KEY,
// or else from `npx supabase status -o json` at run time. Without a running local stack the tests are skipped.
import { execFileSync } from 'node:child_process';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll } from 'vitest';
import { dbReachable } from './pg';

type Stack = { url: string; anonKey: string; serviceKey: string };

function findStack(): Stack | null {
  const env = process.env;
  if (env.QA_SUPABASE_URL && env.QA_SUPABASE_ANON_KEY && env.QA_SUPABASE_SERVICE_KEY) {
    return { url: env.QA_SUPABASE_URL, anonKey: env.QA_SUPABASE_ANON_KEY, serviceKey: env.QA_SUPABASE_SERVICE_KEY };
  }
  if (!dbReachable()) return null;
  try {
    const out = execFileSync('npx', ['supabase', 'status', '-o', 'json'], { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'ignore'] });
    const s = JSON.parse(out.slice(out.indexOf('{'))) as Record<string, string>;
    if (!s.API_URL || !s.ANON_KEY || !s.SERVICE_ROLE_KEY) return null;
    return { url: s.API_URL, anonKey: s.ANON_KEY, serviceKey: s.SERVICE_ROLE_KEY };
  } catch {
    return null;
  }
}

const found = findStack();
export const stackUp = found !== null;
if (!found) {
  // Straight to stderr: Vitest hides console output of files whose tests are all skipped.
  process.stderr.write('\n[tests/db] SKIPPED: the local Supabase stack is not running. Start it with `npx supabase start`, then run `npm run test:db`.\n');
}
const stack: Stack = found ?? { url: 'http://127.0.0.1:54321', anonKey: 'none', serviceKey: 'none' };

// Throwaway accounts only, on a local stack: refuse anything else.
if (found && !['localhost', '127.0.0.1', '::1', '[::1]'].includes(new URL(stack.url).hostname)) {
  throw new Error(`The database tests create and delete accounts; they only run against a local Supabase, not ${stack.url}`);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
export const STACK_URL = stack.url;
export const admin: SupabaseClient = createClient(stack.url, stack.serviceKey, opts);
export const anon: SupabaseClient = createClient(stack.url, stack.anonKey, opts);

const PASSWORD = 'Plant!Test-Passw0rd';
const created: string[] = [];

export type TestUser = { id: string; email: string; token: string; db: SupabaseClient };

/** A new confirmed account with a client signed in as it. Deleted after the file's tests. */
export async function newUser(tag: string): Promise<TestUser> {
  const email = `db-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@test.local`;
  const { data, error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error || !data.user) throw new Error(`createUser failed: ${error?.message}`);
  created.push(data.user.id);
  const db = createClient(stack.url, stack.anonKey, opts);
  const signIn = await db.auth.signInWithPassword({ email, password: PASSWORD });
  if (signIn.error || !signIn.data.session) throw new Error(`signIn failed: ${signIn.error?.message}`);
  const token = signIn.data.session.access_token;
  db.realtime.setAuth(token);
  return { id: data.user.id, email, token, db };
}

/** Calls ensure_household as `u` and returns the household id. */
export async function ensureHousehold(u: TestUser, displayName = ''): Promise<string> {
  const { data, error } = await u.db.rpc('ensure_household', { p_display_name: displayName });
  if (error) throw new Error(`ensure_household failed: ${error.message}`);
  return data as string;
}

/** Deletes the households the given users own (and with them their gardens and memberships). */
export async function deleteOwnedHouseholds(userIds: string[]): Promise<void> {
  if (userIds.length === 0) return;
  const { error } = await admin.from('households').delete().in('owner_id', userIds);
  if (error) throw new Error(`household cleanup failed: ${error.message}`);
}

afterAll(async () => {
  if (!stackUp) return;
  const ids = created.splice(0);
  // An owner's account can't be deleted while they own a household (ON DELETE RESTRICT), so the
  // households go first.
  await deleteOwnedHouseholds(ids);
  for (const id of ids) await admin.auth.admin.deleteUser(id).catch(() => undefined);
});

// The local Supabase stack for the end-to-end tests. URL and keys are read at run time from
// `npx supabase status -o env` (or QA_SUPABASE_* variables) and are never written to any file.
import { execFileSync } from 'node:child_process';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type Stack = { url: string; anonKey: string; serviceKey: string };

let cached: Stack | null = null;

export function stack(): Stack {
  if (cached) return cached;
  const e = process.env;
  if (e.QA_SUPABASE_URL && e.QA_SUPABASE_ANON_KEY && e.QA_SUPABASE_SERVICE_KEY) {
    return (cached = { url: e.QA_SUPABASE_URL, anonKey: e.QA_SUPABASE_ANON_KEY, serviceKey: e.QA_SUPABASE_SERVICE_KEY });
  }
  const out = execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'ignore'] });
  const vars: Record<string, string> = {};
  for (const line of out.split('\n')) {
    const m = /^([A-Z_]+)="?(.*?)"?$/.exec(line.trim());
    if (m) vars[m[1]] = m[2];
  }
  if (!vars.API_URL || !vars.ANON_KEY || !vars.SERVICE_ROLE_KEY) throw new Error('The local Supabase stack is not running (npx supabase start).');
  const url = new URL(vars.API_URL);
  if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(url.hostname)) throw new Error('The e2e tests only run against a local Supabase.');
  return (cached = { url: vars.API_URL, anonKey: vars.ANON_KEY, serviceKey: vars.SERVICE_ROLE_KEY });
}

export function admin(): SupabaseClient {
  const s = stack();
  return createClient(s.url, s.serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const TEST_EMAIL_DOMAIN = 'e2e.test.local';

/** Deletes the given test accounts: their households first (owner deletion is RESTRICT), then the users. */
export async function deleteTestUsers(emails: string[]): Promise<void> {
  if (emails.length === 0) return;
  const db = admin();
  const wanted = new Set(emails.map((e) => e.toLowerCase()));
  const ids: string[] = [];
  for (let page = 1; page < 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(`listUsers failed: ${error.message}`);
    for (const u of data.users) if (u.email && wanted.has(u.email.toLowerCase()) && u.email.endsWith(`@${TEST_EMAIL_DOMAIN}`)) ids.push(u.id);
    if (data.users.length < 200) break;
  }
  if (ids.length === 0) return;
  const del = await db.from('households').delete().in('owner_id', ids);
  if (del.error) throw new Error(`household cleanup failed: ${del.error.message}`);
  for (const id of ids) await db.auth.admin.deleteUser(id);
}

export async function createConfirmedUser(email: string, password: string): Promise<void> {
  const { error } = await admin().auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw new Error(`createUser failed: ${error.message}`);
}

/**
 * A real password-recovery link for `email`, made with the admin API (the local mail catcher is reachable, but the
 * local stack allows only 2 emails an hour, too few for four projects). Supabase checks the token and answers with a
 * redirect carrying the session in the address; that address is returned with its origin swapped for `origin`.
 */
export async function recoveryHref(email: string, origin: string): Promise<string> {
  const { data, error } = await admin().auth.admin.generateLink({ type: 'recovery', email });
  if (error || !data.properties?.action_link) throw new Error(`generateLink failed: ${error?.message}`);
  const res = await fetch(data.properties.action_link, { redirect: 'manual' });
  const location = res.headers.get('location');
  if (!location) throw new Error(`verify gave no redirect (HTTP ${res.status})`);
  const url = new URL(location);
  return `${origin}/${url.hash}${url.search}`;
}

/** The display name stored on the person's household membership, or null when they have no membership. */
export async function memberDisplayName(email: string): Promise<string | null> {
  const db = admin();
  const { data, error } = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) throw new Error(`listUsers failed: ${error.message}`);
  const u = data.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
  if (!u) return null;
  const row = await db.from('household_members').select('display_name').eq('user_id', u.id).maybeSingle();
  if (row.error) throw new Error(`membership read failed: ${row.error.message}`);
  return (row.data?.display_name as string | undefined) ?? null;
}

/** A real sign-up confirmation link (type=signup) for a new account, with its origin swapped like recoveryHref. */
export async function signupHref(email: string, password: string, origin: string): Promise<string> {
  const { data, error } = await admin().auth.admin.generateLink({ type: 'signup', email, password });
  if (error || !data.properties?.action_link) throw new Error(`generateLink failed: ${error?.message}`);
  const res = await fetch(data.properties.action_link, { redirect: 'manual' });
  const location = res.headers.get('location');
  if (!location) throw new Error(`verify gave no redirect (HTTP ${res.status})`);
  const url = new URL(location);
  return `${origin}/${url.hash}${url.search}`;
}

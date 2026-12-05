import { supabase } from './supabase';
import { logKind } from './safeLog';
import { copy } from '@/copy';
import type { HouseholdNotice } from './auth';

export type JoinError = 'invalid_code' | 'already_member' | 'household_full' | 'too_many_attempts' | 'owner_has_members' | 'failed';

/** What a household action can fail with. Each has its own plain message in copy.household.errors. */
export type ActionError =
  | 'offline' | 'household_full' | 'not_owner' | 'not_member' | 'owner_cannot_leave' | 'invalid_name' | 'failed';

export class HouseholdActionError extends Error {
  readonly kind: ActionError;
  constructor(kind: ActionError) { super(kind); this.name = 'HouseholdActionError'; this.kind = kind; }
}

/** The limits are the database's (households.name 1-60, household_members.display_name 1-40). */
export const HOUSEHOLD_NAME_MAX = 60;
export const DISPLAY_NAME_MAX = 40;
export const CODE_LENGTH = 8;

const JOIN_ERRORS: readonly JoinError[] = ['invalid_code', 'already_member', 'household_full', 'too_many_attempts', 'owner_has_members'];
const ACTION_ERRORS: readonly ActionError[] = ['household_full', 'not_owner', 'not_member', 'owner_cannot_leave', 'invalid_name'];

/** What the database accepts: letters and digits only, any case. The dash and spaces are ignored. */
export function normalizeCode(input: string): string {
  return input.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

/** XXXX-XXXX for a full code; anything shorter is shown as typed, so it can be formatted while typing. */
export function formatCode(code: string): string {
  const c = normalizeCode(code);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4, CODE_LENGTH)}` : c;
}

/** Why a name can't be saved, using the database's own limits (counted in characters, after trimming). */
export function nameProblem(raw: string, max: number): 'empty' | 'long' | null {
  const n = [...raw.trim()].length;
  if (n === 0) return 'empty';
  return n > max ? 'long' : null;
}

/** Reads join_household_with_code's answer: { ok: true, household_id } or { ok: false, error }. Anything else is 'failed'. */
export function joinResult(data: unknown): { ok: true; householdId: string } | { ok: false; error: JoinError } {
  if (data && typeof data === 'object') {
    const d = data as { ok?: unknown; error?: unknown; household_id?: unknown };
    if (d.ok === true && typeof d.household_id === 'string') return { ok: true, householdId: d.household_id };
    if (d.ok === false && typeof d.error === 'string' && (JOIN_ERRORS as readonly string[]).includes(d.error)) {
      return { ok: false, error: d.error as JoinError };
    }
  }
  return { ok: false, error: 'failed' };
}

/** The database raises its own error names (RAISE EXCEPTION 'household_full'); a request that never arrived is 'offline'. */
export function actionError(err: { message?: string } | null | undefined): ActionError {
  const m = err?.message ?? '';
  if ((ACTION_ERRORS as readonly string[]).includes(m)) return m as ActionError;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
  return /fetch|network|load failed/i.test(m) ? 'offline' : 'failed';
}

function fail(where: string, err: { message?: string }): never {
  const kind = actionError(err);
  if (kind === 'failed') logKind(where, err); // the kind of failure only, never the text
  throw new HouseholdActionError(kind);
}

export async function createInvite(): Promise<{ code: string; expiresAt: string }> {
  const { data, error } = await supabase.rpc('create_household_invite');
  if (error) return fail('household: create invite', error);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row.code !== 'string' || typeof row.expires_at !== 'string') throw new HouseholdActionError('failed');
  return { code: row.code, expiresAt: row.expires_at };
}

/** The owner's current unused code, or null. */
export async function currentInvite(): Promise<{ code: string; expiresAt: string } | null> {
  const { data, error } = await supabase.rpc('current_household_invite');
  if (error) return fail('household: current invite', error);
  const row = Array.isArray(data) ? data[0] : data;
  return row && typeof row.code === 'string' ? { code: row.code, expiresAt: String(row.expires_at) } : null;
}

export async function joinWithCode(code: string, bringPlants: boolean): Promise<{ ok: true; householdId: string } | { ok: false; error: JoinError }> {
  const normalized = normalizeCode(code);
  // A code of the wrong length can't be real: say so without using up one of the 10 attempts an hour.
  if (normalized.length !== CODE_LENGTH) return { ok: false, error: 'invalid_code' };
  const { data, error } = await supabase.rpc('join_household_with_code', { p_code: normalized, p_bring_plants: bringPlants });
  if (error) {
    const kind = actionError(error);
    if (kind === 'failed') logKind('household: join', error);
    return { ok: false, error: 'failed' };
  }
  const result = joinResult(data);
  if (!result.ok && result.error === 'failed') logKind('household: join', 'unexpected answer');
  return result;
}

/** A member leaves and gets their own garden back. Returns the household they are in afterwards. */
export async function leaveHousehold(): Promise<string> {
  const { data, error } = await supabase.rpc('leave_household');
  if (error) return fail('household: leave', error);
  if (typeof data !== 'string') throw new HouseholdActionError('failed');
  return data;
}

export async function removeMember(userId: string): Promise<void> {
  const { error } = await supabase.rpc('remove_household_member', { p_user_id: userId });
  if (error) fail('household: remove member', error);
}

export async function renameHousehold(name: string): Promise<void> {
  if (nameProblem(name, HOUSEHOLD_NAME_MAX)) throw new HouseholdActionError('invalid_name');
  const { error } = await supabase.rpc('rename_household', { p_name: name.trim() });
  if (error) fail('household: rename', error);
}

export async function setDisplayName(name: string): Promise<void> {
  if (nameProblem(name, DISPLAY_NAME_MAX)) throw new HouseholdActionError('invalid_name');
  const { error } = await supabase.rpc('set_display_name', { p_name: name.trim() });
  if (error) fail('household: set display name', error);
}

/** The household's name, or null when it can't be read (offline). */
export async function readHouseholdName(householdId: string): Promise<string | null> {
  const { data, error } = await supabase.from('households').select('name').eq('id', householdId).maybeSingle();
  if (error || !data) return null;
  return typeof data.name === 'string' ? data.name : null;
}

/** Whether the person owns the household (it is their own garden), or null when that can't be read (offline, an error). */
export async function ownsHousehold(householdId: string, userId: string): Promise<boolean | null> {
  try {
    const { data, error } = await supabase.from('households').select('owner_id').eq('id', householdId).maybeSingle();
    if (error || !data) { logKind('household: read owner', error ?? { code: 'not_found' }); return null; }
    return data.owner_id === userId;
  } catch (e) { logKind('household: read owner', e); return null; }
}

/** The words of the lasting household notice: each one says only what is true for its case. */
export function householdNoticeText(n: HouseholdNotice): string {
  const h = copy.household;
  if (n.kind === 'lost') return n.lost === 'unknown' ? h.switchLostUnknown : h.switchLost(n.lost);
  if (n.lost === 'unknown') return h.removedLostUnknown;
  if (n.lost > 0) return h.removedLost(n.lost);
  return n.to === 'own' ? h.removedCalm : n.to === 'other' ? h.movedCalm : h.changedCalm;
}

// A short note for the next time the Household screen opens: switching household reloads the app's screens.
export type Notice = 'joined' | 'left';
let notice: Notice | null = null;
export const setNotice = (n: Notice): void => { notice = n; };
export const peekNotice = (): Notice | null => notice;
export const clearNotice = (): void => { notice = null; };

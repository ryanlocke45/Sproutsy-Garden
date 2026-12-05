import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CloudOff, Loader2, Share2, UserMinus, X } from 'lucide-react';
import { copy } from '@/copy';
import { useAuth } from '@/lib/auth';
import { useGarden } from '@/lib/garden';
import {
  DISPLAY_NAME_MAX, HOUSEHOLD_NAME_MAX, HouseholdActionError, createInvite, currentInvite, formatCode, joinWithCode,
  householdNoticeText, leaveHousehold, nameProblem, readHouseholdName, removeMember, renameHousehold, setDisplayName, setNotice, peekNotice,
  clearNotice,
  type ActionError, type JoinError, type Notice,
} from '@/lib/household';
import { stopWritesAround } from '@/lib/householdSwitch';
import { localAll, resumeWrites, stopWrites, wipeGeneration } from '@/lib/local/db';
import { allEntries, heldEntries } from '@/lib/local/outbox';
import { pullHousehold } from '@/lib/local/sync';
import { hrefFor } from '@/lib/route';
import { unsentBeforeSignOut } from '@/lib/signOutCheck';
import { useOnline } from '@/lib/useOnline';
import { realRemote } from '@/lib/supabase';
import { logKind } from '@/lib/safeLog';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ConfirmHold } from '@/ui/ConfirmHold';
import { Sheet } from '@/ui/Sheet';
import { INPUT, LABEL } from '@/ui/form';


const WRITES = { stop: stopWrites, resume: resumeWrites, generation: wipeGeneration };
const errorText = (kind: ActionError | JoinError | 'invite_full'): string => copy.household.errors[kind];
const kindOf = (err: unknown): ActionError => (err instanceof HouseholdActionError ? err.kind : 'failed');

function Message({ kind, text }: { kind: 'error' | 'ok'; text: string }) {
  return kind === 'error'
    ? <p role="alert" className="mt-3 rounded-sm bg-attention/10 p-3 text-small text-attention">{text}</p>
    : <p role="status" className="mt-3 rounded-sm bg-leaf-50 p-3 text-small text-leaf-800">{text}</p>;
}

/** One name that can be changed and saved: the household's, or the person's own in it. */
function NameCard({ heading, label, initial, max, tooLong, disabled, onSave }: {
  heading: string; label: string; initial: string; max: number; tooLong: string; disabled: boolean;
  onSave: (name: string) => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  // Follows the saved name until the person starts typing.
  useEffect(() => { if (!touched) setValue(initial); }, [initial, touched]);

  const save = async () => {
    const problem = nameProblem(value, max);
    if (problem) return setMessage({ kind: 'error', text: problem === 'empty' ? copy.household.nameEmpty : tooLong });
    setBusy(true); setMessage(null);
    try { await onSave(value); setTouched(false); setMessage({ kind: 'ok', text: copy.household.saved }); }
    catch (err) { setMessage({ kind: 'error', text: errorText(kindOf(err)) }); }
    finally { setBusy(false); }
  };

  const id = `name-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Card className="p-5">
      <h2 className="mb-3 font-display text-name font-medium">{heading}</h2>
      <form onSubmit={(e) => { e.preventDefault(); void save(); }} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={id} className={LABEL}>{label}</label>
          <input id={id} className={INPUT} value={value} onChange={(e) => { setTouched(true); setValue(e.target.value); setMessage(null); }} autoComplete="off" />
        </div>
        <Button type="submit" variant="soft" disabled={busy || disabled} className="sm:flex-none">{copy.household.save}</Button>
      </form>
      {message && <Message {...message} />}
    </Card>
  );
}

function InviteCard({ online }: { online: boolean }) {
  const [invite, setInvite] = useState<{ code: string; expiresAt: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);

  useEffect(() => {
    if (!online) return;
    let alive = true;
    currentInvite().then((i) => { if (alive) setInvite(i); }, () => undefined);
    return () => { alive = false; };
  }, [online]);

  const make = async () => {
    setBusy(true); setMessage(null);
    try { setInvite(await createInvite()); }
    catch (err) { const k = kindOf(err); setMessage({ kind: 'error', text: errorText(k === 'household_full' ? 'invite_full' : k) }); }
    finally { setBusy(false); }
  };

  const shown = invite ? formatCode(invite.code) : '';
  const copyIt = async () => {
    try { await navigator.clipboard.writeText(shown); setMessage({ kind: 'ok', text: copy.household.copied }); }
    catch { setMessage({ kind: 'error', text: copy.household.errors.copyFailed }); }
  };
  const share = async () => {
    if (!invite) return;
    if (typeof navigator.share !== 'function') return copyIt();
    try { await navigator.share({ text: copy.household.shareText(shown) }); }
    catch (err) { if ((err as { name?: string }).name !== 'AbortError') await copyIt(); }
  };

  return (
    <Card className="p-5">
      <h2 className="mb-1 font-display text-name font-medium">{copy.household.inviteHeading}</h2>
      <p className="mb-3 text-small text-muted">{copy.household.inviteHint}</p>
      {invite && (
        <div className="mb-3 rounded-md bg-leaf-50 p-4 text-center">
          <p className="text-caption font-semibold text-muted">{copy.household.codeLabel}</p>
          <p data-testid="invite-code" className="my-1 font-display text-title font-medium tracking-[0.12em] text-leaf-900">{shown}</p>
          <p className="text-caption text-muted">{copy.household.expires(new Date(invite.expiresAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Button variant="soft" onClick={() => void share()} icon={<Share2 size={18} aria-hidden="true" />}>{copy.household.share}</Button>
          </div>
        </div>
      )}
      <Button variant={invite ? 'text' : 'primary'} block={!invite} disabled={busy || !online} onClick={() => void make()}>
        {invite ? copy.household.newCode : copy.household.inviteButton}
      </Button>
      {message && <Message {...message} />}
    </Card>
  );
}

function JoinCard({ online, plantCount, ensureAllSent, nothingQueued, whyUnsent, onJoined }: {
  online: boolean; plantCount: number; ensureAllSent: () => Promise<boolean>; nothingQueued: () => Promise<boolean>; whyUnsent: () => Promise<string>; onJoined: (householdId: string) => Promise<'switched' | 'same' | 'failed'>;
}) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // `sent`: the unsent changes were already sent and counted for this attempt (before the question was asked), so this
  // only counts again, right before joining: the question can stay open for minutes.
  const run = async (bring: boolean, sent: boolean) => {
    setAsking(false); setBusy(true); setError(null);
    try {
      if (!(await (sent ? nothingQueued() : ensureAllSent()))) return setError(await whyUnsent());
      // From here no change is saved until the switch's wipe (or until the join fails): KI-24.
      const out = await stopWritesAround(WRITES, nothingQueued, async () => {
        const result = await joinWithCode(code, bring);
        if (!result.ok) return { value: errorText(result.error), switched: false };
        setNotice('joined');
        const moved = await onJoined(result.householdId);
        // No switch: nothing will show the note. A failed switch replaces this screen with the app's Try again screen.
        if (moved !== 'switched') clearNotice();
        return { value: null, switched: moved === 'switched' };
      });
      if (out.unsent) return setError(await whyUnsent());
      if (out.value) setError(out.value);
    } finally { setBusy(false); }
  };

  const start = async () => {
    setError(null);
    if (plantCount === 0) return run(false, false); // one send, then the count right before joining
    setBusy(true);
    try {
      if (!(await ensureAllSent())) return setError(await whyUnsent());
    } finally { setBusy(false); }
    setAsking(true);
  };

  return (
    <Card className="p-5">
      <h2 className="mb-1 font-display text-name font-medium">{copy.household.joinHeading}</h2>
      <p className="mb-3 text-small text-muted">{copy.household.joinHint}</p>
      <form onSubmit={(e) => { e.preventDefault(); void start(); }} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="join-code" className={LABEL}>{copy.household.codeInput}</label>
          <input
            id="join-code" className={`${INPUT} uppercase tracking-[0.12em]`} value={code} placeholder={copy.household.codePlaceholder}
            onChange={(e) => { setCode(e.target.value); setError(null); }}
            autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={32}
          />
        </div>
        <Button type="submit" disabled={busy || !online || code.trim() === ''} className="sm:flex-none">{copy.household.joinButton}</Button>
      </form>
      {error && <Message kind="error" text={error} />}
      {asking && (
        <Sheet label={copy.household.bringTitle(plantCount)} onClose={() => setAsking(false)}>
          <h2 className="font-display text-heading font-medium text-ink">{copy.household.bringTitle(plantCount)}</h2>
          <p className="mb-5 mt-2 text-small text-muted">{copy.household.bringBody}</p>
          <div className="flex flex-col gap-2">
            <Button block onClick={() => void run(true, true)}>{copy.household.bring}</Button>
            <Button variant="ghost" block onClick={() => void run(false, true)}>{copy.household.leaveBehind}</Button>
            <Button variant="text" block onClick={() => setAsking(false)}>{`${copy.common.cancel}`}</Button>
          </div>
        </Sheet>
      )}
    </Card>
  );
}

export default function HouseholdScreen() {
  const { user, householdId, pendingChanges, refreshHousehold, recheckHousehold } = useAuth();
  const { members, plants } = useGarden();
  const online = useOnline();
  const [name, setName] = useState<string | null>(null);
  const [notice] = useState<Notice | null>(peekNotice);
  useEffect(() => { clearNotice(); }, []); // shown once
  const [removing, setRemoving] = useState<{ userId: string; name: string } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [leaveBusy, setLeaveBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const me = members.find((m) => m.userId === user?.id);
  const isOwner = me?.role === 'owner';
  const isMember = me?.role === 'member';

  // Until the member list is on the phone the screen can't tell owner from member. It asks once itself, and says so when
  // it can't (offline, or the pull failed) instead of waiting for ever. A list without the person means they are not in
  // this household any more: the household is checked again (as after each sync), which moves the app if they are in
  // another one; if not, the screen says it couldn't load, with Try again.
  const uid = user?.id;
  const [membersTry, setMembersTry] = useState(0);
  const [membersFailed, setMembersFailed] = useState(false);
  useEffect(() => {
    if (me || !householdId || !uid || !online) return;
    let alive = true;
    setMembersFailed(false);
    void (async () => {
      try {
        await pullHousehold(realRemote, householdId);
        if ((await localAll(householdId)).members.some((m) => m.userId === uid)) return; // the list shows once the garden reloads
        if (!alive || await recheckHousehold()) return;
        logKind('household: load members', { code: 'not_listed' });
      } catch (e) { logKind('household: load members', e); }
      if (alive) setMembersFailed(true);
    })();
    return () => { alive = false; };
  }, [me, householdId, uid, online, membersTry, recheckHousehold]);

  const loadName = useCallback(() => {
    if (!householdId) return;
    readHouseholdName(householdId).then((n) => { if (n !== null) setName(n); }, (e: unknown) => logKind('household: read name', e));
  }, [householdId]);
  useEffect(() => { if (online) loadName(); }, [online, loadName]);

  const refreshMembers = useCallback(async () => {
    if (!householdId) return;
    try { await pullHousehold(realRemote, householdId); } catch (e) { logKind('household: refresh members', e); }
  }, [householdId]);

  // Joining and leaving wipe this phone's copy of the old garden, so anything still unsent must reach the cloud first.
  const ensureAllSent = useCallback(async () => (await unsentBeforeSignOut(pendingChanges)) === 0, [pendingChanges]);
  // What is true about the changes that stop a join or leave: offline, still being sent, or refused and held.
  const whyUnsent = useCallback(async () => {
    if (!navigator.onLine) return copy.household.unsent;
    try { return (await heldEntries()).length > 0 ? copy.household.unsentHeld : copy.household.stillSending; } catch { return copy.household.stillSending; }
  }, []);
  const nothingQueued = useCallback(async () => { try { return (await allEntries()).length === 0; } catch { return false; } }, []);

  const leave = async () => {
    setLeaving(false); setError(null); setLeaveBusy(true);
    if (!(await ensureAllSent())) { setLeaveBusy(false); return setError(await whyUnsent()); }
    try {
      // As for a join: no change is saved from the leave call until the switch's wipe (KI-24).
      const out = await stopWritesAround(WRITES, nothingQueued, async () => {
        const id = await leaveHousehold();
        setNotice('left');
        const moved = await refreshHousehold(id);
        if (moved !== 'switched') clearNotice(); // a failed switch replaces this screen with the app's Try again screen
        return { value: null, switched: moved === 'switched' };
      });
      if (out.unsent) setError(await whyUnsent());
    } catch (err) { setError(errorText(kindOf(err))); }
    finally { setLeaveBusy(false); }
  };

  const remove = async () => {
    const target = removing;
    setRemoving(null); setError(null);
    if (!target) return;
    try { await removeMember(target.userId); await refreshMembers(); }
    catch (err) { setError(errorText(kindOf(err))); }
  };

  return (
    <section className="space-y-4 pt-4">
      <a href={hrefFor('profile')} className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-leaf-700">
        <ArrowLeft size={18} aria-hidden="true" />{copy.household.back}
      </a>
      <h1 className="font-display text-title font-medium text-leaf-900">{copy.household.title}</h1>
      {!online && (
        <p role="status" className="flex items-center gap-2 rounded-md bg-leaf-50 p-3 text-small text-leaf-800">
          <CloudOff size={18} className="flex-none" aria-hidden="true" />{copy.household.offlineNote}
        </p>
      )}
      {notice && <Message kind="ok" text={notice === 'joined' ? copy.household.joinedNote : copy.household.leftNote} />}
      {error && <Message kind="error" text={error} />}

      <NameCard
        heading={copy.household.nameHeading} label={copy.household.nameLabel} initial={name ?? ''} max={HOUSEHOLD_NAME_MAX}
        tooLong={copy.household.householdNameLong} disabled={!online || name === null}
        onSave={async (n) => { await renameHousehold(n); setName(n.trim()); }}
      />
      <NameCard
        heading={copy.household.yourNameHeading} label={copy.household.yourNameLabel} initial={me?.displayName ?? ''} max={DISPLAY_NAME_MAX}
        tooLong={copy.household.yourNameLong} disabled={!online || !me}
        onSave={async (n) => { await setDisplayName(n); await refreshMembers(); }}
      />

      {!me ? (
        // Only the words are the live region: the Try again button sits beside it, not inside it.
        <div className="flex flex-wrap items-center gap-3 rounded-md bg-leaf-50 p-4 text-small text-leaf-800">
          <p role="status" className="flex flex-1 items-center gap-2">
            {!online ? <><CloudOff size={18} className="flex-none" aria-hidden="true" />{copy.household.membersOffline}</>
              : membersFailed ? copy.household.membersFailed
                : <><Loader2 size={18} className="flex-none animate-spin" aria-hidden="true" />{copy.household.loadingMembers}</>}
          </p>
          {online && membersFailed && <Button variant="soft" onClick={() => setMembersTry((n) => n + 1)}>{copy.app.tryAgain}</Button>}
        </div>
      ) : (<>
      <Card className="p-5">
        <h2 className="mb-3 font-display text-name font-medium">{copy.household.membersHeading}</h2>
        <ul className="divide-y divide-leaf-700/10">
          {members.map((m) => (
            <li key={m.userId} className="flex min-h-14 items-center gap-3 py-2">
              <span className="flex-1">
                <span className="block text-body font-semibold">{m.displayName}{m.userId === user?.id ? ` ${copy.household.you}` : ''}</span>
                <span className="block text-caption text-muted">{m.role === 'owner' ? copy.household.roleOwner : copy.household.roleMember}</span>
              </span>
              {isOwner && m.role === 'member' && (
                <Button variant="ghost" disabled={!online} aria-label={copy.household.remove(m.displayName)}
                  onClick={() => setRemoving({ userId: m.userId, name: m.displayName })} icon={<UserMinus size={18} aria-hidden="true" />}>
                  {copy.household.removeConfirm}
                </Button>
              )}
            </li>
          ))}
        </ul>
        {isMember && (
          <Button variant="ghost" block className="mt-3" disabled={!online || leaveBusy} aria-busy={leaveBusy} onClick={() => setLeaving(true)}
            icon={leaveBusy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : undefined}>{copy.household.leave}</Button>
        )}
      </Card>

      {isOwner && <InviteCard online={online} />}
      {!isMember && <JoinCard online={online} plantCount={plants.length} ensureAllSent={ensureAllSent} nothingQueued={nothingQueued} whyUnsent={whyUnsent} onJoined={refreshHousehold} />}
      </>)}

      {removing && (
        <ConfirmHold
          title={copy.household.removeTitle(removing.name)} body={copy.household.removeBody}
          confirmLabel={copy.household.removeConfirm} cancelLabel={copy.household.keep}
          onConfirm={() => void remove()} onCancel={() => setRemoving(null)}
        />
      )}
      {leaving && (
        <ConfirmHold
          title={copy.household.leaveTitle} body={copy.household.leaveBody}
          confirmLabel={copy.household.leaveConfirm} cancelLabel={copy.household.stay}
          onConfirm={() => void leave()} onCancel={() => setLeaving(false)}
        />
      )}
    </section>
  );
}

/** Shown on every screen after the person was found to be out of their household, or a switch lost changes. Stays until closed. */
export function HouseholdChangeNotice() {
  const { householdNotice, dismissHouseholdNotice } = useAuth();
  if (!householdNotice) return null;
  const bad = householdNotice.lost !== 0;
  return (
    <div className={`mt-3 flex items-start gap-3 rounded-md px-4 py-2.5 ${bad ? 'border border-attention/30 bg-attention/10 text-attention' : 'bg-leaf-50 text-leaf-800'}`}>
      <p role="status" className="flex-1 pt-1 text-small">{householdNoticeText(householdNotice)}</p>
      <button type="button" onClick={dismissHouseholdNotice} aria-label={copy.common.close} className="grid h-11 w-11 flex-none place-items-center rounded-full">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

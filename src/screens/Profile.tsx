import { useEffect, useRef, useState } from 'react';
import { ChevronRight, DoorOpen, Eye, EyeOff, KeyRound, Loader2, LogOut, Users, type LucideIcon } from 'lucide-react';
import { copy } from '@/copy';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { passwordProblem } from '@/lib/passwordRules';
import { hrefFor } from '@/lib/route';
import { logKind } from '@/lib/safeLog';
import { staySignedIn } from '@/lib/signOutCheck';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ConfirmHold } from '@/ui/ConfirmHold';
import { PasswordRules } from './SignIn';
import { INPUT, LABEL } from '@/ui/form';


function ChangePassword() {
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const type = show ? 'text' : 'password';

  const submit = async () => {
    setError(null); setDone(false);
    if (!current || !next || !confirm) return setError(copy.profile.fillAll);
    const problem = passwordProblem(next);
    if (problem) return setError(copy.auth.problemFor[problem]);
    if (next !== confirm) return setError(copy.profile.mismatch);
    if (next === current) return setError(copy.profile.sameAsCurrent);
    if (!user?.email) return setError(copy.profile.noSession);

    setBusy(true);
    try {
      // Re-check the current password so a stolen session alone can't replace it.
      const { error: reauth } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
      if (reauth) {
        const refused = (reauth as { code?: string }).code === 'invalid_credentials';
        if (!refused) logKind('change password: re-check', reauth);
        return setError(refused ? copy.profile.wrongCurrent : copy.profile.updateFailed);
      }
      const { error: update } = await supabase.auth.updateUser({ password: next });
      if (update) { logKind('change password: update', update); return setError(copy.profile.updateFailed); }
      // Other signed-in devices are signed out; this one stays.
      await supabase.auth.signOut({ scope: 'others' }).catch(() => undefined);
      setDone(true); setCurrent(''); setNext(''); setConfirm('');
    } catch (err) {
      logKind('change password', err);
      setError(copy.profile.updateFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-5">
      <h3 className="mb-4 flex items-center gap-2 font-display text-name font-medium"><KeyRound size={18} aria-hidden="true" />{copy.profile.changePassword}</h3>
      <form onSubmit={(e) => { e.preventDefault(); void submit(); }} noValidate>
        <div className="mb-3">
          <label htmlFor="current-pw" className={LABEL}>{copy.profile.currentPassword}</label>
          <div className="relative">
            <input id="current-pw" type={type} className={`${INPUT} pr-12`} value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? copy.profile.hidePasswords : copy.profile.showPasswords}
              className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted">
              {show ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="new-pw" className={LABEL}>{copy.profile.newPassword}</label>
          <input id="new-pw" type={type} className={INPUT} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
          <PasswordRules password={next} testId="new-pw-rules" />
        </div>
        <div className="mb-4">
          <label htmlFor="confirm-pw" className={LABEL}>{copy.profile.confirmPassword}</label>
          <input id="confirm-pw" type={type} className={INPUT} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </div>
        {error && <p role="alert" className="mb-3 rounded-sm bg-attention/10 p-3 text-small text-attention">{error}</p>}
        {done && <p role="status" className="mb-3 rounded-sm bg-leaf-50 p-3 text-small text-leaf-800">{copy.profile.passwordUpdated}</p>}
        <Button type="submit" variant="soft" block disabled={busy} icon={busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : undefined}>
          {copy.profile.updatePassword}
        </Button>
      </form>
    </Card>
  );
}

function ProfileLink({ route, icon: Icon, title, hint }: { route: 'household' | 'categories'; icon: LucideIcon; title: string; hint: string }) {
  return (
    <a href={hrefFor(route)} className="block rounded-lg bg-paper p-5 shadow-[0_1px_2px_rgba(40,52,36,.06),0_6px_18px_-8px_rgba(40,52,36,.16)]">
      <span className="flex min-h-11 items-center gap-3">
        <Icon size={20} className="flex-none text-leaf-700" aria-hidden="true" />
        <span className="flex-1">
          <span className="block font-display text-name font-medium">{title}</span>
          <span className="block text-small text-muted">{hint}</span>
        </span>
        <ChevronRight size={20} className="flex-none text-muted" aria-hidden="true" />
      </span>
    </a>
  );
}

export default function Profile() {
  const { user, displayName, signOut, countBeforeSignOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [unsent, setUnsent] = useState<number | 'unknown' | null>(null);
  // Changes are refused from the count until the sign-out or Stay. Leaving the screen meanwhile counts as Stay.
  const asking = useRef(false);
  useEffect(() => () => { if (asking.current) staySignedIn(); }, []);
  const stay = () => { asking.current = false; staySignedIn(); };

  const finish = async () => {
    asking.current = false;
    setUnsent(null);
    setSigningOut(true);
    try { await signOut(); window.location.hash = hrefFor('home'); } catch (err) { logKind('sign out', err); stay(); setSigningOut(false); }
  };
  // One send first; if anything is still unsent or held (offline included), ask before wiping this phone. From the
  // count until the sign-out (or Stay), no change can be saved, so none is wiped uncounted (KI-21).
  const out = async () => {
    setSigningOut(true);
    asking.current = true;
    // If the changes can't be counted, ask anyway rather than wipe the phone unasked.
    const n = await countBeforeSignOut();
    if (n === 'unknown' || n > 0) { setUnsent(n); setSigningOut(false); return; }
    await finish();
  };

  return (
    <section className="space-y-4 pt-4">
      <h1 className="font-display text-title font-medium text-leaf-900">{copy.profile.title}</h1>
      <h2 className="font-display text-heading font-medium">{copy.profile.account}</h2>
      <Card className="p-5">
        <p className="text-caption font-semibold text-muted">{copy.profile.signedInAs}</p>
        {displayName && <p className="font-display text-name font-medium">{displayName}</p>}
        <p className="text-small text-muted">{user?.email}</p>
      </Card>
      <ProfileLink route="household" icon={Users} title={copy.profile.household} hint={copy.profile.householdHint} />
      <ProfileLink route="categories" icon={DoorOpen} title={copy.profile.rooms} hint={copy.profile.roomsHint} />
      <ChangePassword />
      <Card className="p-5">
        <p className="mb-3 text-small text-muted">{copy.profile.signOutNote}</p>
        <Button variant="ghost" block disabled={signingOut} onClick={() => void out()} icon={<LogOut size={18} aria-hidden="true" />}>
          {copy.profile.signOut}
        </Button>
      </Card>
      {unsent !== null && (
        <ConfirmHold
          title={unsent === 'unknown' ? copy.profile.unsentUnknownTitle : copy.profile.unsentTitle(unsent)}
          body={unsent === 'unknown' ? copy.profile.unsentUnknownBody : copy.profile.unsentBody(unsent)}
          confirmLabel={copy.profile.signOutAnyway} cancelLabel={copy.profile.stay}
          onConfirm={() => void finish()} onCancel={() => { stay(); setUnsent(null); }}
        />
      )}
    </section>
  );
}

import { useState } from 'react';
import { Eye, EyeOff, Loader2, KeyRound } from 'lucide-react';
import { copy } from '@/copy';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { passwordProblem } from '@/lib/passwordRules';
import { hrefFor } from '@/lib/route';
import { logKind } from '@/lib/safeLog';
import { Button } from '@/ui/Button';
import { PasswordRules } from './SignIn';

const INPUT = 'h-12 w-full rounded-sm border border-leaf-700/25 bg-paper px-3.5 text-body text-ink';
const LABEL = 'mb-1.5 block text-small font-semibold text-leaf-900';

/** Shown after a password-reset link: the person is signed in by the link only to choose a new password. */
export default function SetNewPassword() {
  const { endRecovery, cancelRecovery } = useAuth();
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const problem = passwordProblem(next);
  const canSubmit = !busy && next !== '' && confirm !== '' && problem === null;

  const submit = async () => {
    setError(null);
    if (problem) return setError(copy.auth.problemFor[problem]);
    if (next !== confirm) return setError(copy.auth.mismatch);
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password: next });
      if (err) {
        logKind('set new password', err);
        return setError((err as { code?: string }).code === 'same_password' ? copy.auth.samePassword : copy.auth.resetFailed);
      }
      await supabase.auth.signOut({ scope: 'others' }).catch(() => undefined);
      window.location.hash = hrefFor('home');
      endRecovery();
    } catch (err) {
      logKind('set new password', err);
      setError(copy.auth.resetFailed);
    } finally {
      setBusy(false);
    }
  };

  const type = show ? 'text' : 'password';
  return (
    <main
      className="flex min-h-dvh flex-col items-center bg-cream"
      style={{ paddingTop: 'calc(32px + env(safe-area-inset-top))', paddingBottom: 'calc(32px + env(safe-area-inset-bottom))', paddingLeft: 'max(20px, env(safe-area-inset-left))', paddingRight: 'max(20px, env(safe-area-inset-right))' }}
    >
      <div className="w-full max-w-[440px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-leaf-700 text-paper" aria-hidden="true"><KeyRound size={28} /></span>
          <h1 className="font-display text-title font-medium text-leaf-900">{copy.auth.resetTitle}</h1>
          <p className="mt-1 text-small text-muted">{copy.auth.resetIntro}</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="rounded-lg bg-paper p-5 shadow-[0_1px_2px_rgba(40,52,36,.06),0_6px_18px_-8px_rgba(40,52,36,.16)]" noValidate>
          <div className="mb-4">
            <label htmlFor="reset-new" className={LABEL}>{copy.auth.newPassword}</label>
            <div className="relative">
              <input id="reset-new" type={type} className={`${INPUT} pr-12`} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? copy.auth.hidePassword : copy.auth.showPassword}
                className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted">
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <PasswordRules password={next} />
          </div>
          <div className="mb-4">
            <label htmlFor="reset-confirm" className={LABEL}>{copy.auth.confirmPassword}</label>
            <input id="reset-confirm" type={type} className={INPUT} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </div>
          {error && <p role="alert" className="mb-3 rounded-sm bg-attention/10 p-3 text-small text-attention">{error}</p>}
          <Button type="submit" block disabled={!canSubmit} icon={busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : undefined}>
            {copy.auth.setPassword}
          </Button>
          <Button variant="text" block className="mt-1" onClick={() => void cancelRecovery()}>{copy.auth.cancelReset}</Button>
        </form>
      </div>
    </main>
  );
}

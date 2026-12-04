import { useState, type FormEvent } from 'react';
import { Check, Eye, EyeOff, Loader2, Sprout } from 'lucide-react';
import { copy } from '@/copy';
import { supabase, rememberMeDefault, setRememberMe } from '@/lib/supabase';
import { passwordChecks, passwordProblem } from '@/lib/passwordRules';
import { logKind } from '@/lib/safeLog';
import { Button } from '@/ui/Button';

const INPUT = 'h-12 w-full rounded-sm border border-leaf-700/25 bg-paper px-3.5 text-body text-ink placeholder:text-muted/70';
const LABEL = 'mb-1.5 block text-small font-semibold text-leaf-900';

type Failure = 'wrong' | 'exists' | 'offline' | 'other';
// Asked to sign up with an email that already has an account, the answer is the same as for a new one:
// the screen never says whether an email has an account.

function failureOf(error: { code?: string; status?: number; message?: string; name?: string }): Failure {
  if (error.code === 'invalid_credentials') return 'wrong';
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return 'exists';
  if (error.name === 'AuthRetryableFetchError' || error.status === 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'offline';
  return 'other';
}

export function PasswordRules({ password, testId = 'pw-rules' }: { password: string; testId?: string }) {
  return (
    <div className="mt-2.5">
      <p className="text-caption font-semibold text-muted">{copy.auth.rulesLabel}</p>
      <ul data-testid={testId} className="mt-1.5 space-y-1.5 text-caption font-medium">
        {passwordChecks(password).map(({ rule, ok }) => (
          <li key={rule} data-ok={ok ? 'true' : 'false'} className={`flex items-center gap-2 ${ok ? 'text-leaf-700' : 'text-muted'}`}>
            <span className={`grid h-4 w-4 place-items-center rounded-full border ${ok ? 'border-leaf-600 bg-leaf-100' : 'border-muted/50'}`} aria-hidden="true">
              {ok && <Check size={10} strokeWidth={3} />}
            </span>
            {copy.auth.rule[rule]}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SignIn({ linkProblem = false }: { linkProblem?: boolean }) {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(rememberMeDefault);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [linkDismissed, setLinkDismissed] = useState(false);
  const showLinkProblem = linkProblem && !linkDismissed;
  const signUp = mode === 'up';

  const canSubmit = !busy && email.trim() !== '' && password !== '' && (!signUp || (name.trim() !== '' && passwordProblem(password) === null));

  const message = (f: Failure): string => {
    if (f === 'wrong') return copy.auth.wrongPassword;
    if (f === 'offline') return copy.auth.needsNetwork;
    return signUp ? copy.auth.signUpProblem : copy.auth.problem;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true); setError(null); setNotice(null);
    setRememberMe(remember);
    try {
      if (signUp) {
        const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { display_name: name.trim() } } });
        const failure = err ? failureOf(err) : null;
        if (failure === 'exists') setNotice(copy.auth.checkEmail);
        else if (err && failure) { setError(message(failure)); logKind('sign-up', err); }
        else if (!data.session) setNotice(copy.auth.checkEmail);
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) { setError(message(failureOf(err))); if (failureOf(err) !== 'wrong') logKind('sign-in', err); }
      }
    } catch (err) {
      logKind(signUp ? 'sign-up' : 'sign-in', err);
      setError(message('offline'));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError(null); setNotice(null);
    if (email.trim() === '') { setError(copy.auth.forgotNeedsEmail); return; }
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
      if (err && failureOf(err) === 'offline') setError(copy.auth.needsNetwork);
      else { setNotice(copy.auth.forgotSent); setLinkDismissed(true); } // the same answer whether or not the email has an account
    } catch (err) {
      logKind('password reset', err);
      setError(copy.auth.needsNetwork);
    }
  };

  const switchMode = () => { setMode(signUp ? 'in' : 'up'); setError(null); setNotice(null); };

  return (
    <main
      className="flex min-h-dvh flex-col items-center bg-cream px-5"
      style={{ paddingTop: 'calc(32px + env(safe-area-inset-top))', paddingBottom: 'calc(32px + env(safe-area-inset-bottom))', paddingLeft: 'max(20px, env(safe-area-inset-left))', paddingRight: 'max(20px, env(safe-area-inset-right))' }}
    >
      <div className="w-full max-w-[440px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-leaf-700 text-paper" aria-hidden="true"><Sprout size={28} /></span>
          <p className="text-small font-semibold text-earth">{copy.app.name}</p>
          <h1 className="font-display text-title font-medium text-leaf-900">{signUp ? copy.auth.signUpTitle : copy.auth.signInTitle}</h1>
          <p className="mt-1 text-small text-muted">{copy.auth.tagline}</p>
        </div>

        <form onSubmit={(e) => void submit(e)} className="rounded-lg bg-paper p-5 shadow-[0_1px_2px_rgba(40,52,36,.06),0_6px_18px_-8px_rgba(40,52,36,.16)]" noValidate>
          {signUp && (
            <div className="mb-4">
              <label htmlFor="name" className={LABEL}>{copy.auth.displayName}</label>
              <input id="name" className={INPUT} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={60} />
            </div>
          )}
          <div className="mb-4">
            <label htmlFor="email" className={LABEL}>{copy.auth.email}</label>
            <input id="email" type="email" inputMode="email" className={INPUT} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" />
          </div>
          <div className="mb-2">
            <label htmlFor="password" className={LABEL}>{copy.auth.password}</label>
            <div className="relative">
              <input
                id="password" type={show ? 'text' : 'password'} className={`${INPUT} pr-12`} value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete={signUp ? 'new-password' : 'current-password'}
                aria-describedby={signUp ? 'pw-rules-box' : undefined}
              />
              <button
                type="button" onClick={() => setShow(!show)} aria-label={show ? copy.auth.hidePassword : copy.auth.showPassword}
                className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted"
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {signUp && <div id="pw-rules-box"><PasswordRules password={password} /></div>}
          </div>

          <label className="my-3 flex min-h-11 items-center gap-3 text-small text-ink">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 accent-leaf-700" />
            {copy.auth.rememberMe}
          </label>

          {showLinkProblem && !error && (
            <div role="alert" className="mb-3 rounded-sm bg-attention/10 p-3 text-small text-attention">
              <p>{copy.auth.linkExpired}</p>
              <Button variant="text" className="mt-1" onClick={() => void forgot()}>{copy.auth.sendNewLink}</Button>
            </div>
          )}
          {error && <p role="alert" className="mb-3 rounded-sm bg-attention/10 p-3 text-small text-attention">{error}</p>}
          {notice && <p role="status" className="mb-3 rounded-sm bg-leaf-50 p-3 text-small text-leaf-800">{notice}</p>}

          <Button type="submit" block disabled={!canSubmit} icon={busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : undefined}>
            {signUp ? copy.auth.createAccount : copy.auth.signIn}
          </Button>
          {!signUp && <Button variant="text" block className="mt-1" onClick={() => void forgot()}>{copy.auth.forgot}</Button>}
        </form>

        <Button variant="text" block className="mt-3" onClick={switchMode}>{signUp ? copy.auth.switchToSignIn : copy.auth.switchToSignUp}</Button>
      </div>
    </main>
  );
}

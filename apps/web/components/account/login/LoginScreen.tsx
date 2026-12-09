'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, CircleAlert, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CODE_LENGTH, EMAIL_RE, type SendCodeAnswer, type VerifyAnswer } from '@/lib/account-login';
import { WHATSAPP_HREF } from '@/lib/content';
import { resetAccountMark } from '@/components/account/account-signal';
import { beginLanding, signOutSession, startPreview } from '@/components/account/session';
import { showWelcome } from '@/components/account/welcome/welcome-loader';
import glass from '@/components/glass/glass.module.css';
import { suggestEmail } from './email-fix';
import s from './login.module.css';

/**
 * The customer login page (/account when logged out), docs/account-pages-design "Login page". Phone and desktop run
 * the same four steps: 1 email, 2 code, 3 wrong code, 4 the welcome loader (components/account/welcome).
 * - The Mount Fuji photo (the home hero's Japan slide) fills the page and zooms very slowly; the form sits on the
 *   mountain's dark slopes, below the snow, on every screen (login.module.css places it by the photo's own height).
 * - Email: the box glows on focus; a valid address shows a green tick and fills the button white; before that the
 *   button does nothing. Common misspellings get one "Did you mean …?" line (only a suggestion).
 * - Code: six boxes over ONE real input (so typing moves on by itself, pasting and the phone's code-from-email offer
 *   work: autocomplete one-time-code); the sixth number checks the code by itself, "Verify" is a second way; a wrong
 *   code shakes the boxes, turns them soft red and shows the server's own count of tries left.
 * - Every answer comes from the server (lib/account-login.ts). There is no login system yet, so the server says
 *   "not switched on yet" and the page shows that line.
 *
 * `preview`: /account/login-preview only. Nothing is sent anywhere: "Send code" always goes on, the code 000000 shows
 * the wrong-code step, any other code opens the loader (with "Welcome" and a person: there is no real name). A step
 * bar jumps to each step.
 */

type Driver = { send(email: string): Promise<SendCodeAnswer>; verify(email: string, code: string): Promise<VerifyAnswer> };

const OFFLINE = 'We could not reach AsiaTripKart. Please check your connection and try again.';
const post = async <T,>(url: string, body: object): Promise<T> => {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
    return (await res.json()) as T;
  } catch {
    return { ok: false, error: 'send_failed', message: OFFLINE } as T;
  }
};
const LIVE: Driver = {
  send: (email) => post<SendCodeAnswer>('/api/account/code', { email }),
  verify: (email, code) => post<VerifyAnswer>('/api/account/verify', { email, code }),
};
const PREVIEW: Driver = {
  send: async () => ({ ok: true, resendIn: 30 }),
  verify: async (_e, code) =>
    code === '000000'
      ? { ok: false, error: 'wrong_code', triesLeft: null, message: 'That code is not right.' }
      : { ok: true, firstName: null, initials: null, isNew: true },
};

const FUJI = '/JAPAN1%20ENHANCED.jpg'; // the home hero's Japan slide (lib/content.ts hero_japan_fuji_enhanced)
const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

type Step = 'email' | 'code' | 'done';

export function LoginScreen({ returnTo, preview = false }: { returnTo: string; preview?: boolean }) {
  const router = useRouter();
  const driver = preview ? PREVIEW : LIVE;
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState<{ tries: number | null; n: number } | null>(null);
  const [resend, setResend] = useState<{ at: number; total: number } | null>(null);
  const [now, setNow] = useState(0);
  const [codeFocus, setCodeFocus] = useState(false);
  const [landed, setLanded] = useState(false); // preview only: the loader has finished
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const boxesRef = useRef<HTMLDivElement>(null);
  const wrongN = wrong?.n;

  // A wrong code: the boxes shake once (replayed here, so the input keeps its focus).
  useEffect(() => {
    if (!wrongN || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    boxesRef.current?.animate(
      [{ transform: 'none' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }],
      { duration: 450 },
    );
  }, [wrongN]);

  const valid = EMAIL_RE.test(email.trim());
  const fix = suggestEmail(email);
  const left = resend ? Math.max(0, Math.ceil((resend.at - now) / 1000)) : 0;

  // The login page means signed out: the task bar's Account icon is an outline here (account-signal.ts).
  useEffect(() => {
    resetAccountMark();
    signOutSession(); // and the header shows "Log in" (or nothing, on this page), never an account
  }, []);

  // The "Send again" countdown (the wait is the server's).
  useEffect(() => {
    if (!resend) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [resend]);

  // Phones: while the keyboard is open, keep the field being typed in visible above it.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const keep = () => {
      const el = document.activeElement;
      if (el instanceof HTMLInputElement && el.closest(`.${s.form}`) && vv.height < window.innerHeight * 0.85) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
      }
    };
    vv.addEventListener('resize', keep);
    return () => vv.removeEventListener('resize', keep);
  }, []);

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    const res = await driver.send(email.trim());
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setResend({ at: Date.now() + res.resendIn * 1000, total: res.resendIn });
    setCode('');
    setWrong(null);
    setStep('code');
    requestAnimationFrame(() => codeRef.current?.focus());
  };

  const verify = async (value = code) => {
    if (value.length !== CODE_LENGTH || busy) return;
    setBusy(true);
    setError(null);
    const res = await driver.verify(email.trim(), value);
    setBusy(false);
    if (res.ok) {
      codeRef.current?.blur(); // the keyboard closes and the task bar comes back for the landing
      setStep('done');
      // The header's account button is drawn, hidden, for the initials to land on (desktop).
      if (preview) startPreview({ landing: true });
      else beginLanding(res);
      // The real work behind the loader: the next page is fetched. (TODO(login): also the account's own data.)
      const work = new Promise<void>((done) => {
        if (!preview) router.prefetch(returnTo);
        done();
      });
      void showWelcome(res, work, { onLeave: preview ? undefined : () => router.replace(returnTo) }).then(() => setLanded(true));
      return;
    }
    if (res.error === 'wrong_code') {
      setWrong({ tries: res.triesLeft, n: (wrong?.n ?? 0) + 1 });
      requestAnimationFrame(() => codeRef.current?.select());
      return;
    }
    setError(res.message);
  };

  const onCode = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(next);
    if (wrong) setWrong(null);
    if (next.length === CODE_LENGTH) void verify(next);
  };

  const differentEmail = () => {
    setStep('email');
    setError(null);
    setWrong(null);
    setResend(null);
    requestAnimationFrame(() => emailRef.current?.focus());
  };

  // Preview only: jump to a step.
  const jump = (to: 'email' | 'code' | 'wrong' | 'loader') => {
    resetAccountMark();
    signOutSession();
    setLanded(false);
    setError(null);
    setBusy(false);
    if (to === 'email') return differentEmail();
    setStep('code');
    setResend({ at: Date.now() + 30_000, total: 30 });
    if (to === 'code') {
      setCode('');
      setWrong(null);
      return;
    }
    setCode('000000');
    if (to === 'wrong') {
      setWrong({ tries: null, n: (wrong?.n ?? 0) + 1 });
      return;
    }
    setWrong(null);
    setStep('done');
    startPreview({ landing: true });
    void showWelcome({ firstName: null, initials: null, isNew: true }, Promise.resolve()).then(() => setLanded(true));
  };

  const ring = resend && resend.total > 0 ? left / resend.total : 0;

  return (
    <div className={s.page} data-step={step}>
      <div aria-hidden className={s.photo}>
        <Image src={FUJI} alt="" fill priority quality={80} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" />
      </div>

      {preview && (
        <div className={s.previewBar} role="group" aria-label="Preview steps">
          <span>Preview, not connected</span>
          {(['email', 'code', 'wrong', 'loader'] as const).map((k, i) => (
            <button key={k} type="button" onClick={() => jump(k)}>
              {i + 1} · {k === 'wrong' ? 'Wrong code' : k[0]!.toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      )}

      <div className={s.form}>
        <Image className={s.logo} src="/brand/asiatripkart-horizontal-white.png" alt="AsiaTripKart" width={1600} height={196} priority sizes="(max-width: 767.98px) 236px, 280px" />
        <h1 className={s.label}>My account</h1>

        {step === 'email' && (
          <form className={s.step} onSubmit={sendCode} noValidate>
            <label className={`${s.field} ${glass.field}`}>
              <Mail aria-hidden className={s.fieldIcon} />
              <input
                ref={emailRef}
                type="email"
                name="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                placeholder="Email address"
                aria-label="Email address"
                aria-describedby={fix ? 'login-fix' : undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
              />
              {valid && (
                <span className={s.tick} aria-hidden>
                  <Check strokeWidth={3} />
                </span>
              )}
            </label>
            {fix && (
              <p id="login-fix" className={s.fix}>
                Did you mean{' '}
                <button type="button" className={s.textBtn} onClick={() => { setEmail(fix); emailRef.current?.focus(); }}>
                  {fix}
                </button>
                ?
              </p>
            )}
            {error && (
              <p role="alert" className={`${s.alert} ${glass.alert}`}>
                <CircleAlert aria-hidden />
                {error}
              </p>
            )}
            <button type="submit" className={`${s.btn} ${glass.outline}`} data-ok={valid || undefined} aria-disabled={!valid || busy}>
              Send code <ArrowRight aria-hidden strokeWidth={2.2} />
            </button>
            <p className={`${s.note} ${glass.note}`}>
              <ShieldCheck aria-hidden />
              No password. We email you a 6-number code.
            </p>
            <p className={s.small}>New here? Your first login creates your account.</p>
          </form>
        )}

        {step !== 'email' && (
          <form className={s.step} onSubmit={(e) => { e.preventDefault(); void verify(); }} noValidate>
            {wrong && (
              <p key={wrong.n} role="alert" className={`${s.alert} ${glass.alert}`}>
                <CircleAlert aria-hidden />
                That code is not right.{wrong.tries !== null && ` ${wrong.tries} ${wrong.tries === 1 ? 'try' : 'tries'} left.`}
              </p>
            )}
            {error && (
              <p role="alert" className={`${s.alert} ${glass.alert}`}>
                <CircleAlert aria-hidden />
                {error}
              </p>
            )}
            <h2 className={s.h}>Enter your code</h2>
            <p className={s.p}>
              We sent 6 numbers to <b>{email.trim() || 'your email'}</b>
            </p>
            <div ref={boxesRef} className={s.boxes} data-wrong={wrong ? '' : undefined}>
              <input
                ref={codeRef}
                className={s.codeInput}
                value={code}
                onChange={onCode}
                onFocus={() => setCodeFocus(true)}
                onBlur={() => setCodeFocus(false)}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={CODE_LENGTH}
                enterKeyHint="done"
                aria-label="6-number code"
                aria-invalid={wrong ? true : undefined}
              />
              {Array.from({ length: CODE_LENGTH }, (_, i) => (
                <span key={i} aria-hidden className={`${s.box} ${glass.field}`} data-cur={(codeFocus && i === Math.min(code.length, CODE_LENGTH - 1)) || undefined}>
                  {code[i]}
                </span>
              ))}
            </div>
            <button type="submit" className={`${s.btn} ${glass.outline}`} data-ok={code.length === CODE_LENGTH || undefined} aria-disabled={code.length !== CODE_LENGTH || busy}>
              Verify
            </button>
            <p className={s.small}>
              {left > 0 ? (
                <span className={s.wait}>
                  <svg aria-hidden viewBox="0 0 16 16" className={s.waitRing}>
                    <circle cx="8" cy="8" r="6" className={s.waitTrack} />
                    <circle cx="8" cy="8" r="6" className={s.waitArc} style={{ strokeDashoffset: 37.7 * (1 - ring) }} />
                  </svg>
                  Send again in {mmss(left)}
                </span>
              ) : (
                <button type="button" className={s.textBtn} onClick={() => void sendCode()}>
                  Send again
                </button>
              )}
              {' · '}
              <button type="button" className={s.textBtn} onClick={differentEmail}>
                Use a different email
              </button>
            </p>
          </form>
        )}
      </div>

      {preview && landed && step === 'done' && (
        <p className={`${s.done} ${glass.note}`}>
          <Check aria-hidden />
          Logged in (preview). The real site opens the page you came from.{' '}
          <button type="button" className={s.textBtn} onClick={() => jump('email')}>
            Start again
          </button>
        </p>
      )}

      <a className={`${s.help} ${glass.caption}`} href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
        <MessageCircle aria-hidden />
        Trouble logging in? Help on WhatsApp
      </a>
    </div>
  );
}

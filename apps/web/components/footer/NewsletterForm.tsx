'use client';

import { useState } from 'react';
import s from './footer.module.css';

type State = { kind: 'idle' | 'sending' | 'done' } | { kind: 'error'; message: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm() {
  const [state, setState] = useState<State>({ kind: 'idle' });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get('email') ?? '').trim();
    if (!EMAIL.test(email)) {
      setState({ kind: 'error', message: 'Please enter a valid email address.' });
      form.querySelector('input')?.focus();
      return;
    }
    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, company: String(data.get('company') ?? ''), source: 'footer' }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState({ kind: 'done' });
      form.reset();
    } catch {
      setState({ kind: 'error', message: 'Something went wrong. Please try again.' });
    }
  }

  const error = state.kind === 'error';
  return (
    <>
      <form className={s.news} onSubmit={submit} noValidate>
        <label htmlFor="footer-email" className="sr-only">Email address</label>
        <input
          id="footer-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="Your email address" required
          aria-invalid={error || undefined} aria-describedby="footer-email-msg" onChange={() => error && setState({ kind: 'idle' })}
        />
        {/* honeypot */}
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className={s.hp} />
        <button type="submit" disabled={state.kind === 'sending'}>{state.kind === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
      </form>
      <p id="footer-email-msg" className={`${s.fine} ${error ? s.err : ''}`} role="status" aria-live="polite">
        {state.kind === 'done' ? (
          <><span className={s.ok}>✓ Subscribed.</span> Check your inbox to confirm.</>
        ) : error ? (
          state.message
        ) : (
          'One email a fortnight. Unsubscribe anytime.'
        )}
      </p>
    </>
  );
}

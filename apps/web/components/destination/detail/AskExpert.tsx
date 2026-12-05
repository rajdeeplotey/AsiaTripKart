'use client';

import { CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { checkContact, sendLead } from '@/lib/enquiry';
import { durationLabel, TIER_LABEL, tiersOf } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { ContactFields, EMPTY_CONTACT, type Contact } from '../ui/ContactFields';
import { Dialog } from '../ui/Dialog';
import { useDetail } from './DetailState';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

/** Does a point have page content a floating button must not cover: a control, or an element holding text? */
function contentAt(x: number, y: number, self: Element) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (el === self || self.contains(el)) continue;
    // The bars and the tab bar below are not content to avoid (the button sits above them).
    if (el.closest('[data-noprint], nav[aria-label="Primary"]') && getComputedStyle(el.closest('[data-noprint], nav[aria-label="Primary"]')!).position === 'fixed') return false;
    if (el.closest('button, a, input, select, textarea, label, [role="button"], [role="tab"]')) return true;
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0);
  }
  return false;
}

/**
 * Below 1024px the round button sits 12px above the bars (detail.module.css) and steps aside (fades out, no taps)
 * whenever a button, link, field or text is under it, coming back once the spot is clear (prompt M5).
 */
function useStepAside(ref: React.RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const small = window.matchMedia('(max-width: 1023.98px)');
    let raf = 0;
    const check = () => {
      raf = 0;
      if (!small.matches) { delete el.dataset.aside; return; }
      const r = el.getBoundingClientRect();
      const pts: [number, number][] = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4]];
      const covered = pts.some(([x, y]) => contentAt(x, y, el));
      if (covered) el.dataset.aside = '';
      else delete el.dataset.aside;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    const mo = new MutationObserver(on);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'aria-expanded'] });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); mo.disconnect(); };
  }, [ref]);
}

/** Floating "Ask an expert" pill → "Have questions about this package?" form, pre-filled with the package and its chips. */
export function AskExpert() {
  const { pkg, tier } = useDetail();
  const { config } = useDest();
  const id = useId();
  const chips = [durationLabel(pkg), pkg.tripType, tiersOf(pkg).length ? TIER_LABEL[tier] : undefined].filter((x): x is string => !!x);
  const [open, setOpen] = useState(false);
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  useStepAside(btn);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkContact(c, true);
    if (message.trim().length < 5) err.message = 'Tell us what you’d like to know';
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await sendLead({ kind: 'question', source: 'package-ask-expert', packageSlug: pkg.slug, name: c.name, countryCode: c.countryCode, mobile: c.mobile, email: c.email, consent: c.consent, company: c.company, message: `[${pkg.title} · ${chips.join(' · ')}] ${message}` });
    setBusy(false);
    if (!res.ok) { setErrors(res.errors); return; }
    setRef(res.ref);
    track('callback_submit', { source: 'package-ask-expert', package: pkg.slug });
  };

  return (
    <>
      <button ref={btn} type="button" className={s.ask} onClick={() => setOpen(true)}>
        <MessageCircleQuestion aria-hidden size={19} /> <span>Ask an expert</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Have questions about this package?" variant="sheet" size="md">
        <p className={s.askPkg}><strong>{pkg.title}</strong></p>
        <ul className={s.askChips}>{chips.map((x) => <li key={x} className={`${u.pill} ${u.pillGreen}`}>{x}</li>)}</ul>
        {ref ? (
          <p className={s.pcDone} role="status"><CheckCircle2 aria-hidden size={20} /> {`Thanks! A ${config.name} expert will reply soon. Reference`} <strong>{ref}</strong></p>
        ) : (
          <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 12, marginTop: 14 }}>
            <div className={u.field}>
              <label className={u.label} htmlFor={`${id}-msg`}>Your question</label>
              <textarea id={`${id}-msg`} className={u.input} style={{ minHeight: 96, padding: 12 }} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={config.askExample} aria-invalid={errors.message ? true : undefined} data-autofocus />
              {errors.message && <p className={u.error} role="alert">{errors.message}</p>}
            </div>
            <ContactFields value={c} onChange={setC} errors={errors} compact />
            {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
            <button type="submit" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} disabled={busy}>{busy ? 'Sending…' : 'Send my question'}</button>
          </form>
        )}
      </Dialog>
    </>
  );
}

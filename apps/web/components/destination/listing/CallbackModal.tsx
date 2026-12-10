'use client';

import PhotoImage from '@/components/ui/PhotoImage';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { checkContact, sendLead } from '@/lib/enquiry';
import { useDest } from '../DestinationContext';
import { ContactFields, EMPTY_CONTACT, type Contact } from '../ui/ContactFields';
import { Dialog } from '../ui/Dialog';
import u from '../ui/ui.module.css';
import s from './listing.module.css';

/** The same delay on every screen (prompt M4: phones waited 60s before). */
const DELAY_MS = 45_000;
/** While another dialog or sheet is open, look again this often. */
const RETRY_MS = 2_000;

/**
 * Timed callback offer: once per visit (session), only after 45s on the page AND 50% scrolled, and never on top of
 * another open dialog or sheet (it waits until that closes). Closing it (Esc, overlay, ×, or the phone's back gesture)
 * or sending it is remembered in sessionStorage. Below 700px it is a small centred form (listing.module.css .cbPanel),
 * fading and growing in over a light dim (ui.module.css .dialogSoft), like the desktop's centred dialog.
 */
export function CallbackModal() {
  const [open, setOpen] = useState(false);
  const [c, setC] = useState<Contact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const { config, img } = useDest();
  const photo = img(config.callbackImage);
  const KEY = config.analytics.callbackKey;
  const page = config.analytics.page;
  // The back gesture closes it: opening adds one history entry (the same address, Next's own state kept), which a
  // close by ×, overlay or Esc takes back off.
  const pushed = useRef(false);
  useEffect(() => {
    if (!open) return;
    window.history.pushState({ ...(window.history.state ?? {}), cbModal: true }, '');
    pushed.current = true;
    const onPop = () => { pushed.current = false; setOpen(false); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open]);
  const close = () => {
    setOpen(false);
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    }
  };

  useEffect(() => {
    try { if (sessionStorage.getItem(KEY)) return; } catch { return; }
    let timeUp = false, scrolled = false, done = false, retry = 0;
    const maybe = () => {
      if (done || !timeUp || !scrolled) return;
      // Another dialog or sheet is open (filters, quote form, …): wait until it has closed.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        window.clearTimeout(retry);
        retry = window.setTimeout(maybe, RETRY_MS);
        return;
      }
      done = true;
      setOpen(true);
      try { sessionStorage.setItem(KEY, 'shown'); } catch { /* ignore */ }
      track('callback_modal_shown', { page });
    };
    const t = window.setTimeout(() => { timeUp = true; maybe(); }, DELAY_MS);
    // Scroll depth via an observer on a marker halfway down the page (no scroll listener).
    // A band, not a 1px line: a fast flick on a phone moves the page further than 1px per frame and could jump over it.
    const marker = document.createElement('div');
    marker.style.cssText = 'position:absolute;left:0;width:1px;pointer-events:none;';
    marker.style.top = `${Math.round(document.documentElement.scrollHeight * 0.5)}px`;
    marker.style.height = `${Math.round(document.documentElement.scrollHeight * 0.25)}px`;
    document.body.appendChild(marker);
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting || (e && e.boundingClientRect.top < 0)) { scrolled = true; maybe(); } });
    io.observe(marker);
    return () => { window.clearTimeout(t); window.clearTimeout(retry); io.disconnect(); marker.remove(); };
  }, [KEY, page]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkContact(c, true);
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await sendLead({ kind: 'callback', source: 'listing-timed-modal', name: c.name, countryCode: c.countryCode, mobile: c.mobile, email: c.email, consent: c.consent, company: c.company });
    setBusy(false);
    if (!res.ok) { setErrors(res.errors); return; }
    setRef(res.ref);
    track('callback_submit', { source: 'listing-timed-modal' });
  };

  return (
    <Dialog open={open} onClose={close} title={`Talk to a ${config.name} specialist`} hideTitle size="lg" variant="center" className={s.cbPanel} rootClassName={u.dialogSoft}>
      <div className={s.cbGrid}>
        <div className={`${s.cbPhoto} ${u.photo}`} data-photo-box>
          <PhotoImage src={photo.src} alt={photo.alt} fill sizes="(min-width: 700px) 380px, 0px" />
        </div>
        <div className={s.cbForm}>
          <p className={u.kicker}>Free callback</p>
          <p className={s.cbTitle} aria-hidden>Planning <em>{config.name}</em>?</p>
          <p className={u.muted}>Leave your number and a specialist will call you between {config.enquiryHours.from} and {config.enquiryHours.to} {config.enquiryHours.tz}, no obligation.</p>
          {ref ? (
            <p className={s.leadDone} role="status" style={{ color: 'var(--success-text)' }}><CheckCircle2 aria-hidden size={22} /> Thanks! Reference <strong>{ref}</strong></p>
          ) : (
            <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 12, marginTop: 14 }}>
              <ContactFields value={c} onChange={setC} errors={errors} compact />
              {errors.form && <p className={u.error} role="alert">{errors.form}</p>}
              <button type="submit" className={`${u.btn} ${u.btnPrimary} ${u.btnBlock}`} disabled={busy}>{busy ? 'Sending…' : 'Get a callback'}</button>
            </form>
          )}
        </div>
      </div>
    </Dialog>
  );
}

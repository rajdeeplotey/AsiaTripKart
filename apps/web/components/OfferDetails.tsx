'use client';

import Image from '@/components/ui/Image';
import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Offer } from '@/data/offers';
import { formatOfferDate } from '@/lib/offer-terms';

const SHEET_MQ = '(max-width: 699px)';
const PHONE_MQ = '(max-width: 1023.98px)';
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
/** The sheet's one movement (mobile M2): opening, closing, the X and the settle-back all use it. Transform only. */
const SHEET_MS = 320;
const SHEET_EASE = 'cubic-bezier(.32, .72, 0, 1)';
/** Release: past a quarter of the sheet's height, or a downward flick faster than this, closes it. */
const FLICK_PX_PER_MS = 0.6;

type Props = {
  offer: Offer | null;
  titleId: string;
  /** The big value, already split for the theme (₹ accent, kids sticker). */
  big: ReactNode;
  /** "Ends in X days" label when the offer ends soon. */
  endsLabel: string | null;
  hasImage: boolean;
  /** Phones and tablets: the exact photo file the card shows (its currentSrc), already loaded, so the popup has it from
   *  its first frame. Desktop keeps its own image. */
  photoSrc?: string | null;
  onCopy: (code: string) => void;
  onClose: () => void;
};

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** How far down the sheet is drawn right now (its current transform, mid-animation included). */
const offsetOf = (el: HTMLElement) => {
  const t = getComputedStyle(el).transform;
  return t && t !== 'none' ? new DOMMatrixReadOnly(t).m42 : 0;
};

/**
 * Offer details: a bottom sheet on phones, a centred modal on larger screens (unchanged there). Kept mounted and
 * [hidden] (display: none) when closed, so it never blocks the page.
 *
 * The phone sheet (mobile M2): opens and closes with the same slide (transform only, 320ms, one easing), the dim
 * background fading in step. While a finger drags it down it follows the finger exactly: no animation runs against it,
 * and the page behind neither scrolls nor bounces. On release, past a quarter of its height or a fast downward flick
 * closes it smoothly; otherwise it settles back. The X, the backdrop and Esc close it with the same downward slide;
 * the offer (and its photo) stay mounted until that slide has finished, and only then is onClose called.
 */
export function OfferDetails({ offer, titleId, big, endsLabel, hasImage, photoSrc, onCopy, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const sheet = useRef(false); // this opening is a phone sheet (decided when it opens)
  const closing = useRef(false);
  const anims = useRef<Animation[]>([]);
  const open = !!offer;

  const stopAnims = () => {
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
  };

  /** Move the sheet (and the dim) from where it is now to `to` px down (0: fully open), then run `done`. */
  const slide = useCallback((from: number, to: number, ms: number, done?: () => void) => {
    const p = panel.current, b = backdrop.current;
    if (!p || !b) return;
    stopAnims();
    const h = p.offsetHeight || 1;
    const fade = (y: number) => String(Math.max(0, Math.min(1, 1 - y / h)));
    const timing = { duration: ms, easing: SHEET_EASE, fill: 'forwards' } as const;
    const a1 = p.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], timing);
    const a2 = b.animate([{ opacity: fade(from) }, { opacity: fade(to) }], timing);
    anims.current = [a1, a2];
    void a1.finished.then(() => {
      // Hold the end state inline, then let the animations go (so nothing keeps running or fights a later drag).
      p.style.transform = to ? `translateY(${to}px)` : '';
      b.style.opacity = to ? fade(to) : '';
      if (anims.current.includes(a1)) stopAnims();
      done?.();
    }, () => {});
  }, []);

  /** Close: on a phone sheet, the same slide down first; elsewhere at once, as before. */
  const requestClose = useCallback(() => {
    if (closing.current) return;
    const p = panel.current;
    if (!sheet.current || !p) {
      onClose();
      return;
    }
    closing.current = true;
    if (reduced()) {
      stopAnims();
      const a = p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
      backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
      void a.finished.then(onClose, onClose);
      return;
    }
    const now = offsetOf(p);
    const h = p.offsetHeight;
    slide(now, h, Math.max(160, SHEET_MS * (1 - now / h)), onClose);
  }, [onClose, slide]);

  // Opening: decided as a phone sheet or not; the sheet starts off screen (before its first paint) and slides up once
  // the photo is decoded (it is the card's own, already loaded file, so this is at once), the dim fading in with it.
  useLayoutEffect(() => {
    if (!open) return;
    closing.current = false;
    sheet.current = window.matchMedia(SHEET_MQ).matches;
    const p = panel.current, b = backdrop.current;
    if (!sheet.current || !p || !b) return;
    if (reduced()) {
      p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      return;
    }
    p.style.transform = 'translateY(100%)';
    b.style.opacity = '0';
    let live = true;
    const ready = photo.current ? photo.current.decode().catch(() => {}) : Promise.resolve();
    void Promise.race([ready, new Promise((r) => setTimeout(r, 120))]).then(() => {
      if (!live) return;
      p.style.transform = '';
      b.style.opacity = '';
      slide(p.offsetHeight, 0, SHEET_MS);
    });
    return () => {
      live = false;
    };
    // Runs once per opening (a different offer is a new opening).
  }, [open, offer?.id, slide]);

  // Closed: no animation or inline style is left behind for the next opening.
  useEffect(() => {
    if (open) return;
    stopAnims();
    if (panel.current) panel.current.style.transform = '';
    if (backdrop.current) backdrop.current.style.opacity = '';
  }, [open]);

  // Focus moves in on open; Esc closes; the page behind can't scroll.
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => closeBtn.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        requestClose();
      }
    };
    document.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth; // keep the layout from shifting when the scrollbar goes
    const prev = { overflow: html.style.overflow, paddingRight: document.body.style.paddingRight };
    html.style.overflow = 'hidden';
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prev.overflow;
      document.body.style.paddingRight = prev.paddingRight;
    };
  }, [open, requestClose]);

  // Phones: drag the sheet down (from anywhere while its content is scrolled to the top) to close it. Native listeners,
  // the move one not passive, so a drag can stop the browser from scrolling or bouncing the page; the sheet is moved
  // directly (no React render per move). Touches on the dim background never scroll the page either.
  useEffect(() => {
    const r = root.current;
    if (!open || !r) return;
    let start: { y: number; at: number } | null = null;
    let dragging = false;
    let offset = 0;
    let samples: { y: number; t: number }[] = [];
    const onStart = (e: TouchEvent) => {
      const p = panel.current, t = e.touches[0];
      if (!sheet.current || closing.current || !p || !t || e.touches.length > 1 || !p.contains(e.target as Node)) {
        start = null;
        return;
      }
      start = { y: t.clientY, at: p.scrollTop };
      dragging = false;
      samples = [{ y: t.clientY, t: e.timeStamp }];
    };
    const onMove = (e: TouchEvent) => {
      const p = panel.current, b = backdrop.current, t = e.touches[0];
      if (!p || !t) return;
      if (!p.contains(e.target as Node)) {
        e.preventDefault(); // the dim background: no page scroll, no bounce
        return;
      }
      if (!start) return;
      const dy = t.clientY - start.y;
      if (!dragging) {
        // A drag starts with a downward move while the content is at its top; otherwise the content scrolls.
        if (dy <= 4 || start.at > 0 || p.scrollTop > 0) return;
        dragging = true;
        // Take over from any opening or settling slide, from exactly where the sheet is.
        const now = offsetOf(p);
        stopAnims();
        start.y -= now; // keep the finger's own origin: the sheet sits exactly under it from the first move
      }
      e.preventDefault();
      offset = Math.max(0, t.clientY - start.y);
      p.style.transform = `translateY(${offset}px)`;
      if (b) b.style.opacity = String(Math.max(0, 1 - offset / (p.offsetHeight || 1)));
      samples.push({ y: t.clientY, t: e.timeStamp });
      if (samples.length > 6) samples.shift();
    };
    const onEnd = () => {
      const p = panel.current;
      if (!dragging || !p) {
        start = null;
        return;
      }
      dragging = false;
      start = null;
      // The speed of the last 150ms of the drag (a flick), not of the whole drag.
      const last = samples[samples.length - 1];
      const first = last && samples.find((s) => last.t - s.t <= 150);
      const v = first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
      const h = p.offsetHeight;
      if (offset > h / 4 || v > FLICK_PX_PER_MS) {
        closing.current = true;
        // A flick keeps at least its own speed on the way out.
        const rest = h - offset;
        const ms = Math.max(140, Math.min(SHEET_MS * (rest / h), v > 0 ? rest / v : Infinity));
        slide(offset, h, ms, onClose);
      } else {
        slide(offset, 0, Math.max(180, SHEET_MS * (offset / h) * 1.4));
      }
    };
    r.addEventListener('touchstart', onStart, { passive: true });
    r.addEventListener('touchmove', onMove, { passive: false });
    r.addEventListener('touchend', onEnd, { passive: true });
    r.addEventListener('touchcancel', onEnd, { passive: true });
    return () => {
      r.removeEventListener('touchstart', onStart);
      r.removeEventListener('touchmove', onMove);
      r.removeEventListener('touchend', onEnd);
      r.removeEventListener('touchcancel', onEnd);
    };
  }, [open, onClose, slide]);

  // Tab and Shift+Tab cycle inside the popup.
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0], last = items[items.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const o = offer;
  const bank = o?.theme === 'bank';
  // Below 1024px the card's own photo file (already loaded) is drawn; desktop keeps its own image as before.
  const usePhoneFile = !!photoSrc && typeof window !== 'undefined' && window.matchMedia(PHONE_MQ).matches;
  return (
    <div ref={root} className={`otp-od${o ? ` otp--${o.theme}` : ''}`} hidden={!o}>
      <div ref={backdrop} className="otp-od__backdrop" onClick={requestClose} aria-hidden />
      {o && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="otp-od__panel"
          onKeyDown={trapTab}
        >
          <div className="otp-od__head">
            {hasImage && o.image && (usePhoneFile ? (
              // eslint-disable-next-line @next/next/no-img-element -- the card's own, already loaded next/image file
              <img
                ref={photo}
                src={photoSrc!}
                alt=""
                decoding="sync"
                className="otp-od__photo"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectPosition: o.imageFocus ?? 'center' }}
              />
            ) : (
              <Image src={o.image} alt="" fill sizes="480px" className="otp-od__photo" style={{ objectPosition: o.imageFocus ?? 'center' }} />
            ))}
            <span className="otp-od__grab" aria-hidden />
            <button ref={closeBtn} type="button" className="otp-od__close" aria-label="Close offer details" onClick={requestClose}>
              ×
            </button>
            <p className="otp-od__pre">
              {o.pre}
              {endsLabel && <span className="otp-timer otp-timer--inline">{endsLabel}</span>}
            </p>
            <p className={bank ? 'otp-od__big otp-card__big' : 'otp-od__big otp-big'}>{big}</p>
            <h3 id={titleId} className="otp-od__title">{o.headline}</h3>
          </div>

          <div className="otp-od__body">
            <ul className="otp-od__points">
              {o.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <dl className="otp-od__facts">
              <div>
                <dt>Valid till</dt>
                <dd>{formatOfferDate(o.validTill, true)}</dd>
              </div>
              <div>
                <dt>How to use</dt>
                <dd>{o.howToUse}</dd>
              </div>
            </dl>
            {o.code && (
              <div className="otp-od__code">
                <div>
                  <span className="otp-od__code-label">Your code</span>
                  <span className="otp-od__code-value">{o.code}</span>
                </div>
                <button type="button" className="otp-od__copy" onClick={() => onCopy(o.code!)}>
                  Copy code
                </button>
              </div>
            )}
            <p className="otp-od__fine">
              {o.fine} · <a href={o.termsUrl}>Full terms</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

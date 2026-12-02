'use client';

import Image from '@/components/ui/Image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Offer } from '@/data/offers';
import { formatOfferDate } from '@/lib/offer-terms';

const SHEET_MQ = '(max-width: 699px)';
const SWIPE_CLOSE_PX = 90;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Props = {
  offer: Offer | null;
  titleId: string;
  /** The big value, already split for the theme (₹ accent, kids sticker). */
  big: ReactNode;
  /** "Ends in X days" label when the offer ends soon. */
  endsLabel: string | null;
  hasImage: boolean;
  onCopy: (code: string) => void;
  onClose: () => void;
};

/**
 * Offer details: a bottom sheet on phones, a centred modal on larger screens. Kept mounted and [hidden] (display: none)
 * when closed, so it never blocks the page. Closes on ×, backdrop, Esc, or (phones) dragging the sheet down 90px.
 */
export function OfferDetails({ offer, titleId, big, endsLabel, hasImage, onCopy, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<{ y: number } | null>(null);
  const open = !!offer;

  // Focus moves in on open; Esc closes; the page behind can't scroll.
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => closeBtn.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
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
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setDrag(0);
  }, [open]);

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

  // Phones: drag the sheet down from its top (or while its content is scrolled to the top) to close it.
  const touch = {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      const el = panel.current;
      dragStart.current = t && el && window.matchMedia(SHEET_MQ).matches && el.scrollTop <= 0 ? { y: t.clientY } : null;
    },
    onTouchMove: (e: React.TouchEvent) => {
      const t = e.touches[0];
      if (dragStart.current && t) setDrag(Math.max(0, t.clientY - dragStart.current.y));
    },
    onTouchEnd: () => {
      if (dragStart.current && drag > SWIPE_CLOSE_PX) onClose();
      else setDrag(0);
      dragStart.current = null;
    },
  };

  const o = offer;
  const bank = o?.theme === 'bank';
  return (
    <div className={`otp-od${o ? ` otp--${o.theme}` : ''}`} hidden={!o}>
      <div className="otp-od__backdrop" onClick={onClose} aria-hidden />
      {o && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`otp-od__panel${drag ? ' is-dragging' : ''}`}
          style={drag ? { transform: `translateY(${drag}px)` } : undefined}
          onKeyDown={trapTab}
          {...touch}
        >
          <div className="otp-od__head">
            {hasImage && o.image && (
              <Image src={o.image} alt="" fill sizes="480px" className="otp-od__photo" style={{ objectPosition: o.imageFocus ?? 'center' }} />
            )}
            <span className="otp-od__grab" aria-hidden />
            <button ref={closeBtn} type="button" className="otp-od__close" aria-label="Close offer details" onClick={onClose}>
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

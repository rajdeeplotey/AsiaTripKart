'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { Barlow_Condensed } from 'next/font/google';
import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';
import { DEAL_ENDS_AT } from '@/lib/content';
import { ease, lerp, pinProgress, pinScrollTop, playfairItalic, seg, useReducedMotion, useScrub } from './scroll-motion';
import s from './winter-sale.module.css';

// The sale's condensed type, for this section alone (the layout's copy is shared with other sections).
const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--ws-condensed', display: 'swap' });

// Pexels 1450353 (credits in public/images/home/CREDITS.md).
const PHOTO = {
  src: '/images/home/winter-sale-lagoon.webp',
  alt: 'Palm fronds over a white-sand beach and a turquoise lagoon with moored boats',
};

const UNITS = ['Days', 'Hrs', 'Min', 'Sec'] as const;
type Left = Record<(typeof UNITS)[number], number>;

function split(ms: number): Left {
  return {
    Days: Math.floor(ms / 86_400_000),
    Hrs: Math.floor(ms / 3_600_000) % 24,
    Min: Math.floor(ms / 60_000) % 60,
    Sec: Math.floor(ms / 1000) % 60,
  };
}

/**
 * Time left until `to`, counted on the client only (the server can't know the visitor's clock): "--" until mounted,
 * then ticking every second. Once the date has passed the boxes are removed, never shown as 00.
 */
function SaleCountdown({ to }: { to: string }) {
  const end = new Date(to).getTime();
  const [left, setLeft] = useState<Left | null>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (Number.isNaN(end)) return;
    const tick = () => {
      const ms = end - Date.now();
      if (ms <= 0) {
        setOver(true);
        return false;
      }
      setLeft(split(ms));
      return true;
    };
    if (!tick()) return;
    const t = window.setInterval(() => {
      if (!tick()) window.clearInterval(t);
    }, 1000);
    return () => window.clearInterval(t);
  }, [end]);

  if (over || Number.isNaN(end)) return null;
  return (
    <div className={s.timer} role="timer" aria-label="Time left in this offer">
      {UNITS.map((k) => (
        <div key={k} className={s.unit}>
          <span className={s.digits}>{left ? String(left[k]).padStart(2, '0') : '--'}</span>
          <span className={s.unitLabel}>{k}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * 6 · Winter Sale. A small arch-shaped window onto a beach sits between the words "Winter" and "Sale"; scrolling grows
 * it until the photo fills the screen, then the offer lands on top. The section is tall and its stage sticks to the
 * top of the screen while it plays. Reduced motion (and no JavaScript): the window is open, the offer shown, no pin.
 */
export function WinterSale() {
  const pinRef = useRef<HTMLElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const phRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const winterRef = useRef<HTMLSpanElement>(null);
  const saleRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  // Stage size, the bands covered by the fixed header (and the phone tab bar), and the window's size at rest.
  const dims = useRef({ w: 0, h: 0, top: 0, bottom: 0, aw: 0, ah: 0 });

  const measure = useCallback(() => {
    const st = stickRef.current;
    if (!st) return;
    const cs = getComputedStyle(st);
    const top = parseFloat(cs.paddingTop) || 0;
    const bottom = parseFloat(cs.paddingBottom) || 0;
    const w = st.clientWidth;
    const h = st.clientHeight;
    const aw = Math.min(300, w * 0.56);
    const ah = Math.min(aw * 1.5, Math.max(0, h - top - bottom) * 0.62);
    dims.current = { w, h, top, bottom, aw, ah };
    st.style.setProperty('--ah', `${ah.toFixed(1)}px`); // spaces the stacked words on phones
  }, []);

  const frame = useCallback((p: number) => {
    const win = winRef.current;
    const ph = phRef.current;
    const scrim = scrimRef.current;
    const copy = copyRef.current;
    const winter = winterRef.current;
    const sale = saleRef.current;
    if (!win || !ph || !scrim || !copy || !winter || !sale) return;
    const { w, h, top, bottom, aw, ah } = dims.current;
    const f = (n: number) => n.toFixed(2);

    // The window: centred in the part of the stage the header leaves visible, opening to the full stage.
    const e = ease(seg(p, 0.06, 0.62));
    const t0 = top + (h - top - bottom - ah) / 2;
    const b0 = h - t0 - ah;
    const side = lerp((w - aw) / 2, 0, e);
    const rTop = lerp(aw / 2, 0, e);
    const rBot = lerp(18, 0, e);
    win.style.clipPath = `inset(${f(lerp(t0, 0, e))}px ${f(side)}px ${f(lerp(b0, 0, e))}px ${f(side)}px round ${f(rTop)}px ${f(rTop)}px ${f(rBot)}px ${f(rBot)}px)`;
    ph.style.transform = `scale(${lerp(1.45, 1, e).toFixed(4)})`;

    // The words part and fade.
    const out = seg(p, 0.04, 0.4);
    winter.style.transform = `translate3d(${f(-out * w * 0.3)}px, 0, 0)`;
    sale.style.transform = `translate3d(${f(out * w * 0.3)}px, 0, 0)`;
    winter.style.opacity = sale.style.opacity = (1 - out).toFixed(3);

    // The offer lands.
    const c = seg(p, 0.58, 0.82);
    scrim.style.opacity = c.toFixed(3);
    copy.style.opacity = c.toFixed(3);
    copy.style.transform = `translate3d(0, ${f((1 - ease(c)) * 40)}px, 0)`;
    copy.style.pointerEvents = c > 0.9 ? 'auto' : 'none';
  }, []);

  const { redraw } = useScrub(pinRef, frame, reduce === false);

  useEffect(() => {
    const st = stickRef.current;
    if (!st) return;
    measure();
    const ro = new ResizeObserver(() => {
      measure();
      redraw();
    });
    ro.observe(st);
    return () => ro.disconnect();
  }, [measure, redraw]);

  // Reduced motion (also when switched on while the page is open): the stylesheet's final state, no inline motion.
  useEffect(() => {
    if (reduce !== true) return;
    for (const el of [winRef, phRef, scrimRef, copyRef, winterRef, saleRef]) el.current?.removeAttribute('style');
  }, [reduce]);

  // Tabbing into the offer before it has landed: scroll on to where it is fully shown, so focus is never invisible.
  const onCopyFocus = (e: FocusEvent<HTMLDivElement>) => {
    const pin = pinRef.current;
    if (reduce !== false || !pin || !e.currentTarget.contains(e.target)) return;
    if (pinProgress(pin) < 0.86) window.scrollTo({ top: pinScrollTop(pin, 0.9), behavior: 'smooth' });
  };

  return (
    <section ref={pinRef} className={`${s.pin} ${barlow.variable} ${playfairItalic.variable}`} aria-label="Deals">
      {/* #deals (the header's Winter Sale promo) lands where the offer is shown. */}
      <span id="deals" className={s.anchor} />
      <div ref={stickRef} className={s.stick}>
        <div className={s.words} aria-hidden>
          <span ref={winterRef} className={s.word}>Winter</span>
          <span ref={saleRef} className={s.word}>Sale</span>
        </div>
        <div ref={winRef} className={s.win}>
          <div ref={phRef} className={s.ph}>
            <Image src={PHOTO.src} alt={PHOTO.alt} fill sizes="100vw" quality={80} className={s.img} />
          </div>
          <div ref={scrimRef} className={s.scrim} />
          <div ref={copyRef} className={s.copy} onFocus={onCopyFocus}>
            <div className="container-av">
              <div className={s.offer}>
                <p className={s.kicker}>Winter Sale · limited period</p>
                <h2 className={s.title}>
                  <span className={s.big}>Up to 30% off</span> <span className={s.rest}>Asia holidays</span>
                </h2>
                <p className={s.body}>Early-bird savings on Japan cherry blossom, Cappadocia balloons and Maldives water villas. Pay just 25% to lock your price.</p>
                <SaleCountdown to={DEAL_ENDS_AT} />
                <div className={s.actions}>
                  <Link href="/tour-packages" className={s.primary}>Grab the deal</Link>
                  <Link href="/tour-packages?max=50000" className={s.secondary}>Under ₹50,000</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import Link from 'next/link';
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { ThemeView } from './data';
import type { QuickFade } from './quickFade';
import s from './ThemeHorizon.module.css';

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** The thin chevron of the row's arrows: 26px, stroke 1.3px, round ends (the left one is turned by CSS). */
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

/**
 * Desktop (wider than 900px): one slim row under the curve, its line 60px above the section's bottom edge. Left, at the
 * content column's left edge: the theme's name as a small label and one line ("4 trips · from ₹32,999 per person").
 * Centre, on the page's centre: a thin arrow, five theme names (the current one in the middle, the two before it on the
 * left, the two after it on the right, wrapping), a thin arrow, and the "01 / 09" counter under them. Right: the "See
 * all … trips" button. When the five names would come closer than 24px to the left block or the button, only three
 * show (only the current one on the narrowest desktops). phase: the text change (ThemeHorizon.tsx): 'out' fades the texts out (the names also move 14px in the direction
 * of travel, dir), 'pre' places the new names 14px back the other way, 'in' brings everything back.
 */
export function ThemeRow({
  themes,
  shown,
  phase,
  dir,
  onPick,
  fade,
}: {
  themes: ThemeView[];
  shown: number;
  phase: 'in' | 'out' | 'pre';
  dir: number;
  onPick: (delta: number) => void;
  fade: QuickFade;
}) {
  const t = themes[shown]!;
  const n = themes.length;
  const rowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLAnchorElement>(null);

  // Five names, or three where five would come within 24px of the left block or the button; on the narrowest desktops
  // (about 900 to 1000px), where three would too, the current name alone. Measured before paint, on every theme change
  // and resize.
  useLayoutEffect(() => {
    const row = rowRef.current;
    const l = leftRef.current;
    const m = midRef.current;
    const b = btnRef.current;
    if (!row || !l || !m || !b) return;
    const measure = () => {
      for (const k of ['5', '3', '1']) {
        row.dataset.names = k;
        if (!m.offsetWidth) return; // hidden (phones)
        const mr = m.getBoundingClientRect();
        if (mr.left - l.getBoundingClientRect().right >= 24 && b.getBoundingClientRect().left - mr.right >= 24) return;
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [shown]);

  const trips = `${t.count} ${t.count === 1 ? 'trip' : 'trips'}`;
  const sw = phase === 'in' ? '' : s.dOut;
  const words = [-2, -1, 0, 1, 2].map((k) => ({ k, theme: themes[mod(shown + k, n)]! }));

  return (
    <div ref={rowRef} className={s.drow} style={{ '--dir': dir } as CSSProperties} data-phase={phase}>
      <div className={`container-av ${s.dgrid}`}>
        <div ref={leftRef} className={`${s.dl} ${s.dSw} ${sw}`} aria-live="polite">
          <p className={s.dLabel}>{t.name}</p>
          <p className={s.dLine}>
            {t.count > 0 ? (
              t.from ? (
                <>
                  {trips} · from <strong>{t.from}</strong> per person
                </>
              ) : (
                trips
              )
            ) : (
              <>New {t.name} trips are being added.</>
            )}
          </p>
        </div>
        <Link ref={btnRef} href={t.href} prefetch={false} className={s.dBtn} {...fade.link(t.href)}>
          <span className={`${s.dSw} ${sw}`}>See all {t.name} trips →</span>
        </Link>
      </div>
      <div ref={midRef} className={s.dMid} role="group" aria-label="Themes">
        <button type="button" className={`${s.dArrow} ${s.dPrev}`} aria-label="Previous theme" onClick={() => onPick(-1)}>
          <Chevron />
        </button>
        <span className={`${s.dWords} ${sw}`}>
          {words.map(({ k, theme }) =>
            k === 0 ? (
              <span key={`${k}`} className={s.dOn} aria-current="true">
                {theme.name}
              </span>
            ) : (
              <button key={`${k}`} type="button" className={`${s.dWord} ${Math.abs(k) === 2 ? s.dFar : ''}`} onClick={() => onPick(k)}>
                {theme.name}
              </button>
            ),
          )}
        </span>
        <button type="button" className={`${s.dArrow} ${s.dNext}`} aria-label="Next theme" onClick={() => onPick(1)}>
          <Chevron />
        </button>
      </div>
      <p className={`${s.dCount} ${s.dSw} ${sw}`}>
        <b>{String(shown + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
      </p>
    </div>
  );
}

import Link from 'next/link';
import type { ReactNode } from 'react';
import { valueProps } from '@/lib/content';
import s from './why-plan.module.css';

/* Solid icons (24×24, currentColor) for the six reasons, keyed by the value prop's icon name. */
const ICONS: Record<string, ReactNode> = {
  // map pin with a person
  MapPinned: (
    <>
      <path fill="currentColor" d="M12 1.5a7.6 7.6 0 0 0-7.6 7.6c0 5.6 6.4 12.4 7 13a.85.85 0 0 0 1.2 0c.6-.6 7-7.4 7-13A7.6 7.6 0 0 0 12 1.5Z" />
      <circle cx="12" cy="7.4" r="2.2" fill="#fff" />
      <path fill="#fff" d="M8.4 13.4a3.7 3.7 0 0 1 7.2 0Z" />
    </>
  ),
  // rupee coin
  BadgeIndianRupee: (
    <>
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" d="M8.6 7.4h6.8M8.6 10.2h6.8M9.4 7.4h1.8a2.8 2.8 0 0 1 0 5.6H8.8l5.2 4.6" />
    </>
  ),
  // calculator
  ReceiptText: (
    <>
      <rect x="4" y="1.8" width="16" height="20.4" rx="3" fill="currentColor" />
      <rect x="6.8" y="4.6" width="10.4" height="4.2" rx="1" fill="#fff" />
      <g fill="#fff">
        <circle cx="8.4" cy="12.4" r="1.15" /><circle cx="12" cy="12.4" r="1.15" /><circle cx="15.6" cy="12.4" r="1.15" />
        <circle cx="8.4" cy="15.9" r="1.15" /><circle cx="12" cy="15.9" r="1.15" /><circle cx="15.6" cy="15.9" r="1.15" />
        <circle cx="8.4" cy="19.2" r="1.15" /><circle cx="12" cy="19.2" r="1.15" /><circle cx="15.6" cy="19.2" r="1.15" />
      </g>
    </>
  ),
  // headset
  Headset: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" d="M4 13.5V12a8 8 0 0 1 16 0v1.5" />
      <rect x="2.6" y="11.6" width="5" height="8" rx="2.2" fill="currentColor" />
      <rect x="16.4" y="11.6" width="5" height="8" rx="2.2" fill="currentColor" />
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M19 19.4c0 1.6-1.6 2.6-4.4 2.6H13" />
      <rect x="10.4" y="20.6" width="3.6" height="2.4" rx="1.2" fill="currentColor" />
    </>
  ),
  // payment card
  WalletCards: (
    <>
      <rect x="1.8" y="4.4" width="20.4" height="15.2" rx="2.8" fill="currentColor" />
      <rect x="1.8" y="8" width="20.4" height="2.8" fill="#fff" />
      <rect x="4.6" y="14.4" width="5.6" height="2.2" rx="1.1" fill="#fff" />
    </>
  ),
  // shield with a tick
  ShieldCheck: (
    <>
      <path fill="currentColor" d="M12 1.6 3.8 4.7v6.1c0 5.2 3.5 9.9 8.2 11.6 4.7-1.7 8.2-6.4 8.2-11.6V4.7Z" />
      <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m8.3 12 2.6 2.6 4.9-5" />
    </>
  ),
};

/* Only reasons with a real page or section to go to are links (and show the arrow). */
const LINKS: Record<string, string> = {
  'Local experts': '#plan-my-trip', // the free-itinerary form, right below
  'Flexible payments': '#offers', // "Offers For You": the no-cost EMI bank offer
};

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

/* A palm frond: a curved stem with leaflets, drawn from the left edge. Deterministic, so no hydration differences. */
function frond(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number, len: number) {
  const parts: string[] = [`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`];
  for (let i = 2; i <= n; i++) {
    const t = i / (n + 1);
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
    const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    const a = Math.atan2(dy, dx);
    const l = len * (1 - Math.abs(t - 0.45) * 1.1);
    for (const side of [1, -1]) {
      const b = a + side * 0.95 + 0.35;
      const ex = x + Math.cos(b) * l;
      const ey = y + Math.sin(b) * l;
      const mx = x + Math.cos(b - side * 0.2) * l * 0.55;
      const my = y + Math.sin(b - side * 0.2) * l * 0.55;
      const w = 3.2;
      parts.push(
        `M${x.toFixed(1)} ${y.toFixed(1)}Q${(mx + w).toFixed(1)} ${(my - w).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(mx - w).toFixed(1)} ${(my + w).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`,
      );
    }
  }
  return parts.join('');
}
const PALM = [frond(-10, 120, 70, 40, 175, 70, 15, 46), frond(-10, 150, 80, 150, 160, 205, 12, 38), frond(-10, 100, 40, 30, 95, -5, 9, 34)];

function Palm({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg className={`${s.deco} ${className}`} viewBox="0 0 190 230" preserveAspectRatio={flip ? 'xMaxYMid meet' : 'xMinYMid meet'} aria-hidden="true" focusable="false">
      <g transform={flip ? 'translate(190 0) scale(-1 1)' : undefined}>
        <path d={PALM[0]} fill="currentColor" fillOpacity=".34" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.4" />
        <path d={PALM[1]} fill="currentColor" fillOpacity=".24" stroke="currentColor" strokeOpacity=".38" strokeWidth="1.2" />
        <path d={PALM[2]} fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/* 8 · Why book with us */
export function WhyUs() {
  return (
    <section className={s.scope} aria-label="Why book with us">
      {/* pale misty mountains, top right */}
      <svg className={`${s.deco} ${s.mountains}`} viewBox="0 0 900 230" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="wp-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="1" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wp-mist-x" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".45" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="wp-mist-mask"><rect width="900" height="230" fill="url(#wp-mist-x)" /></mask>
        </defs>
        <g mask="url(#wp-mist-mask)">
          <path fill="url(#wp-mist)" fillOpacity=".1" d="M0 200 120 120l70 34 110-92 80 58 70-40 120 96 90-70 110 64 70-50 60 30V230H0Z" />
          <path fill="url(#wp-mist)" fillOpacity=".14" d="M200 230 300 150l60 26 90-78 70 52 60-28 110 82 70-44 80 40 60-30v90Z" />
          <path fill="url(#wp-mist)" fillOpacity=".12" d="M420 230 520 178l70 18 80-56 90 60 60-24 80 54Z" />
        </g>
      </svg>
      {/* dashed flight path and a small plane, top right */}
      <svg className={`${s.deco} ${s.flight}`} viewBox="0 0 300 96" aria-hidden="true" focusable="false">
        <path d="M4 88C70 86 110 40 170 44s80 24 104-22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 6" strokeLinecap="round" />
        <path fill="currentColor" transform="translate(274 20) rotate(-40) translate(-12 -12)" d="M21.4 10.6 14 8.2 10.3 1.6a1 1 0 0 0-.9-.5H8.2a.6.6 0 0 0-.6.7l1.8 6.6-4.3.1-1.6-2.1a.8.8 0 0 0-.6-.3H2a.5.5 0 0 0-.5.6l1 4.3-1 4.3a.5.5 0 0 0 .5.6h.9c.2 0 .5-.1.6-.3l1.6-2.1 4.3.1-1.8 6.6a.6.6 0 0 0 .6.7h1.2a1 1 0 0 0 .9-.5L14 15.8l7.4-2.4a1.5 1.5 0 0 0 0-2.8Z" />
      </svg>
      <Palm className={s.palmLeft} />

      <div className={`container-av ${s.inner}`}>
        <p className={s.eyebrow}>Why AsiaTripKart</p>
        <h2 className={s.title}>
          Travel with people who know{' '}
          <span className={s.accent}>
            Asia
            <svg className={s.swoosh} viewBox="0 0 120 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path d="M3 13.5C30 6.5 72 4 117 8.5c-30-.2-62 1.6-90 7.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </h2>

        <ul className={s.grid}>
            {valueProps.map((v) => {
              const href = LINKS[v.title];
              const inner = (
                <>
                  <span className={s.badge}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[v.icon]}</svg>
                  </span>
                  <div className={s.cardText}>
                    <h3 className={s.cardTitle}>{v.title}</h3>
                    <p className={s.cardBody}>{v.body}</p>
                  </div>
                  {href && <span className={s.arrow}><Arrow /></span>}
                </>
              );
              return (
                <li key={v.title}>
                  {href ? <Link href={href} className={s.card}>{inner}</Link> : <div className={s.card}>{inner}</div>}
                </li>
              );
            })}
        </ul>
      </div>
      <Palm className={s.palmRight} flip />
    </section>
  );
}

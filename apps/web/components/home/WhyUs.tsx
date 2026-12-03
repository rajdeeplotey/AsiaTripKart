import type { ReactNode } from 'react';
import { valueProps } from '@/lib/content';
import s from './why-plan.module.css';

/* Solid navy icons (24×24, currentColor) for the six reasons, keyed by the value prop's icon name. */
const ICONS: Record<string, ReactNode> = {
  // a group of people
  MapPinned: (
    <>
      <circle cx="12" cy="7.2" r="3.4" fill="currentColor" />
      <path fill="currentColor" d="M5.6 19.6a6.4 6.4 0 0 1 12.8 0c0 .6-.4 1-1 1H6.6c-.6 0-1-.4-1-1Z" />
      <circle cx="5.4" cy="9" r="2.4" fill="currentColor" />
      <path fill="currentColor" d="M1 18.4a4.5 4.5 0 0 1 6.3-4.1 7.9 7.9 0 0 0-2.7 5.1H2c-.6 0-1-.4-1-1Z" />
      <circle cx="18.6" cy="9" r="2.4" fill="currentColor" />
      <path fill="currentColor" d="M23 18.4a4.5 4.5 0 0 0-6.3-4.1 7.9 7.9 0 0 1 2.7 5.1H22c.6 0 1-.4 1-1Z" />
    </>
  ),
  // a price tag
  BadgeIndianRupee: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M2.6 12.9V4.2c0-.9.7-1.6 1.6-1.6h8.7c.4 0 .8.2 1.1.5l7.6 7.6c.6.6.6 1.6 0 2.3l-8.7 8.7c-.6.6-1.6.6-2.3 0l-7.6-7.6c-.3-.3-.4-.7-.4-1.2ZM7.6 9.4a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z"
    />
  ),
  // a shield with a tick
  ReceiptText: (
    <path fill="currentColor" fillRule="evenodd" d="M12 1.5 3.6 4.7v6.2c0 5.3 3.6 10 8.4 11.6 4.8-1.6 8.4-6.3 8.4-11.6V4.7L12 1.5Zm4.3 8.2a1 1 0 0 0-1.5-1.3l-4 4.4-1.7-1.7a1 1 0 1 0-1.4 1.4l2.4 2.4a1 1 0 0 0 1.5 0l4.7-5.2Z" />
  ),
  // a headset
  Headset: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" d="M4 13.5V12a8 8 0 0 1 16 0v1.5" />
      <rect x="2.4" y="11.4" width="5.2" height="8.4" rx="2.2" fill="currentColor" />
      <rect x="16.4" y="11.4" width="5.2" height="8.4" rx="2.2" fill="currentColor" />
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M19 19.6c0 1.5-1.6 2.5-4.4 2.5H13" />
      <rect x="10.2" y="20.8" width="4" height="2.4" rx="1.2" fill="currentColor" />
    </>
  ),
  // a payment card
  WalletCards: (
    <path fill="currentColor" fillRule="evenodd" d="M4.6 4.2h14.8a2.8 2.8 0 0 1 2.8 2.8v1.2H1.8V7a2.8 2.8 0 0 1 2.8-2.8Zm-2.8 6.6h20.4V17a2.8 2.8 0 0 1-2.8 2.8H4.6A2.8 2.8 0 0 1 1.8 17v-6.2Zm3 4a1 1 0 0 0 0 2h4.4a1 1 0 0 0 0-2H4.8Z" />
  ),
  // a shield with a tick
  ShieldCheck: (
    <path fill="currentColor" fillRule="evenodd" d="M12 1.5 3.6 4.7v6.2c0 5.3 3.6 10 8.4 11.6 4.8-1.6 8.4-6.3 8.4-11.6V4.7L12 1.5Zm4.3 8.2a1 1 0 0 0-1.5-1.3l-4 4.4-1.7-1.7a1 1 0 1 0-1.4 1.4l2.4 2.4a1 1 0 0 0 1.5 0l4.7-5.2Z" />
  ),
};

/* Small plane after the eyebrow text. */
const Plane = () => (
  <svg className={s.eyebrowPlane} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M21.4 10.6 14 8.2 10.3 1.6a1 1 0 0 0-.9-.5H8.2a.6.6 0 0 0-.6.7l1.8 6.6-4.3.1-1.6-2.1a.8.8 0 0 0-.6-.3H2a.5.5 0 0 0-.5.6l1 4.3-1 4.3a.5.5 0 0 0 .5.6h.9c.2 0 .5-.1.6-.3l1.6-2.1 4.3.1-1.8 6.6a.6.6 0 0 0 .6.7h1.2a1 1 0 0 0 .9-.5L14 15.8l7.4-2.4a1.5 1.5 0 0 0 0-2.8Z" />
  </svg>
);

/*
 * 8 · Why book with us. Plain cream background, no decoration.
 * The cards are not links and have no arrows: only two of the six reasons ("Local experts", "Flexible payments") have a
 * real page or section to open, and the design shows arrows on all six or none. Give every card a target to add them.
 */
export function WhyUs() {
  return (
    <section className={s.scope} aria-label="Why book with us">
      <div className="container-av">
        <div className={s.head}>
          <p className={s.eyebrow}>
            <span>Why AsiaTripKart</span>
            <Plane />
          </p>
          <h2 className={s.title}>
            Travel with people who know{' '}
            {/* "Asia" in the logo's own lettering: the word cut from the official logo image (see .logoWord), with the
                real word kept as hidden text for screen readers and search engines. */}
            <span className={s.accent}>
              <span className={s.logoWord} aria-hidden="true" />
              <span className={s.srOnly}>Asia</span>
              <svg className={s.swoosh} viewBox="0 0 120 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d="M3 13.5C30 6.5 72 4 117 8.5c-30-.2-62 1.6-90 7.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </h2>
        </div>

        <ul className={s.grid}>
          {valueProps.map((v) => (
            <li key={v.title} className={s.card}>
              <span className={s.badge}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[v.icon]}</svg>
              </span>
              <div className={s.cardText}>
                <h3 className={s.cardTitle}>{v.title}</h3>
                <p className={s.cardBody}>{v.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

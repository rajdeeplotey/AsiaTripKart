'use client';

import { ArrowUp } from 'lucide-react';
import s from './footer.module.css';

export function BackToTop() {
  return (
    <button
      type="button" className={s.totop}
      onClick={() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        // Move focus to the top of the page for keyboard and screen-reader users.
        document.querySelector<HTMLElement>('header a[href="/"]')?.focus({ preventScroll: true });
      }}
    >
      <ArrowUp aria-hidden size={14} strokeWidth={2.4} />
      Back to top
    </button>
  );
}

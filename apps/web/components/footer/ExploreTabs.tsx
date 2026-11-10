'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import type { FooterLink } from './links';
import s from './footer.module.css';

/**
 * Tabbed SEO links. Every panel is in the HTML (inactive ones `hidden`), so all links stay crawlable.
 * Keyboard: arrow keys / Home / End move between tabs (automatic activation).
 */
export function ExploreTabs({ tabs }: { tabs: { id: string; label: string; links: FooterLink[] }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const last = tabs.length - 1;
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(tabs[next]!.id);
    refs.current[next]?.focus();
  }

  return (
    <div className={s.explore}>
      <div className={s.tabs} role="tablist" aria-label="Explore holidays">
        {tabs.map((t, i) => (
          <button
            key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`ft-tab-${t.id}`} aria-controls={`ft-panel-${t.id}`}
            aria-selected={active === t.id} tabIndex={active === t.id ? 0 : -1} className={s.tab}
            onClick={() => setActive(t.id)} onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} id={`ft-panel-${t.id}`} role="tabpanel" aria-labelledby={`ft-tab-${t.id}`} hidden={active !== t.id}>
          <ul className={s.links}>
            {t.links.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

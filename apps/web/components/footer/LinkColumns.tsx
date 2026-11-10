'use client';

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { FooterLink } from './links';
import s from './footer.module.css';

/**
 * The four link columns. On phones each heading becomes an accordion button (one open at a time);
 * on wider screens the buttons are hidden and every list shows. Links are always in the HTML.
 */
export function LinkColumns({ columns }: { columns: { heading: string; links: FooterLink[]; more?: FooterLink }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      {columns.map((c, i) => {
        const id = `ft-col-${i}`;
        const isOpen = open === i;
        return (
          <nav key={c.heading} className={`${s.col} ${isOpen ? s.open : ''}`} aria-labelledby={`${id}-h`}>
            <h3 id={`${id}-h`}>
              <button type="button" className={s.acc} aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : i)}>
                {c.heading}
                <ChevronDown aria-hidden size={16} />
              </button>
              <span className={s.lbl}>{c.heading}</span>
            </h3>
            <ul id={id}>
              {c.links.map((l) => (
                <li key={l.label}><Link href={l.href}>{l.label}</Link></li>
              ))}
              {c.more ? <li><Link href={c.more.href} className={s.more}>{c.more.label} →</Link></li> : null}
            </ul>
          </nav>
        );
      })}
    </>
  );
}

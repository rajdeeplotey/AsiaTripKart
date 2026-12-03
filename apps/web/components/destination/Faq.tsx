'use client';

import { useState, type ReactNode } from 'react';
import { Accordion } from './ui/Accordion';
import u from './ui/ui.module.css';

/** FAQ accordion (first answer open). The page outputs the matching FAQPage JSON-LD. */
export function Faq({ items, title = <>Frequently asked <em>questions</em></>, kicker = 'Good to know', id = 'faq' }: { items: { q: string; a: string }[]; title?: ReactNode; kicker?: string; id?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={id} className="container-av" style={{ paddingBlock: 'clamp(48px, 6vw, 80px)', maxWidth: 'min(var(--container-max), 880px)' }} aria-labelledby={`${id}-title`}>
      <p className={u.kicker}>{kicker}</p>
      <h2 id={`${id}-title`} className={u.h2}><span>{title}</span><i className={u.orn} aria-hidden /></h2>
      <div style={{ marginTop: 20 }}>
        {items.map((f, i) => (
          <Accordion key={f.q} open={open === i} onToggle={() => setOpen(open === i ? null : i)} header={f.q}>
            <p className={u.lead} style={{ margin: '0 0 18px', fontSize: 15 }}>{f.a}</p>
          </Accordion>
        ))}
      </div>
    </section>
  );
}

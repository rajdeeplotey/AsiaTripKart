'use client';

import { useState, type ReactNode } from 'react';
import { Accordion } from './ui/Accordion';
import u from './ui/ui.module.css';

/** Below 1024px the list shows this many questions until "Show all N questions" (the rest stay in the page, folded). */
const FOLD_AT = 4;

/**
 * FAQ accordion (first answer open, one at a time). The page outputs the matching FAQPage JSON-LD. Below 1024px the rows
 * are compact (48px, the question 14.5px semibold, the answer 14px) and only the first four questions show until "Show
 * all N questions"; the others are only folded away by the stylesheet, so they stay in the page for search engines.
 */
export function Faq({ items, title = <>Frequently asked <em>questions</em></>, kicker = 'Good to know', id = 'faq' }: { items: { q: string; a: string }[]; title?: ReactNode; kicker?: string; id?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const [all, setAll] = useState(false);
  const folds = items.length > FOLD_AT;
  return (
    <section id={id} className={`container-av ${u.faq}`} style={{ paddingBlock: 'clamp(48px, 6vw, 80px)', maxWidth: 'min(var(--container-max), 880px)' }} aria-labelledby={`${id}-title`}>
      <p className={u.kicker}>{kicker}</p>
      <h2 id={`${id}-title`} className={u.h2}><span>{title}</span><i className={u.orn} aria-hidden /></h2>
      <div style={{ marginTop: 20 }} data-all={all || !folds ? '' : undefined} className={u.faqList}>
        {items.map((f, i) => (
          <Accordion key={f.q} open={open === i} onToggle={() => setOpen(open === i ? null : i)} header={f.q} className={i >= FOLD_AT ? u.faqMore : undefined}>
            <p className={`${u.lead} ${u.faqA}`}>{f.a}</p>
          </Accordion>
        ))}
      </div>
      {folds && !all && (
        <button type="button" className={u.faqAll} onClick={() => setAll(true)}>{`Show all ${items.length} questions`}</button>
      )}
    </section>
  );
}

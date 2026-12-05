'use client';

import { Leaf, Sun, SunMedium, Thermometer } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Month } from '@/data/destinations/types';
import { useEdgeFades } from './EdgeFades';
import s from './listing.module.css';

/**
 * Best time to visit below 1024px (prompt M4; the desktop's month grid and key are unchanged). The same month data, put
 * so no month reads as a bad choice, and every word backed by the data's own key (the desktop legend):
 *   peak  "dry & busy"                      → "Best weather"; its plus: dry, settled days
 *   good  "hot or shoulder season"          → "Good"; its plus: fewer crowds (it is not the busy peak)
 *   rainy "green season, best prices"       → "Green season · best prices"; its plus: lush and green
 *   hot   "indoor afternoons, best prices"  → "Hot · best prices"; its plus: fewer crowds
 * The weather fact (temperature and the month's own note) stays on every card. Three choices above the months light up
 * the months best for each: weather (peak), prices (rainy, hot), crowds (every month but the busy peak).
 */
const LEVEL = {
  peak: { label: 'Best weather', plus: 'Dry, settled days', Icon: Sun },
  good: { label: 'Good', plus: 'Fewer crowds', Icon: SunMedium },
  rainy: { label: 'Green season · best prices', plus: 'Lush and green', Icon: Leaf },
  hot: { label: 'Hot · best prices', plus: 'Fewer crowds', Icon: Thermometer },
} as const;

const CHOICES = [
  { id: 'weather', label: 'Best weather', best: ['peak'], why: 'the weather' },
  { id: 'prices', label: 'Best prices', best: ['rainy', 'hot'], why: 'prices' },
  { id: 'crowds', label: 'Fewer crowds', best: ['good', 'rainy', 'hot'], why: 'fewer crowds' },
] as const;
type ChoiceId = (typeof CHOICES)[number]['id'];

export function BestTimePhone({ months, name }: { months: Month[]; name: string }) {
  // Only the choices the data can answer (a destination with no green-season or hot months has no "best prices").
  const choices = CHOICES.filter((c) => months.some((m) => (c.best as readonly string[]).includes(m.level)));
  const [choice, setChoice] = useState<ChoiceId>(choices[0]?.id ?? 'weather');
  const best = (CHOICES.find((c) => c.id === choice)?.best ?? []) as readonly string[];
  const row = useRef<HTMLOListElement>(null);
  useEdgeFades(row);

  const pick = (id: ChoiceId) => {
    setChoice(id);
    // Bring the first month that is best for it into view (the row only, never the page).
    const el = row.current;
    const want = (CHOICES.find((c) => c.id === id)?.best ?? []) as readonly string[];
    const i = months.findIndex((m) => want.includes(m.level));
    const item = el?.children[i] as HTMLElement | undefined;
    if (!el || !item) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: Math.max(0, item.offsetLeft - pad), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className={s.btPhone}>
      <p className={s.btIntro}>{`${name} is a year-round destination. Choose by what matters to you.`}</p>
      {choices.length > 1 && (
        <div className={s.btChoices} role="group" aria-label="Show the best months for">
          {choices.map((c) => (
            <button key={c.id} type="button" aria-pressed={choice === c.id} className={s.btChoice} onClick={() => pick(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      )}
      <ol ref={row} className={s.btMonths} aria-label="Month by month" tabIndex={0}>
        {months.map((m) => {
          const { label, plus, Icon } = LEVEL[m.level];
          const on = best.includes(m.level);
          return (
            <li key={m.month} className={s.btMonth} data-level={m.level} data-on={on ? '' : undefined}>
              <b className={s.btName}>{m.month}</b>
              <span className={s.btBar} aria-hidden><Icon size={16} /></span>
              <span className={s.btLevel}>{label}</span>
              <span className={s.btTemp}>{m.temp}</span>
              <span className={s.btPlus}>{plus}</span>
              <span className={s.btNote}>{m.note}</span>
              {on && <span className="sr-only">{` (best for ${CHOICES.find((c) => c.id === choice)?.why})`}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

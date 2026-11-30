'use client';

// Kept on purpose, owner's request: part of the previous trip page, no longer rendered (the trip page is now
// components/trip-page). Its exported helpers may still be used there.

import { Check, Circle, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { inr, TIER_LABEL } from '@/lib/trips';
import { useDest } from '../DestinationContext';
import { Accordion } from '../ui/Accordion';
import { useDetail } from './DetailState';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

/** Category breakdown under the included / not-included cards, with a scroll-spy side nav on desktop. */
function Details() {
  const { pkg, tier } = useDetail();
  const { config } = useDest();
  const sights = [...new Set(pkg.itinerary.flatMap((d) => d.sightseeing.map((x) => x.name)))];
  const transfers = pkg.itinerary.map((d) => d.transfer).filter((t): t is string => !!t);
  const mealCount = (m: string) => pkg.itinerary.filter((d) => d.meals.includes(m as never)).length;
  const hotels = pkg.hotelsByTier[tier] ?? [];
  const groups = [
    { id: 'inc-flights', label: 'Flights', items: [pkg.flightsIncluded ? 'Flights are included in this package.' : 'Flights are not included. We can add flights from your city to your quote, or you can book your own.'] },
    { id: 'inc-hotels', label: 'Hotels', items: hotels.map((h) => `${h.nights}N ${h.city}: ${h.name} ${'★'.repeat(h.stars)} (or similar, ${TIER_LABEL[tier]})`) },
    { id: 'inc-sightseeing', label: 'Sightseeing', items: sights },
    { id: 'inc-meals', label: 'Meals', items: [`${mealCount('Breakfast')} breakfasts`, `${mealCount('Lunch')} lunches`, `${mealCount('Dinner')} dinners`].filter((x) => !x.startsWith('0')) },
    { id: 'inc-visa', label: 'Visa', items: [pkg.inclusions.visa ? `${config.name} visa fee and paperwork are included.` : 'Visa is not included.', config.visaForIndians ?? 'Our visa desk confirms the current entry rule for Indian passport holders for your dates.'] },
    { id: 'inc-transfers', label: 'Transfers', items: [...new Set(transfers)] },
    { id: 'inc-others', label: 'Others', items: pkg.included.filter((x) => !/hotel stay|transfers as listed|sightseeing in the itinerary/i.test(x)) },
    { id: 'inc-exclusions', label: 'Exclusions', items: pkg.notIncluded },
    { id: 'inc-note', label: 'Things to note', items: pkg.thingsToNote },
  ].filter((g) => g.items.length);
  const [active, setActive] = useState(groups[0]!.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => { const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id); },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    groups.forEach((g) => { const el = document.getElementById(g.id); if (el) io.observe(el); });
    return () => io.disconnect();
    // Re-observed when the tier changes (the Hotels group's content changes with it).
  }, [tier]);
  return (
    <div className={s.incDetail}>
      <nav className={s.incNav} aria-label="Inclusion categories">
        <ol>
          {groups.map((g) => (
            <li key={g.id}>
              <a href={`#${g.id}`} className={active === g.id ? s.incNavOn : undefined} aria-current={active === g.id ? 'true' : undefined}
                onClick={(e) => { e.preventDefault(); document.getElementById(g.id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }}>
                {g.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className={s.incGroups}>
        {groups.map((g) => (
          <div key={g.id} id={g.id} className={s.incGroup}>
            <h3>{g.label}</h3>
            <ul>{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Inclusions() {
  const { pkg, openQuote } = useDetail();
  return (
    <section id="inclusions" className={s.section} aria-labelledby="inclusions-title">
      <p className={u.kicker}>What’s included</p>
      <h2 id="inclusions-title" className={u.h2}>Your tour <em>details</em></h2>
      <div className={s.incCards}>
        <div className={`${s.incCard} ${s.incYes}`}>
          <h3>Included</h3>
          <ul>{pkg.included.map((x) => <li key={x}><Check aria-hidden size={17} />{x}</li>)}</ul>
        </div>
        {pkg.notIncluded.length > 0 && (
          <div className={`${s.incCard} ${s.incNo}`}>
            <h3>Not included</h3>
            <ul>{pkg.notIncluded.map((x) => <li key={x}><Circle aria-hidden size={14} />{x}</li>)}</ul>
          </div>
        )}
      </div>
      {pkg.addOns.length > 0 && (
        <div className={s.addons}>
          <div>
            <p className={s.addonsTitle}><Sparkles aria-hidden size={18} /> Make it <em>yours</em></p>
            <ul>
              {pkg.addOns.map((a) => (
                <li key={a.title}><strong>{a.title}</strong> <span>{a.detail}</span>{a.fromPrice ? <b>from {inr(a.fromPrice)} pp</b> : null}</li>
              ))}
            </ul>
          </div>
          <button type="button" className={`${u.btn} ${u.btnPrimary}`} onClick={() => openQuote('package-customise')}>Customise this trip</button>
        </div>
      )}
      <Details />
    </section>
  );
}

/** "Before you book": shared policies + this package's notes, as accordions with Expand all. */
export function ImportantInfo() {
  const { pkg, printing } = useDetail();
  const { config } = useDest();
  const sections = [...config.importantInfo, { title: 'Things to note', items: [...pkg.thingsToNote, 'Hotels are subject to availability; a similar category may be provided.'] }];
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const all = open.size === sections.length;
  return (
    <section id="policies" className={s.section} aria-labelledby="info-title">
      {/* The section's earlier id, kept so shared #info links still land here. */}
      <span id="info" className={s.anchor} aria-hidden />
      <div className={s.sectionHead}>
        <div>
          <p className={u.kicker}>Important information</p>
          <h2 id="info-title" className={u.h2}>Before you <em>book</em></h2>
        </div>
        <button type="button" className={`${u.btn} ${u.btnOutline} ${u.btnSm}`} onClick={() => setOpen(all ? new Set() : new Set(sections.map((_, i) => i)))}>{all ? 'Collapse all' : 'Expand all'}</button>
      </div>
      <div className={s.infoList}>
        {sections.map((sec, i) => (
          <Accordion key={sec.title} open={printing || open.has(i)} onToggle={() => setOpen((o) => { const n = new Set(o); if (n.has(i)) n.delete(i); else n.add(i); return n; })} header={sec.title}>
            <ul className={s.infoItems}>{sec.items.map((it) => <li key={it}>{it}</li>)}</ul>
          </Accordion>
        ))}
      </div>
    </section>
  );
}

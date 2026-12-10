'use client';

// Kept on purpose, owner's request: part of the previous trip page, no longer rendered (the trip page is now
// components/trip-page). Its exported helpers may still be used there.

import PhotoImage from '@/components/ui/PhotoImage';
import { Bus, Hotel, MapPin, StickyNote, Utensils } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ItineraryDay, Meal } from '@/data/destinations/types';
import { useDest } from '../DestinationContext';
import { DestinationMap } from '../DestinationMap';
import { Accordion } from '../ui/Accordion';
import { useDetail } from './DetailState';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner'];
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function DayBody({ day }: { day: ItineraryDay }) {
  const { pkg, tier } = useDetail();
  const { img } = useDest();
  const hotel = day.overnight === false ? undefined : pkg.hotelsByTier[tier]?.find((h) => h.city === day.location);
  return (
    <div className={s.dayBody}>
      <p className={s.dayDesc}>{day.description}</p>
      {day.transfer && (
        <div className={s.dayRow}>
          <Bus aria-hidden size={18} />
          <div><b>Transfer</b><p>{day.transfer}</p></div>
        </div>
      )}
      {hotel && (
        <div className={s.dayRow}>
          <Hotel aria-hidden size={18} />
          <div className={s.dayHotel}>
            <b>Hotel</b>
            <p><strong>{hotel.name}</strong> <span className={s.stars} aria-label={`${hotel.stars} star`}>{'★'.repeat(hotel.stars)}</span></p>
            <p className={s.small}>or similar · {day.location}</p>
          </div>
        </div>
      )}
      {day.sightseeing.length > 0 && (
        <div className={s.sights}>
          <b>Sightseeing</b>
          <ul>
            {day.sightseeing.map((x) => {
              const im = x.image ? img(x.image) : null;
              return (
                <li key={x.name}>
                  <span className={`${s.sightImg} ${u.photo}`} data-photo-box data-loaded={im ? undefined : ''}>
                    {im ? <PhotoImage src={im.src} alt={im.alt} fill sizes="120px" /> : <MapPin aria-hidden size={22} />}
                  </span>
                  <span><strong>{x.name}</strong><span className={s.clamp2}>{x.description}</span></span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className={s.dayRow}>
        <Utensils aria-hidden size={18} />
        <div>
          <b>Meals</b>
          <ul className={s.meals}>
            {MEALS.map((m) => <li key={m} className={day.meals.includes(m) ? s.mealOn : undefined}>{m}{day.meals.includes(m) ? '' : ' (own)'}</li>)}
          </ul>
        </div>
      </div>
      {day.note && <p className={s.dayNote}><StickyNote aria-hidden size={16} /> {day.note}</p>}
    </div>
  );
}

/**
 * "Day by day": horizontal day timeline + route map, then day accordions (day 1 open) with a sticky mini day nav on
 * desktop. The active day follows the scroll position (IntersectionObserver).
 */
export function Itinerary() {
  const { pkg, printing } = useDetail();
  const [open, setOpen] = useState<Set<number>>(() => new Set([1]));
  const [active, setActive] = useState(1);
  const allOpen = open.size === pkg.itinerary.length;
  const timeline = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const els = pkg.itinerary.map((d) => document.getElementById(`day-${d.day}`)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver(
      (entries) => {
        const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (v) setActive(Number(v.target.id.slice(4)));
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pkg.itinerary]);

  useEffect(() => {
    // Scroll only the timeline row sideways (scrollIntoView would also move the page back up to it).
    const ol = timeline.current, li = ol?.querySelector<HTMLElement>(`[data-day="${active}"]`);
    if (ol && li && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: li.offsetLeft - ol.clientWidth / 2 + li.clientWidth / 2, behavior: reduce() ? 'auto' : 'smooth' });
  }, [active]);

  const goTo = (day: number) => {
    setOpen((o) => new Set(o).add(day));
    requestAnimationFrame(() => document.getElementById(`day-${day}`)?.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' }));
  };
  const toggle = (day: number) => setOpen((o) => { const n = new Set(o); if (n.has(day)) n.delete(day); else n.add(day); return n; });

  return (
    <section id="itinerary" className={s.section} aria-labelledby="itinerary-title">
      <div className={s.sectionHead}>
        <div>
          <p className={u.kicker}>Itinerary</p>
          <h2 id="itinerary-title" className={u.h2}>Day by <em>day</em></h2>
          <p className={s.sub}>{pkg.days} days · {pkg.nights} nights</p>
        </div>
        <button type="button" className={`${u.btn} ${u.btnOutline} ${u.btnSm}`} onClick={() => setOpen(allOpen ? new Set() : new Set(pkg.itinerary.map((d) => d.day)))}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <div className={s.itTop}>
        <ol ref={timeline} className={s.timeline} aria-label="Days">
          {pkg.itinerary.map((d) => (
            <li key={d.day} data-day={d.day}>
              <button type="button" className={active === d.day ? s.tlOn : undefined} aria-current={active === d.day ? 'step' : undefined} onClick={() => goTo(d.day)}>
                <span className={s.tlDot}>{d.day}</span>
                <span className={s.tlTitle}>{d.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={s.routeCard}>
          <p className={s.routeTitle}>Your route</p>
          <DestinationMap route={pkg.cities.map((c) => ({ city: c.name, nights: c.nights }))} label={`Route: ${pkg.cities.map((c) => `${c.name} ${c.nights} nights`).join(', then ')}`} className={s.routeMap} />
        </div>
      </div>

      <div className={s.itBody}>
        <nav className={s.dayNav} aria-label="Jump to day">
          <ol>
            {pkg.itinerary.map((d) => (
              <li key={d.day}>
                <a href={`#day-${d.day}`} aria-current={active === d.day ? 'true' : undefined} className={active === d.day ? s.dayNavOn : undefined} onClick={(e) => { e.preventDefault(); goTo(d.day); }}>
                  Day {d.day}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={s.days}>
          {pkg.itinerary.map((d) => (
            <Accordion
              key={d.day} id={`day-${d.day}`} className={s.day} open={printing || open.has(d.day)} onToggle={() => toggle(d.day)}
              header={
                <span className={s.dayHead}>
                  <span className={s.dayKicker}>Day {d.day}</span>
                  <span className={s.dayTitle}>{d.title}</span>
                  <span className={s.dayLoc}><MapPin aria-hidden size={14} /> {d.location}</span>
                </span>
              }
            >
              <DayBody day={d} />
            </Accordion>
          ))}
        </div>
      </div>
    </section>
  );
}

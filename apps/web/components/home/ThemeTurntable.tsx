'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent } from 'react';
import { themes } from '@/lib/content';
import { pinScrollTop, playfairItalic, seg, useReducedMotion, useScrub } from './scroll-motion';
import s from './theme-turntable.module.css';

type Slug = (typeof themes)[number]['slug'];

// Per theme: the card photo, the stage tint and the line under the ring. Photos in public/images/home are from Pexels
// (credits in public/images/home/CREDITS.md); Wildlife reuses the Thailand page's elephant sanctuary photo (Unsplash).
const LOOK: Record<Slug, { src: string; alt: string; tint: string; line: string; focus?: string }> = {
  honeymoon: {
    src: '/images/home/theme-honeymoon.webp',
    alt: 'An overwater villa and its jetty above a clear turquoise lagoon in the Maldives',
    tint: '#FBE6E1',
    line: 'Overwater villas, private dinners and nothing on the schedule.',
  },
  family: {
    src: '/images/home/theme-family.webp',
    alt: 'A father lifting his young son out of a swimming pool in a splash of water',
    tint: '#FFF0CC',
    line: 'Short transfers, big pools and days that work for every age.',
  },
  adventure: {
    src: '/images/home/theme-adventure.webp',
    alt: 'Kayakers paddling under a limestone cave arch in Ha Long Bay, Vietnam',
    tint: '#E2EFE0',
    line: 'Kayaks, caves and trails, with a guide who knows the way back.',
  },
  luxury: {
    src: '/images/home/theme-luxury.webp',
    alt: 'An infinity pool edged with palms above the sea at a tropical resort',
    tint: '#EFE7D6',
    line: 'Five-star stays, private cars and tables that are hard to book.',
  },
  pilgrimage: {
    src: '/images/home/theme-pilgrimage.webp',
    alt: 'A priest raising a flaming lamp during the evening Ganga Aarti on the ghats of Varanasi, India',
    tint: '#F6E7D3',
    line: 'Sacred routes planned around the right days and timings.',
  },
  wellness: {
    src: '/images/home/theme-wellness.webp',
    alt: 'A woman holding a yoga pose on the beach at sunrise in Bali, Indonesia',
    tint: '#DFF0EA',
    line: 'Yoga at sunrise, spa afternoons and food that helps.',
  },
  festival: {
    src: '/images/home/theme-festivals.webp',
    alt: 'Sky lanterns and fireworks over a lantern festival night in Chiang Mai, Thailand',
    tint: '#FDE3CF',
    line: 'Be there on the one week a year the whole city celebrates.',
  },
  wildlife: {
    src: '/images/thailand/elephants-chiang-mai.webp',
    alt: 'A mother elephant and her calf walking with a keeper at a sanctuary near Chiang Mai, Thailand',
    tint: '#E6EDD5',
    line: 'National parks and sanctuaries with responsible operators.',
    focus: '55% 50%',
  },
  cruise: {
    src: '/images/home/theme-cruises.webp',
    alt: 'A traditional junk cruise boat among the limestone islands of Ha Long Bay, Vietnam',
    tint: '#DCEBF5',
    line: 'Unpack once and wake up somewhere new each morning.',
  },
};

const STEP = 360 / themes.length; // 40° between cards
const LAST = themes.length - 1;
// The ring turns through the middle 92% of the pinned scroll: one card per eighth.
const FROM = 0.04;
const TO = 0.96;
const posAt = (p: number) => seg(p, FROM, TO) * LAST;
const progressFor = (i: number) => FROM + (i / LAST) * (TO - FROM);
const themeHref = (slug: Slug) => `/tour-packages?theme=${slug}`;

/**
 * 5 · Travel by theme. The nine themes stand as photo cards on a ring; scrolling turns the ring one card at a time
 * while the stage sticks to the top of the screen, and the tint, the large faint word behind the ring and the line
 * under it follow the card in front. The chips turn the ring to a theme (by scrolling there). Reduced motion: no pin,
 * the ring doesn't follow the scroll, a chip brings its card to the front at once. No JavaScript: the chips are links.
 */
export function ThemeTurntable() {
  const pinRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const activeRef = useRef(0);
  const radius = useRef(366);

  // Chips become toggle buttons once the script runs (links to the theme pages until then).
  useEffect(() => setEnhanced(true), []);

  /** Turn the ring to `pos` (0 … 8); the front card, tint, word, line and chip change only when the nearest card does. */
  const turn = useCallback((pos: number) => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.transform = `translateZ(${-radius.current}px) rotateY(${(-pos * STEP).toFixed(3)}deg)`;
    const a = Math.round(pos);
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
    }
  }, []);

  const frame = useCallback((p: number) => turn(posAt(p)), [turn]);
  const { redraw } = useScrub(pinRef, frame, reduce === false);

  // The ring's radius changes with the breakpoint (--R in the stylesheet): read it again on resize.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const read = () => {
      radius.current = parseFloat(getComputedStyle(wrap).getPropertyValue('--R')) || 366;
      if (reduce === false) redraw();
      else if (ringRef.current?.style.transform) turn(activeRef.current);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [reduce, redraw, turn]);

  // Switched to reduced motion mid-scroll: settle on the nearest card.
  useEffect(() => {
    if (reduce === true && ringRef.current?.style.transform) turn(activeRef.current);
  }, [reduce, turn]);

  /** Bring theme i to the front: by scrolling to its place in the pinned scroll, or at once with reduced motion. */
  const select = (i: number) => {
    const pin = pinRef.current;
    if (reduce !== false || !pin) turn(i);
    else window.scrollTo({ top: pinScrollTop(pin, progressFor(i)), behavior: 'smooth' });
  };

  // Tabbing to a card that is turned away: turn the ring to it, so the focused card is the one in front.
  const onRingFocus = (e: FocusEvent<HTMLUListElement>) => {
    const target = e.target as HTMLElement;
    const li = target.closest<HTMLElement>('[data-i]');
    if (!li || !target.matches(':focus-visible')) return;
    const i = Number(li.dataset.i);
    if (i !== activeRef.current) select(i);
  };

  const current = themes[active] ?? themes[0];
  const look = LOOK[current.slug];

  return (
    <section ref={pinRef} className={`${s.pin} ${playfairItalic.variable}`} aria-label="Travel by theme" style={{ '--tint': look.tint } as CSSProperties}>
      <div className={s.stick}>
        <div className={s.head}>
          <p className="eyebrow mb-2">Travel by theme</p>
          <h2 className={`text-h2 ${s.title}`}>Trips for every kind of traveller</h2>
        </div>

        <div ref={wrapRef} className={s.ringwrap}>
          <span className={s.ghost} aria-hidden>
            {current.name}
          </span>
          <ul ref={ringRef} className={s.ring} aria-label="Themes" onFocus={onRingFocus}>
            {themes.map((t, i) => {
              const l = LOOK[t.slug];
              return (
                <li key={t.slug} data-i={i} data-on={i === active ? '' : undefined} className={s.card} style={{ '--i': i } as CSSProperties}>
                  <Link href={themeHref(t.slug)} className={s.link}>
                    <Image src={l.src} alt={l.alt} fill sizes="(max-width: 699px) 150px, 232px" className={s.img} style={l.focus ? { objectPosition: l.focus } : undefined} />
                    <span className={s.name}>{t.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={s.foot}>
          <p className={s.line}>{look.line}</p>
          <ul className={s.chips} aria-label="Choose a theme">
            {themes.map((t, i) => (
              <li key={t.slug}>
                {enhanced ? (
                  <button type="button" className={s.chip} aria-pressed={i === active} onClick={() => select(i)}>
                    {t.name}
                  </button>
                ) : (
                  <Link href={themeHref(t.slug)} className={s.chip}>
                    {t.name}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

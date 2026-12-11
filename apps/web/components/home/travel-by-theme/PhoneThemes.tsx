'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useSwipe } from '@/hooks/useSwipe';
import { arrowDir, CAROUSEL_ATTR, ownsArrowKeys } from '@/lib/carousel-keys';
import type { ThemeView, TripView } from './data';
import type { QuickFade } from './quickFade';
import s from './ThemeHorizon.module.css';
import m from './phone.module.css';

/** The desktop's theme-change wipe (PhotoRow.tsx): 950ms, cubic-bezier(.22, .61, .36, 1), clip and a 1.07 → 1 settle. */
const WIPE_MS = 950;
const WIPE_EASE = 'cubic-bezier(.22, .61, .36, 1)';
/** The trips a theme shows: the same one to three as the desktop panels (panelItems(theme, 3)), in the same order. */
const MAX_TRIPS = 3;

const mod = (n: number, k: number) => ((n % k) + k) % k;
/** This layout: 900px and narrower (ThemeHorizon shows its desktop design from 901px). */
const PHONE_QUERY = '(max-width: 900px)';

type Layer = { id: number; i: number; dir: 1 | -1 };

/** The desktop row's thin chevron (ThemeRow.tsx), 18px here; the left one is turned by CSS. */
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

/** "Tokyo · Hakone · Kyoto": the first three places of the trip's route, or its length when it has none. */
function placesOf(trip: TripView) {
  return trip.places.length ? trip.places.slice(0, 3).join(' · ') : `${trip.nights} ${trip.nights === 1 ? 'night' : 'nights'}`;
}

/**
 * Travel by theme on phones and small tablets (900px and narrower; the desktop design from 901px is untouched): the
 * desktop section made to fit a phone, as the owner approved it.
 * - A full-width photo block (54svh, 380–460px; up to 520px from 480px wide). The desktop heading pill, smaller, at its
 *   top centre. One trip: the photo is one link, with the trip heading low in it (country, name, and one slim white
 *   pill: the places and "View trip →", no price). Two or three trips: upright strips side by side (open 70 / 15 / 15
 *   or 78 / 22); a narrow strip shows its country upright and opens when tapped, the open one goes to its trip.
 * - The desktop curve (ThemeHorizon.module.css .hz, the same element and shape) at the photo's foot.
 * - Under it a slim pale panel in the theme's tint: arrows and the previous / current / next theme names, the counter,
 *   and the trips count with the lowest price beside the "See all →" button. The price shows only here.
 * A new theme wipes in exactly as on desktop; the section's height never changes.
 */
export function PhoneThemes({ themes, start, fade, colours }: { themes: ThemeView[]; start: number; fade: QuickFade; colours: (slug: string) => CSSProperties }) {
  const [active, setActive] = useState(start);
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, i: start, dir: 1 }]);
  const nextId = useRef(1);
  const theme = themes[active]!;
  const n = themes.length;

  const go = (delta: number) => {
    const i = mod(active + delta, n);
    if (i === active) return;
    setActive(i);
    setLayers((ls) => [...ls.slice(-1), { id: nextId.current++, i, dir: delta > 0 ? 1 : -1 }]);
  };

  // The panel's first row: when the previous and next names do not fit beside the current one (very narrow phones),
  // only the current name shows between the arrows. Measured before paint, per theme and on resize.
  const rowRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const fit = () => {
      row.dataset.names = '3';
      const items = [...row.children] as HTMLElement[];
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const need = items.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0) + gap * (items.length - 1);
      // The arrows' tap areas reach 5px past the row on each side (into the panel's padding), so keep that room.
      if (need > row.clientWidth - 10) row.dataset.names = '1';
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [active]);

  // A swipe across the photo, by finger or by mouse (press and drag sideways), turns to the next theme (to the left)
  // or the previous one (to the right), like the arrows; so do the Left and Right arrow keys while the section is the
  // slider nearest the window's middle (lib/carousel-keys.ts; the section is the marked box). Only in this layout.
  const photosRef = useRef<HTMLDivElement>(null);
  const goRef = useRef(go);
  goRef.current = go;
  useSwipe(photosRef, (dir) => goRef.current(dir), () => window.matchMedia(PHONE_QUERY).matches);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const root = photosRef.current?.closest(`[${CAROUSEL_ATTR}]`) ?? null;
      if (!root || !window.matchMedia(PHONE_QUERY).matches) return;
      const dir = arrowDir(e, root);
      if (!dir || !ownsArrowKeys(root)) return;
      e.preventDefault();
      goRef.current(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const prev = themes[mod(active - 1, n)]!;
  const next = themes[mod(active + 1, n)]!;
  const trips = `${theme.count} ${theme.count === 1 ? 'trip' : 'trips'}`;

  return (
    <div data-phone-themes className={m.block} style={colours(theme.slug)}>
      <div ref={photosRef} className={m.photos}>
        <div className={m.stage}>
          {layers.map((l, k) => (
            <ThemeLayer
              key={l.id}
              theme={themes[l.i]!}
              dir={l.dir}
              enter={l.id > 0}
              fade={fade}
              onDone={() => setLayers((ls) => (ls.length > 1 && ls[ls.length - 1]!.id === l.id ? ls.slice(-1) : ls))}
              top={k === layers.length - 1}
            />
          ))}
        </div>

        {/* The desktop heading pill, smaller: the "TRAVEL BY THEME" chip and "Trips for {phrase}". */}
        <div className={m.band}>
          <p className={m.pill}>
            <span className={m.chip}>Travel by theme</span>
            <span className={m.phrase}>
              Trips for <span className={m.who}>{theme.who}</span>
            </span>
          </p>
        </div>

        {/* The desktop curve itself (ThemeHorizon.module.css .hz), sized for the phone in phone.module.css. */}
        <div className={`${s.hz} ${m.curve}`} aria-hidden />
      </div>

      <div className={m.panel}>
        <div className={m.panelIn}>
          <div ref={rowRef} className={m.names} role="group" aria-label="Themes" data-names="3">
            <button type="button" className={`${m.arrow} ${m.prev}`} aria-label="Previous theme" onClick={() => go(-1)}>
              <Chevron />
            </button>
            <button type="button" className={m.side} onClick={() => go(-1)}>
              {prev.name}
            </button>
            <span className={m.current} aria-current="true" aria-live="polite">
              {theme.name}
            </span>
            <button type="button" className={m.side} onClick={() => go(1)}>
              {next.name}
            </button>
            <button type="button" className={m.arrow} aria-label="Next theme" onClick={() => go(1)}>
              <Chevron />
            </button>
          </div>
          <p className={m.count}>
            <b>{String(active + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
          </p>
          <div className={m.foot}>
            <p className={m.line}>
              {theme.count > 0 ? (
                theme.from ? (
                  <>
                    {trips} · from <strong>{theme.from}</strong> per person
                  </>
                ) : (
                  trips
                )
              ) : (
                <>New {theme.name} trips are being added.</>
              )}
            </p>
            <Link href={theme.href} prefetch={false} className={m.seeAll} aria-label={`See all ${theme.name} trips`} {...fade.link(theme.href)}>
              See all →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/** One theme's photos (one link, or two or three strips), wiped in over the previous theme as on desktop. */
function ThemeLayer({ theme, dir, enter, fade, onDone, top }: { theme: ThemeView; dir: 1 | -1; enter: boolean; fade: QuickFade; onDone: () => void; top: boolean }) {
  const trips = theme.trips.slice(0, MAX_TRIPS);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // The wipe: the new layer is clipped away before its first paint, then (once its first photo is ready, at most
  // 1.2s) uncovered from the side it comes from while its photos settle from 1.07 to 1. Reduced motion: a 200ms fade.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !enter) return;
    const hidden = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    el.style.clipPath = hidden;
    const img = el.querySelector('img');
    let live = true;
    const ready = img && !(img.complete && img.naturalWidth) ? img.decode().catch(() => {}) : Promise.resolve();
    void Promise.race([ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
      if (!live) return;
      el.style.clipPath = '';
      const anims: Animation[] = [];
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        anims.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' }));
      } else {
        anims.push(el.animate([{ clipPath: hidden }, { clipPath: 'inset(0 0 0 0)' }], { duration: WIPE_MS, easing: WIPE_EASE }));
        el.querySelectorAll<HTMLElement>('[data-photo]').forEach((ph) =>
          anims.push(ph.animate([{ scale: 1.07 }, { scale: 1 }], { duration: WIPE_MS, easing: WIPE_EASE })),
        );
      }
      void anims[0]!.finished.then(() => doneRef.current(), () => doneRef.current());
    });
    return () => {
      live = false;
    };
  }, [enter, dir]);

  // No trips (e.g. Cruises): the theme's wide photo, linking to its page, with the words the desktop shows there.
  if (!trips.length) {
    const img = theme.wide ?? theme.img;
    return (
      <div ref={box} className={m.layer} aria-hidden={!top || undefined} inert={!top || undefined}>
        <Link href={theme.href} prefetch={false} draggable={false} className={m.one} aria-label={`See all ${theme.name} trips`} {...fade.link(theme.href)}>
          <Photo img={img} first={!enter} />
          <span className={m.head}>
            <b className={m.title}>{theme.name}</b>
            <span className={m.plain}>See all trips →</span>
          </span>
        </Link>
      </div>
    );
  }

  if (trips.length === 1) {
    const t = trips[0]!;
    return (
      <div ref={box} className={m.layer} aria-hidden={!top || undefined} inert={!top || undefined}>
        <Link href={t.href} prefetch={false} draggable={false} className={m.one} aria-label={`${t.name}, ${placesOf(t)}`} {...fade.link(t.href)}>
          <Photo img={t.img} first={!enter} />
          <TripHead trip={t} />
        </Link>
      </div>
    );
  }

  // Two or three: strips. The first is open when the theme appears.
  return (
    <div ref={box} className={m.layer} aria-hidden={!top || undefined} inert={!top || undefined}>
      <div className={m.strips} data-n={trips.length} role="group" aria-label={`${theme.name} trips`}>
        {/* Each strip keeps its photo and heading mounted (no reload when it opens); only the transparent layer on top
            changes: the open strip's is the link to its trip, a narrow strip's is the button that opens it. */}
        {trips.map((t, i) => (
          <div key={t.slug} className={m.strip} data-open={i === open || undefined}>
            <span className={m.stripPhoto}>
              <Photo img={t.img} first={!enter && i === 0} />
            </span>
            <span className={m.upright} aria-hidden>
              {t.place}
            </span>
            <TripHead trip={t} small />
            {i === open ? (
              <Link href={t.href} prefetch={false} draggable={false} className={m.hit} aria-label={`${t.name}, ${placesOf(t)}`} {...fade.link(t.href)} />
            ) : (
              <button type="button" className={m.hit} aria-label={`Show ${t.name}`} aria-expanded={false} onClick={() => setOpen(i)} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A photo at the block's full width, centred (in a strip it is never squeezed: the strip shows more or less of it). */
function Photo({ img, first }: { img: ThemeView['img']; first: boolean }) {
  const pos = img.focal ? `${img.focal.fx * 100}% ${img.focal.fy * 100}%` : img.focus;
  return (
    <span data-photo className={m.photo}>
      <Image
        src={img.src}
        alt=""
        fill
        sizes="100vw"
        quality={img.quality}
        placeholder={img.blur ? 'blur' : 'empty'}
        blurDataURL={img.blur}
        loading={first ? undefined : 'lazy'}
        draggable={false}
        className="object-cover"
        style={pos ? { objectPosition: pos } : undefined}
      />
    </span>
  );
}

/** The trip heading low in the photo: country, name, and one slim white pill with the places and "View trip →". */
function TripHead({ trip, small = false }: { trip: TripView; small?: boolean }) {
  return (
    <span className={`${m.head} ${small ? m.small : ''}`} aria-hidden={small || undefined}>
      <span className={m.country}>{trip.place}</span>
      <b className={m.title}>{trip.name}</b>
      <span className={m.tripPill}>
        <span className={m.places}>{placesOf(trip)}</span>
        <span className={m.view}>View trip →</span>
      </span>
    </span>
  );
}

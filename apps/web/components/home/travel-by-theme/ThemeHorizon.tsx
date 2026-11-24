'use client';

import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { ArchRing } from './ArchRing';
import type { Img, ThemeView } from './data';
import { FPanel, TEXT_SHADE } from './FPanel';
import { panelItems, useSwap, useThemeStage, type PanelItem } from './useThemeStage';
import { useFrameAssist } from './useFrameAssist';
import { useQuickFade } from './quickFade';
import c from './common.module.css';
import p from './panel.module.css';
import s from './ThemeHorizon.module.css';

/**
 * Travel by theme ("Horizon"): the active theme's top three packages as full-height panels, with the arch ring of
 * the nine themes rising out of a low cream curve at the bottom. The ring turns by arrows, taps, swipes and every 5 s.
 * The photos start at the section's top edge: the heading sits on them, in a reserved band (132px, 96px on phones),
 * and every trip block starts 16px under that band. The curve and (on phones) the block under the panels take a soft
 * tint of the active theme.
 */

/**
 * Per theme: tint (--theme-tint: the cream curve and the block under it), accent (--theme-accent: the theme name and
 * price on the cream), light (--theme-light: a light tint of the accent for the eyebrow, the heading's phrase and its
 * line on the photo), dark (--theme-dark: "View trip" text on its white pill) and btn (--theme-btn: the "See all …
 * trips" pill under white text; the accent itself, a shade deeper for Family and Luxury, whose accents give white text
 * under 4.5:1). head (--head-spot): a stronger shade behind the heading, for themes whose first photos are too bright
 * there (the lowest value that keeps the eyebrow at 4.5:1 and the large heading at 3:1; others need none).
 */
type Colours = { tint: string; accent: string; light: string; dark: string; btn?: string; head?: number };
const COLOURS: Record<string, Colours> = {
  honeymoon: { tint: '#FBEDEC', accent: '#C2456B', light: '#FFC6D6', dark: '#8E2747', head: 0.3 },
  family: { tint: '#FFF6DC', accent: '#D9620C', light: '#FFD0A8', dark: '#9A430A', btn: '#B44F08', head: 0.45 },
  adventure: { tint: '#EDF4E7', accent: '#2F6B3F', light: '#C4EBC9', dark: '#1F4A2B', head: 0.3 },
  luxury: { tint: '#F5EDD8', accent: '#A97F24', light: '#F6DE9E', dark: '#6E5214', btn: '#8A6618' },
  pilgrimage: { tint: '#FBEFDB', accent: '#A3441C', light: '#FFCBB0', dark: '#74300F', head: 0.3 },
  wellness: { tint: '#E8F4EE', accent: '#1F7A6B', light: '#B5EEDF', dark: '#145247', head: 0.3 },
  festival: { tint: '#FFEEDF', accent: '#C2337A', light: '#FFC4DB', dark: '#8C1F55' },
  wildlife: { tint: '#F0F2DD', accent: '#55691B', light: '#DDEBA6', dark: '#3A4812' },
  cruise: { tint: '#E6F1F9', accent: '#1B6CA8', light: '#BFE0FA', dark: '#114B76' },
};
const FALLBACK = COLOURS.honeymoon!;

/** "Vietnam: Hanoi…" with the part before the colon in amber, as on the desktop panels. */
function TwoTone({ title }: { title: string }) {
  const i = title.indexOf(':');
  if (i < 0) return <>{title}</>;
  return (
    <>
      <span className={p.lead}>{title.slice(0, i + 1)}</span>
      {title.slice(i + 1)}
    </>
  );
}

/**
 * Phones (≤ 900px, shown and hidden by CSS only): the theme's trips as one full photo at a time, with 01 / 02 / 03
 * tabs and a horizontal swipe (> 30px, wraps) to change trip. Remounted per theme (key), so trip 01 is active after
 * every theme change and in the server render. The desktop row of panels is hidden on phones.
 */
function PhoneTrips({ items, fallback, link }: { items: PanelItem[]; fallback: ThemeView['img']; link: (href: string) => ReturnType<ReturnType<typeof useQuickFade>['link']> }) {
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const down = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const n = items.length;
  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    setCur(next);
    if (focus) tabs.current[next]?.focus();
  };
  const onDown = (e: PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onUp = (e: PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d || n < 2) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      swiped.current = true; // the click that follows is not a tap
      go(cur + (dx < 0 ? 1 : -1));
    }
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === 'ArrowRight') go(i + 1, true);
    else if (e.key === 'ArrowLeft') go(i - 1, true);
  };
  return (
    <div className={`${s.mStage} ${n < 2 ? s.mSingle : ''}`} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (down.current = null)}>
      {items.map((it, i) => {
        const img = it.img?.src ? it.img : fallback; // never a plain colour block
        const pos = img.focal ? `${img.focal.fx * 100}% ${img.focal.fy * 100}%` : img.focus;
        const props = link(it.href);
        const on = i === cur;
        return (
          <div key={it.key} id={`m-trip-${it.key}`} role={n > 1 ? 'tabpanel' : undefined} aria-labelledby={n > 1 ? `m-tab-${it.key}` : undefined} className={`${s.mPanel} ${on ? s.mOn : ''}`} aria-hidden={!on}>
            <Link
              href={it.href}
              prefetch={false}
              className={s.mLink}
              tabIndex={on ? 0 : -1}
              {...props}
              onClick={(e) => {
                if (swiped.current) {
                  e.preventDefault();
                  swiped.current = false;
                  return;
                }
                props.onClick(e);
              }}
            >
              <Image src={img.src} alt="" fill sizes={phoneSizes(img)} quality={img.quality} placeholder={img.blur ? 'blur' : 'empty'} blurDataURL={img.blur} loading="lazy" fetchPriority={on ? 'high' : 'low'} className={s.mImg} style={pos ? { objectPosition: pos } : undefined} />
              <span className={s.mText} style={TEXT_SHADE[img.src] ? ({ '--spot': TEXT_SHADE[img.src] } as CSSProperties) : undefined}>
                <b className={s.mTitle}>
                  <TwoTone title={it.title} />
                </b>
                {it.price && (
                  <small className={s.mPrice}>
                    from <strong>{it.price}</strong> / person
                  </small>
                )}
                <em className={s.mPill}>{it.cta}</em>
              </span>
            </Link>
          </div>
        );
      })}
      {n > 1 && (
        <div role="tablist" aria-label="Trips in this theme" className={s.mTabs}>
          {items.map((it, i) => (
            <button
              key={it.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`m-tab-${it.key}`}
              type="button"
              role="tab"
              aria-selected={i === cur}
              aria-controls={`m-trip-${it.key}`}
              aria-label={`Trip ${i + 1}: ${it.title}`}
              tabIndex={i === cur ? 0 : -1}
              className={s.mTab}
              onClick={() => go(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
        </div>
      )}
      <div className={s.mCurve} aria-hidden />
    </div>
  );
}
// Panel photos fill a stage up to 760px tall with object-fit: cover, so a 3:2 photo is drawn up to ~1140px wide even
// when the panel is narrower; a hovered panel widens to 1.45 shares (42vw of three, 60vw of two, all of one).
function panelSizes(count: number) {
  const share = Math.ceil((145 / (145 + 100 * (count - 1))) * 100);
  return `(max-width: 900px) 100vw, max(${share}vw, 1140px)`;
}

/** Phones: the 300px-tall strip draws a photo as wide as 300px × its shape, often wider than the screen. */
function phoneSizes(img: Img) {
  return img.focal ? `max(100vw, ${Math.round((300 * img.focal.w) / img.focal.h)}px)` : '100vw';
}

/**
 * Loads the trip photos of the themes either side of the active one in the background, so a theme is ready when the
 * ring turns to it. Starts once the page has loaded and the section is within a screen of the viewport; each photo is
 * requested at the exact size its panel (or phone strip) will ask for, so the browser reuses it from its cache.
 */
function usePreloadNeighbours(themes: ThemeView[], active: number, rootRef: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  const done = useRef(new Set<string>());
  const keep = useRef<HTMLImageElement[]>([]);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || near) return;
    let io: IntersectionObserver | undefined;
    const watch = () => {
      io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io?.disconnect(); } }, { rootMargin: '100% 0px' });
      io.observe(el);
    };
    if (document.readyState === 'complete') watch();
    else window.addEventListener('load', watch, { once: true });
    return () => { io?.disconnect(); window.removeEventListener('load', watch); };
  }, [rootRef, near]);
  useEffect(() => {
    if (!near) return;
    const phone = window.matchMedia('(max-width: 900px)').matches;
    const n = themes.length;
    for (const i of [active + 1, active - 1]) {
      const items = panelItems(themes[((i % n) + n) % n]!, 3);
      for (const it of items) {
        const sizes = phone ? phoneSizes(it.img) : it.img.sizes ?? panelSizes(items.length);
        const key = `${it.img.src}|${sizes}`;
        if (done.current.has(key)) continue;
        done.current.add(key);
        const { srcSet } = getImageProps({ src: it.img.src, alt: '', fill: true, sizes, quality: it.img.quality }).props;
        const img = new window.Image();
        img.decoding = 'async';
        img.sizes = sizes; // before srcset, so the browser picks the same file the panel will
        if (srcSet) img.srcset = srcSet;
        keep.current.push(img);
      }
    }
  }, [near, active, themes]);
}

export function ThemeHorizon({ themes, start = 0 }: { themes: ThemeView[]; start?: number }) {
  const stage = useThemeStage(themes.length, start);
  const { shown, out } = useSwap(stage.active, stage.reduce);
  const theme = themes[stage.active]!;
  const text = themes[shown]!;
  const items = panelItems(theme, 3);
  const sizes = panelSizes(items.length);
  usePreloadNeighbours(themes, stage.active, stage.rootRef);
  const col = COLOURS[theme.slug] ?? FALLBACK;
  const vars = {
    '--theme-tint': col.tint,
    '--theme-accent': col.accent,
    '--theme-light': col.light,
    '--theme-dark': col.dark,
    '--theme-btn': col.btn ?? col.accent,
    '--head-spot': col.head ?? 0,
  } as CSSProperties;

  // Desktop: the stage fits the screen under the header (--hdr-h, --band-h), and a scroll that stops with the section
  // nearly in place is finished so it sits exactly under the header.
  const bandRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useFrameAssist(stage.rootRef, bandRef, stageRef);

  // The front ring card, the trip panels and the button open their page with a quick cream fade (quickFade.ts).
  const fade = useQuickFade();

  // The heading's phrase rolls in (and its line redraws) on each theme change, not on load: the animation class goes
  // on once the first change has happened, and a phrase starts it each time it becomes the visible one.
  const [rolled, setRolled] = useState(false);
  if (!rolled && stage.active !== start) setRolled(true);

  const n = text.count;
  const trips = `${n} ${n === 1 ? 'trip' : 'trips'}`;

  return (
    <section ref={stage.rootRef} className={`${c.root} ${s.section}`} style={vars} {...stage.rootProps} aria-label="Travel by theme">
      <div ref={bandRef} className={s.band}>
        <div className={`container-av ${s.head}`}>
          <div>
            <p className={c.eyebrow}>Travel by theme</p>
            {/* Screen readers and search engines get the stable sentence; the visible phrase follows the theme. All nine
                phrases share one grid cell (the others hidden), so the heading keeps the widest one's size and
                wrapping for every theme. */}
            <h2 className={`${c.h2} ${s.h2}`}>
              <span className="sr-only">Trips for every kind of traveller</span>
              <span aria-hidden="true">
                Trips for{' '}
                <span className={c.who}>
                  {themes.map((t) => (
                    <span key={t.slug} className={t === theme ? `${c.mark} ${rolled ? c.roll : ''}` : c.ghost}>
                      {t.who}
                    </span>
                  ))}
                </span>
              </span>
            </h2>
          </div>
        </div>
      </div>

      <div ref={stageRef} className={s.stage}>
        <div key={theme.slug} className={`${p.fp} ${s.row}`}>
          {items.map((it, j) => (
            <FPanel key={it.key} item={it} index={j} sizes={sizes} linkProps={fade.link(it.href)} />
          ))}
        </div>
        <PhoneTrips key={`m-${theme.slug}`} items={items} fallback={theme.img} link={fade.link} />
        <div className={s.hz} data-curve aria-hidden />
        <div className={s.hzg}>
          <div className={`container-av ${s.grid}`}>
            <div className={`${s.l} ${c.swap} ${out ? c.out : ''}`}>
              <p className={`${c.name} ${s.name}`} aria-live="polite">
                {text.name}
              </p>
              {/* "from ₹32,999 per person · 4 trips", as on the theme's listing page. A theme with no packages keeps the
                  line's height, empty, so nothing below moves on phones. */}
              {n > 0 ? (
                <p className={`${c.price} ${s.price}`}>
                  {text.from ? (
                    <>
                      <span className={c.nw}>
                        from <strong>{text.from}</strong> per person&nbsp;·
                      </span>{' '}
                      <span className={c.nw}>{trips}</span>
                    </>
                  ) : (
                    trips
                  )}
                </p>
              ) : (
                <p className={`${c.price} ${s.price}`} aria-hidden="true">
                  &nbsp;
                </p>
              )}
            </div>
            <ArchRing themes={themes} stage={stage} shown={shown} fade={fade} className={s.ring} />
            <div className={s.r}>
              <Link href={text.href} prefetch={false} className={`${c.btn} ${s.btn}`} {...fade.link(text.href)}>
                See all {text.name} trips →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

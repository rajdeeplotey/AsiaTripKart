'use client';

import Image, { getImageProps } from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { ArchRing } from './ArchRing';
import { headingSans } from '../trending-fonts';
import type { Img, ThemeView } from './data';
import { TEXT_SHADE } from './FPanel';
import { panelItems, useSwap, useThemeStage, type PanelItem } from './useThemeStage';
import { useFrameAssist } from './useFrameAssist';
import { useQuickFade } from './quickFade';
import c from './common.module.css';
import p from './panel.module.css';
import s from './ThemeHorizon.module.css';
// After the style modules: ThemeRow and PhotoRow also import ThemeHorizon.module.css, which must load after
// panel.module.css (its phone rules override .fp at the same specificity).
import { PhotoRow, panelSizes, useThemeWipe } from './PhotoRow';
import { ThemeRow } from './ThemeRow';
import { PhoneThemes } from './PhoneThemes';
import { useSwipe } from '@/hooks/useSwipe';
import { arrowDir, ownsArrowKeys } from '@/lib/carousel-keys';

/** The desktop layout (the photo panels and the slim row); 900px and narrower is the phone layout (PhoneThemes). */
const WIDE_QUERY = '(min-width: 901px)';

/**
 * Travel by theme ("Horizon"): the active theme's top three packages as full-height panels, with the arch ring of
 * the nine themes rising out of a low cream curve at the bottom. The ring turns by arrows, taps, swipes and every 5 s.
 * The photos start at the section's top edge. The heading is one dark glass pill centred at the top ("TRAVEL BY THEME"
 * chip, then "Trips for …"), in the photo's top 60px row, which holds nothing else; each trip block sits in its own
 * panel's top-left corner below that row. The curve and (on phones) the block under the panels take a soft tint of
 * the active theme.
 */

/**
 * Per theme: tint (--theme-tint: the cream curve and the block under it), accent (--theme-accent: the theme name and
 * price on the cream), light (--theme-light: a light tint of the accent for the heading's phrase on the photo), dark
 * (--theme-dark: the "TRAVEL BY THEME" chip's text and "View trip" text, on white) and btn (--theme-btn: the "See all
 * … trips" pill under white text; the accent itself, a shade deeper for Family and Luxury, whose accents give white
 * text under 4.5:1). strongPill: the heading pill's darker background (rgba(20,30,55,.55)), for a theme whose photo is
 * too bright behind it.
 */
type Colours = { tint: string; accent: string; light: string; dark: string; btn?: string; strongPill?: boolean };
const COLOURS: Record<string, Colours> = {
  honeymoon: { tint: '#FBEDEC', accent: '#C2456B', light: '#FFC6D6', dark: '#8E2747' },
  family: { tint: '#FFF6DC', accent: '#D9620C', light: '#FFD0A8', dark: '#9A430A', btn: '#B44F08', strongPill: true },
  adventure: { tint: '#EDF4E7', accent: '#2F6B3F', light: '#C4EBC9', dark: '#1F4A2B' },
  luxury: { tint: '#F5EDD8', accent: '#A97F24', light: '#F6DE9E', dark: '#6E5214', btn: '#8A6618' },
  pilgrimage: { tint: '#FBEFDB', accent: '#A3441C', light: '#FFCBB0', dark: '#74300F' },
  wellness: { tint: '#E8F4EE', accent: '#1F7A6B', light: '#B5EEDF', dark: '#145247' },
  festival: { tint: '#FFEEDF', accent: '#C2337A', light: '#FFC4DB', dark: '#9C215C' },
  wildlife: { tint: '#F0F2DD', accent: '#55691B', light: '#DDEBA6', dark: '#3A4812' },
  cruise: { tint: '#E6F1F9', accent: '#1B6CA8', light: '#BFE0FA', dark: '#114B76', strongPill: true },
};
const FALLBACK = COLOURS.honeymoon!;
/**
 * The phone block's small theme-coloured text (PhoneThemes): the accent where it reads at 4.5:1 or more, else a darker
 * shade of the same theme. On white ("View trip →" in the trip pill): Family 3.68 and Luxury 3.65 take their button
 * shade. On the pale tint (the current theme name and the price in the panel): Honeymoon 4.23 takes its dark shade,
 * Family 3.41 and Luxury 3.13 their button shade.
 */
const ON_WHITE: Record<string, string> = { family: '#B44F08', luxury: '#8A6618' };
const ON_TINT: Record<string, string> = { honeymoon: '#8E2747', family: '#B44F08', luxury: '#8A6618' };
/** A theme's colours as the CSS variables the phone block uses (PhoneThemes). */
const themeVars = (slug: string) => {
  const col = COLOURS[slug] ?? FALLBACK;
  return {
    '--theme-tint': col.tint,
    '--theme-accent': col.accent,
    '--theme-light': col.light,
    '--theme-dark': col.dark,
    '--theme-btn': col.btn ?? col.accent,
    '--pill-bg': col.strongPill ? 'rgba(20, 30, 55, 0.55)' : 'rgba(20, 30, 55, 0.38)',
    '--theme-on-white': ON_WHITE[slug] ?? col.accent,
    '--theme-on-tint': ON_TINT[slug] ?? col.accent,
  } as CSSProperties;
};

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

/** Phones: the 300px-tall strip draws a photo as wide as 300px × its shape, often wider than the screen. */
function phoneSizes(img: Img) {
  return img.focal ? `max(100vw, ${Math.round((300 * img.focal.w) / img.focal.h)}px)` : '100vw';
}

/**
 * Loads the trip photos of the themes either side of the active one in the background, so a theme is ready when the
 * ring turns to it. Starts once the page has loaded and the section is within 1.5 screens of the viewport; each photo is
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
      io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io?.disconnect(); } }, { rootMargin: '150% 0px' });
      io.observe(el);
    };
    if (document.readyState === 'complete') watch();
    else window.addEventListener('load', watch, { once: true });
    return () => { io?.disconnect(); window.removeEventListener('load', watch); };
  }, [rootRef, near]);
  useEffect(() => {
    if (!near) return;
    const phone = window.matchMedia('(max-width: 900px)').matches;
    // Phones (mobile M3) show PhoneThemes, which loads its own photos as they are needed.
    if (phone) return;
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
  usePreloadNeighbours(themes, stage.active, stage.rootRef);
  const col = COLOURS[theme.slug] ?? FALLBACK;
  const vars = {
    '--theme-tint': col.tint,
    '--theme-accent': col.accent,
    '--theme-light': col.light,
    '--theme-dark': col.dark,
    '--theme-btn': col.btn ?? col.accent,
    '--pill-bg': col.strongPill ? 'rgba(20, 30, 55, 0.55)' : 'rgba(20, 30, 55, 0.38)',
  } as CSSProperties;

  // Desktop: the stage fits the screen under the header (--hdr-h, --band-h), and a scroll that stops with the section
  // nearly in place is finished so it sits exactly under the header.
  const bandRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useFrameAssist(stage.rootRef, bandRef, stageRef);

  // The front ring card, the trip panels and the button open their page with a quick cream fade (quickFade.ts).
  const fade = useQuickFade();

  // The heading's phrase rolls in on each theme change, not on load: the animation class goes on once the first change
  // has happened, and a phrase starts it each time it becomes the visible one.
  const [rolled, setRolled] = useState(false);
  if (!rolled && stage.active !== start) setRolled(true);

  // Desktop (wider than 900px): the phrase is a text on the photo, so it fades out and back in with the trip texts
  // (wipe.text) instead of rolling in. Phones keep the roll, with the active theme at once.
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 901px)');
    const read = () => setWide(m.matches);
    read();
    m.addEventListener('change', read);
    return () => m.removeEventListener('change', read);
  }, []);

  // Phones: the pill drops its chip when the whole pill (chip and heading) would be wider than the screen less 32px.
  // Measured with the chip shown, before paint, on every theme change and resize. Until then the CSS default applies.
  const pillRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<'chip' | 'compact' | null>(null);
  useLayoutEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;
    const measure = () => {
      pill.dataset.fit = 'chip';
      const next = pill.offsetWidth > window.innerWidth - 32 ? 'compact' : 'chip';
      pill.dataset.fit = next;
      setFit(next);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [theme.slug]);

  // Desktop theme changes (PhotoRow.tsx): the photo rows wipe in, the texts fade. An arrow or a theme name in the slim
  // row (ThemeRow) turns by `delta` in its direction; nothing happens while a wipe is running.
  const wipe = useThemeWipe(stage.active, stage.reduce, start);
  const phrase = wide ? themes[wipe.text.i]! : theme;
  const pick = (delta: number) => {
    if (!wipe.take(delta < 0 ? -1 : 1)) return;
    stage.go(Math.round(stage.target.current) + delta);
  };

  // Desktop (owner's request): a swipe across the photos, by finger or by mouse (press and drag sideways), turns to
  // the next theme (to the left) or the previous one (to the right), like the row's arrows; so do the Left and Right
  // arrow keys while the section is the slider nearest the window's middle (lib/carousel-keys.ts). Phones: PhoneThemes.
  const pickRef = useRef(pick);
  pickRef.current = pick;
  useSwipe(stageRef, (dir) => pickRef.current(dir), () => window.matchMedia(WIDE_QUERY).matches);
  const rootRef = stage.rootRef;
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const root = rootRef.current;
      if (!root || !window.matchMedia(WIDE_QUERY).matches) return;
      const dir = arrowDir(e, root);
      if (!dir || !ownsArrowKeys(root)) return;
      e.preventDefault();
      pickRef.current(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rootRef]);

  const n = text.count;
  const trips = `${n} ${n === 1 ? 'trip' : 'trips'}`;

  return (
    <section ref={stage.rootRef} data-arrow-carousel="" className={`${c.root} ${s.section} ${headingSans.variable}`} style={vars} {...stage.rootProps} aria-label="Travel by theme">
      {/* The heading pill, centred in the photo's top row: the "TRAVEL BY THEME" chip (the eyebrow) and the section's
          real <h2>, "Trips for {phrase}", which follows the active theme. The pill's width follows the phrase. */}
      <div ref={bandRef} className={s.band}>
        <div ref={pillRef} className={s.pill} data-fit={fit ?? undefined}>
          <p className={s.chip}>Travel by theme</p>
          <h2 className={`${c.h2} ${s.h2}`}>
            Trips for{' '}
            <span key={phrase.slug} className={`${c.mark} ${rolled ? c.roll : ''} ${s.phrase} ${wide && wipe.text.phase !== 'in' ? s.phraseOut : ''}`}>
              {phrase.who}
            </span>
          </h2>
        </div>
      </div>

      <div ref={stageRef} className={s.stage}>
        {wipe.layers.map((l) => (
          <PhotoRow
            key={l.id}
            theme={themes[l.i]!}
            enter={l.enter}
            noRise={l.id > 0}
            textOn={wipe.text.i === l.i && wipe.text.phase !== 'out'}
            dir={l.dir}
            still={stage.reduce !== false}
            fade={fade}
            onDone={() => wipe.done(l.id)}
          />
        ))}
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
      <ThemeRow themes={themes} shown={wipe.text.i} phase={wipe.text.phase} dir={wipe.text.dir} onPick={pick} fade={fade} />
      {/* Phones (900px and narrower, mobile M3): the new photo-led block; the parts above are hidden there (CSS). */}
      <PhoneThemes themes={themes} start={start} fade={fade} colours={themeVars} />
    </section>
  );
}

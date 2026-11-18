'use client';

import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';
import { ArchRing } from './ArchRing';
import type { ThemeView } from './data';
import { FPanel } from './FPanel';
import { panelItems, useSwap, useThemeStage } from './useThemeStage';
import { useFrameAssist } from './useFrameAssist';
import { useQuickFade } from './quickFade';
import c from './common.module.css';
import p from './panel.module.css';
import s from './ThemeHorizon.module.css';

/**
 * Travel by theme ("Horizon"): the active theme's top three packages as full-height panels, with the arch ring of
 * the nine themes rising out of a low cream curve at the bottom. The ring turns by arrows, taps, swipes and every 5 s.
 * The heading band, the curve and (on phones) the block under the panels take a soft tint of the active theme.
 */

/** Per theme: [--theme-tint (background of the heading band and curve), --theme-accent (name, eyebrow, highlight)]. */
const COLOURS: Record<string, [tint: string, accent: string]> = {
  honeymoon: ['#FBEDEC', '#C2456B'],
  family: ['#FFF6DC', '#D9620C'],
  adventure: ['#EDF4E7', '#2F6B3F'],
  luxury: ['#F5EDD8', '#A97F24'],
  pilgrimage: ['#FBEFDB', '#A3441C'],
  wellness: ['#E8F4EE', '#1F7A6B'],
  festival: ['#FFEEDF', '#C2337A'],
  wildlife: ['#F0F2DD', '#55691B'],
  cruise: ['#E6F1F9', '#1B6CA8'],
};
const FALLBACK: [string, string] = ['#FBEDEC', '#C2456B'];
export function ThemeHorizon({ themes, start = 0 }: { themes: ThemeView[]; start?: number }) {
  const stage = useThemeStage(themes.length, start);
  const { shown, out } = useSwap(stage.active, stage.reduce);
  const theme = themes[stage.active]!;
  const text = themes[shown]!;
  const items = panelItems(theme, 3);
  // Panel photos fill a stage up to 760px tall with object-fit: cover, so a 3:2 photo is drawn up to ~1140px wide even
  // when the panel is narrower; a hovered panel widens to 1.45 shares (42vw of three, 60vw of two, all of one).
  const share = Math.ceil((145 / (145 + 100 * (items.length - 1))) * 100);
  const sizes = `(max-width: 900px) 100vw, max(${share}vw, 1140px)`;
  const [tint, accent] = COLOURS[theme.slug] ?? FALLBACK;
  const vars = { '--theme-tint': tint, '--theme-accent': accent } as CSSProperties;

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

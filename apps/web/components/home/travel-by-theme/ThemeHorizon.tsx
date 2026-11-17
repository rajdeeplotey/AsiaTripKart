'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { ArchRing } from './ArchRing';
import type { ThemeView } from './data';
import { FPanel } from './FPanel';
import { panelItems, useSwap, useThemeStage } from './useThemeStage';
import { useFrameAssist } from './useFrameAssist';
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

  // Redraw the line under "every kind" once per theme change (not on load) by re-adding its class, which restarts the
  // animation. Reduced motion: no animation.
  // Desktop: the stage fits the screen under the header (--hdr-h, --band-h), and a scroll that stops with the section
  // nearly in place is finished so it sits exactly under the header.
  const bandRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useFrameAssist(stage.rootRef, bandRef, stageRef);

  const mark = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = mark.current;
    if (first.current || !el) {
      first.current = false;
      return;
    }
    if (stage.reduce !== false) return;
    el.classList.remove(c.draw!);
    void el.offsetWidth; // reflow, so the re-added class starts the animation again
    el.classList.add(c.draw!);
  }, [stage.active, stage.reduce]);

  return (
    <section ref={stage.rootRef} className={`${c.root} ${s.section}`} style={vars} {...stage.rootProps} aria-label="Travel by theme">
      <div ref={bandRef} className={s.band}>
        <div className={`container-av ${s.head}`}>
          <div>
            <p className={c.eyebrow}>Travel by theme</p>
            <h2 className={`${c.h2} ${s.h2}`}>
              Trips for{' '}
              <span ref={mark} className={c.mark}>
                every kind
              </span>{' '}
              of traveller
            </h2>
          </div>
        </div>
      </div>

      <div ref={stageRef} className={s.stage}>
        <div key={theme.slug} className={`${p.fp} ${s.row}`}>
          {items.map((it, j) => (
            <FPanel key={it.key} item={it} index={j} sizes={sizes} />
          ))}
        </div>
        <div className={s.hz} aria-hidden />
        <div className={s.hzg}>
          <div className={`container-av ${s.grid}`}>
            <div className={`${s.l} ${c.swap} ${out ? c.out : ''}`}>
              <p className={`${c.name} ${s.name}`} aria-live="polite">
                {text.name}
              </p>
              <p className={`${c.desc} ${s.desc}`}>{text.line}</p>
            </div>
            <ArchRing themes={themes} stage={stage} shown={shown} className={s.ring} />
            <div className={s.r}>
              <Link href={text.href} prefetch={false} className={`${c.btn} ${s.btn}`}>
                See all {text.name} trips →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

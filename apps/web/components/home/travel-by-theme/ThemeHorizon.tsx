'use client';

import Link from 'next/link';
import { playfairItalic } from '../scroll-motion';
import { ArchRing } from './ArchRing';
import type { ThemeView } from './data';
import { FPanel } from './FPanel';
import { panelItems, useSwap, useThemeStage } from './useThemeStage';
import c from './common.module.css';
import p from './panel.module.css';
import s from './ThemeHorizon.module.css';

/**
 * Travel by theme ("Horizon"): the active theme's top three packages as full-height panels, with the arch ring of
 * the nine themes rising out of a low cream curve at the bottom. The ring turns by arrows, taps, swipes and every 5 s.
 */
export function ThemeHorizon({ themes, start = 0 }: { themes: ThemeView[]; start?: number }) {
  const stage = useThemeStage(themes.length, start);
  const { shown, out } = useSwap(stage.active, stage.reduce);
  const theme = themes[stage.active]!;
  const text = themes[shown]!;
  const items = panelItems(theme, 3);

  return (
    <section ref={stage.rootRef} className={`${c.root} ${s.section} ${playfairItalic.variable}`} {...stage.rootProps} aria-label="Travel by theme">
      <div className={`container-av ${s.head}`}>
        <div>
          <p className={c.eyebrow}>Travel by theme</p>
          <h2 className={`${c.h2} ${s.h2}`}>Trips for every kind of traveller</h2>
        </div>
      </div>

      <div className={s.stage}>
        <div key={theme.slug} className={`${p.fp} ${s.row}`}>
          {items.map((it, j) => (
            <FPanel key={it.key} item={it} index={j} />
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

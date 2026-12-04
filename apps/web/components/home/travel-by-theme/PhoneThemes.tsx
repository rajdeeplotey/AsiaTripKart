'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { ThemeView } from './data';
import type { QuickFade } from './quickFade';
import { panelItems, type PanelItem } from './useThemeStage';
import p from './panel.module.css';
import m from './phone.module.css';

/** The desktop's theme-change wipe (PhotoRow.tsx): 950ms, cubic-bezier(.22, .61, .36, 1), clip and a 1.07 → 1 settle. */
const WIPE_MS = 950;
const WIPE_EASE = 'cubic-bezier(.22, .61, .36, 1)';

type Layer = { id: number; i: number; dir: 1 | -1 };

/**
 * Travel by theme on phones (900px and narrower, mobile M3), in the new desktop design: the photo is the section.
 * One full-width photo block (68svh, 440–600px) holds, top-left, the small "TRAVEL BY THEME" pill and the theme line,
 * a "See all" link at the top right, the theme's trips as a swipe gallery (one photo per screen, small dots), each with
 * its place, name and the desktop's yellow pill (price + "View trip →") at the bottom left, and along the bottom edge
 * one slim row of theme names that swipes sideways. A new theme wipes in over the old one exactly as on desktop (the
 * block's height never changes). Every photo is a link to its trip. The desktop parts of the section are hidden here.
 */
export function PhoneThemes({ themes, start, fade, colours }: { themes: ThemeView[]; start: number; fade: QuickFade; colours: (slug: string) => CSSProperties }) {
  const [active, setActive] = useState(start);
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, i: start, dir: 1 }]);
  const nextId = useRef(1);
  const theme = themes[active]!;

  const pick = (i: number) => {
    if (i === active) return;
    const dir: 1 | -1 = i > active ? 1 : -1;
    setActive(i);
    setLayers((ls) => [...ls.slice(-1), { id: nextId.current++, i, dir }]);
  };

  // The chooser row: the chosen name kept in view, and soft fades on the sides where more names are hidden.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const sync = () => {
      const more = el.scrollWidth - el.clientWidth;
      el.toggleAttribute('data-more-start', more > 1 && el.scrollLeft > 1);
      el.toggleAttribute('data-more-end', more > 1 && el.scrollLeft < more - 1);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', sync);
      ro.disconnect();
    };
  }, []);
  useEffect(() => {
    const el = row.current;
    const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !on) return;
    const r = el.getBoundingClientRect(), c = on.getBoundingClientRect();
    const dx = c.left < r.left + 40 ? c.left - r.left - 40 : c.right > r.right - 40 ? c.right - r.right + 40 : 0;
    if (dx) el.scrollBy({ left: dx, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [active]);

  return (
    <div data-phone-themes className={m.block} style={colours(theme.slug)}>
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

      <div className={m.top}>
        <p className={m.heading}>
          <span className={m.chip}>Travel by theme</span>
          <span className={m.line}>
            Trips for <span className={m.who}>{theme.who}</span>
          </span>
        </p>
        <Link href={theme.href} prefetch={false} className={m.seeAll} {...fade.link(theme.href)}>
          See all
        </Link>
      </div>

      <div ref={row} role="group" aria-label="Choose a theme" className={`${m.row} no-scrollbar`}>
        {themes.map((t, i) => (
          <button key={t.slug} type="button" aria-pressed={i === active} className={m.name} onClick={() => pick(i)}>
            {t.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One theme's trips: a swipe gallery (scroll snap, one photo per screen) with dots, wiped in over the previous theme. */
function ThemeLayer({ theme, dir, enter, fade, onDone, top }: { theme: ThemeView; dir: 1 | -1; enter: boolean; fade: QuickFade; onDone: () => void; top: boolean }) {
  const items = panelItems(theme, 3);
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // The wipe: the new layer is clipped away before its first paint, then (once its first photo is ready, at most
  // 1.2s) uncovered from the side it comes from while its photo settles from 1.07 to 1. Reduced motion: a 200ms fade.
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
          anims.push(ph.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: WIPE_MS, easing: WIPE_EASE })),
        );
      }
      void anims[0]!.finished.then(() => doneRef.current(), () => doneRef.current());
    });
    return () => {
      live = false;
    };
  }, [enter, dir]);

  // Dots follow the gallery.
  useEffect(() => {
    const el = strip.current;
    if (!el || items.length < 2) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setAt(Math.round(el.scrollLeft / (el.clientWidth || 1)));
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  return (
    <div ref={box} className={m.layer} aria-hidden={!top || undefined} inert={!top || undefined}>
      <div ref={strip} className={`${m.strip} no-scrollbar`} aria-label={`${theme.name} trips`} role="group">
        {items.map((it, i) => (
          <Slide key={it.key} item={it} first={i === 0} fade={fade} />
        ))}
      </div>
      {items.length > 1 && (
        <div className={m.dots} aria-hidden>
          {items.map((it, i) => (
            <span key={it.key} className={i === at ? m.dotOn : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

function Slide({ item, first, fade }: { item: PanelItem; first: boolean; fade: QuickFade }) {
  const img = item.img;
  const pos = img.focal ? `${img.focal.fx * 100}% ${img.focal.fy * 100}%` : img.focus;
  return (
    <Link href={item.href} prefetch={false} draggable={false} className={m.slide} {...fade.link(item.href)}>
      <span data-photo className={m.photo}>
        <Image
          src={img.src}
          alt={img.alt}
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
      <span className={m.text}>
        {item.label && <span className={m.label}>{item.label}</span>}
        <b className={m.title}>{item.name}</b>
        <span className={`${p.risePill} ${m.pill}`}>
          {item.price && (
            <span className={p.risePrice}>
              from <strong>{item.price}</strong>
            </span>
          )}
          <span className={p.riseBtn}>
            {item.cta.replace(/\s*→$/, '')} <span className={p.riseArrow}>→</span>
          </span>
        </span>
      </span>
    </Link>
  );
}

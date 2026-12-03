'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { ThemeView } from './data';
import type { QuickFade } from './quickFade';
import type { Stage } from './useThemeStage';
import s from './ArchRing.module.css';

const STEP = 40; // degrees between cards (9 cards)
const PX_PER_CARD = 130; // drag distance that turns the ring by one card (about the gap between cards on screen)

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Card opacity for a ring position: cards more than ~2 places from the front fade out (no slivers at the edges).
 *  `cut` comes from the ring's --arch-cut (CSS): 2.1 by default; the phone layout sets 2, so only the front card and
 *  its two neighbours show. */
function cardOpacity(j: number, pos: number, count: number, cut = 2.1) {
  let d = mod(j - pos, count);
  if (d > count / 2) d -= count;
  return Math.min(1, Math.max(0, cut - Math.abs(d)));
}

/**
 * Travel by theme's arch ring: nine arch cards on a 3D ring, with previous / next arrows and
 * a "01 / 09" counter under it. Arrows and a tap on a side card turn it (easing toward the target every frame;
 * reduced motion: it jumps); a horizontal drag or swipe turns it with the pointer and settles on the nearest card.
 * Each card is a link to its theme's page: the front card opens it (with the quick fade), a side card only comes to
 * the front.
 */
export function ArchRing({
  themes,
  stage,
  shown,
  fade,
  className,
}: {
  themes: ThemeView[];
  stage: Stage;
  shown: number;
  fade: QuickFade;
  className?: string;
}) {
  const { target, go, near, reduce, visible, active, setActive } = stage;
  const count = themes.length;
  const ringRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pos = useRef(target.current);
  const activeRef = useRef(active);
  const start = useRef(target.current).current;
  const drag = useRef<{ x: number; start: number; lastX: number; lastT: number; v: number } | null>(null);
  const moved = useRef(0);

  // Frames run only while the section is on screen.
  useEffect(() => {
    const ring = ringRef.current;
    const wrap = wrapRef.current;
    if (!visible || !ring || !wrap) return;
    const cards = [...ring.children] as HTMLElement[];
    // How many cards show is a CSS setting (--arch-cut), read again when the window is resized.
    let cut = 2.1;
    const readCut = () => {
      const v = parseFloat(getComputedStyle(wrap).getPropertyValue('--arch-cut'));
      cut = Number.isFinite(v) ? v : 2.1;
    };
    readCut();
    window.addEventListener('resize', readCut);
    // Desktop hides the ring (the slim row turns the themes there): it jumps straight to its target, so the active
    // theme changes once, never through the themes in between.
    const hidden = window.matchMedia('(min-width: 901px)');
    let raf = 0;
    // What was last written: a frame with nothing new writes nothing, so a ring at rest costs the page no style, paint
    // or compositing work while the visitor scrolls past it.
    let drawn = NaN;
    let drawnCut = cut;
    const frame = () => {
      const t = target.current;
      const p = reduce !== false || hidden.matches ? t : pos.current + (t - pos.current) * 0.1;
      pos.current = Math.abs(t - p) < 0.0005 ? t : p;
      if (pos.current !== drawn || cut !== drawnCut) {
        drawn = pos.current;
        drawnCut = cut;
        // The radius stays in CSS (--R), so it follows the section's breakpoints when the window is resized.
        ring.style.transform = `translateZ(calc(var(--R) * -1)) rotateY(${(-pos.current * STEP).toFixed(2)}deg)`;
        cards.forEach((c, j) => {
          c.style.opacity = cardOpacity(j, pos.current, count, cut).toFixed(2);
        });
      }
      const i = mod(Math.round(pos.current), count);
      if (i !== activeRef.current) {
        activeRef.current = i;
        setActive(i);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', readCut);
    };
  }, [visible, reduce, count, target, setActive]);

  // Dragging: the ring follows the pointer (or finger) as it moves, then settles on the nearest card when released;
  // a quick flick carries it on by up to two more cards. The drag can end anywhere on the page.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      moved.current = Math.max(moved.current, Math.abs(dx));
      if (moved.current < 4) return;
      wrapRef.current?.setAttribute('data-dragging', '');
      const dt = e.timeStamp - d.lastT;
      if (dt > 0) d.v = d.v * 0.6 + (-(e.clientX - d.lastX) / PX_PER_CARD / dt) * 0.4; // cards per ms, smoothed
      d.lastX = e.clientX;
      d.lastT = e.timeStamp;
      const t = d.start - dx / PX_PER_CARD;
      pos.current = t; // follow exactly, no easing lag
      go(t); // also holds auto-advance
    };
    const end = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      wrapRef.current?.removeAttribute('data-dragging');
      if (moved.current < 4) return; // a tap: the card's click handler takes it
      const v = e.type === 'pointerup' && e.timeStamp - d.lastT < 100 ? d.v : 0; // paused before letting go: no flick
      const fling = Math.max(-2, Math.min(2, v * 150)); // ~1 extra card for a brisk flick, at most 2
      go(Math.round(pos.current + fling));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, [go]);

  const n = String(shown + 1).padStart(2, '0');

  return (
    <div data-ring className={`${s.ringbox} ${className ?? ''}`} style={{ '--tint': themes[active]?.tint } as CSSProperties}>
      <div
        ref={wrapRef}
        className={s.ringwrap}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          drag.current = { x: e.clientX, start: pos.current, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
          moved.current = 0;
        }}
      >
        {/* The first paint matches the starting theme, so nothing jumps when the script takes over. */}
        <div ref={ringRef} className={s.ring} style={{ transform: `translateZ(calc(var(--R) * -1)) rotateY(${-start * STEP}deg)` }}>
          {themes.map((t, j) => (
            <Link
              key={t.slug}
              href={t.href}
              prefetch={false}
              draggable={false}
              className={`${s.card} ${j === active ? s.on : ''}`}
              style={{ transform: `rotateY(${j * STEP}deg) translateZ(var(--R))`, opacity: cardOpacity(j, start, count) }}
              aria-current={j === active ? 'true' : undefined}
              onClick={(e) => {
                // e.detail 0: Enter. A drag that ends on a card is not a tap.
                const tap = e.detail === 0 || moved.current < 4;
                if (tap && j === activeRef.current) return fade.open(e, t.href);
                e.preventDefault();
                if (tap) go(near(j));
              }}
              onPointerEnter={() => fade.prefetch(t.href)}
              onFocus={(e) => {
                fade.prefetch(t.href);
                if (e.currentTarget.matches(':focus-visible') && j !== activeRef.current) go(near(j));
              }}
            >
              <Image src={t.img.src} alt="" fill sizes="160px" draggable={false} className={s.img} style={t.img.focus ? { objectPosition: t.img.focus } : undefined} />
              <span className={s.cardName}>{t.name}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className={s.bar}>
        <button type="button" className={s.arrow} aria-label="Previous theme" onClick={() => go(target.current - 1)}>
          ←
        </button>
        <div className={s.count}>
          <b>{n}</b> / {String(count).padStart(2, '0')}
          <span className={s.prog}>
            <i style={{ transform: `translateX(${shown * 100}%)` }} />
          </span>
        </div>
        <button type="button" className={s.arrow} aria-label="Next theme" onClick={() => go(target.current + 1)}>
          →
        </button>
      </div>
    </div>
  );
}

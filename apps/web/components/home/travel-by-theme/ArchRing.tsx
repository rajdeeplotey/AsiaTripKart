'use client';

import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { ThemeView } from './data';
import type { Stage } from './useThemeStage';
import s from './ArchRing.module.css';

const STEP = 40; // degrees between cards (9 cards)

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Card opacity for a ring position: cards more than ~2 places from the front fade out (no slivers at the edges). */
function cardOpacity(j: number, pos: number, count: number) {
  let d = mod(j - pos, count);
  if (d > count / 2) d -= count;
  return Math.min(1, Math.max(0, 2.1 - Math.abs(d)));
}

/**
 * Travel by theme's arch ring: nine arch cards on a 3D ring, with previous / next arrows and
 * a "01 / 09" counter under it. Arrows, a tap on a side card and a horizontal drag or swipe (over 30px) turn it; the
 * position eases toward the target every frame (reduced motion: it jumps).
 */
export function ArchRing({ themes, stage, shown, className }: { themes: ThemeView[]; stage: Stage; shown: number; className?: string }) {
  const { target, go, near, reduce, visible, active, setActive } = stage;
  const count = themes.length;
  const ringRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pos = useRef(target.current);
  const activeRef = useRef(active);
  const start = useRef(target.current).current;
  const down = useRef<number | null>(null);
  const moved = useRef(0);

  // Frames run only while the section is on screen.
  useEffect(() => {
    const ring = ringRef.current;
    const wrap = wrapRef.current;
    if (!visible || !ring || !wrap) return;
    const R = parseFloat(getComputedStyle(wrap).getPropertyValue('--R')) || 204;
    const cards = [...ring.children] as HTMLElement[];
    let raf = 0;
    const frame = () => {
      const t = target.current;
      const p = reduce !== false ? t : pos.current + (t - pos.current) * 0.1;
      pos.current = Math.abs(t - p) < 0.0005 ? t : p;
      ring.style.transform = `translateZ(${-R}px) rotateY(${(-pos.current * STEP).toFixed(2)}deg)`;
      cards.forEach((c, j) => {
        c.style.opacity = cardOpacity(j, pos.current, count).toFixed(2);
      });
      const i = mod(Math.round(pos.current), count);
      if (i !== activeRef.current) {
        activeRef.current = i;
        setActive(i);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [visible, reduce, count, target, setActive]);

  // A drag that started on the ring ends anywhere on the page.
  useEffect(() => {
    const up = (e: PointerEvent) => {
      if (down.current === null) return;
      const d = e.clientX - down.current;
      moved.current = Math.abs(d);
      down.current = null;
      if (moved.current > 30) go(target.current + (d < 0 ? 1 : -1));
    };
    const cancel = () => {
      down.current = null;
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [go, target]);

  const n = String(shown + 1).padStart(2, '0');

  return (
    <div className={`${s.ringbox} ${className ?? ''}`} style={{ '--tint': themes[active]?.tint } as CSSProperties}>
      <div
        ref={wrapRef}
        className={s.ringwrap}
        onPointerDown={(e) => {
          down.current = e.clientX;
          moved.current = 0;
        }}
      >
        {/* The first paint matches the starting theme, so nothing jumps when the script takes over. */}
        <div ref={ringRef} className={s.ring} style={{ transform: `translateZ(calc(var(--R) * -1)) rotateY(${-start * STEP}deg)` }}>
          {themes.map((t, j) => (
            <button
              key={t.slug}
              type="button"
              className={`${s.card} ${j === active ? s.on : ''}`}
              style={{ transform: `rotateY(${j * STEP}deg) translateZ(var(--R))`, opacity: cardOpacity(j, start, count) }}
              aria-current={j === active ? 'true' : undefined}
              onClick={(e) => {
                // e.detail 0: Enter or Space. A drag that ends on a card is not a tap.
                if (e.detail === 0 || moved.current < 8) go(near(j));
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible') && j !== activeRef.current) go(near(j));
              }}
            >
              <Image src={t.img.src} alt="" fill sizes="160px" draggable={false} className={s.img} style={t.img.focus ? { objectPosition: t.img.focus } : undefined} />
              <span className={s.cardName}>{t.name}</span>
            </button>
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

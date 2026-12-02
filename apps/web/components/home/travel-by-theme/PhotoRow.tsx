'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ThemeView } from './data';
import { FPanel } from './FPanel';
import type { QuickFade } from './quickFade';
import { panelItems } from './useThemeStage';
import p from './panel.module.css';
import s from './ThemeHorizon.module.css';

// Panel photos fill a stage up to 760px tall with object-fit: cover, so a 3:2 photo is drawn up to ~1140px wide even
// when the panel is narrower; a hovered panel widens to 1.45 shares (42vw of three, 60vw of two, all of one).
export function panelSizes(count: number) {
  const share = Math.ceil((145 / (145 + 100 * (count - 1))) * 100);
  return `(max-width: 900px) 100vw, max(${share}vw, 1140px)`;
}

const WIPE_MS = 950;
const TEXT_MS = 220; // the texts fade out, change, and fade back in, 220ms each way
const FADE_MS = 200; // reduced motion: the new photos only fade in

/** cubic-bezier(x1, y1, x2, y2) as a function of time (0 … 1), like the CSS timing function. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}
const EASE = bezier(0.22, 0.61, 0.36, 1);
const STEPS = 30;

/**
 * Wipes a row of trip photos in over the row below it, as one piece, in 950ms (cubic-bezier(.22, .61, .36, 1)): next
 * (dir 1) uncovers it from the right edge to the left, previous (dir -1) from the left edge to the right, and the photos
 * settle from scale 1.07 to 1 meanwhile. Each panel's photo box is clipped and scaled on its own (the texts are not
 * clipped), with the clip of every frame worked out so the edge is one straight line across the panels, scale included.
 * Only clip-path and transform are animated. Reduced motion: the row fades in, 200ms.
 */
function animateIn(row: HTMLElement, dir: number, still: boolean): Animation[] {
  if (still) return [row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease', fill: 'both' })];
  const W = row.clientWidth;
  const medias = [...row.querySelectorAll<HTMLElement>(`.${CSS.escape(p.media!)}`)];
  if (medias.length > 1) return slideIn(row, medias, dir);
  return medias.map((m) => {
    const x0 = (m.parentElement as HTMLElement).offsetLeft;
    const w = m.offsetWidth;
    const frames: Keyframe[] = [];
    for (let k = 0; k <= STEPS; k++) {
      const t = k / STEPS;
      const pr = EASE(t);
      const sc = 1.07 - 0.07 * pr;
      const edge = dir > 0 ? W * (1 - pr) : W * pr; // in row px: uncovered right of it (next) or left of it (previous)
      const local = Math.min(w, Math.max(0, (edge - x0 - w / 2) / sc + w / 2)); // the same line in the box's own px
      frames.push({
        offset: t,
        clipPath: dir > 0 ? `inset(0px 0px 0px ${local.toFixed(2)}px)` : `inset(0px ${(w - local).toFixed(2)}px 0px 0px)`,
        transform: `scale(${sc.toFixed(4)})`,
      });
    }
    return m.animate(frames, { duration: WIPE_MS, easing: 'linear', fill: 'both' });
  });
}

const SLIDE_MS = 820;
const SLIDE_GAP = 130;

/**
 * THE RULE: an incoming theme with two or three photos ("one after another"). Each panel (photo, trip name, price and
 * button together) slides in on its own from outside the row, over the old row, which stays still and dims to 62%.
 * Next (dir 1): from the right, the left panel first; previous: from the left, the right panel first. 820ms each,
 * cubic-bezier(.22, .61, .36, 1), 130ms apart; transform only. A single-photo theme keeps the wipe (animateIn).
 */
function slideIn(row: HTMLElement, medias: HTMLElement[], dir: number): Animation[] {
  const W = row.clientWidth;
  const panels = medias.map((m) => m.parentElement as HTMLElement);
  const order = dir > 0 ? panels : [...panels].reverse();
  const anims = order.map((el, i) => {
    const x0 = el.offsetLeft;
    const from = dir > 0 ? W - x0 : -(x0 + el.offsetWidth);
    return el.animate([{ transform: `translateX(${Math.round(from)}px)` }, { transform: 'translateX(0px)' }], {
      duration: SLIDE_MS,
      delay: i * SLIDE_GAP,
      easing: 'cubic-bezier(.22,.61,.36,1)',
      fill: 'both',
    });
  });
  const old = row.previousElementSibling as HTMLElement | null;
  if (old) {
    const total = SLIDE_MS + (order.length - 1) * SLIDE_GAP;
    anims.push(old.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.62)', offset: 0.35 }, { filter: 'brightness(.62)' }], { duration: total, easing: 'ease-out', fill: 'both' }));
  }
  return anims;
}

/**
 * One theme's row of trip panels (desktop). The first row rises in as before; a row that arrives by a theme change is
 * wiped in over the previous one (enter) and does not rise. textOn: its trip texts are shown (they fade, panel.module.css
 * .txtOff). onDone: the wipe has finished (at once when the row is hidden, on phones).
 */
export function PhotoRow({
  theme,
  enter,
  noRise,
  textOn,
  dir,
  still,
  fade,
  onDone,
}: {
  theme: ThemeView;
  enter: boolean;
  noRise: boolean;
  textOn: boolean;
  dir: number;
  still: boolean;
  fade: QuickFade;
  onDone: () => void;
}) {
  const items = panelItems(theme, 3);
  const sizes = panelSizes(items.length);
  const ref = useRef<HTMLDivElement>(null);
  // Two or three photos: the one pointed at or focused (null: none, all equal). Kept until the pointer leaves the whole
  // row, so moving from one photo to the next glides from the current widths (panel.module.css .fp[data-n]).
  const multi = items.length > 1;
  // The photo pointed at wins; else the one with keyboard focus.
  const [pointed, setPointed] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const hot = pointed ?? focused;
  const [wiping, setWiping] = useState(enter && !still);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useLayoutEffect(() => {
    const row = ref.current;
    if (!enter || !row) return;
    let live = true;
    const finish = () => {
      if (!live) return;
      setWiping(false);
      doneRef.current();
    };
    if (!row.clientWidth) {
      finish();
      return;
    }
    const anims = animateIn(row, dir, still);
    Promise.all(anims.map((a) => a.finished))
      .then(() => {
        anims.forEach((a) => a.cancel());
        finish();
      })
      .catch(() => {});
    return () => {
      live = false;
      anims.forEach((a) => a.cancel());
    };
    // Once, when the row arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className={`${p.fp} ${s.row} ${noRise ? p.noRise : ''} ${wiping ? p.wiping : ''} ${textOn ? '' : p.txtOff}`}
      data-n={multi ? items.length : undefined}
      data-hot={multi && hot !== null ? hot : undefined}
      onPointerLeave={multi ? () => setPointed(null) : undefined}
    >
      {items.map((it, j) => (
        <FPanel
          key={it.key}
          item={it}
          index={j}
          sizes={sizes}
          linkProps={fade.link(it.href)}
          multi={multi}
          hot={multi && hot === j}
          onPoint={multi ? () => setPointed(j) : undefined}
          onFocusChange={multi ? (on) => setFocused((f) => (on ? j : f === j ? null : f)) : undefined}
        />
      ))}
    </div>
  );
}

export type TextPhase = 'in' | 'out' | 'pre';
type Layer = { i: number; id: number; dir: number; enter: boolean };

/**
 * Desktop theme changes. layers: the photo rows, the newest on top; a new one is wiped in over the last and the older one
 * is removed when the wipe ends. text: the theme whose texts are shown and their phase (texts fade out in 220ms, the new
 * theme's are placed 14px back ('pre') and fade in over 220ms). A change that comes during a wipe waits for its end
 * (busy; the row's arrows and names are ignored from the click to the end of the wipe, take), then the latest theme follows. dirRef: the direction of the
 * next change (1 next, -1 previous; automatic changes go next). Reduced motion (or not yet known): texts change at once.
 */
export function useThemeWipe(active: number, reduce: boolean | null, start: number) {
  const [layers, setLayers] = useState<Layer[]>([{ i: start, id: 0, dir: 1, enter: false }]);
  const [text, setText] = useState<{ i: number; phase: TextPhase; dir: number }>({ i: start, phase: 'in', dir: 1 });
  const busy = useRef(false);
  const lockUntil = useRef(0);
  const dirRef = useRef(1);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const [tick, setTick] = useState(0);
  const top = layers[layers.length - 1]!.i;

  useEffect(() => {
    if (busy.current || active === top) return;
    busy.current = true;
    const dir = dirRef.current;
    dirRef.current = 1;
    setLayers((l) => [l[l.length - 1]!, { i: active, id: nextId.current++, dir, enter: true }]);
    if (reduce !== false) {
      setText({ i: active, phase: 'in', dir });
      return;
    }
    setText((t) => ({ ...t, phase: 'out', dir }));
    timers.current.push(
      window.setTimeout(() => {
        setText({ i: active, phase: 'pre', dir });
        // Two frames, so the new texts are drawn in their starting place before they move.
        requestAnimationFrame(() => requestAnimationFrame(() => setText({ i: active, phase: 'in', dir })));
      }, TEXT_MS),
    );
  }, [active, top, reduce, tick]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const done = useCallback((id: number) => {
    setLayers((l) => l.filter((x) => x.id >= id));
    busy.current = false;
    lockUntil.current = 0;
    setTick((x) => x + 1);
  }, []);

  // take(dir): the row's controls lock from the click itself (the change reaches `active` a frame or more later) until
  // the wipe ends, at most WIPE_MS + 600ms should a click not change the theme; false while locked.
  const take = useCallback((dir: number) => {
    if (busy.current || performance.now() < lockUntil.current) return false;
    lockUntil.current = performance.now() + WIPE_MS + 600;
    dirRef.current = dir;
    return true;
  }, []);

  return { layers, text, done, take };
}

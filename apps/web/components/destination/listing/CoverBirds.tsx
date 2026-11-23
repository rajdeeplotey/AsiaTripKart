'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import s from './listing.module.css';

// The six birds painted in the Japan cover poster's sky (public/cover images/japan1.png), made to glide and beat their
// wings (config.coverBirds). The owner's files in public/cover images/japan-birds/: bird-0…5.png are the birds cut out
// of the poster at its own pixel size, birds-eraser.png paints clean sky (and letter edges) over the painted birds.
// Everything is placed in % of the WHOLE poster picture (1672 x 941): .coverBirds is a box of exactly that picture,
// laid over it inside the poster frame (ListingHero). Values copied unchanged from the owner's reference.html.
// Each bird is three stacked layers of its sprite: the body (wings cut out, evenodd) and each wing, which rotates
// about its shoulder (transform-origin). With no script (server render, reduced motion) every bird sits exactly where
// it is painted, so the cover looks as it always has.
const BASE = '/cover%20images/japan-birds/';

const BIRDS = [
  { im: "bird-0.png", left: "8.433%", top: "30.606%", width: "3.11%", ratio: "52/44",
    body: "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 33% 47%, 38% 28%, 78% 4%, 100% 0%, 100% 30%, 62% 46%, 33% 47%, 0% 0%, 22% 57%, 52% 57%, 52% 100%, 18% 100%, 22% 57%, 0% 0%)",
    wingA: "polygon(33% 47%, 38% 28%, 78% 4%, 100% 0%, 100% 30%, 62% 46%)", originA: "45% 47%",
    wingB: "polygon(22% 57%, 52% 57%, 52% 100%, 18% 100%)", originB: "40% 57%" },
  { im: "bird-1.png", left: "18.182%", top: "33.794%", width: "3.05%", ratio: "51/51",
    body: "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 48% 6%, 100% 6%, 100% 38%, 62% 31%, 48% 22%, 48% 6%, 0% 0%, 28% 36%, 62% 36%, 68% 100%, 32% 100%, 28% 36%, 0% 0%)",
    wingA: "polygon(48% 6%, 100% 6%, 100% 38%, 62% 31%, 48% 22%)", originA: "49% 18%",
    wingB: "polygon(28% 36%, 62% 36%, 68% 100%, 32% 100%)", originB: "45% 36%" },
  { im: "bird-2.png", left: "22.488%", top: "37.301%", width: "2.632%", ratio: "44/41",
    body: "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 30% 48%, 40% 30%, 85% 4%, 100% 6%, 96% 30%, 62% 46%, 30% 48%, 0% 0%, 16% 62%, 50% 62%, 48% 100%, 14% 100%, 16% 62%, 0% 0%)",
    wingA: "polygon(30% 48%, 40% 30%, 85% 4%, 100% 6%, 96% 30%, 62% 46%)", originA: "42% 47%",
    wingB: "polygon(16% 62%, 50% 62%, 48% 100%, 14% 100%)", originB: "35% 62%" },
  { im: "bird-3.png", left: "14.653%", top: "40.914%", width: "2.871%", ratio: "48/34",
    body: "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 56% 8%, 100% 8%, 100% 44%, 56% 38%, 56% 8%, 0% 0%, 26% 35%, 58% 35%, 56% 100%, 28% 100%, 26% 35%, 0% 0%)",
    wingA: "polygon(56% 8%, 100% 8%, 100% 44%, 56% 38%)", originA: "56% 26%",
    wingB: "polygon(26% 35%, 58% 35%, 56% 100%, 28% 100%)", originB: "42% 35%" },
  { im: "bird-4.png", left: "10.526%", top: "42.933%", width: "3.05%", ratio: "51/47",
    body: "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 36% 53%, 38% 3%, 62% 3%, 68% 53%, 36% 53%, 0% 0%, 0% 56%, 40% 56%, 40% 84%, 0% 80%, 0% 56%, 0% 0%)",
    wingA: "polygon(36% 53%, 38% 3%, 62% 3%, 68% 53%)", originA: "52% 55%",
    wingB: "polygon(0% 56%, 40% 56%, 40% 84%, 0% 80%)", originB: "40% 68%" },
  { im: "bird-5.png", left: "5.024%", top: "45.696%", width: "2.871%", ratio: "48/41",
    body: "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 46% 31%, 50% 3%, 80% 3%, 100% 28%, 100% 48%, 62% 36%, 46% 31%, 0% 0%, 24% 50%, 56% 50%, 52% 100%, 28% 100%, 24% 50%, 0% 0%)",
    wingA: "polygon(46% 31%, 50% 3%, 80% 3%, 100% 28%, 100% 48%, 62% 36%)", originA: "55% 33%",
    wingB: "polygon(24% 50%, 56% 50%, 52% 100%, 28% 100%)", originB: "40% 50%" },
];

/** Per-bird depth: slower, wider strong/rest cycles and wing beats for the nearer birds (reference.html DEPTH). */
const DEPTH = [.9, .35, .2, .55, .75, 1];
/** The motion eases in over this long when the loop starts or resumes, so no bird jumps from its painted place. */
const EASE_IN_MS = 800;

export function CoverBirds() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const B = Array.from(el.querySelectorAll<HTMLElement>('[data-bird]')).map((node, i) => ({
      el: node, wa: node.children[1] as HTMLElement, wb: node.children[2] as HTMLElement,
      p: i * 1.7, q: i * 2.3 + 1, w1: .34 + (i % 3) * .05, w2: .27 + (i % 4) * .04, ax: 9 + (i % 3) * 3, ay: 6 + (i % 2) * 3, depth: DEPTH[i] ?? 1,
    }));
    // k: smaller travel on small screens. The box's width is read on resize only, never per frame.
    let k = Math.min(1, el.clientWidth / 1400);
    const ro = new ResizeObserver(([e]) => { if (e) k = Math.min(1, e.contentRect.width / 1400); });
    ro.observe(el);

    let running = false, raf = 0, since = 0;
    const frame = (now: number) => {
      const t = now / 1000;
      const g0 = Math.min(1, (now - since) / EASE_IN_MS), g = g0 * g0 * (3 - 2 * g0);
      for (const b of B) {
        const P = 7.5 + b.depth * 4;                                                    // one strong/rest cycle, seconds
        const u = Math.sin(t * 6.283 / P + b.p * 2.1);
        const e0 = Math.min(1, Math.max(0, (u + .25) / .6)), env = e0 * e0 * (3 - 2 * e0); // 0 = resting, 1 = strong flapping
        const beat = Math.sin(t * (5.6 + b.depth * 1.1) + b.q);                         // one wing beat
        const a = beat * (4.5 + 21 * env) * g;                                          // wing angle in degrees
        const x = Math.sin(t * b.w1 + b.p) * b.ax * k * .55 * g;
        const y = (Math.sin(t * b.w2 + b.q) * b.ay * .55 - beat * (.3 + 1.4 * env) - env * 3 + 1.5) * k * g;
        const r = Math.cos(t * b.w1 + b.p) * 2.2 * g;
        b.wa.style.transform = `rotate(${(-a).toFixed(2)}deg)`;
        b.wb.style.transform = `rotate(${a.toFixed(2)}deg)`;
        b.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg)`;
      }
      if (running) raf = requestAnimationFrame(frame);
    };
    let onScreen = false;
    const start = () => {
      if (running || !onScreen || document.hidden) return;
      running = true; since = performance.now();
      el.setAttribute('data-live', '');
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const io = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; if (onScreen) start(); else stop(); });
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    return () => { stop(); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  return (
    <div ref={box} className={s.coverBirds} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the owner's patch, placed in % of the poster: no resizing, no lazy fade */}
      <img className={s.coverEraser} src={`${BASE}birds-eraser.png`} alt="" width={376} height={216} decoding="async" />
      {BIRDS.map((b) => (
        <div key={b.im} data-bird className={s.coverBird} style={{ left: b.left, top: b.top, width: b.width, aspectRatio: b.ratio, '--im': `url(${BASE}${b.im})` } as CSSProperties}>
          <i style={{ clipPath: b.body }} />
          <i style={{ clipPath: b.wingA, transformOrigin: b.originA }} />
          <i style={{ clipPath: b.wingB, transformOrigin: b.originB }} />
        </div>
      ))}
    </div>
  );
}

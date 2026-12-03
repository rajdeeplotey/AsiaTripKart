'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import s from './listing.module.css';

// The six birds painted in the Japan cover poster's sky (public/cover images/japan1.0.png, 1671 x 941), made to glide
// and beat their wings (config.coverBirds). The owner's files in public/cover images/japan-birds/: bird-0…5.png are the
// birds cut out of this poster at its own pixel size, birds-eraser.png (388 x 199) paints clean sky and clean letter
// edges over the painted birds. Everything is placed in % of the WHOLE poster picture: .coverBirds is a box of exactly
// that picture, laid over it inside the poster frame (ListingHero). Values copied unchanged from the owner's
// reference.html. Each bird is three stacked layers of its sprite: the body (keeping a copy of each wing's root, so no
// gap opens at the shoulder) and each wing, which turns about its shoulder (transform-origin) by the bird's own
// multiplier (ka, kb). With no script (server render, reduced motion) every bird sits exactly where it is painted.
// `?v=2`: the files kept their names when they were replaced for this poster, so the URLs change to skip old caches.
const BASE = '/cover%20images/japan-birds/';
const V = '?v=2';

const BIRDS = [
  { im: 'bird-0.png', left: '7.181%', top: '27.843%', width: '3.591%', ratio: '60/50', ka: -1, kb: 1, dir: -1,
    body: 'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 51.2% 24.2%, 58.0% 18.0%, 70.0% 8.0%, 77.0% 1.0%, 90.0% 1.0%, 91.0% 13.0%, 84.0% 25.0%, 74.0% 36.0%, 67.1% 44.6%, 51.2% 24.2%, 0% 0%, 57.3% 65.1%, 58.0% 76.0%, 57.0% 92.0%, 53.0% 99.0%, 46.0% 99.0%, 38.0% 88.0%, 31.0% 76.0%, 30.9% 75.8%, 57.3% 65.1%, 0% 0%)',
    wingA: 'polygon(36% 47%, 40% 38%, 47% 28%, 58% 18%, 70% 8%, 77% 1%, 90% 1%, 91% 13%, 84% 25%, 74% 36%, 66% 46%, 60% 49%)', originA: '49% 47%',
    wingB: 'polygon(28% 60%, 57% 60%, 58% 76%, 57% 92%, 53% 99%, 46% 99%, 38% 88%, 31% 76%, 28% 66%)', originB: '42% 60%' },
  { im: 'bird-1.png', left: '17.115%', top: '30.499%', width: '3.291%', ratio: '55/45', ka: -0.9, kb: 1, dir: -1,
    body: 'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 63.3% 43.7%, 64.0% 46.0%, 68.0% 60.0%, 70.0% 78.0%, 69.0% 95.0%, 62.0% 100.0%, 48.0% 100.0%, 38.0% 82.0%, 30.0% 66.0%, 27.8% 58.2%, 63.3% 43.7%, 0% 0%)',
    wingA: 'polygon(33% 20%, 36% 10%, 45% 4%, 62% 3%, 73% 7%, 77% 14%, 72% 20%)', originA: '53% 20%',
    wingB: 'polygon(26% 33%, 60% 33%, 64% 46%, 68% 60%, 70% 78%, 69% 95%, 62% 100%, 48% 100%, 38% 82%, 30% 66%, 25% 48%)', originB: '44% 34%' },
  { im: 'bird-2.png', left: '21.783%', top: '33.900%', width: '2.633%', ratio: '44/39', ka: -1, kb: 1, dir: -1,
    body: 'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 53.2% 24.5%, 60.0% 19.0%, 72.0% 10.0%, 82.0% 2.0%, 90.0% 2.0%, 90.0% 18.0%, 83.0% 30.0%, 75.0% 40.0%, 71.5% 44.0%, 53.2% 24.5%, 0% 0%, 57.0% 65.5%, 57.0% 72.0%, 54.0% 84.0%, 48.0% 95.0%, 34.0% 95.0%, 28.0% 84.0%, 26.5% 73.3%, 57.0% 65.5%, 0% 0%)',
    wingA: 'polygon(38% 46%, 42% 36%, 50% 27%, 60% 19%, 72% 10%, 82% 2%, 90% 2%, 90% 18%, 83% 30%, 75% 40%, 68% 48%)', originA: '53% 46%',
    wingB: 'polygon(26% 59%, 57% 59%, 57% 72%, 54% 84%, 48% 95%, 34% 95%, 28% 84%, 26% 70%)', originB: '41% 60%' },
  { im: 'bird-3.png', left: '12.986%', top: '37.194%', width: '3.351%', ratio: '56/33', ka: -0.9, kb: 1, dir: -1,
    body: 'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 66.5% 47.1%, 67.0% 55.0%, 67.0% 72.0%, 66.0% 88.0%, 61.0% 97.0%, 53.0% 96.0%, 46.0% 82.0%, 40.0% 66.0%, 38.8% 61.1%, 66.5% 47.1%, 0% 0%)',
    wingA: 'polygon(50% 18%, 54% 9%, 62% 3%, 72% 4%, 78% 11%, 77% 19%)', originA: '63% 18%',
    wingB: 'polygon(36% 39%, 66% 39%, 67% 55%, 67% 72%, 66% 88%, 61% 97%, 53% 96%, 46% 82%, 40% 66%, 36% 50%)', originB: '51% 40%' },
  { im: 'bird-4.png', left: '8.977%', top: '39.745%', width: '3.471%', ratio: '58/41', ka: -1, kb: 1, dir: 1,
    body: 'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 41.0% 54.2%, 41.0% 52.0%, 41.0% 36.0%, 42.0% 20.0%, 44.0% 3.0%, 57.0% 3.0%, 64.0% 17.0%, 70.0% 32.0%, 72.1% 44.4%, 41.0% 54.2%, 0% 0%, 15.0% 51.0%, 30.0% 51.0%, 41.0% 56.0%, 41.8% 63.9%, 41.3% 66.2%, 33.0% 69.0%, 17.0% 63.0%, 15.0% 51.0%, 0% 0%)',
    wingA: 'polygon(41% 68%, 41% 52%, 41% 36%, 42% 20%, 44% 3%, 57% 3%, 64% 17%, 70% 32%, 73% 50%, 70% 68%)', originA: '54% 66%',
    wingB: 'polygon(15% 51%, 30% 51%, 41% 56%, 42% 66%, 33% 69%, 17% 63%)', originB: '42% 63%' },
  { im: 'bird-5.png', left: '3.172%', top: '41.658%', width: '3.471%', ratio: '58/39', ka: -1, kb: 1, dir: -1,
    body: 'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 49.7% 15.6%, 58.0% 9.0%, 62.0% 2.0%, 74.0% 2.0%, 77.0% 16.0%, 71.0% 27.0%, 64.0% 36.0%, 61.4% 35.8%, 49.7% 15.6%, 0% 0%, 58.1% 56.5%, 59.0% 62.0%, 60.0% 76.0%, 59.0% 90.0%, 55.0% 98.0%, 48.0% 96.0%, 40.0% 82.0%, 34.0% 70.0%, 58.1% 56.5%, 0% 0%)',
    wingA: 'polygon(34% 34%, 38% 25%, 48% 17%, 58% 9%, 62% 2%, 74% 2%, 77% 16%, 71% 27%, 64% 36%)', originA: '49% 34%',
    wingB: 'polygon(28% 50%, 57% 50%, 59% 62%, 60% 76%, 59% 90%, 55% 98%, 48% 96%, 40% 82%, 33% 68%, 28% 58%)', originB: '43% 51%' },
];

/** Per-bird depth: slower, wider strong/rest cycles and wing beats for the nearer birds (reference.html DEPTH). */
const DEPTH = [.9, .35, .2, .55, .75, 1];
/** On the very first start the motion eases in over this long, so no bird jumps from its painted place. */
const EASE_IN_MS = 800;

export function CoverBirds() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const B = Array.from(el.querySelectorAll<HTMLElement>('[data-bird]')).map((node, i) => ({
      el: node, wa: node.children[1] as HTMLElement, wb: node.children[2] as HTMLElement,
      ka: +(node.dataset.ka ?? -1), kb: +(node.dataset.kb ?? 1), dir: +(node.dataset.dir ?? -1), fx: 0,
      p: i * 1.7, q: i * 2.3 + 1, w1: .34 + (i % 3) * .05, w2: .27 + (i % 4) * .04, ax: 9 + (i % 3) * 3, ay: 6 + (i % 2) * 3, depth: DEPTH[i] ?? 1,
    }));
    // k: smaller travel on small screens. The box's width is read on resize only, never per frame.
    let k = Math.min(1, el.clientWidth / 1400);
    const ro = new ResizeObserver(([e]) => { if (e) k = Math.min(1, e.contentRect.width / 1400); });
    ro.observe(el);

    // The motion's clock runs only while the birds move, so after a pause (off screen, tab hidden) every bird carries
    // on from exactly the pose it stopped in: nothing jumps.
    let running = false, raf = 0, last = 0, clock = 0, first = 0;
    const frame = (now: number) => {
      const dt = Math.min(.05, last ? (now - last) / 1000 : 0);
      last = now; clock += dt;
      const t = clock;
      const g0 = first ? Math.min(1, (now - first) / EASE_IN_MS) : 1, g = g0 * g0 * (3 - 2 * g0);
      for (const b of B) {
        const P = 7.5 + b.depth * 4;                                               // length of one strong/rest cycle, seconds
        const u = Math.sin(t * 6.283 / P + b.p * 2.1);
        const e0 = Math.min(1, Math.max(0, (u + .25) / .6)), env = e0 * e0 * (3 - 2 * e0);   // 0 = resting, 1 = strong flapping
        const beat = Math.sin(t * (5.6 + b.depth * 1.1) + b.q);                    // one wing beat
        const a = beat * (4.5 + 21 * env);                                         // wing angle in degrees
        // forward illusion: the bird pulls ahead (the way it faces) while it flaps hard, then slips back slowly while
        // it rests, and gets a tiny push forward on every down-stroke. Total travel stays within about 12px.
        const target = env * 12 - 6;
        b.fx += (target - b.fx) * Math.min(1, dt * (target > b.fx ? 1.6 : .45));
        const push = Math.max(0, -Math.cos(t * (5.6 + b.depth * 1.1) + b.q)) * (.4 + 1.1 * env);
        const x = (b.dir * (b.fx + push) + Math.sin(t * b.w1 + b.p) * b.ax * .14) * k;
        const y = (Math.sin(t * b.w2 + b.q) * b.ay * .55 - beat * (.3 + 1.4 * env) - env * 3 + 1.5) * k;
        const r = Math.cos(t * b.w1 + b.p) * 1.4 + b.dir * (b.fx / 6) * 1.3;
        b.wa.style.transform = `rotate(${(a * b.ka * g).toFixed(2)}deg)`;
        b.wb.style.transform = `rotate(${(a * b.kb * g).toFixed(2)}deg)`;
        b.el.style.transform = `translate3d(${(x * g).toFixed(2)}px, ${(y * g).toFixed(2)}px, 0) rotate(${(r * g).toFixed(2)}deg)`;
      }
      if (running) raf = requestAnimationFrame(frame);
    };
    let onScreen = false;
    const start = () => {
      if (running || !onScreen || document.hidden) return;
      running = true; last = 0;
      first ||= performance.now();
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
      <img className={s.coverEraser} src={`${BASE}birds-eraser.png${V}`} alt="" width={388} height={199} decoding="async" />
      {BIRDS.map((b) => (
        <div
          key={b.im}
          data-bird
          data-ka={b.ka}
          data-kb={b.kb}
          data-dir={b.dir}
          className={s.coverBird}
          style={{ left: b.left, top: b.top, width: b.width, aspectRatio: b.ratio, '--im': `url(${BASE}${b.im}${V})` } as CSSProperties}
        >
          <i style={{ clipPath: b.body }} />
          <i style={{ clipPath: b.wingA, transformOrigin: b.originA }} />
          <i style={{ clipPath: b.wingB, transformOrigin: b.originB }} />
        </div>
      ))}
    </div>
  );
}

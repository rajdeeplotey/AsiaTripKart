'use client';

import Image from '@/components/ui/Image';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import s from './listing.module.css';

type Season = { native: string; name: string; months: string; line: string; ink: string };

/** The ring colour per season (the card's outline); a season not listed here uses its ink. */
const RING: Record<string, string> = { Spring: '#F3A6BF', Summer: '#7CC7B4', Autumn: '#F0A068', Winter: '#A9C4E6' };

/** What the clips do: nothing (the poster only: reduced motion, data saver, phones, or not near yet) or play. */
type Mode = 'off' | 'play';

/** A card's player, as the section's on-screen and tab-visibility observers drive it. */
type Clip = { setVisible: (on: boolean) => void };

/** Where each card's clip starts (s), so the four never restart at the same moment. */
const START_OFFSET = [0, 1.3, 2.6, 3.9];
/** The loop cross-fade. The owner's clips don't end on their first frame (spring and autumn end on a different
 *  picture), so the fade is a full second: long enough to read as a soft dissolve rather than a cut. Keep in step
 *  with .seasonVideo's opacity transition. */
const FADE_MS = 1000;
/** How long before the end of a pass the next one starts (it plays from 0 and fades in on top). */
const START_S = FADE_MS / 1000 + 0.25;
/** How long before the end of a pass the idle video is parked at 0 and made ready to play. */
const PREP_S = START_S + 1.5;
/** A started video that hasn't painted a frame within this long is given up on (the old pass stays). */
const PAINT_MS = 800;
/** Parking (seek + enough data to play) gives up after this long. */
const PREPARE_MS = 6000;
/** After a resume, the pass on show plays at least this long (media time) before a swap may start. */
const RESUME_HOLD_S = 0.5;
/** The watchdog's period while the cards are on screen. */
const WATCHDOG_MS = 1000;

const debug = process.env.NODE_ENV !== 'production' ? (...a: unknown[]) => console.debug('[season clip]', ...a) : () => {};

/** Resolves true when `type` fires on v, false after ms. */
function once(v: HTMLVideoElement, type: string, ms: number) {
  return new Promise<boolean>((done) => {
    const on = () => { window.clearTimeout(t); done(true); };
    const t = window.setTimeout(() => { v.removeEventListener(type, on); done(false); }, ms);
    v.addEventListener(type, on, { once: true });
  });
}

/** Parks v, paused, at `at` s (worked out once the duration is known; 0 if it falls past the hand-over point): true
 *  once the seek is done and it has enough data to play on from there (readyState >= HAVE_FUTURE_DATA). False after
 *  PREPARE_MS. */
async function prepare(v: HTMLVideoElement, at: number | (() => number)) {
  const end = performance.now() + PREPARE_MS;
  const left = () => Math.max(0, end - performance.now());
  v.pause();
  if (v.readyState < 1 && !(await once(v, 'loadedmetadata', left()))) return false;
  const want = typeof at === 'function' ? at() : at;
  const t = want > 0 && want < v.duration - START_S ? want : 0;
  if (v.seeking || Math.abs(v.currentTime - t) > 0.02) {
    const seeked = once(v, 'seeked', left());
    v.currentTime = t;
    if (!(await seeked)) return false;
  }
  return v.readyState >= 3 || once(v, 'canplay', left());
}

/** After play(): true once v has actually presented a frame (requestVideoFrameCallback; else `playing` + one
 *  animation frame), false if none within PAINT_MS. */
function painted(v: HTMLVideoElement) {
  return new Promise<boolean>((done) => {
    let over = false, cb = 0;
    const fin = (ok: boolean) => {
      if (over) return;
      over = true;
      window.clearTimeout(t);
      if (!ok && cb) v.cancelVideoFrameCallback(cb);
      done(ok);
    };
    const t = window.setTimeout(() => fin(false), PAINT_MS);
    if (typeof v.requestVideoFrameCallback === 'function') cb = v.requestVideoFrameCallback(() => fin(true));
    else if (!v.paused && v.readyState >= 3) requestAnimationFrame(() => fin(true)); // `playing` has already fired
    else v.addEventListener('playing', () => requestAnimationFrame(() => fin(true)), { once: true });
  });
}

/** Resolves once v's opacity transition has finished (it is fully opaque), or after a time-out. */
async function faded(v: HTMLVideoElement) {
  for (let i = 0; i < 4; i++) {
    await new Promise<void>((done) => {
      const fin = () => { window.clearTimeout(t); v.removeEventListener('transitionend', onEnd); done(); };
      const onEnd = (e: TransitionEvent) => { if (e.target === v && e.propertyName === 'opacity') fin(); };
      const t = window.setTimeout(fin, FADE_MS + 200);
      v.addEventListener('transitionend', onEnd);
    });
    if (parseFloat(getComputedStyle(v).opacity) > 0.99) return;
  }
}

/**
 * One card's clip, looped without the native `loop`: two stacked videos with the same source (no source change, no
 * reload). The pass on show plays on top; near its end the other video becomes the next pass, one step at a time:
 *   parked at 0 and ready (seeked, HAVE_FUTURE_DATA) → play() resolved → a frame actually painted → fades in on top →
 *   only once it is fully opaque is the old pass paused, hidden and rewound underneath.
 * If play() fails or no frame is painted within PAINT_MS, the swap is called off: the old pass stays on show and
 * plays to its end (its last frame stays up), and the swap is tried again there. One swap at a time per card.
 * A watchdog (every second while on screen) brings back a pass that has stopped. If no video can show a picture,
 * the season's poster underneath (SeasonCards) shows: never the bare card.
 * Each card keeps its own rhythm, so the four stay staggered: the first pass starts at the card's offset plus the
 * time since the cards came into view; a swap that runs late (held after a resume, or stalled) starts the next pass
 * that much further in; and the few frames a swap takes to get going are taken off the next hand-over (`debt`).
 */
function LoopingClip({ src, offset, register }: { src: string; offset: number; register: (c: Clip | null) => void }) {
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const reg = useRef(register);
  reg.current = register;

  useEffect(() => {
    const A = a.current, B = b.current;
    if (!A || !B) return;
    const V = [A, B];
    const name = src.split('/').pop();
    let front: HTMLVideoElement | null = null; // the pass on show (top layer); null = the poster shows
    let busy = false;                          // a start or swap is under way
    let visible = false, dead = false;
    let since = 0;                             // when the cards first came into view (the rhythm's zero)
    let debt = 0;                              // how far (s) the pass on show runs behind its place in the rhythm
    let ready: Promise<boolean> | null = null; // the idle video being parked at 0 for the next pass
    let holdUntil = 0;                         // no swap before the pass on show reaches this media time
    let fails = 0;                             // swaps called off in a row
    let pauses = 0;                            // times the cards were paused (a swap they interrupt is not a failure)
    let dog = 0, cb = 0, cbOn: HTMLVideoElement | null = null;
    const last = new Map<HTMLVideoElement, number>();
    const idle = () => (front === A ? B : A);
    const play = (v: HTMLVideoElement) => { v.muted = true; return v.play(); };
    const owe = (s: number) => Math.min(0.6, Math.max(0, s));
    // The media time at which the pass on show hands over to the next one (which then starts at 0).
    const handover = (v: HTMLVideoElement) => v.duration - START_S - debt;

    // Brings v in on top of `out` (or the poster). False = called off; `out` is left exactly as it was.
    // onPainted runs as soon as v's first frame is up (to measure how far behind the rhythm it started).
    const bringIn = async (v: HTMLVideoElement, at: number | (() => number), out: HTMLVideoElement | null, parked: Promise<boolean> | null, onPainted: () => void) => {
      if (!(await (parked ?? prepare(v, at))) || dead || !visible) return false;
      try { await play(v); } catch { return false; }
      if (dead || !(await painted(v))) { v.pause(); return false; }
      onPainted();
      out?.removeAttribute('data-front');
      v.setAttribute('data-front', '');
      v.setAttribute('data-show', '');
      front = v;
      await faded(v);
      if (out && !dead) { out.pause(); out.removeAttribute('data-show'); out.currentTime = 0; }
      return true;
    };

    // A pass over the poster: at `at`, or (first pass) where the card's rhythm is now: its offset plus the time
    // since the cards came into view, so the four keep their stagger however long each takes to load.
    const start = async (v: HTMLVideoElement = A, at?: number) => {
      if (busy || front || dead || !visible) return;
      busy = true;
      const due = () => at ?? (offset + (performance.now() - since) / 1000) % Math.max(1, v.duration - START_S);
      const ok = await bringIn(v, due, null, null, () => { debt = owe(due() - v.currentTime); });
      busy = false;
      if (ok) { fails = 0; holdUntil = 0; watch(); }
      else if (!dead) debug(name, 'first pass not ready; the poster stays');
    };

    const swap = async () => {
      if (busy || dead || !visible || !front) return;
      busy = true;
      const out = front, v = idle(), at0 = handover(out), p0 = pauses;
      // Late (held after a resume, stalled, or ended): the next pass starts that much further in, keeping the rhythm.
      const late = () => Math.max(0, out.currentTime - at0);
      const skip = late() > 0.15 ? late() : 0;
      const ok = await bringIn(v, skip, out, skip ? null : ready, () => { debt = owe(late() - v.currentTime); });
      ready = null;
      busy = false;
      if (ok) { fails = 0; holdUntil = 0; watch(); return; }
      // Paused with the cards (off screen / tab hidden) mid-swap: not a failure. On resume the pass on show plays
      // on for RESUME_HOLD_S, then the swap runs again.
      if (dead || !visible || pauses !== p0) return;
      fails++;
      holdUntil = Infinity; // not again in this pass: the next try is when it ends
      debug(name, 'loop swap called off; the current pass plays on', fails);
    };

    const check = (v: HTMLVideoElement, t: number) => {
      if (v !== front || busy || !v.duration) return;
      const at = handover(v);
      if (t >= at - (PREP_S - START_S) && !ready) ready = prepare(idle(), 0);
      if (t >= at && t >= holdUntil) void swap();
    };
    const watch = () => {
      const v = front;
      if (!v || dead || !('requestVideoFrameCallback' in v)) return;
      if (cbOn && cb) cbOn.cancelVideoFrameCallback(cb);
      const step = (_now: number, meta: VideoFrameCallbackMetadata) => {
        if (dead || v !== front) return;
        check(v, meta.mediaTime);
        cb = v.requestVideoFrameCallback(step);
      };
      cbOn = v;
      cb = v.requestVideoFrameCallback(step);
    };
    const onTime = (e: Event) => { const v = e.currentTarget as HTMLVideoElement; check(v, v.currentTime); };
    const onEnded = (e: Event) => { if (e.currentTarget === front) void swap(); };
    for (const v of V) { v.addEventListener('timeupdate', onTime); v.addEventListener('ended', onEnded); }

    // Back from a long pause with the pass on show at its end: the poster shows, and a clean first pass starts.
    const restart = () => {
      const old = front!;
      front = null;
      ready = null;
      old.pause();
      old.removeAttribute('data-show');
      old.removeAttribute('data-front');
      debug(name, 'resumed at the end of a pass; restarting from the poster');
      void start(old === A ? B : A, START_S + debt); // where the next pass would be by now
    };

    const tick = () => {
      if (dead || !visible || busy) return;
      if (!front) { void start(); return; }
      const moving = V.some((v) => v.hasAttribute('data-show') && !v.paused && !v.ended && v.currentTime !== last.get(v));
      for (const v of V) last.set(v, v.currentTime);
      if (moving) return;
      const v = front;
      if (v.ended && fails < 2) { debug(name, 'pass ended without a swap; trying the swap again'); void swap(); return; }
      debug(name, v.ended ? 'swap keeps failing; replaying the pass on show' : 'pass on show stopped; resuming it');
      fails = 0;
      v.setAttribute('data-front', '');
      v.setAttribute('data-show', '');
      play(v).then(() => { holdUntil = 0; watch(); }, () => { if (v.readyState < 2) v.removeAttribute('data-show'); });
    };

    reg.current({
      setVisible(on) {
        if (on === visible || dead) return;
        visible = on;
        if (!on) {
          // Paused where they are; nothing is hidden, so the picture on show stays up.
          pauses++;
          A.pause();
          B.pause();
          window.clearInterval(dog);
          return;
        }
        since ||= performance.now(); // the same moment for all four cards (SeasonCards tells them together)
        last.clear();
        dog = window.setInterval(tick, WATCHDOG_MS);
        if (!front) { void start(); return; }
        const v = front;
        // At its end: start cleanly from the poster (or, mid-swap, let that swap finish; the watchdog follows up).
        if (v.ended || (v.duration > 0 && v.currentTime >= v.duration - 0.05)) { if (!busy) restart(); return; }
        holdUntil = v.currentTime + RESUME_HOLD_S;
        play(v).catch(() => {}); // the watchdog retries
      },
    });
    return () => {
      dead = true;
      reg.current(null);
      window.clearInterval(dog);
      if (cbOn && cb) cbOn.cancelVideoFrameCallback(cb);
      for (const v of V) { v.removeEventListener('timeupdate', onTime); v.removeEventListener('ended', onEnded); v.pause(); }
    };
  }, [src, offset]);

  // No `autoplay`: the script starts each video when it is ready (with autoplay the hidden second one would play too).
  const common = { className: s.seasonVideo, src, muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true, 'aria-hidden': true, tabIndex: -1 } as const;
  return (
    <>
      <video ref={a} {...common} />
      <video ref={b} {...common} />
    </>
  );
}

/**
 * The "One country, four seasons" cards (Sections.tsx Seasons): each card has its season's clip as a decorative,
 * always-playing background, `<videoBase>/<season>.mp4`, over the clip's first frame as a still photo,
 * `<videoBase>/<season>-poster.webp`, which always sits underneath. No controls and nothing the visitor can use:
 * - the sources are attached only when the cards come within about one screen of the viewport;
 * - the clips pause while the cards are fully off screen or the tab is hidden, and resume when they come back;
 * - reduced motion, data saver and phones below 760px: the photo only.
 */
export function SeasonCards({ seasons, lang, videoBase }: { seasons: Season[]; lang?: string; videoBase: string }) {
  const list = useRef<HTMLUListElement>(null);
  const [mode, setMode] = useState<Mode>('off');
  const clips = useRef(new Map<string, Clip>());
  const live = useRef(false); // on screen and the tab visible
  const register = useCallback((key: string, c: Clip | null) => {
    if (!c) { clips.current.delete(key); return; }
    clips.current.set(key, c);
    c.setVisible(live.current);
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    // Phones (below 760px) keep the photo: four full-size clips playing made scrolling janky on a mid-range phone
    // profile, and without optimised copies they would download about 34 MB.
    if (saveData || window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 759px)').matches) return;

    // Attach the sources once the cards are within about one screen.
    const near = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      setMode('play');
      near.disconnect();
    }, { rootMargin: '100% 0px' });
    near.observe(el);

    // Pause while fully off screen or the tab is hidden; resume when back (each card's LoopingClip).
    let onScreen = false;
    const update = () => {
      const on = onScreen && !document.hidden;
      if (on === live.current) return;
      live.current = on;
      for (const c of clips.current.values()) c.setVisible(on);
    };
    const seen = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; update(); });
    seen.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => { near.disconnect(); seen.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);

  // Touch screens (no fine hover): the text always shows; the first time the cards come into view it rises once on
  // each card, 100ms apart (data-rise, CSS). With a mouse the text rises on hover or focus instead (CSS only).
  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      el.setAttribute('data-rise', '');
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ul ref={list} className={s.seasons} aria-label="Seasons">
      {seasons.map((x, i) => {
        const base = `${videoBase}/${x.name.toLowerCase()}`;
        return (
          // Focusable so keyboard users can reveal the text, as hover does.
          <li key={x.name} className={s.seasonCard} tabIndex={0} style={{ '--ring': RING[x.name] ?? x.ink, '--ci': x.ink, '--i': i } as CSSProperties}>
            <Image className={s.seasonPoster} src={`${base}-poster.webp`} alt="" aria-hidden fill sizes="(min-width: 1024px) 15vw, (min-width: 640px) 25vw, 50vw" />
            {mode === 'play' && (
              <LoopingClip src={`${base}.mp4`} offset={START_OFFSET[i % START_OFFSET.length]!} register={(c) => register(x.name, c)} />
            )}
            <span className={s.seasonBadge} lang={lang} aria-hidden>{x.native}</span>
            <div className={s.seasonCopy}>
              <h3>{x.name}</h3>
              <b>{x.months}</b>
              <small>{x.line}</small>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

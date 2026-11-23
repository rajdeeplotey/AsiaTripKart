'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import s from './listing.module.css';

type Season = { native: string; name: string; months: string; line: string; ink: string };

/** The ring colour per season (the card's outline); a season not listed here uses its ink. */
const RING: Record<string, string> = { Spring: '#F3A6BF', Summer: '#7CC7B4', Autumn: '#F0A068', Winter: '#A9C4E6' };

/** What the clips do: nothing yet (or never, with data saver on), a still first frame (reduced motion), or play. */
type Mode = 'off' | 'still' | 'play';

/** A card's player, as the section's on-screen observer drives it. */
type Clip = { setVisible: (on: boolean) => void };

/** Where each card's clip starts (s), so the four never restart at the same moment. */
const START_OFFSET = [0, 1.3, 2.6, 3.9];
/** The loop cross-fade. The owner's clips don't end on their first frame (spring and autumn end on a different
 *  picture), so the fade is a full second: long enough to read as a soft dissolve rather than a cut. With clips
 *  re-cut as seamless loops, 400ms is enough. Keep in step with .seasonVideo's opacity transition. */
const FADE_MS = 1000;
/** How long before the end of the clip the next pass starts fading in. */
const LEAD_S = FADE_MS / 1000 + 0.1;

/**
 * One card's clip, looped without the native `loop`: two stacked videos with the same source. The front one plays;
 * LEAD_S before it ends, the other starts from 0 on top and fades in over FADE_MS, then the first is paused and
 * rewound, and they swap. This hides the cut where the clip ends and the stall some browsers have on a native loop
 * restart. The end of each pass is watched with requestVideoFrameCallback where available, plus timeupdate and
 * `ended` as fallbacks.
 */
function LoopingClip({ src, offset, register }: { src: string; offset: number; register: (c: Clip | null) => void }) {
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const reg = useRef(register);
  reg.current = register;

  useEffect(() => {
    const vids = [a.current, b.current];
    if (!vids[0] || !vids[1]) return;
    const [A, B] = vids as [HTMLVideoElement, HTMLVideoElement];
    let front = 0;
    let fading = false, started = false, visible = false, dead = false;
    let timer = 0, frameCb = 0;
    const cur = () => (front === 0 ? A : B);
    const other = () => (front === 0 ? B : A);
    const play = (v: HTMLVideoElement) => { v.muted = true; v.play().catch(() => {}); };

    const swap = () => {
      if (fading || dead) return;
      fading = true;
      const out = cur(), inc = other();
      if (inc.currentTime !== 0) inc.currentTime = 0;
      out.removeAttribute('data-front');
      inc.setAttribute('data-front', '');
      inc.setAttribute('data-xfade', '');
      inc.setAttribute('data-show', '');
      if (visible) play(inc);
      timer = window.setTimeout(() => {
        out.pause();
        out.currentTime = 0;
        out.removeAttribute('data-show');
        front = 1 - front;
        fading = false;
        watch();
      }, FADE_MS + 50);
    };
    const check = (v: HTMLVideoElement, t: number) => {
      if (v === cur() && !fading && v.duration && t >= v.duration - LEAD_S) swap();
    };
    const watch = () => {
      const v = cur();
      if (dead || !('requestVideoFrameCallback' in v)) return;
      frameCb = v.requestVideoFrameCallback((_now, meta) => { check(v, meta.mediaTime); if (!fading && v === cur()) watch(); });
    };
    const onTime = (e: Event) => { const v = e.currentTarget as HTMLVideoElement; check(v, v.currentTime); };
    const onEnded = (e: Event) => { if (e.currentTarget === cur()) swap(); };

    // First pass: start at the card's offset, show it (the usual fade-in), play if on screen.
    const begin = () => {
      if (started) return;
      started = true;
      A.setAttribute('data-front', '');
      A.setAttribute('data-show', '');
      if (visible) play(A);
      watch();
    };
    const onData = () => {
      if (offset > 0 && A.duration > offset + LEAD_S) { A.addEventListener('seeked', begin, { once: true }); A.currentTime = offset; }
      else begin();
    };
    if (A.readyState >= 2) onData(); else A.addEventListener('loadeddata', onData, { once: true });
    for (const v of vids as HTMLVideoElement[]) { v.addEventListener('timeupdate', onTime); v.addEventListener('ended', onEnded); }

    reg.current({
      setVisible(on) {
        visible = on;
        if (!on) { A.pause(); B.pause(); return; }
        if (!started) return;
        play(cur());
        if (fading) play(other());
      },
    });
    return () => {
      dead = true;
      reg.current(null);
      window.clearTimeout(timer);
      if (frameCb && 'cancelVideoFrameCallback' in cur()) cur().cancelVideoFrameCallback(frameCb);
      A.removeEventListener('loadeddata', onData);
      A.removeEventListener('seeked', begin);
      for (const v of vids as HTMLVideoElement[]) { v.removeEventListener('timeupdate', onTime); v.removeEventListener('ended', onEnded); }
    };
  }, [src, offset]);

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
 * always-playing background, `<videoBase>/<season>.mp4`. No controls and nothing the visitor can see or use:
 * - the sources are attached only when the cards come within about one screen of the viewport;
 * - the clips pause while the cards are fully off screen and resume when they come back;
 * - reduced motion, and phones below 760px: the first frame, still; data saver: no clip, the card keeps its colour.
 * Until a clip has a frame to show, the card shows its season colour; the clip then fades in.
 */
export function SeasonCards({ seasons, lang, videoBase }: { seasons: Season[]; lang?: string; videoBase: string }) {
  const list = useRef<HTMLUListElement>(null);
  const [mode, setMode] = useState<Mode>('off');
  const clips = useRef(new Map<string, Clip>());
  const onScreen = useRef(false);
  const register = useCallback((key: string, c: Clip | null) => {
    if (!c) { clips.current.delete(key); return; }
    clips.current.set(key, c);
    c.setVisible(onScreen.current);
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (saveData) return;
    // Phones (below 760px) also get the still frame: four full-size clips playing made scrolling janky on a
    // mid-range phone profile. Without optimised copies (no ffmpeg here) they would also download about 34 MB.
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 759px)').matches;

    // Attach the sources once the cards are within about one screen.
    const near = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      setMode(still ? 'still' : 'play');
      near.disconnect();
    }, { rootMargin: '100% 0px' });
    near.observe(el);

    // Pause while fully off screen, resume when back (each card's LoopingClip). A blocked play() leaves the card as it is.
    const seen = still ? null : new IntersectionObserver(([e]) => {
      onScreen.current = !!e?.isIntersecting;
      for (const c of clips.current.values()) c.setVisible(onScreen.current);
    });
    seen?.observe(el);
    return () => { near.disconnect(); seen?.disconnect(); };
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
        const src = `${videoBase}/${x.name.toLowerCase()}.mp4`;
        return (
          // Focusable so keyboard users can reveal the text, as hover does.
          <li key={x.name} className={s.seasonCard} tabIndex={0} style={{ '--ring': RING[x.name] ?? x.ink, '--ci': x.ink, '--i': i } as CSSProperties}>
            {mode === 'play' ? (
              <LoopingClip src={src} offset={START_OFFSET[i % START_OFFSET.length]!} register={(c) => register(x.name, c)} />
            ) : (
              <video
                className={s.seasonVideo}
                src={mode === 'still' ? `${src}#t=0.1` : undefined}
                muted
                playsInline
                preload="metadata"
                disablePictureInPicture
                aria-hidden
                tabIndex={-1}
                onLoadedData={(e) => { e.currentTarget.dataset.ready = ''; }}
              />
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

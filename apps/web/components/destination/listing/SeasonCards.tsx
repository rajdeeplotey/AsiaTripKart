'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import s from './listing.module.css';

type Season = { native: string; name: string; months: string; line: string; ink: string };

/** The ring colour per season (the card's outline); a season not listed here uses its ink. */
const RING: Record<string, string> = { Spring: '#F3A6BF', Summer: '#7CC7B4', Autumn: '#F0A068', Winter: '#A9C4E6' };

/** What the clips do: nothing yet (or never, with data saver on), a still first frame (reduced motion), or play. */
type Mode = 'off' | 'still' | 'play';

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

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (saveData) return;
    // Phones (below 760px) also get the still frame: four full-size clips playing made scrolling janky on a
    // mid-range phone profile. Without optimised copies (no ffmpeg here) they would also download about 34 MB.
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 759px)').matches;
    const videos = () => Array.from(el.querySelectorAll('video'));

    // Attach the sources once the cards are within about one screen.
    const near = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      setMode(still ? 'still' : 'play');
      near.disconnect();
    }, { rootMargin: '100% 0px' });
    near.observe(el);

    // Pause while fully off screen, resume when back. A blocked play() leaves the card as it is.
    const seen = still ? null : new IntersectionObserver(([e]) => {
      for (const v of videos()) {
        if (!v.currentSrc && !v.getAttribute('src')) continue;
        if (e?.isIntersecting) { v.muted = true; v.play().catch(() => {}); } else v.pause();
      }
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
            <video
              className={s.seasonVideo}
              src={mode === 'off' ? undefined : mode === 'still' ? `${src}#t=0.1` : src}
              autoPlay={mode === 'play'}
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              aria-hidden
              tabIndex={-1}
              onLoadedData={(e) => { e.currentTarget.dataset.ready = ''; }}
            />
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

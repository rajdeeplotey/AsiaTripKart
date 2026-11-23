'use client';

import { ChevronUp, Thermometer } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent as RFocusEvent, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react';
import { useListing } from './ListingState';
import s from './listing.module.css';

type Season = { native: string; name: string; months: string; line: string; ink: string };
/** A card's detail panel (Sections.tsx seasonDetails, from japan-seasons.ts). */
export type SeasonPanel = { weather: string; highlights: string[] };

/** The ring colour per season (the card's outline); a season not listed here uses its ink. */
const RING: Record<string, string> = { Spring: '#F3A6BF', Summer: '#7CC7B4', Autumn: '#F0A068', Winter: '#A9C4E6' };
/** The months' colour in the panel: each season's dark colour, at least 4.5:1 on the panel's white (summer and autumn a
 *  shade darker than #2E7D69 / #B5561C, which fall just under 4.5:1 once the 94% white panel sits over the dark clip). */
const DARK: Record<string, string> = { Spring: '#B3426B', Summer: '#2A7462', Autumn: '#A34D18', Winter: '#3F67A3' };

/** What the clips do: nothing yet (or never, with data saver on), a still first frame (reduced motion), or play. */
type Mode = 'off' | 'still' | 'play';

const HOVER_DELAY = 80;

/**
 * The "One country, four seasons" cards (Sections.tsx Seasons): each card has its season's clip as a decorative,
 * always-playing background, `<videoBase>/<season>.mp4`. No controls and nothing the visitor can see or use:
 * - the sources are attached only when the cards come within about one screen of the viewport;
 * - the clips pause while the cards are fully off screen and resume when they come back;
 * - reduced motion, and phones below 760px: the first frame, still; data saver: no clip, the card keeps its colour.
 * Until a clip has a frame to show, the card shows its season colour; the clip then fades in.
 *
 * With `details`, each card opens a panel that rises from its bottom edge: on hover (after 80ms, so a cursor passing
 * across the row opens nothing), on keyboard focus, or on a tap on touch screens. One panel at a time; it closes on
 * leave, blur, Escape or a tap outside. Open state is `data-open` on the card; the CSS does all the motion.
 */
export function SeasonCards({ seasons, lang, videoBase, details }: { seasons: Season[]; lang?: string; videoBase: string; details?: Record<string, SeasonPanel> }) {
  const list = useRef<HTMLUListElement>(null);
  const [mode, setMode] = useState<Mode>('off');
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  /** Set when Escape moves focus back to the card, so that focus doesn't reopen it. */
  const quiet = useRef(false);
  const { openQuote } = useListing();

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

  // While a panel is open: Escape closes it (focus inside its panel goes back to the card); a tap or click outside
  // that card closes it.
  useEffect(() => {
    if (!open) return;
    const card = () => list.current?.querySelector<HTMLElement>(`[data-season="${open}"]`);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const c = card();
      if (c && c !== document.activeElement && c.contains(document.activeElement)) { quiet.current = true; c.focus(); }
      setOpen(null);
    };
    const onDown = (e: PointerEvent) => { if (!card()?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const close = useCallback((name: string) => setOpen((o) => (o === name ? null : o)), []);

  return (
    <ul ref={list} className={s.seasons} aria-label="Seasons">
      {seasons.map((x) => {
        const src = `${videoBase}/${x.name.toLowerCase()}.mp4`;
        const panel = details?.[x.name];
        const isOpen = !!panel && open === x.name;
        const id = `season-${x.name.toLowerCase()}`;
        const handlers = panel ? {
          tabIndex: 0,
          role: 'group',
          'aria-labelledby': `${id}-title`,
          'aria-expanded': isOpen,
          'aria-controls': `${id}-panel`,
          onPointerEnter: (e: RPointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setOpen(x.name), HOVER_DELAY);
          },
          onPointerLeave: (e: RPointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            window.clearTimeout(timer.current);
            close(x.name);
          },
          // Keyboard focus opens; a mouse or touch focus doesn't (hover and tap do that).
          onFocus: (e: RFocusEvent<HTMLDivElement>) => {
            if (e.target !== e.currentTarget) return;
            if (quiet.current) { quiet.current = false; return; }
            if (e.currentTarget.matches(':focus-visible')) setOpen(x.name);
          },
          onBlur: (e: RFocusEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(x.name); },
          onKeyDown: (e: RKeyboardEvent<HTMLDivElement>) => {
            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen((o) => (o === x.name ? null : x.name)); }
          },
          // Touch screens: a tap on the card opens its panel (another card's closes); a tap on the open card closes it.
          onClick: (e: RMouseEvent) => {
            if (!window.matchMedia('(hover: none)').matches || (e.target as Element).closest('a, button')) return;
            setOpen((o) => (o === x.name ? null : x.name));
          },
        } : {};
        return (
          <li key={x.name}>
            <div className={s.seasonCard} data-season={x.name} data-panel={panel ? '' : undefined} data-open={isOpen ? '' : undefined} style={{ '--ring': RING[x.name] ?? x.ink, '--ci': x.ink, '--sd': DARK[x.name] ?? x.ink } as CSSProperties} {...handlers}>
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
                {panel && <ChevronUp aria-hidden size={16} className={s.seasonChevron} />}
                <h3 id={`${id}-title`}>{x.name}</h3>
                <b>{x.months}</b>
                <small>{x.line}</small>
              </div>
              {panel && (
                <Panel id={`${id}-panel`} open={isOpen} name={x.name} months={x.months} panel={panel}
                  onAsk={() => { setOpen(null); openQuote(`season-${x.name.toLowerCase()}`); }} />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The panel: name and months, the weather line, the highlights and the enquiry link. It always fits its card: up to 3
 * highlights (2 on phones), dropping the last ones while the panel would overflow, never shrinking the text.
 */
function Panel({ id, open, name, months, panel, onAsk }: { id: string; open: boolean; name: string; months: string; panel: SeasonPanel; onAsk: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const items = Array.from(el.querySelectorAll('li'));
      const max = window.matchMedia('(max-width: 639px)').matches ? 2 : 3;
      items.forEach((li, i) => li.toggleAttribute('data-cut', i >= max));
      // A highlight that needs more than two lines here is left out rather than cut off with an ellipsis.
      items.forEach((li) => { if (!li.hasAttribute('data-cut') && li.scrollHeight > li.clientHeight + 1) li.setAttribute('data-cut', ''); });
      for (let i = Math.min(max, items.length) - 1; i >= 0 && el.scrollHeight > el.clientHeight + 1; i--) items[i]!.setAttribute('data-cut', '');
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [panel]);
  return (
    <div ref={ref} id={id} className={s.seasonPanel} aria-hidden={!open} inert={!open}>
      <p className={s.spHead}><span>{name}</span> <b>{months}</b></p>
      <p className={s.spWeather}><Thermometer aria-hidden size={13} /> {panel.weather}</p>
      <ul className={s.spList}>
        {panel.highlights.map((h) => <li key={h}>{h}</li>)}
      </ul>
      {/* "Ask an expert about spring" in full would take two lines on the card and push out a highlight. */}
      <button type="button" className={s.spAsk} onClick={onAsk} aria-label={`Ask an expert about ${name.toLowerCase()}`}>Ask an expert →</button>
    </div>
  );
}

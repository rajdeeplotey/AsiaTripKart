'use client';

import Image, { getImageProps } from '@/components/ui/Image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { heroCopy, heroSlides, heroTrust, type HeroCopy, type HeroPhone } from '@/lib/content';
import { photo } from '@/lib/images';
import { inr } from '@/lib/trips';
import { HeroSearch } from '@/components/search/HeroSearch';
import { HeroTrustBar } from './HeroTrustBar';
import { HERO_FONTS } from './hero-fonts';
import { whenPageIdle } from '@/hooks/useNearScreen';
import css from './hero.module.css';

/** Every slide's display time (the search placeholder types each slide's country within it). */
const ROTATE_MS = 6000;
/** Space: a second press within this time scrolls down instead of pausing (the keyboard handler below). */
const SPACE_DOUBLE_MS = 350;
/** The slide-over between photos: its length and easing (the new photo covers the old one in this time). */
const MOVE_MS = 1000;
const MOVE_EASE = 'cubic-bezier(.65, .02, .2, 1)';
/** How far into a move the dots, caption and data-slide switch to the new slide (and the autoplay re-arms). */
const CAPTION_AT = 0.45;
/** A move between two slides; dir 1: the new photo comes in from the right (forward), -1: from the left (back). */
type Move = { from: number; to: number; dir: 1 | -1 };
/** Phone swipe: the least horizontal travel that counts, and it must be clearly more sideways than up or down. */
const SWIPE_PX = 40;
const PHONE_QUERY = '(max-width: 767px)';

type Slide = (typeof heroSlides)[number];
/** A slide's phone record (lib/content.ts `phone`): only for a slide whose desktop photo is of another country than
 *  its phone offer's trips. On phones the slide then shows this photo, place and caption, so all of it is one place. */
const phoneOf = (s: Slide): HeroPhone | null => ('phone' in s && s.phone ? s.phone : null);
/** The place named at the top of the phone offer block. */
const placeName = (s: Slide) => phoneOf(s)?.name ?? s.name;

/** One slide's offer on phones, computed on the server from its destination's real packages (Hero.tsx). */
export type HeroOffer = { name: string; href: string; count: number; minPrice: number };
/** A slide's "Explore <name> trips" link, given by Hero.tsx only when that destination page exists. */
export type HeroLink = { href: string; name: string };

/* ---------- The per-slide copy block (label, two-line headline, link) ----------
   Each slide has its own text, headline font, accent colour, place on the photo and entrance (lib/content.ts `copy`).
   Only one block exists at a time. When a slide change starts, the block fades out (300ms); about 620ms into the
   1000ms slide-over the new slide's block is put in its place and plays its entrance, so the words arrive as the photo
   settles. Entrances animate only transform, opacity, clip-path, filter and letter-spacing, with the Web Animations
   API (fill: backwards, so nothing stays on the elements once they end). */
const COPY_IN_MS = 620;
const COPY_OUT_MS = 300;
const COPY_EASE = 'cubic-bezier(.2, .7, .2, 1)';

/** "Discover *Asia,*": the text, with the word between asterisks in <em> (the slide's accent colour). */
function CopyLine({ text }: { text: string }) {
  return <>{text.split('*').map((part, k) => (part ? k % 2 ? <em key={k}>{part}</em> : part : null))}</>;
}

/** Plays a block's entrance: its own one from 768px, one fade-up for every slide on phones, a 200ms fade with reduced
 *  motion (the Maldives line then simply appears in place). */
function enterCopy(block: HTMLElement, fx: HeroCopy['fx']) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    block.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'linear', fill: 'backwards' });
    return;
  }
  const o = { fill: 'backwards', easing: COPY_EASE } as const;
  if (window.matchMedia(PHONE_QUERY).matches) {
    block.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 600 });
    return;
  }
  const eb = block.querySelector<HTMLElement>('[data-eb]');
  const lines = [...block.querySelectorAll<HTMLElement>('[data-li]')];
  const fade = (el: HTMLElement | null, duration: number, delay = 0) => el?.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration, delay });
  if (fx === 'rise') {
    eb?.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 600 });
    lines.forEach((el, k) => el.animate([{ transform: 'translateY(115%)' }, { transform: 'none' }], { ...o, duration: 900, delay: 120 + k * 140 }));
  } else if (fx === 'left') {
    [eb, ...lines].forEach((el, k) =>
      el?.animate([{ opacity: 0, transform: 'translateX(-70px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { ...o, duration: 900, delay: k * 130 }),
    );
  } else if (fx === 'split') {
    // The two halves are one line: same start, same length, opening outward from behind the boat.
    const t = { ...o, duration: 1300, delay: 150, easing: 'cubic-bezier(.2, .75, .2, 1)' };
    lines[0]?.animate([{ transform: 'translateX(105%)' }, { transform: 'none' }], t);
    lines[1]?.animate([{ transform: 'translateX(-105%)' }, { transform: 'none' }], t);
    fade(eb, 600, 700);
  } else if (fx === 'focus') {
    fade(eb, 700);
    lines.forEach((el, k) =>
      el.animate([{ opacity: 0, letterSpacing: '.22em', filter: 'blur(10px)' }, { opacity: 1, letterSpacing: '0em', filter: 'blur(0)' }], { ...o, duration: 1200, delay: 100 + k * 160 }),
    );
  } else if (fx === 'wipe') {
    fade(eb, 500);
    lines.forEach((el, k) =>
      el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { ...o, duration: 1000, delay: 120 + k * 200, easing: 'cubic-bezier(.6, .05, .3, 1)' }),
    );
  } else {
    // settle: the whole block, from slightly large.
    block.animate([{ opacity: 0, transform: 'scale(1.1)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 1300 });
  }
  block.querySelector<HTMLElement>('[data-go]')?.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 600, delay: 900 });
}

/* Readability (owner's request): from 768px one flat, even black layer over the whole photo (hero.module.css .layer,
   --hero-layer) and no shadow on any text, in the hero or the see-through header; the Popular chips keep a simple dark
   fill. Phones keep their own look (text shadows and a soft local shade behind the offer, in hero.module.css). The
   section's data-slide (the slide on screen; it switches at 45% of a slide-over) lets the phone rules strengthen a text
   shadow on one slide. */

/* The search bar's pickers (SearchPanel: position absolute, top-full, 16px off the bar) open below it, or above it when
   only that fits, or else on the roomier side. From 768px the hero stays still while the page slides over it
   (hero.module.css), so scrolling cannot bring a picker into view: each one is held to the room it has on screen,
   between the header and the window's foot or the top of the page sliding over the hero, whichever is higher, and
   scrolls inside itself when longer (so SearchPanel's own scroll-into-view never has to scroll the page). Each picker
   is placed once, as it appears. */
const PICKER = '[class*="top-full"]';
const PICKER_GAP = 16; // SearchPanel's 16px off the bar, and 16px clear of the window's foot (its scroll-mb-4)
function placePickers(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(PICKER).forEach((panel) => {
    if ('placed' in panel.dataset) return;
    panel.dataset.placed = '';
    const bar = panel.closest('form')?.querySelector<HTMLElement>(':scope > div');
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    const headerBottom = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
    const cover = root.closest('section')?.nextElementSibling?.getBoundingClientRect().top ?? Infinity;
    const below = Math.min(window.innerHeight, cover) - r.bottom - PICKER_GAP * 2;
    const above = r.top - headerBottom - PICKER_GAP * 2;
    const up = panel.offsetHeight > below && (panel.offsetHeight <= above || above > below);
    if (up) panel.dataset.openUp = '';
    panel.style.maxHeight = `${Math.max(160, Math.floor(up ? above : below))}px`;
    panel.style.overflowY = 'auto';
  });
}
export function HeroClient({ offers, links }: { offers: (HeroOffer | null)[]; links: (HeroLink | null)[] }) {
  const [slide, setSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  // Phones: a finger resting on the hero holds the slideshow (it goes on when the finger lifts).
  const [holding, setHolding] = useState(false);
  // Below 768px (after mount; the server renders the desktop text): which alt text the art-directed photo carries.
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const sync = () => setIsPhone(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Each picker is placed once, as it appears: the observer runs before the picker's own scroll-into-view check.
  useEffect(() => {
    const root = searchRef.current;
    if (!root) return;
    const mo = new MutationObserver(() => placePickers(root));
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  /* Slides change by a "slide over": the new photo (with its own layer) slides in over the old one, which drifts a little
     the other way underneath; nothing else in the hero moves. State:
     - `shown`: the photo at rest on screen (during a move: the outgoing one);
     - `slide`: what the dots, the caption, the phone offer and data-slide show; it switches at 45% of a move;
     - `move`: the move in progress (from, to, direction), or null.
     Every change (autoplay, Next, dots, phone arrows and swipes, the search placeholder) goes through `request`. It
     ignores anything asked while a move is waiting or running, puts the target photo in the page, waits until it has
     loaded and been decoded (so it never slides in blank or half drawn), then starts the move. */
  const [shown, setShown] = useState(0);
  const [move, setMove] = useState<Move | null>(null);
  const [pending, setPending] = useState<Omit<Move, 'from'> | null>(null);
  // The copy block on screen: which slide's, and whether it has entered yet (the first slide's waits for its photo).
  const [copy, setCopy] = useState({ idx: 0, on: false });
  const copyRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef(0);
  const busy = useRef(false);
  const slideEls = useRef<(HTMLDivElement | null)[]>([]);
  const photoEls = useRef<(HTMLImageElement | null)[]>([]);
  // Photos that failed to load: never slid in (a blank slide with its text over the page background), skipped instead.
  const failed = useRef(new Set<number>());
  const request = useCallback((target: number, hint: 'forward' | 'back' | 'nearest'): boolean => {
    const n = heroSlides.length;
    const from = shownRef.current;
    let to = ((target % n) + n) % n;
    const dir = hint === 'forward' ? 1 : hint === 'back' ? -1 : to > from ? 1 : -1;
    for (let k = 0; k < n && failed.current.has(to); k++) to = (to + dir + n) % n;
    if (busy.current || to === from) return false;
    busy.current = true;
    setMounted((prev) => (prev.has(to) ? prev : new Set(prev).add(to)));
    setPending({ to, dir });
    return true;
  }, []);

  // Phones: picking a slide by hand (swipe, dot, previous / next) stops the slideshow for good, so the offer being read
  // never changes under the visitor (only when the pick is taken, not while a move is still running).
  const goTo = (i: number, hint: 'forward' | 'back' | 'nearest') => {
    if (request(i, hint)) setIsPaused(true);
  };
  const current = heroSlides[slide]!;
  const offer = offers[slide] ?? null;

  // Photos: only the first is loaded up front (priority). Every other one is put in the page one slide ahead, so it has
  // arrived before the slider moves on, and stays once shown (no re-fetch when the slider comes round again); a dot
  // puts its own photo in the page when picked, and the move waits for it.
  // At first only the first photo is in the page: the next one (one slide ahead) joins once the page has loaded and the
  // browser is idle, so it never shares the connection with the first screen. A move asked for sooner (a dot, a swipe)
  // still puts its own photo in the page at once (request, above).
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [pageIdle, setPageIdle] = useState(false);
  useEffect(() => whenPageIdle(() => setPageIdle(true)), []);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  const markLoaded = (i: number) => setLoaded((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  // A slide's headline font, asked for and waited on (at most 2.5s; next/font's size-adjusted fallback stands in after).
  const fontReady = useCallback((i: number) => {
    const f = HERO_FONTS[heroCopy(heroSlides[i]!).font];
    const family = f.family.startsWith('var(')
      ? getComputedStyle(sectionRef.current ?? document.body).getPropertyValue('--font-marcellus') || 'serif'
      : f.family;
    return Promise.race([document.fonts.load(`${f.weight} 48px ${family}`).catch(() => {}), new Promise((r) => window.setTimeout(r, 2500))]);
  }, []);
  useEffect(() => {
    if (!pageIdle) return;
    const next = (shown + 1) % heroSlides.length;
    setMounted((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
    void fontReady(next); // the next slide's font arrives with its photo, one slide ahead
  }, [shown, fontReady, pageIdle]);

  // A requested photo that has arrived is decoded (and its slide's headline font loaded) first, then the move starts.
  // Until then the current photo and its text stay. A photo that failed to load is never moved in: the request ends.
  useEffect(() => {
    if (!pending) return;
    if (failed.current.has(pending.to)) {
      setPending(null);
      busy.current = false;
      return;
    }
    const el = photoEls.current[pending.to];
    if (!el || !(loaded.has(pending.to) || (el.complete && el.naturalWidth > 0))) return;
    let live = true;
    Promise.all([el.decode().catch(() => {}), fontReady(pending.to)])
      .then(() => {
        if (!live) return;
        setPending(null);
        setMove({ from: shownRef.current, to: pending.to, dir: pending.dir });
      });
    return () => {
      live = false;
    };
  }, [pending, loaded, fontReady]);

  // The move itself (Web Animations API, transform only, plus the incoming photo's shadow on its leading edge). Both
  // photos stay fully opaque; the incoming one is on top. will-change is set for the move only, and when it ends the
  // animations are gone (fill: none), so the photo at rest carries no transform at all; the outgoing one is hidden.
  // Reduced motion: no sliding, the new photo fades in over 200ms instead.
  useLayoutEffect(() => {
    if (!move) return;
    const inEl = slideEls.current[move.to];
    const outEl = slideEls.current[move.from];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timing: KeyframeAnimationOptions = reduce ? { duration: 200, easing: 'linear' } : { duration: MOVE_MS, easing: MOVE_EASE };
    const anims: Animation[] = [];
    const edge = `${move.dir > 0 ? -40 : 40}px 0 60px -30px rgba(0, 0, 0, 0.55)`;
    if (inEl) {
      if (reduce) anims.push(inEl.animate([{ opacity: 0 }, { opacity: 1 }], timing));
      else {
        inEl.style.willChange = 'transform';
        anims.push(inEl.animate([{ transform: `translateX(${move.dir * 100}%)`, boxShadow: edge }, { transform: 'translateX(0)', boxShadow: edge }], timing));
      }
    }
    if (outEl && !reduce) {
      outEl.style.willChange = 'transform';
      anims.push(outEl.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${move.dir * -16}%)` }], timing));
    }
    const caption = window.setTimeout(() => setSlide(move.to), (reduce ? 200 : MOVE_MS) * CAPTION_AT);
    // The copy block: the current one fades out now (it may still be finishing its own entrance: it simply fades with
    // it), and the new slide's block takes its place COPY_IN_MS into the move (with reduced motion, just after a 150ms
    // fade), or at the latest when the move ends.
    copyRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 150 : COPY_OUT_MS, fill: 'forwards' });
    const showCopy = () => setCopy((c) => (c.idx === move.to && c.on ? c : { idx: move.to, on: true }));
    const copyTimer = window.setTimeout(showCopy, reduce ? 160 : COPY_IN_MS);
    let live = true;
    Promise.all(anims.map((a) => a.finished))
      .catch(() => {})
      .then(() => {
        if (!live) return;
        for (const el of [inEl, outEl]) if (el) el.style.willChange = '';
        shownRef.current = move.to;
        setSlide(move.to);
        setShown(move.to);
        showCopy();
        setMove(null);
        busy.current = false;
      });
    return () => {
      live = false;
      window.clearTimeout(caption);
      window.clearTimeout(copyTimer);
      anims.forEach((a) => a.cancel());
      for (const el of [inEl, outEl]) if (el) el.style.willChange = '';
    };
  }, [move]);

  /* Where the copy block sits, from 768px (on phones it is in the flow, centred between the search bar and the offer).
     Worked out from the real layout, on entrance and on every resize: the search bar's top (the bar itself never moves),
     the hero's height and, for the split line, the boat in the photo. Never higher than the header's foot (the
     section's top padding). For the split line (Maldives): where the boat lands on screen, from the photo's drawn size
     (object-fit: cover) and this slide's focus (a plain "x% y%"), as CSS variables: --l-end (where the left half ends),
     --r-start (where the right half starts), --by (the boat's centre line), the same gap on both sides. */
  const placeCopy = useCallback(() => {
    const block = copyRef.current;
    const sec = sectionRef.current;
    const box = block?.parentElement;
    if (!block || !sec || !box || window.matchMedia(PHONE_QUERY).matches) return;
    const s = heroSlides[Number(block.dataset.idx)]!;
    const c = heroCopy(s);
    const b = box.getBoundingClientRect();
    const secR = sec.getBoundingClientRect();
    if (c.at === 'split' && c.boat) {
      const p = photo(s.photo);
      const [fx = 50, fy = 50] = s.focus.split(' ').map(parseFloat);
      const k = Math.max(secR.width / p.width, secR.height / p.height);
      const dw = p.width * k;
      const dh = p.height * k;
      const bx = ((secR.width - dw) * fx) / 100 + c.boat.x * dw - (b.left - secR.left);
      const by = ((secR.height - dh) * fy) / 100 + c.boat.y * dh - (b.top - secR.top);
      const half = (c.boat.w * dw) / 2;
      const gap = Math.min(135, Math.max(80, window.innerWidth * 0.071));
      block.style.setProperty('--l-end', `${bx - half - gap}px`);
      block.style.setProperty('--r-start', `${bx + half + gap}px`);
      block.style.setProperty('--by', `${by}px`);
      return;
    }
    const bar = [...(searchRef.current?.querySelectorAll<HTMLElement>('form[role="search"] > div') ?? [])].find((d) => d.offsetHeight >= 40);
    const barTop = (bar ? bar.getBoundingClientRect().top : secR.bottom - 230) - b.top;
    const height = block.offsetHeight;
    const y = c.at === 'left' ? Math.min(b.height * (c.top ?? 0.48), barTop - 34 - height) : barTop - (c.at === 'left-low' ? (c.gap ?? 55) : 34) - height;
    block.style.setProperty('--y', `${Math.round(Math.max(parseFloat(getComputedStyle(sec).paddingTop) + 8, y))}px`);
  }, []);
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const ro = new ResizeObserver(() => placeCopy());
    ro.observe(sec);
    return () => ro.disconnect();
  }, [placeCopy]);

  // A block that has just been put in place (first load, or COPY_IN_MS into a move) is placed and plays its entrance
  // before it is first painted.
  useLayoutEffect(() => {
    const block = copyRef.current;
    if (!copy.on || !block) return;
    placeCopy();
    enterCopy(block, heroCopy(heroSlides[copy.idx]!).fx);
  }, [copy, placeCopy]);

  // First load: the first slide's block enters once its photo is fully loaded and decoded (and its font is in), so the
  // text never shows over an empty hero. If that photo fails to load, the text shows anyway (it holds the page's h1).
  useEffect(() => {
    if (copy.on) return;
    const el = photoEls.current[0];
    if (!el || !(loaded.has(0) || (el.complete && el.naturalWidth > 0))) return;
    let live = true;
    void Promise.all([el.decode().catch(() => {}), fontReady(0)]).then(() => {
      if (live && !busy.current) setCopy((c) => (c.on ? c : { idx: shownRef.current, on: true }));
    });
    return () => {
      live = false;
    };
  }, [loaded, copy.on, fontReady]);

  // Phones: the hero ends exactly where the fixed bottom tab bar begins. The bar's real height (it includes the safe
  // area) is measured into --tabbar-h; until then the CSS falls back to 4rem + the safe area.
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('nav[aria-label="Primary"]');
    const section = sectionRef.current;
    if (!bar || !section) return;
    const sync = () => section.style.setProperty('--tabbar-h', `${bar.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Read after mount because the server cannot know the visitor's motion preference.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setIsPaused(true);
  }, []);

  // Autoplay: no slide change while the browser tab is hidden (it starts again, with a full display time, on return).
  const [tabHidden, setTabHidden] = useState(false);
  useEffect(() => {
    const sync = () => setTabHidden(document.visibilityState === 'hidden');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  // Re-armed on every slide change, so a slide picked by the visitor gets its full display time. nextAt: when the next
  // change is due (Date.now() time), so the search placeholder can finish erasing its word just before it.
  const [nextAt, setNextAt] = useState<number | null>(null);
  useEffect(() => {
    if (isPaused || tabHidden || holding) return;
    setNextAt(Date.now() + ROTATE_MS);
    const t = setInterval(() => {
      setNextAt(Date.now() + ROTATE_MS);
      request(shownRef.current + 1, 'forward');
    }, ROTATE_MS);
    return () => clearInterval(t);
  }, [isPaused, tabHidden, holding, slide, request]);

  // Keyboard (owner's request): while the hero fills the screen, one Space press pauses the slideshow and the next one
  // resumes it, like the pause button. Two presses in quick succession scroll the page down instead, the way Space
  // normally does (the first press has to be held back, so the pause lands SPACE_DOUBLE_MS after the press). Space in a
  // field, on a button or link (which it presses) or with a modifier key is left to the browser, and so is Space once
  // the page has scrolled half the hero away.
  // The Left and Right arrow keys (owner's request) show the previous and next slide, like the Next button (the
  // slideshow keeps playing, and the slide picked gets its full display time). Also only while the hero fills the
  // screen and without a modifier key; left to the browser in a field and in widgets that use the arrows themselves
  // (the search's suggestion list and calendar, the header menus, sliders).
  useEffect(() => {
    let pendingToggle: number | undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const t = e.target as HTMLElement | null;
        if (t?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="dialog"], [role="listbox"], [role="combobox"], [role="grid"], [role="slider"], [role="tablist"], [role="tab"], [role="menu"], [role="menubar"], [role="menuitem"], [role="radiogroup"], [role="option"]')) return;
        const section = sectionRef.current;
        if (!section || window.scrollY > section.offsetHeight / 2) return;
        e.preventDefault();
        if (e.key === 'ArrowRight') request(shownRef.current + 1, 'forward');
        else request(shownRef.current - 1, 'back');
        return;
      }
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, button, a[href], summary, [contenteditable=""], [contenteditable="true"], [role="button"], [role="dialog"], [role="listbox"], [role="combobox"], [role="slider"], [role="tab"], [role="menuitem"], [role="option"]')) return;
      const section = sectionRef.current;
      if (!section || window.scrollY > section.offsetHeight / 2) return;
      e.preventDefault();
      if (pendingToggle !== undefined) {
        // Second press: no pause; scroll down one screen, as Space would have.
        window.clearTimeout(pendingToggle);
        pendingToggle = undefined;
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: window.innerHeight * 0.875, behavior: smooth ? 'smooth' : 'auto' });
        return;
      }
      pendingToggle = window.setTimeout(() => {
        pendingToggle = undefined;
        setIsPaused((p) => !p);
      }, SPACE_DOUBLE_MS);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(pendingToggle);
    };
  }, [request]);

  // The search placeholder follows the slideshow (owner's request): it types the place in the photo, the name its copy
  // links to (Philippines, Japan, Maldives, Dubai, Singapore, Malaysia). It switches to the next slide's word as soon as
  // that slide is asked for (pending, then move), so the new word starts typing while its photo is still sliding in.
  // Each word gets the time from one slide change to the next (ROTATE_MS, plus the part of the move before the caption
  // switches, as the autoplay re-arms there), so short and long names take the same time and the erase ends as the next
  // slide starts. With the slideshow paused, the word just stays.
  const typedSlide = heroSlides[pending?.to ?? move?.to ?? slide]!;
  const typedWord = heroCopy(typedSlide).link?.name || typedSlide.country || typedSlide.name;

  return (
    // Desktop: the whole first screen (100svh, 560px floor), under the see-through header. Phones: the screen down to the
    // top of the bottom tab bar (--tabbar-h, measured above). The top padding clears the header; the copy centres in the
    // space left between it and the dots and trust bar.
    // Only the photo layer clips, and z-[1] lifts the hero above later sections on phones, so search popovers can float
    // past its bottom edge. From 768px the hero is one screen, sticky, under the page that follows (hero.module.css).
    <section
      aria-label="Discover Asia"
      ref={sectionRef}
      data-slide={heroSlides[slide]?.photo}
      onTouchStart={(e) => {
        const t = e.touches[0];
        const phone = window.matchMedia(PHONE_QUERY).matches;
        touchStart.current = t && phone ? { x: t.clientX, y: t.clientY } : null;
        if (phone) setHolding(true);
      }}
      onTouchCancel={() => {
        touchStart.current = null;
        setHolding(false);
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const t = e.changedTouches[0];
        touchStart.current = null;
        if (e.touches.length === 0) setHolding(false);
        if (!start || !t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(shownRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 'forward' : 'back');
      }}
      className={`${css.hero} relative isolate z-[1] flex min-h-[max(30rem,calc(100svh-var(--tabbar-h,calc(4rem+env(safe-area-inset-bottom)))))] flex-col pt-[calc(var(--header-sticky-h)+0.75rem)] max-md:pt-[calc(var(--header-sticky-h)+4px)] max-md:[touch-action:pan-y_pinch-zoom] lg:min-h-[max(35rem,100svh)] lg:pt-[calc(var(--header-utility-h)+var(--header-h)+1rem)]`}>
      {/* A size container (hero.module.css .photos), so a slide's focus can be worked out from the photo's drawn size. */}
      <div className={`${css.photos} absolute inset-0 -z-20 overflow-hidden`}>
      {heroSlides.map((s, i) => {
        if (!mounted.has(i)) return null;
        const p = photo(s.photo);
        // Focal point: s.focus from 768px, s.focusPhone below it (hero.module.css .photo); the same when not given.
        // s.topGuard (El Nido): from 768px the photo fills the hero's width, so it is drawn 100cqw × its ratio tall and
        // (drawn − hero) is what the vertical % of s.focus shares out. Its top edge goes to that share, but at least
        // topGuard.y of the drawn height down (what lies above, the pale sky and the horizon, stays off screen), and far
        // enough that the photo's row at topGuard.keepAbove (El Nido: the small boat's foot) sits above the headline
        // (--copy-top: the headline's top, plus some air, measured up from the hero's foot; hero.module.css); at most
        // topGuard.max of the spare height; never below the top edge (a window taller than the photo).
        // s.tipGuard (Dubai): the other way round, the top edge goes up by the focus share at most until the photo's row
        // at tipGuard.y (the mast's tip) is tipGuard.gap px below the hero's top, so it is never cut.
        let desktopFocus: string = s.focus;
        const topGuard = 'topGuard' in s ? s.topGuard : undefined;
        const tipGuard = 'tipGuard' in s ? s.tipGuard : undefined;
        if (topGuard || tipGuard) {
          const [x = '50%', y = '50%'] = s.focus.split(' ');
          const drawn = `100cqw * ${p.height / p.width}`;
          const spare = `(${drawn} - 100cqh)`;
          // How far the photo's top edge goes up: the focus share, raised to the lower limits, held to the upper ones.
          let up = `${spare} * ${parseFloat(y) / 100}`;
          if (topGuard) {
            const keep = `${drawn} * ${topGuard.keepAbove} - 100cqh + var(--copy-top, 0px)`;
            up = `min(max(${up}, ${drawn} * ${topGuard.y}, ${keep}), ${spare} * ${topGuard.max})`;
          }
          if (tipGuard) up = `min(${up}, ${drawn} * ${tipGuard.y} - ${tipGuard.gap}px)`;
          desktopFocus = `${x} calc(-1 * max(0px, ${up}))`;
        }
        // s.leftGuard (Singapore): a photo wider than the hero (its full height shows, the sides are cut). The left edge
        // shifts by the focus share of the spare width, but never so far that the photo's column at leftGuard.x (Marina
        // Bay Sands' left tip) comes closer than leftGuard.gap px to the hero's left edge. For focus values with a plain
        // horizontal share only (desktop and phone alike).
        // An optional per-slide field, read loosely so the code stays valid whichever slides use it.
        const leftGuard = (s as { leftGuard?: { x: number; gap: number } }).leftGuard;
        const guardLeft = (pos: string) => {
          if (!leftGuard) return pos;
          const [x = '50%', y = '50%'] = pos.split(' ');
          const drawnW = `100cqh * ${p.width / p.height}`;
          const spareW = `(${drawnW} - 100cqw)`;
          return `calc(-1 * max(0px, min(${spareW} * ${parseFloat(x) / 100}, ${drawnW} * ${leftGuard.x} - ${leftGuard.gap}px))) ${y}`;
        };
        const ph = phoneOf(s);
        const phoneFocus = ph ? ph.focus : 'focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus;
        const focus = { '--focus': guardLeft(desktopFocus), '--focus-phone': ph ? ph.focus : guardLeft(phoneFocus) } as CSSProperties;
        // The photo covers a box one screen tall (object-fit: cover), so on a window narrower than the photo's own
        // shape its full height shows and it is drawn wider than the window: then it needs (window height × photo
        // ratio) pixels across, or phones and tall windows get a blurry small copy. Otherwise the window's width.
        // A slide may give its own (s.sizes), except one marked `original` (lib/content.ts: formerly sent as the
        // untouched file on disk; now resized here from that full-size original, one file pixel per screen pixel).
        const sizes =
          'sizes' in s && s.sizes && !('original' in s && s.original === true)
            ? s.sizes
            : // Phones: the hero is one screen less the bottom tab bar (4rem) tall.
              `(max-width: 767px) and (max-aspect-ratio: ${p.width}/${p.height}) calc((100vh - 4rem) * ${(p.width / p.height).toFixed(3)}), (max-aspect-ratio: ${p.width}/${p.height}) calc(100vh * ${(p.width / p.height).toFixed(3)}), 100vw`;
        const imgRef = (el: HTMLImageElement | null) => {
          photoEls.current[i] = el;
        };
        const onPhotoError = () => {
          failed.current.add(i);
          markLoaded(i);
        };
        // Each photo and its own layer are one box, so they move as one. At rest only the photo shown is visible; in a
        // move, the incoming one is on top and the outgoing one under it, both fully opaque.
        const incoming = move?.to === i;
        const visible = incoming || (move ? move.from === i : shown === i);
        return (
          <div
            key={s.photo}
            ref={(el) => {
              slideEls.current[i] = el;
            }}
            data-photo={s.photo}
            className={`${css.slide} absolute inset-0`}
            style={{ opacity: visible ? 1 : 0, zIndex: incoming ? 2 : visible ? 1 : 0 }}
          >
          {ph ? (
            // A slide with a phone record: one <picture>, so each device downloads only its own photo. From 768px the
            // <source> is exactly the desktop photo as before (same files, sizes and focus); below it, the phone photo.
            (() => {
              const alt = i === slide ? (isPhone ? ph.alt : p.alt) : '';
              const d = getImageProps({ src: p.src, alt, fill: true, sizes, quality: 92 }).props;
              const ratio = (ph.width / ph.height).toFixed(3);
              const m = getImageProps({ src: ph.src, alt, fill: true, priority: i === 0, quality: 92, sizes: `(max-aspect-ratio: ${ph.width}/${ph.height}) calc((100vh - 4rem) * ${ratio}), 100vw` }).props;
              return (
                <picture>
                  <source media="(min-width: 768px)" srcSet={d.srcSet} sizes={d.sizes} />
                  {/* eslint-disable-next-line @next/next/no-img-element -- next/image's own props (getImageProps), art-directed */}
                  <img
                    {...m}
                    alt={alt}
                    ref={imgRef}
                    onLoad={() => markLoaded(i)}
                    onError={onPhotoError}
                    style={{ ...m.style, ...focus }}
                    className={`${css.photo} object-cover`}
                  />
                </picture>
              );
            })()
          ) : (
          <Image
            ref={imgRef}
            src={p.src}
            alt={i === slide ? p.alt : ''}
            fill
            // The first slide's photo is preloaded; the others load lazily, when put in the page one slide ahead (above).
            priority={i === 0}
            fetchPriority={i === 0 ? 'high' : undefined}
            onLoad={() => markLoaded(i)}
            onError={onPhotoError}
            sizes={sizes}
            // 92 (allowed in next.config images.qualities); served as WebP, see next.config images.formats.
            quality={92}
            style={focus}
            className={`${css.photo} object-cover`}
          />
          )}
            {/* From 768px: this photo's even layer (hero.module.css .layer, strength --hero-layer; none on El Nido),
                over the photo and moving with it. Phones: none. */}
            <div aria-hidden className={css.layer} />
          </div>
        );
      })}
      </div>
      {/* A very soft black fade behind the see-through top bar and header only (hero.module.css .topShade, strength
          --hero-top-shade), on every slide: above the photo and its layer, below all the content and the header. */}
      <div aria-hidden className={`${css.topShade} -z-10`} />

      {/* The slide's copy block (label, two-line headline, link), one at a time (see enterCopy). From 768px it lies over
          the whole hero in the content column, placed per slide (placeCopy; hero.module.css .copy); on phones it sits
          in the flow, centred between the search bar and the offer (order: after the search row). Its headline is the
          page's h1 on the first slide (the brand line); on the others it is a <p>, and the h1 is kept, hidden, in the
          search row below. Nothing is drawn behind the text. */}
      {(() => {
        const c = heroCopy(heroSlides[copy.idx]!);
        const font = HERO_FONTS[c.font];
        const link = links[copy.idx];
        const Headline = copy.idx === 0 ? 'h1' : 'p';
        const ph = phoneOf(heroSlides[copy.idx]!);
        return (
          // Phones: this layer fills the space between the search bar and the offer block, and the slide's headline
          // sits in it where its photo is calm (c.phoneAt: top, middle or low-left), so it never covers either.
          <div data-phone-at={c.phoneAt ?? 'middle'} className={`${css.copyLayer} max-md:order-1`}>
            <div className="container-av h-full max-md:px-[clamp(14px,3.8vw,16px)]">
              <div className={css.copyBox}>
                <div
                  key={copy.idx}
                  ref={copyRef}
                  data-copy={heroSlides[copy.idx]!.photo}
                  data-idx={copy.idx}
                  data-at={c.at}
                  data-fx={c.fx}
                  data-pending={copy.on ? undefined : ''}
                  className={css.copy}
                  style={{ '--hf': font.family, '--fw': font.weight, '--acc': c.accent, '--size': c.size } as CSSProperties}
                >
                  <p data-eb className={css.eb}>
                    {ph ? (
                      <>
                        <span className="max-md:hidden">{c.label}</span>
                        <span className="md:hidden">{ph.label}</span>
                      </>
                    ) : (
                      c.label
                    )}
                  </p>
                  <Headline data-hl className={css.hl}>
                    {c.lines.map((text, k) => (
                      <span key={k} data-line className={css.ln}>
                        <span data-li className={css.li}>
                          <CopyLine text={text} />
                        </span>
                        {k === 0 ? ' ' : null}
                      </span>
                    ))}
                  </Headline>
                  {link && (
                    <Link data-go href={link.href} className={css.go}>
                      Explore {link.name} trips <span aria-hidden>→</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Phones: only the glass search bar (HeroSearch) sits up here, just under the header. From 768px: the search pill
          and the Popular chips as one centred group, placed low over the photo (hero.module.css .group); this row is
          then just the space above the dots. The group sits at the row's foot, so the bar keeps its place. */}
      <div className="flex md:flex-1">
        <div className={`${css.group} container-av text-center max-md:px-[clamp(14px,3.8vw,16px)] max-md:text-left`}>
          {/* The page's one h1 (the brand line): the first slide's visible headline (above); on every other slide it is
              kept here, visually hidden, for search engines and screen readers. */}
          {copy.idx !== 0 && <h1 className="sr-only">Discover Asia, Crafted Around You</h1>}
          {/* Not shown (at any width, as before on phones), but kept for search engines and screen readers. */}
          <p className="sr-only">Handpicked holidays across 48 countries, planned by local experts and supported 24×7.</p>
          <div ref={searchRef} className={css.search}>
            <HeroSearch typed={{ word: typedWord, ms: isPaused || tabHidden ? undefined : ROTATE_MS + MOVE_MS * CAPTION_AT, until: nextAt }} />
          </div>
        </div>
      </div>

      {/* Phones only: the offer for the place in the photo, at the foot of the hero. One record per slide: the place
          (the phone record's own place when the slide has one, lib/content.ts `phone`), its country's trips, price and
          button. Compact sizes (mobile M2): place 12px, country 28px, trips line 14px with the price 17px, button 46px,
          "or plan a custom trip" 13.5px, arrows 36px. */}
      <div className={`${css.offer} order-2 flex flex-col gap-2.5 px-[var(--m-side)] pb-3 text-white [--focus-ring:#FFFFFF] [font-family:var(--font-manrope)] md:hidden`}>
        <p aria-live="polite" className="sr-only">
          {placeName(current)}. {offer ? (offer.count > 0 ? `${offer.name}: ${offer.count} ${offer.count === 1 ? 'trip' : 'trips'} from ${inr(offer.minPrice)} per person.` : `${offer.name}.`) : ''}
        </p>
        <div className="flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1.5 text-[12px] font-semibold">
            <span aria-hidden className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#FEB112]" />
            <span className="truncate">{placeName(current)}</span>
          </p>
          {/* Phones: the dots only show where you are (too close together to tap at 44px); the arrows below and a swipe
              change the photo, and the live line above announces it (docs/mobile-rules.md, touch). */}
          <div aria-hidden className="flex shrink-0 items-center">
            {heroSlides.map((sl, i) => (
              <span key={sl.photo} className={`grid h-6 place-items-center ${i === slide ? 'w-[26px]' : 'w-[14px]'}`}>
                <span className={`block h-[5px] rounded-full bg-white outline outline-1 outline-[rgba(0,0,0,.35)] transition-all ${i === slide ? 'w-[18px]' : 'w-[6px] opacity-55'}`} />
              </span>
            ))}
          </div>
        </div>

        {/* Name, price and button change together, with a short fade (none with reduced motion). */}
        <div key={slide} className={`${css.fade} flex flex-col gap-2`}>
          <p className="text-[28px] leading-[1.1] [font-family:var(--font-marcellus)]">{offer ? offer.name : 'Discover Asia'}</p>
          {offer && offer.count > 0 && (
            <p className="text-[14px] leading-snug">
              {offer.count} {offer.count === 1 ? 'trip' : 'trips'} · from{' '}
              <b className="text-[17px] font-bold text-[#FEB112]">{inr(offer.minPrice)}</b> per person
            </p>
          )}
          <Link
            href={offer ? offer.href : '/tour-packages'}
            className="flex h-[var(--m-btn-h)] items-center justify-center gap-2 rounded-[12px] bg-[#C4401A] text-[length:var(--m-btn-text)] font-bold text-white transition-colors hover:bg-[#A8361A]"
          >
            {offer ? (offer.count > 0 ? `View ${offer.name} trips` : `Explore ${offer.name}`) : 'Browse all trips'} <span aria-hidden>→</span>
          </Link>
        </div>

        <p className="text-center text-[13.5px]">
          or{' '}
          <Link href="/#plan-my-trip" className="relative font-semibold underline underline-offset-[3px] before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']">
            plan a custom trip
          </Link>
        </p>

        <div className="flex items-center justify-between gap-3">
          {/* The rating and the travellers line together on one small readable chip (content unchanged). */}
          <p className="flex min-w-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[12px] text-[#052943] [text-shadow:none]">
            <span className="font-bold">
              {heroTrust.rating.toFixed(1)} <span aria-hidden className="text-[#E9A100]">★</span>
              <span className="sr-only"> out of 5 rating,</span>
            </span>
            <span aria-hidden className="text-[#052943]/40">·</span>
            <span className="truncate">{heroTrust.travellers} travellers</span>
          </p>
          {/* 36px circles, 8px apart; the ::before makes each 44px to tap without overlapping the other. */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Previous destination"
              onClick={() => goTo(shownRef.current - 1, 'back')}
              className="relative grid h-9 w-9 place-items-center rounded-full border border-white/45 bg-white/[0.14] text-white before:absolute before:-inset-1 before:content-['']"
            >
              <ChevronLeft size={17} strokeWidth={2.2} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next destination"
              onClick={() => goTo(shownRef.current + 1, 'forward')}
              className="relative grid h-9 w-9 place-items-center rounded-full bg-white text-[#052943] before:absolute before:-inset-1 before:content-['']"
            >
              <ChevronRight size={17} strokeWidth={2.2} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className={`${css.dots} flex justify-center pb-1 max-md:hidden`}>
        {heroSlides.map((s, i) => (
          // The thin bar is the visible dot; the 24px button around it is the tap target.
          <button
            key={s.photo}
            type="button"
            aria-label={`Show ${[s.name, s.country].filter(Boolean).join(', ')}`}
            aria-current={i === slide}
            onClick={() => request(i, 'nearest')}
            className="group grid h-6 min-w-6 place-items-center px-1 max-lg:h-11 max-lg:min-w-11"
          >
            <span className={`block h-1.5 rounded-pill bg-white outline outline-1 outline-[rgba(0,0,0,.35)] transition-all ${i === slide ? 'w-8' : 'w-3 opacity-60 group-hover:opacity-100'}`} />
          </button>
        ))}
      </div>

      {/* display: contents, so from 768px the bar lays out exactly as a direct child of the section. Hidden on phones. */}
      <div className="contents max-md:hidden">
        <HeroTrustBar
          slides={heroSlides}
          currentIndex={slide}
          isPaused={isPaused}
          onNext={() => request(shownRef.current + 1, 'forward')}
          onTogglePause={() => setIsPaused((p) => !p)}
          {...heroTrust}
        />
      </div>
    </section>
  );
}

'use client';

import Image from '@/components/ui/Image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { heroCopy, heroSlides, heroTrust, type HeroCopy } from '@/lib/content';
import { heroSlideView } from '@/lib/hero-slide';
import { photo } from '@/lib/images';
import { HeroSearch, type SearchSummary } from '@/components/search/HeroSearch';
import { inr } from '@/lib/trips';
import { HeroTrustBar } from './HeroTrustBar';
import { HERO_FONTS } from './hero-fonts';
import { whenPageIdle } from '@/hooks/useNearScreen';
import { arrowDir, ownsArrowKeys } from '@/lib/carousel-keys';
import css from './hero.module.css';
import { MOVE_EASE, MOVE_MS, ROTATE_MS, saveHeroSlide, SMALL_MOVE_EASE, SMALL_MOVE_MS, SMALL_OUT_SHIFT } from './hero-motion';

/** Every slide's display time (the search placeholder types each slide's country within it): ROTATE_MS, hero-motion.ts. */
/** Space: a second press within this time scrolls down instead of pausing (the keyboard handler below). */
const SPACE_DOUBLE_MS = 350;
/** The slide-over between photos: its length and easing (MOVE_MS, MOVE_EASE: hero-motion.ts). */
/** How far into a move the dots, caption and data-slide switch to the new slide (and the autoplay re-arms). */
const CAPTION_AT = 0.45;
/** A move between two slides; dir 1: the new photo comes in from the right (forward), -1: from the left (back). */
type Move = { from: number; to: number; dir: 1 | -1 };
/** Phone swipe: the least horizontal travel that counts, and it must be clearly more sideways than up or down. */
const SWIPE_PX = 40;
/** A mouse swipe starts on the photo or the headline, never on these (the search, links, buttons and their pickers). */
const NO_MOUSE_SWIPE = 'a[href], button, input, textarea, select, label, form, [role="dialog"], [role="listbox"], [contenteditable]';
/** Below 1024px (phones and tablets) the hero has its own design (prompt C5); desktop keeps its own. */
const PHONE_QUERY = '(max-width: 1023.98px)';
/** Below 1024px a slide change is one quick move: photo and headline group together (prompt C5). */
// SMALL_MOVE_MS, SMALL_MOVE_EASE and SMALL_OUT_SHIFT: hero-motion.ts (shared with the Account page background).
const SMALL_COPY_OUT_MS = 140;
const SMALL_COPY_IN_MS = 150;
/** Phones (below 768px): each slide's headline has its own place on the photo (copy.phoneAt) and plays its desktop
 *  entrance. Tablets (768–1023px) keep the prompt C5 design: the headline in the flow, one short fade. */
const SMALL_PHONE_QUERY = '(max-width: 767.98px)';
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1023.98px)';
/** Phones: the new headline starts as the new photo settles, at the same point of the move as on desktop
 *  (COPY_IN_MS of MOVE_MS), so 217ms into the 350ms move. */
const PHONE_COPY_IN_MS = Math.round((SMALL_MOVE_MS * 620) / 1000);
/** Phones: the space kept between the headline block and the search bar above it, and the link row below it. */
const PHONE_CLEAR = 14;

/** A slide's phone pill (below 1024px): its own destination's trips, lowest per-person price and page (Hero.tsx). */
export type HeroPill = { name: string; href: string; count: number; minPrice: number };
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

/** A headline's lines, with a newline where a phone line break falls (c.phoneAt.lines: the same words in more lines;
 *  if they are not exactly the same words, no phone breaks). The line stays one text node: from 768px the newline is
 *  an ordinary space (white-space collapses it), so the text renders exactly as before; phones keep it (white-space:
 *  pre, hero.module.css). */
function phoneBreaks(c: HeroCopy): string[] {
  const ph = c.phoneAt?.lines;
  if (!ph) return c.lines;
  const out: string[] = [];
  let j = 0;
  for (const line of c.lines) {
    const parts: string[] = [];
    while (j < ph.length && parts.join(' ') !== line) parts.push(ph[j++]!);
    if (parts.join(' ') !== line) return c.lines;
    out.push(parts.join('\n'));
  }
  return j === ph.length ? out : c.lines;
}

/** Plays a block's entrance: its own one on desktop and on phones (the same code, timings and easing), one short
 *  fade-up on tablets (768–1023px), a 200ms fade with reduced motion (the Maldives line then simply appears in place).
 *  A phone Maldives line too wide to split around the boat (data-fallback, placeCopy) is two centred lines: it rises. */
function enterCopy(block: HTMLElement, fx: HeroCopy['fx']) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    block.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'linear', fill: 'backwards' });
    return;
  }
  const o = { fill: 'backwards', easing: COPY_EASE } as const;
  if (window.matchMedia(TABLET_QUERY).matches) {
    // Tablets: the headline group comes in with its photo (the move is SMALL_MOVE_MS), one short fade.
    block.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 220 });
    return;
  }
  if (fx === 'split' && 'fallback' in block.dataset) fx = 'rise';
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

/** Phones (below 768px), a slide with copy.phoneAt.boatCentre (the Maldives): the photo's crop that puts the boat's
 *  point (copy.boat.x of the drawn width) exactly in the hero's horizontal centre at every screen shape. The photo's
 *  left edge = half the hero's width − boat.x × the drawn width, where the drawn width is max(hero width, hero height ×
 *  photo ratio) (object-fit: cover), held between the photo's own edges so no empty strip ever shows. The browser works
 *  it out from the photo box's size (cqw, cqh: .photos is a size container), so it holds on entrance, resize and
 *  rotation and is in place before the photo is shown; the photo never moves once on screen. The vertical focus stays
 *  focusPhone's. Tablets and desktop keep focusPhone and focus (hero.module.css --focus-small, phones only). */
function boatCentreFocus(s: (typeof heroSlides)[number]): Record<string, string> {
  const c = heroCopy(s);
  if (!c.phoneAt?.boatCentre || !c.boat) return {};
  const p = photo(s.photo);
  const y = ('focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus).split(' ')[1] ?? '50%';
  const dw = `max(100cqw, 100cqh * var(--nat-ratio, ${(p.width / p.height).toFixed(5)}))`;
  return { '--focus-small': `clamp(100cqw - ${dw}, 50cqw - ${c.boat.x} * ${dw}, 0px) ${y}` };
}
/** The same crop as a plain "x% y%" for a hero of this size (boatAt reads it), held to 0–100%. */
function boatCentreFocusPct(s: (typeof heroSlides)[number], boatX: number, hero: DOMRect, y: string, img?: HTMLImageElement | null): string {
  const p = photo(s.photo);
  const ratio = img?.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : p.width / p.height;
  const dw = Math.max(hero.width, hero.height * ratio);
  const x = dw - hero.width > 0.5 ? Math.min(100, Math.max(0, ((hero.width / 2 - boatX * dw) / (hero.width - dw)) * 100)) : 50;
  return `${x}% ${y}`;
}

/* Phones (below 768px): where a slide's headline block sits (copy.phoneAt; hero.module.css "Phones"), worked out from
   the real layout on entrance and on every resize or rotation, in the copy box's coordinates (the box is the space
   between the search row and the link row; b: its rectangle, secR: the hero's):
   - middle: centred in the box (as before);
   - centre / left: the block's top (the label's top) at `top` of the hero's height;
   - split (Maldives): the two halves on the boat's line, the clear space between the hull and each half
     clamp(14px, 7.6vw, 30px) on both sides, the label 14px above the boat's front tip, all from where the boat lands in
     the drawn photo (boatAt, the desktop's own sum). If a half would come closer than 14px to the screen's edge, the
     block gets data-fallback: two centred lines under the search bar (hero.module.css), entering with the rise.
   Every block keeps PHONE_CLEAR (14px) from the search bar and from the link row; data-nudge records how far a block
   had to move for that (0 when it sits exactly where asked). */
/* The Maldives on phones (copy.phoneAt.boatCentre): both halves exactly T wide (T: from the screen's edge, g in, to g
   before the hull, g = the hull gap), so the four gaps (screen edge, half, hull, half, screen edge) are all g.
   1. One shared size for both halves: today's clamp(17px, 5.6vw, 22px), scaled so the wider half comes as close to T as
      it can without passing it, never under 17px or over 24px (--split-fs).
   2. Each half then reaches exactly T with letter-spacing: (T − its width) ÷ (its characters − 1), the space after its
      last letter taken back (a negative right margin). At most 0.08em: a half that would need more stops there and is
      centred in its T-wide row. A half within 0.5px of T keeps no letter-spacing (and so its ligatures).
   Done before the entrance starts (placeCopy runs first) and again on every resize or rotation; the slide's font is in
   before its block is put in place (fontReady). Returns each half's drawn width, for the edge check. */
const SPLIT_FS_MIN = 17;
const SPLIT_FS_MAX = 24;
const SPLIT_LS_MAX = 0.08; // em
function clearSplitFit(block: HTMLElement, lis: HTMLElement[]) {
  block.style.removeProperty('--split-fs');
  for (const li of lis) {
    li.style.letterSpacing = '';
    li.style.marginRight = '';
    if (li.parentElement) li.parentElement.style.width = '';
  }
  delete block.dataset.fit;
}
function fitSplit(block: HTMLElement, lis: HTMLElement[], T: number): number[] {
  clearSplitFit(block, lis);
  const width = () => lis.map((li) => li.getBoundingClientRect().width);
  let fs = parseFloat(getComputedStyle(lis[0] ?? block).fontSize) || 20;
  let ws = width();
  // Widths follow the size almost exactly; two refinements absorb rounding, and the wider half never passes T.
  for (let k = 0; k < 3; k++) {
    const next = Math.min(SPLIT_FS_MAX, Math.max(SPLIT_FS_MIN, (fs * T) / Math.max(...ws, 1)));
    if (Math.abs(next - fs) < 0.005 && Math.max(...ws) <= T + 0.01) break;
    fs = Math.floor(next * 1000) / 1000;
    block.style.setProperty('--split-fs', `${fs}px`);
    ws = width();
  }
  const out = lis.map((li, i) => {
    let w = ws[i] ?? 0;
    const n = [...(li.textContent ?? '')].length;
    let ls = 0;
    // Browsers drop a font's ligatures (Cormorant's "Th") as soon as a line has any letter-spacing, which makes it a
    // little wider: a half that already fills T keeps none (and its ligature); one that needs spacing is measured
    // without ligatures first.
    if (n > 1 && T - w > 0.5) {
      li.style.letterSpacing = '0.001px';
      w = li.getBoundingClientRect().width - 0.001 * n;
      ls = Math.min(SPLIT_LS_MAX * fs, Math.max(0, (T - w) / (n - 1)));
    }
    li.style.letterSpacing = ls ? `${ls}px` : '';
    li.style.marginRight = ls ? `${-ls}px` : '';
    const drawn = w + ls * (n - 1);
    if (li.parentElement && drawn <= T + 0.5) li.parentElement.style.width = `${T}px`;
    return Math.max(drawn, T); // the row is T wide, or the half itself when wider
  });
  block.dataset.fit = JSON.stringify({ T: +T.toFixed(2), fs, ls: lis.map((li) => li.style.letterSpacing || '0px') });
  return out;
}
function placePhoneCopy(
  block: HTMLElement,
  c: HeroCopy,
  focus: string,
  b: DOMRect,
  secR: DOMRect,
  boatAt: (focus: string, boat: { x: number; y: number }) => { bx: number; by: number; dw: number; dh: number; y0: number },
  bar: DOMRect | undefined,
  row: DOMRect | undefined,
) {
  const ph = c.phoneAt ?? { at: 'middle' as const };
  const minY = (bar ? bar.bottom - b.top : 0) + PHONE_CLEAR;
  const maxBottom = (row ? row.top - b.top : b.height) - PHONE_CLEAR;
  let fallback = false;
  if (ph.at === 'split' && c.boat && ph.hull) {
    const { bx, by, dw, dh, y0 } = boatAt(focus, c.boat);
    const half = (ph.hull.w * dw) / 2;
    const gap = Math.min(30, Math.max(14, window.innerWidth * 0.076));
    const lEnd = bx - half - gap;
    const rStart = bx + half + gap;
    block.style.setProperty('--l-end', `${lEnd}px`);
    block.style.setProperty('--r-start', `${rStart}px`);
    block.style.setProperty('--by', `${by}px`);
    block.style.setProperty('--bx', `${bx}px`);
    block.style.setProperty('--tip', `${y0 + ph.hull.tip * dh}px`);
    // Each half's own width at the split's size (the inline-block inside its row), so the split layout first: a block
    // that fell back earlier (before a rotation, say) is measured again as a split.
    delete block.dataset.fallback;
    const lis = [...block.querySelectorAll<HTMLElement>('[data-li]')];
    const fit = ph.boatCentre ? fitSplit(block, lis, Math.min(b.left + lEnd - gap, window.innerWidth - gap - (b.left + rStart))) : null;
    const [w0 = 0, w1 = 0] = fit ?? lis.map((el) => el.offsetWidth);
    fallback = b.left + lEnd - w0 < 14 || b.left + rStart + w1 > window.innerWidth - 14;
    if (!fallback) {
      block.dataset.nudge = '0';
      return;
    }
    if (fit) clearSplitFit(block, lis);
  }
  if (fallback) block.dataset.fallback = '';
  else delete block.dataset.fallback;
  const h = block.offsetHeight;
  const want = fallback ? minY + 2 : ph.at === 'middle' || ph.top === undefined ? (b.height - h) / 2 : ph.top * secR.height - (b.top - secR.top);
  const y = Math.max(minY, Math.min(want, maxBottom - h));
  block.dataset.nudge = String(Math.round(y - want));
  block.style.setProperty('--y', `${Math.round(y)}px`);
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
export function HeroClient({ links, pills }: { links: (HeroLink | null)[]; pills: (HeroPill | null)[] }) {
  const [slide, setSlide] = useState(0);
  // The search button's wording, count and price, and the Popular chips' action (HeroSearch): the phone offer block
  // shows exactly what the desktop search button shows on every slide.
  const [summary, setSummary] = useState<SearchSummary | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  // Phones: the link row ("or plan a custom trip" and the slide marks), the lowest a headline may reach.
  const linkRowRef = useRef<HTMLDivElement>(null);
  // A finger on the hero (at every width): where it went down, and whether that was the phone layout (below 1024px).
  const touchStart = useRef<{ x: number; y: number; phone: boolean } | null>(null);
  // A mouse press on the photo (not on the search, a link or a button), followed to see whether it becomes a swipe.
  const mouseSwipe = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  // Phones: a finger resting on the hero holds the slideshow (it goes on when the finger lifts).
  const [holding, setHolding] = useState(false);
  // Phones: a tap on the pill, read from the finger itself (see the pill below).
  const router = useRouter();
  const pillTap = useRef<{ x: number; y: number; t: number } | null>(null);
  const pillTapped = useRef(-1e9);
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
  const view = heroSlideView(current);
  // The Account page starts its soft-colour background on the slide last seen here (hero-motion.ts).
  useEffect(() => saveHeroSlide(slide), [slide]);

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
    const small = window.matchMedia(PHONE_QUERY).matches;
    const moveMs = small ? SMALL_MOVE_MS : MOVE_MS;
    const timing: KeyframeAnimationOptions = reduce ? { duration: 200, easing: 'linear' } : { duration: moveMs, easing: small ? SMALL_MOVE_EASE : MOVE_EASE };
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
      anims.push(outEl.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${move.dir * -(small ? SMALL_OUT_SHIFT : 16)}%)` }], timing));
    }
    const caption = window.setTimeout(() => setSlide(move.to), (reduce ? 200 : moveMs) * CAPTION_AT);
    // The copy block: the current one fades out now (it may still be finishing its own entrance: it simply fades with
    // it), and the new slide's block takes its place COPY_IN_MS into the move (with reduced motion, just after a 150ms
    // fade), or at the latest when the move ends.
    copyRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 150 : small ? SMALL_COPY_OUT_MS : COPY_OUT_MS, fill: 'forwards' });
    const showCopy = () => setCopy((c) => (c.idx === move.to && c.on ? c : { idx: move.to, on: true }));
    const copyIn = !small ? COPY_IN_MS : window.matchMedia(SMALL_PHONE_QUERY).matches ? PHONE_COPY_IN_MS : SMALL_COPY_IN_MS;
    const copyTimer = window.setTimeout(showCopy, reduce ? 160 : copyIn);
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
    if (!block || !sec || !box) return;
    const smallPhone = window.matchMedia(SMALL_PHONE_QUERY).matches;
    if (!smallPhone && window.matchMedia(PHONE_QUERY).matches) return; // tablets: in the flow (prompt C5)
    const s = heroSlides[Number(block.dataset.idx)]!;
    const c = heroCopy(s);
    const b = box.getBoundingClientRect();
    const secR = sec.getBoundingClientRect();
    // Where the boat lands on screen: from the photo's drawn size (object-fit: cover over the hero) and the slide's
    // focus (desktop) or phone focus (a plain "x% y%"), in the copy box's own coordinates.
    // Phones with a boat-centred crop measure the served file's own shape (boatCentreFocus does the same in CSS).
    const img = smallPhone && c.phoneAt?.boatCentre ? photoEls.current[Number(block.dataset.idx)] : null;
    const boatAt = (focus: string, boat: { x: number; y: number }) => {
      const p = img?.naturalWidth && img.naturalHeight ? { width: img.naturalWidth, height: img.naturalHeight } : photo(s.photo);
      const [fx = 50, fy = 50] = focus.split(' ').map(parseFloat);
      const k = Math.max(secR.width / p.width, secR.height / p.height);
      const dw = p.width * k;
      const dh = p.height * k;
      const x0 = ((secR.width - dw) * fx) / 100 - (b.left - secR.left);
      const y0 = ((secR.height - dh) * fy) / 100 - (b.top - secR.top);
      return { bx: x0 + boat.x * dw, by: y0 + boat.y * dh, dw, dh, y0 };
    };
    if (smallPhone) {
      const bar = [...(searchRef.current?.querySelectorAll<HTMLElement>('button, form[role="search"] > div') ?? [])].find((d) => d.offsetHeight >= 40);
      let focus = 'focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus;
      // The Maldives: the crop that centres the boat (boatCentreFocus, the photo's own --focus-small), as a plain x% y%.
      if (c.phoneAt?.boatCentre && c.boat) focus = boatCentreFocusPct(s, c.boat.x, secR, focus.split(' ')[1] ?? '50%', photoEls.current[Number(block.dataset.idx)]);
      placePhoneCopy(block, c, focus, b, secR, boatAt, bar?.getBoundingClientRect(), linkRowRef.current?.getBoundingClientRect());
      return;
    }
    if (c.at === 'split' && c.boat) {
      const { bx, by, dw } = boatAt(s.focus, c.boat);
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
    // Phones may have their own entrance (copy.phoneAt.fx); desktop always plays fx, tablets their one short fade.
    const c = heroCopy(heroSlides[copy.idx]!);
    enterCopy(block, window.matchMedia(SMALL_PHONE_QUERY).matches && c.phoneAt?.fx ? c.phoneAt.fx : c.fx);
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

  // Phones: the hero is one screen and runs behind the floating glass task bar; its foot keeps the pill above the bar
  // with the bar's own variables (hero.module.css, styles/mobile.css), so nothing here measures it.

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
        // Only the slider nearest the window's middle takes the keys (lib/carousel-keys.ts).
        const dir = e.repeat ? 0 : arrowDir(e);
        const section = sectionRef.current;
        if (!dir || !section || window.scrollY > section.offsetHeight / 2 || !ownsArrowKeys(section)) return;
        e.preventDefault();
        if (dir > 0) request(shownRef.current + 1, 'forward');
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
    // Desktop: the whole first screen (100svh, 560px floor), under the see-through header. Phones: the whole screen too,
    // behind the floating glass task bar (hero.module.css). The top padding clears the header; the copy centres in the
    // space left between it and the dots and trust bar.
    // Only the photo layer clips, and z-[1] lifts the hero above later sections on phones, so search popovers can float
    // past its bottom edge. From 768px the hero is one screen, sticky, under the page that follows (hero.module.css).
    <section
      aria-label="Discover Asia"
      ref={sectionRef}
      data-slide={heroSlides[slide]?.photo}
      data-arrow-carousel=""
      // A swipe changes the slide at every width. Phones (below 1024px): a finger resting on the hero holds the
      // slideshow, and a swipe stops it for good (goTo). From 1024px (an iPad held sideways) a swipe is like the Next
      // button: the slideshow keeps playing.
      onTouchStart={(e) => {
        const t = e.touches[0];
        const phone = window.matchMedia(PHONE_QUERY).matches;
        touchStart.current = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, phone } : null;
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
        if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
        if (start.phone) goTo(shownRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 'forward' : 'back');
        else request(shownRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 'forward' : 'back');
      }}
      // Mouse (owner's request): press on the photo and drag sideways, like a finger swipe; released at least SWIPE_PX
      // to the left shows the next slide, to the right the previous one. Like the Next button, the slideshow keeps
      // playing. The search, links and buttons keep their own press; while dragging no text is selected.
      onPointerDown={(e) => {
        mouseSwipe.current = null;
        if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest(NO_MOUSE_SWIPE)) return;
        mouseSwipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
      }}
      onPointerMove={(e) => {
        const d = mouseSwipe.current;
        if (!d || d.moved || e.pointerId !== d.id || Math.abs(e.clientX - d.x) < 6) return;
        d.moved = true;
        e.currentTarget.setPointerCapture(d.id);
        Object.assign(e.currentTarget.style, { cursor: 'grabbing', userSelect: 'none' });
        window.getSelection()?.removeAllRanges();
      }}
      onPointerUp={(e) => {
        const d = mouseSwipe.current;
        mouseSwipe.current = null;
        if (!d?.moved || e.pointerId !== d.id) return;
        if (e.currentTarget.hasPointerCapture(d.id)) e.currentTarget.releasePointerCapture(d.id);
        Object.assign(e.currentTarget.style, { cursor: '', userSelect: '' });
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) request(shownRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 'forward' : 'back');
      }}
      onPointerCancel={(e) => {
        mouseSwipe.current = null;
        Object.assign(e.currentTarget.style, { cursor: '', userSelect: '' });
      }}
      // The photos (and the headline) are never picked up and dragged away by the browser; the search keeps its own.
      onDragStart={(e) => {
        if (!(e.target as HTMLElement).closest?.(NO_MOUSE_SWIPE)) e.preventDefault();
      }}
      className={`${css.hero} relative isolate z-[1] flex min-h-[max(30rem,calc(100svh-var(--tabbar-h,calc(4rem+env(safe-area-inset-bottom)))))] flex-col pt-[calc(var(--header-sticky-h)+0.75rem)] max-lg:pt-[calc(var(--header-sticky-h)+4px)] max-lg:[touch-action:pan-y_pinch-zoom] lg:min-h-[max(35rem,100svh)] lg:pt-[calc(var(--header-utility-h)+var(--header-h)+1rem)]`}>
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
        // Phones show the same photo file; only its crop (focusPhone) may differ (lib/hero-slide.ts).
        const phoneFocus = 'focusPhone' in s && s.focusPhone ? s.focusPhone : s.focus;
        const focus = { '--focus': guardLeft(desktopFocus), '--focus-phone': guardLeft(phoneFocus), ...boatCentreFocus(s) } as CSSProperties;
        // The photo covers a box one screen tall (object-fit: cover), so on a window narrower than the photo's own
        // shape its full height shows and it is drawn wider than the window: then it needs (window height × photo
        // ratio) pixels across, or phones and tall windows get a blurry small copy. Otherwise the window's width.
        // A slide may give its own (s.sizes), except one marked `original` (lib/content.ts: formerly sent as the
        // untouched file on disk; now resized here from that full-size original, one file pixel per screen pixel).
        const sizes =
          'sizes' in s && s.sizes && !('original' in s && s.original === true)
            ? s.sizes
            : // Phones: the hero is one screen less the bottom tab bar (4rem) tall.
              `(max-width: 1023.98px) and (max-aspect-ratio: ${p.width}/${p.height}) calc((100vh - 4rem) * ${(p.width / p.height).toFixed(3)}), (max-aspect-ratio: ${p.width}/${p.height}) calc(100vh * ${(p.width / p.height).toFixed(3)}), 100vw`;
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
          <Image
            ref={imgRef}
            src={p.src}
            alt={i === slide ? p.alt : ''}
            fill
            // The first slide's photo is preloaded; the others load lazily, when put in the page one slide ahead (above).
            priority={i === 0}
            fetchPriority={i === 0 ? 'high' : undefined}
            onLoad={(e) => {
              // The served file's own shape (a resized copy can round a pixel off the original's), for crops worked out
              // from the drawn photo (boatCentreFocus).
              const t = e.currentTarget;
              if (t.naturalWidth && t.naturalHeight) t.style.setProperty('--nat-ratio', String(t.naturalWidth / t.naturalHeight));
              markLoaded(i);
            }}
            onError={onPhotoError}
            sizes={sizes}
            // 92 (allowed in next.config images.qualities); served as WebP, see next.config images.formats.
            quality={92}
            style={focus}
            className={`${css.photo} object-cover`}
          />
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
        return (
          // Below 1024px this layer fills the space between the search bar and the offer block. Tablets: the slide's
          // headline sits in it where its photo is calm (c.phoneAt.tablet: top, middle or top-left). Phones: placed on
          // its photo by placePhoneCopy (c.phoneAt.at), never over the search bar or the link row.
          <div data-phone-at={c.phoneAt?.tablet ?? 'middle'} className={`${css.copyLayer} max-lg:order-1`}>
            <div className="container-av h-full max-lg:px-4">
              <div className={css.copyBox}>
                <div
                  key={copy.idx}
                  ref={copyRef}
                  data-copy={heroSlides[copy.idx]!.photo}
                  data-idx={copy.idx}
                  data-at={c.at}
                  data-fx={c.fx}
                  data-ph={c.phoneAt?.at ?? 'middle'}
                  data-label-one={c.phoneAt?.oneLineLabel ? '' : undefined}
                  data-pending={copy.on ? undefined : ''}
                  className={css.copy}
                  style={{ '--hf': font.family, '--fw': font.weight, '--acc': c.accent, '--size': c.size } as CSSProperties}
                >
                  <p data-eb className={css.eb}>{c.label}</p>
                  <Headline data-hl className={css.hl}>
                    {phoneBreaks(c).map((text, k) => (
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
      <div className="flex lg:flex-1">
        <div className={`${css.group} container-av text-center max-md:px-[clamp(14px,3.8vw,16px)] max-lg:text-left`}>
          {/* The page's one h1 (the brand line): the first slide's visible headline (above); on every other slide it is
              kept here, visually hidden, for search engines and screen readers. */}
          {copy.idx !== 0 && <h1 className="sr-only">Discover Asia, Crafted Around You</h1>}
          {/* Not shown (at any width, as before on phones), but kept for search engines and screen readers. */}
          <p className="sr-only">Handpicked holidays across 48 countries, planned by local experts and supported 24×7.</p>
          <div ref={searchRef} className={css.search}>
            <HeroSearch typed={{ word: typedWord, ms: isPaused || tabHidden ? undefined : ROTATE_MS + MOVE_MS * CAPTION_AT, until: nextAt }} onSummary={setSummary} />
          </div>
        </div>
      </div>

      {/* Below 1024px (prompt C5): the link row, then the pill, the hero's one place to tap. Nothing else at the foot. */}
      {(() => {
        const pill = pills[slide] ?? null;
        // The slide's own destination (its trips, lowest price, page); El Nido (no page): the desktop search button's
        // own count, price and target, which is what the desktop shows on that slide.
        const count = pill ? pill.count : summary?.count ?? null;
        const price = pill ? (pill.count ? pill.minPrice : null) : summary?.minPrice ?? null;
        const href = pill ? pill.href : summary?.href ?? '/packages';
        const name = pill ? pill.name : 'Asia';
        const unit = pill ? 'trip' : 'package';
        const what = count === null ? (pill ? '' : 'Finding packages…') : count === 0 ? (pill ? 'new trips soon' : 'no packages yet') : `${count} ${unit}${count === 1 ? '' : 's'}`;
        const label = pill
          ? `View ${pill.name} trips${count ? `, ${what}` : ''}${price ? `, from ${inr(price)} per person` : ''}`
          : `View ${what}${price ? `, from ${inr(price)} per person` : ''}`;
        return (
          <div className={`${css.foot} order-2 lg:hidden`}>
            <div ref={linkRowRef} className={css.linkRow}>
              <Link href="/#plan-my-trip" className={css.plan}>or plan a custom trip</Link>
              {/* Where you are: one line per slide (an indicator; a swipe or the arrow keys change the slide). */}
              <span aria-hidden className={css.marks}>
                {heroSlides.map((s, i) => <i key={s.photo} data-on={i === slide ? '' : undefined} />)}
              </span>
            </div>
            <Link
              href={href}
              aria-label={label}
              className={css.pill}
              // A touch tap opens the pill from the finger itself: right after a quick swipe the browser swallows the
              // click of the next tap (it only stops the swipe's fling), so the pill would not respond. During a slide
              // change the tap goes to the slide being moved to. The click that may follow is then ignored.
              onPointerDown={(e) => {
                pillTap.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
              }}
              onPointerCancel={() => {
                pillTap.current = null;
              }}
              onPointerUp={(e) => {
                const start = pillTap.current;
                pillTap.current = null;
                if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10 || e.timeStamp - start.t > 700) return;
                pillTapped.current = e.timeStamp;
                const i = move ? move.to : slide;
                const target = pills[i] ?? null;
                if (target) router.push(target.href);
                else if (summary) summary.go();
                else router.push('/packages');
              }}
              onClick={(e) => {
                if (e.timeStamp - pillTapped.current < 1500) { e.preventDefault(); return; }
                // El Nido: the same action as the desktop search button (it also remembers the search).
                if (!pill && summary) { e.preventDefault(); summary.go(); }
              }}
            >
              <span className={css.pillText}>
                <span className={css.pillSmall}>
                  <span className={css.pillName}>{name}</span>
                  {what && <span className={css.pillCount}>{` · ${what}`}</span>}
                  {price ? <span className={css.pillPerTail}> · per person</span> : null}
                </span>
                <span className={css.pillPrice}>
                  {price ? <>from {inr(price)}<span className={css.pillPer}> / person</span></> : pill ? 'Plan a tailor-made trip' : 'Browse all trips'}
                </span>
              </span>
              <span aria-hidden className={css.pillGo}>
                <ArrowRight size={18} strokeWidth={2.4} />
              </span>
            </Link>
            {/* For keyboards and screen readers: the slide controls (the arrow keys work too while the hero has focus). */}
            <button type="button" className="sr-only" onClick={() => goTo(shownRef.current - 1, 'back')}>Previous slide</button>
            <button type="button" className="sr-only" onClick={() => goTo(shownRef.current + 1, 'forward')}>Next slide</button>
            <p aria-live="polite" className="sr-only">{`${view.caption}: ${heroCopy(current).lines.join(' ').split('*').join('')}`}</p>
          </div>
        );
      })()}

      <div className={`${css.dots} flex justify-center pb-1 max-lg:hidden`}>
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
      <div className="contents max-lg:hidden">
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

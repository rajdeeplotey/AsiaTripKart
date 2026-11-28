'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import css from './hero.module.css';

/** On from 760px wide, and only without reduced motion (then the page scrolls plainly, as the sticky hero does). */
const ACTIVE_QUERY = '(min-width: 760px) and (prefers-reduced-motion: no-preference)';
/** Down from TOP: once the page is this far down, it glides the rest of the way to S (the 3rd mouse-wheel notch). */
const DOWN_FIRE_PX = 250;
/** Up from S: once the page is this far above S, it glides the rest of the way to the top (the 4th notch). */
const UP_FIRE_PX = 350;
/** Stopped inside the zone with neither rule fired: this long without scrolling, then back to where the visitor came from. */
const SETTLE_WAIT_MS = 1200;
const GLIDE_MS = 650;
const SETTLE_GLIDE_MS = 520;
/** After a glide, wheel input is ignored until the wheel has been quiet this long (touchpad momentum). */
const WHEEL_QUIET_MS = 120;
/** Scroll events closer together than this belong to one scroll. */
const SESSION_GAP_MS = 150;
/** A scroll that starts this soon after wheel, touch, key or scrollbar input is the visitor's own; any other scroll was
 *  started by the site (menu and anchor links, "back to top", scroll restoration) and is never interrupted. */
const INPUT_RECENT_MS = 250;
/** Right after load, a scroll the site makes (the browser restoring the position) settles at once, not after 1.2s. */
const RESTORE_WINDOW_MS = 1500;
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar']);

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Everything after the homepage hero, as one block (hero.module.css .next: from 768px it slides up over the sticky hero
 * as a rounded panel). It also controls how the page moves between its two rest positions (owner's request):
 * TOP (0, the hero) and S (the first section's top edge right under the solid header). Between them is "the zone".
 *  1. Down from TOP the page follows the visitor until it is DOWN_FIRE_PX down (the 3rd wheel notch), then glides to S.
 *  2. Up from S it follows until it is UP_FIRE_PX above S (the 4th notch), then glides to the top.
 *  3. Stopped in the zone before either: after SETTLE_WAIT_MS without scrolling it glides back to where they came from.
 *  4. Coming up from further down, crossing S counts as starting from S.
 * Distances, not notch counts, so wheels, touchpads, touch and keys feel the same. Below S the page scrolls freely.
 * Glides are one requestAnimationFrame animation of instant scroll steps (the site's CSS smooth scrolling can't double
 * them); wheel and touch input is ignored while one runs, and wheel input until the wheel has paused (momentum); a
 * scroll key cancels it. Scrolls started by the site pass through untouched; if one ends in the zone, the page settles
 * to the nearer rest position. Off below 760px and with reduced motion. Scroll handlers only read scrollY; S is
 * measured on load, resize and when the hero's height changes.
 */
export function HomeAfterHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const active = window.matchMedia(ACTIVE_QUERY);
    const lg = window.matchMedia('(min-width: 1024px)');
    const mountedAt = performance.now();

    let on = active.matches;
    let S = 0;
    let origin: 'top' | 'section' | null = null; // the rest position the visitor started from
    let inputAt = -Infinity; // last wheel / touch / scroll key / scrollbar press
    let wheelAt = -Infinity;
    let prevWheelAt = -Infinity;
    let holding = false; // a finger on the screen or the scrollbar held: never settle under it
    let lastScrollAt = -Infinity;
    let sessionIsUser = false;
    let settleTimer = 0;
    let raf = 0;
    let gliding = false;
    let quietLock = false; // after a glide: wheel ignored until it pauses
    let pinTo: number | null = null; // the glide's target, held while wheel momentum that can't be cancelled goes on

    const measure = () => {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(lg.matches ? '--header-h' : '--header-sticky-h')) || 0;
      S = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - header));
    };
    const atTop = (y: number) => y <= 1;
    const atOrBelowS = (y: number) => y >= S - 1;

    // Non-passive listeners, attached only from a glide's start until the wheel has paused after it.
    const blockWheel = (e: WheelEvent) => {
      if (gliding) {
        e.preventDefault();
        return;
      }
      if (quietLock && wheelAt - prevWheelAt < WHEEL_QUIET_MS) {
        e.preventDefault();
        return;
      }
      unlock();
    };
    const blockTouch = (e: TouchEvent) => {
      if (gliding && e.cancelable) e.preventDefault();
    };
    const unlock = () => {
      quietLock = false;
      pinTo = null;
      window.removeEventListener('wheel', blockWheel);
    };

    const stopGlide = () => {
      if (!gliding) return;
      gliding = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('touchmove', blockTouch);
    };

    const glideTo = (target: number, ms: number) => {
      stopGlide();
      window.clearTimeout(settleTimer);
      // `origin` changes only on arrival: a glide cancelled by a key leaves the visitor where they started from.
      const from = window.scrollY;
      if (Math.abs(target - from) < 1) {
        window.scrollTo({ top: target, behavior: 'instant' });
        return;
      }
      gliding = true;
      quietLock = true;
      pinTo = null;
      window.addEventListener('wheel', blockWheel, { passive: false });
      window.addEventListener('touchmove', blockTouch, { passive: false });
      // The clock starts on the first frame (a frame's timestamp can be earlier than this call).
      let t0 = -1;
      const step = (now: number) => {
        if (!gliding) return;
        if (t0 < 0) t0 = now;
        const t = Math.min(1, (now - t0) / ms);
        window.scrollTo({ top: t < 1 ? from + (target - from) * easeOutCubic(t) : target, behavior: 'instant' });
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          gliding = false;
          origin = target === 0 ? 'top' : 'section';
          pinTo = target;
          window.removeEventListener('touchmove', blockTouch);
        }
      };
      raf = requestAnimationFrame(step);
    };

    const armSettle = (mode: 'origin' | 'nearer', wait: number) => {
      window.clearTimeout(settleTimer);
      const fire = () => {
        if (!on || gliding) return;
        if (holding) {
          settleTimer = window.setTimeout(fire, SETTLE_WAIT_MS);
          return;
        }
        const y = window.scrollY;
        if (atTop(y) || atOrBelowS(y)) return;
        const back = mode === 'origin' && origin ? origin : y < S / 2 ? 'top' : 'section';
        glideTo(back === 'top' ? 0 : S, mode === 'origin' ? SETTLE_GLIDE_MS : GLIDE_MS);
      };
      settleTimer = window.setTimeout(fire, wait);
    };

    // A scroll started by the site that ended in the zone: back to the nearer rest position, after the usual 1.2s (at
    // once right after load, when it is the browser restoring the position).
    const hasScrollEnd = 'onscrollend' in window;
    const settleSiteScroll = (extraWait: number) => {
      const y = window.scrollY;
      if (atTop(y) || atOrBelowS(y)) return;
      const restoring = performance.now() - mountedAt < RESTORE_WINDOW_MS;
      armSettle('nearer', restoring ? extraWait : SETTLE_WAIT_MS);
    };
    const onScrollEnd = () => {
      if (on && !gliding && !sessionIsUser) settleSiteScroll(0);
    };

    const onScroll = () => {
      if (!on) return;
      const now = performance.now();
      // A new scroll is the visitor's if their input just came; a site scroll they take over becomes theirs.
      if (now - lastScrollAt > SESSION_GAP_MS || !sessionIsUser) sessionIsUser = holding || now - inputAt < INPUT_RECENT_MS;
      lastScrollAt = now;
      if (gliding) return;
      const y = window.scrollY;
      // Momentum the browser would not let us cancel: hold the page where the glide left it until the wheel pauses.
      if (pinTo !== null && quietLock && now - wheelAt < WHEEL_QUIET_MS) {
        if (Math.abs(y - pinTo) > 0.5) window.scrollTo({ top: pinTo, behavior: 'instant' });
        return;
      }
      if (atTop(y)) {
        origin = 'top';
        window.clearTimeout(settleTimer);
        return;
      }
      if (atOrBelowS(y)) {
        origin = 'section'; // also when coming up from further down: crossing S starts from S
        window.clearTimeout(settleTimer);
        return;
      }
      if (!sessionIsUser) {
        // Started by the site: never interrupted. Where the browser reports the scroll's real end (scrollend), that
        // decides; elsewhere, a pause in scroll events does.
        window.clearTimeout(settleTimer);
        if (!hasScrollEnd) settleSiteScroll(SESSION_GAP_MS);
        return;
      }
      if (origin === 'top' && y >= DOWN_FIRE_PX) return glideTo(S, GLIDE_MS);
      if (origin === 'section' && S - y >= UP_FIRE_PX) return glideTo(0, GLIDE_MS);
      armSettle(origin ? 'origin' : 'nearer', SETTLE_WAIT_MS);
    };

    // The visitor's own input (passive: these never block scrolling).
    const onWheel = () => {
      prevWheelAt = wheelAt;
      wheelAt = inputAt = performance.now();
    };
    const onTouchStart = () => {
      holding = true;
      inputAt = performance.now();
      unlockIfQuiet();
    };
    const onTouchMove = () => {
      inputAt = performance.now();
    };
    const onTouchEnd = () => {
      holding = false;
      inputAt = performance.now();
    };
    const onKey = (e: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      inputAt = performance.now();
      pinTo = null;
      stopGlide(); // a key that scrolls during a glide cancels it; the rules decide again from wherever it lands
    };
    // A press on the page's own scrollbar (it sits right of the document's client width).
    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== document.documentElement || e.clientX < document.documentElement.clientWidth) return;
      holding = true;
      inputAt = performance.now();
    };
    const onPointerUp = () => {
      if (!holding) return;
      holding = false;
      inputAt = performance.now();
    };
    const unlockIfQuiet = () => {
      if (!gliding && quietLock) unlock();
    };

    const start = () => {
      measure();
      const y = window.scrollY;
      origin = atTop(y) ? 'top' : atOrBelowS(y) ? 'section' : null;
      // Loaded (or reloaded) inside the zone: glide to the nearer rest position.
      if (on && origin === null) glideTo(y < S / 2 ? 0 : S, GLIDE_MS);
    };
    const onActiveChange = () => {
      on = active.matches;
      if (on) return start();
      stopGlide();
      unlock();
      window.clearTimeout(settleTimer);
    };
    const onResize = () => measure();

    const hero = el.previousElementSibling;
    const ro = new ResizeObserver(onResize);
    if (hero) ro.observe(hero);
    ro.observe(el);

    window.addEventListener('scroll', onScroll, { passive: true });
    if (hasScrollEnd) window.addEventListener('scrollend', onScrollEnd);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('resize', onResize);
    active.addEventListener('change', onActiveChange);
    document.fonts?.ready.then(() => measure());
    start();

    return () => {
      stopGlide();
      unlock();
      window.clearTimeout(settleTimer);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      active.removeEventListener('change', onActiveChange);
    };
  }, []);

  return (
    <div ref={ref} className={css.next}>
      {children}
    </div>
  );
}

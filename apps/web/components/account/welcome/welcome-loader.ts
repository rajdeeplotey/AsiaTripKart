'use client';

import { markAccountLanded } from '@/components/account/account-signal';
import { endLanding } from '@/components/account/session';
import glassStyles from '@/components/glass/glass.module.css';
import styles from './welcome.module.css';

const s = styles as Record<'veil' | 'box' | 'halo' | 'ring' | 'track' | 'arc' | 'face' | 'ok' | 'title' | 'sub' | 'dots' | 'fly', string>;
const glass = glassStyles as Record<'veil' | 'halo', string>;

/**
 * The welcome loader, shown wherever a customer finishes logging in (the login page now; the booking flow and any
 * other login later call the same function). docs/account-pages-design "Login page", loader A.
 *
 * 1. The page behind blurs (9px, light navy tint). The header and the task bar stay sharp above it.
 * 2. The initials in an amber circle (96px) inside a glass circle (136px); a gold ring fills with the REAL work
 *    (`work`): it runs towards 90% while the work is pending and closes when it is done. No waiting is added: the
 *    loader shows for at least 0.6s so it does not flash, and never longer than the work beyond that.
 * 3. A green tick pops; "Welcome back, (first name)" ("Welcome, …" or "Welcome" for a new account) and
 *    "Opening your account" with three small moving dots.
 * 4. The initials fly (0.55s, getting smaller) to where the account lives while the blur clears: on phones and
 *    tablets to "Account" in the task bar, whose person icon fills green as it lands (account-signal.ts); on desktop
 *    to the header's top right. `onLeave` runs as the flight starts (open the next page then).
 * Reduce motion: a still circle with the tick and the welcome line, no flying; the Account icon still fills.
 *
 * The overlay is built straight into <body>, so it stays while the next page opens under it. Names go in as text,
 * never as HTML.
 */
export type Welcome = { firstName: string | null; initials: string | null; isNew: boolean };

const SVG = 'http://www.w3.org/2000/svg';
const RING = 339.3; // 2π × 54
const MIN_MS = 600;
const FLY_MS = 550;

const icon = (paths: string) => {
  const el = document.createElementNS(SVG, 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('fill', 'none');
  el.setAttribute('stroke', 'currentColor');
  el.setAttribute('stroke-width', '2.6');
  el.setAttribute('stroke-linecap', 'round');
  el.setAttribute('stroke-linejoin', 'round');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = paths; // fixed icon shapes only
  return el;
};
const CHECK = '<path d="M20 6 9 17l-5-5"/>';
const PERSON = '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (text) n.textContent = text;
  return n;
};
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export function welcomeLine({ firstName, isNew }: Welcome) {
  const name = firstName?.trim();
  if (!name) return 'Welcome';
  return isNew ? `Welcome, ${name}` : `Welcome back, ${name}`;
}

/** Where the circle lands: the task bar's Account icon below 1024px, the header's top right from 1024px. */
function target(): DOMRect | null {
  if (window.matchMedia('(max-width: 1023.98px)').matches) {
    const svg = document.querySelector('[data-tabbar] a[href="/account"] svg');
    return svg ? svg.getBoundingClientRect() : null;
  }
  // Desktop: the initials circle of the header's account button (Part 6), drawn but hidden until the circle lands.
  const face = document.querySelector('header [data-account-face]');
  const fr = face?.getBoundingClientRect();
  if (fr && fr.width > 0) return fr; // not shown on small laptops: the heart's side, as before
  // No button (yet): just left of the wishlist heart, where it would sit.
  const heart = document.querySelector('header [data-wishlist-target="header"]');
  if (!heart) return null;
  const r = heart.getBoundingClientRect();
  return new DOMRect(r.left - 10 - 40, r.top + r.height / 2 - 20, 40, 40);
}

export async function showWelcome(who: Welcome, work: Promise<unknown>, opts: { onLeave?: () => void } = {}): Promise<void> {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const started = performance.now();

  const veil = el('div', `${s.veil} ${glass.veil}`);
  veil.setAttribute('role', 'status');
  veil.setAttribute('aria-live', 'polite');
  const box = el('div', s.box);
  const halo = el('span', `${s.halo} ${glass.halo}`);
  const ring = document.createElementNS(SVG, 'svg');
  ring.setAttribute('class', s.ring);
  ring.setAttribute('viewBox', '0 0 120 120');
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = `<circle class="${s.track}" cx="60" cy="60" r="54"/><circle class="${s.arc}" cx="60" cy="60" r="54"/>`;
  const arc = ring.querySelector<SVGCircleElement>(`.${s.arc}`)!;
  const initials = who.initials?.trim().slice(0, 2).toUpperCase();
  const face = el('span', s.face, initials || undefined);
  face.setAttribute('aria-hidden', 'true');
  if (!initials) face.appendChild(icon(PERSON)); // no name known yet: a person, never made-up letters
  const ok = el('i', s.ok);
  ok.appendChild(icon(CHECK));
  halo.append(ring, face, ok);
  const sub = el('small', s.sub, 'Opening your account');
  const dots = el('span', s.dots);
  dots.setAttribute('aria-hidden', 'true');
  dots.append(el('i', ''), el('i', ''), el('i', ''));
  sub.appendChild(dots);
  box.append(halo, el('b', s.title, welcomeLine(who)), sub);
  veil.appendChild(box);
  document.body.appendChild(veil);

  // The ring follows the work: towards 90% while it is pending, closed when it is done.
  let pending: Animation | null = null;
  if (reduce) arc.style.strokeDashoffset = '0';
  else pending = arc.animate([{ strokeDashoffset: RING }, { strokeDashoffset: RING * 0.1 }], { duration: 1400, easing: 'cubic-bezier(.2, .6, .3, 1)', fill: 'forwards' });

  await Promise.allSettled([work]);
  const left = MIN_MS - (performance.now() - started);
  if (left > 0) await sleep(left);

  if (!reduce) {
    const from = getComputedStyle(arc).strokeDashoffset;
    pending?.cancel();
    arc.style.strokeDashoffset = '0';
    await arc.animate([{ strokeDashoffset: from }, { strokeDashoffset: 0 }], { duration: 220, easing: 'ease-out' }).finished.catch(() => {});
  }
  ok.dataset.on = '';

  const end = target();
  if (reduce || !end) {
    opts.onLeave?.();
    markAccountLanded();
    endLanding();
    veil.dataset.out = '';
    await sleep(reduce ? 0 : 350);
    veil.remove();
    return;
  }

  // The flight: a copy of the initials circle, from its place to the target, shrinking to the target's size.
  const from = face.getBoundingClientRect();
  const fly = face.cloneNode(true) as HTMLElement;
  fly.classList.add(s.fly);
  Object.assign(fly.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.appendChild(fly);
  face.style.visibility = 'hidden';
  veil.dataset.out = '';
  opts.onLeave?.();
  const dx = end.left + end.width / 2 - (from.left + from.width / 2);
  const dy = end.top + end.height / 2 - (from.top + from.height / 2);
  const k = Math.max(end.width, end.height) / from.width;
  await fly
    .animate([{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: FLY_MS, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' })
    .finished.catch(() => {});
  markAccountLanded();
    endLanding();
  veil.remove();
  await fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.catch(() => {});
  fly.remove();
}

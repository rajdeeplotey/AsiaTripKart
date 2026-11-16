'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { DEAL_ENDS_AT, formatINR, navigation, packages, type NavItem, type NavPromo } from '@/lib/content';
import { photo } from '@/lib/images';
import { Countdown } from '@/components/ui/Countdown';
import d from './nav-dropdown.module.css';

/* Hover intent: open after 80ms, close after 150ms, so a diagonal move from the link into the menu doesn't close it. */
const OPEN_INTENT_MS = 80;
const CLOSE_DELAY_MS = 150;
/* The panel's fade-out (nav-dropdown.module.css); the header bar stays white until it has finished. */
const FADE_OUT_MS = 160;

/**
 * Desktop dropdowns. Every panel stays mounted (from the first hover / focus / tap on the nav) and fades in and out with
 * a data-open toggle; the transitions are CSS (nav-dropdown.module.css). Each panel sits in its item's <li>, right after
 * its trigger, so Tab goes from the trigger into its open menu.
 */
export function MegaMenu({ inverted, onOpenChange }: { inverted: boolean; onOpenChange: (open: boolean) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  // The panel that was just replaced by another one: it closes at once instead of fading (no overlap).
  const [instantId, setInstantId] = useState<string | null>(null);
  // Panels are mounted on the first interaction with the nav, not on page load (their promo photos and countdown).
  const [armed, setArmed] = useState(false);
  const armedRef = useRef(false);
  const openIdRef = useRef<string | null>(null);
  const pendingRef = useRef<string | null>(null);
  const skipFocusOpen = useRef(false);
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const barTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navRef = useRef<HTMLElement>(null);

  const clearTimers = () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
  };

  const setMenu = useCallback(
    (id: string | null) => {
      const prev = openIdRef.current;
      if (prev === id) return;
      openIdRef.current = id;
      setInstantId(prev && id ? prev : null);
      setOpenId(id);
      clearTimeout(barTimer.current);
      if (id) onOpenChange(true);
      else barTimer.current = setTimeout(() => onOpenChange(false), FADE_OUT_MS);
    },
    [onOpenChange],
  );

  const arm = () => {
    if (armedRef.current) return;
    armedRef.current = true;
    setArmed(true);
  };

  const open = useCallback(
    (id: string | null) => {
      pendingRef.current = id;
      if (id && !armedRef.current) {
        // First open: mount the panels closed, then open on the next frame so the fade-in runs.
        armedRef.current = true;
        setArmed(true);
        requestAnimationFrame(() => {
          if (pendingRef.current === id) setMenu(id);
        });
        return;
      }
      setMenu(id);
    },
    [setMenu],
  );

  // Once the panels are mounted, make the browser compute their closed style, so the first open transitions from it.
  useLayoutEffect(() => {
    if (armed) navRef.current?.querySelectorAll<HTMLElement>('[data-dropdown]').forEach((el) => void getComputedStyle(el).opacity);
  }, [armed]);

  useEffect(
    () => () => {
      clearTimers();
      clearTimeout(barTimer.current);
    },
    [],
  );

  const onTriggerEnter = (e: React.PointerEvent, item: NavItem) => {
    if (e.pointerType === 'touch') return; // touch uses tap
    clearTimers();
    if (!item.columns) {
      if (openIdRef.current) closeTimer.current = setTimeout(() => open(null), CLOSE_DELAY_MS);
      return;
    }
    // Also when another panel is open: a quick pass over this trigger on the way into that panel doesn't swap it. When it
    // does swap, the old panel goes at once (setMenu marks it instant).
    if (openIdRef.current !== item.id) openTimer.current = setTimeout(() => open(item.id), OPEN_INTENT_MS);
  };

  const onNavLeave = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => open(null), CLOSE_DELAY_MS);
  };

  const onNavEnter = () => {
    arm();
    clearTimeout(closeTimer.current);
  };

  // Two frames: on a first open the panel only becomes visible on the next one.
  const focusFirstLink = (id: string) =>
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`panel-${id}`)?.querySelector<HTMLElement>('a')?.focus()));

  // Return focus to a trigger without the focus itself re-opening its menu.
  const focusTrigger = (id: string) => {
    skipFocusOpen.current = true;
    triggerRefs.current[id]?.focus();
    skipFocusOpen.current = false;
  };

  // Keyboard focus on an item opens its menu (or closes the open one when the item has none).
  const onItemFocus = (e: React.FocusEvent<HTMLElement>, item: NavItem) => {
    if (skipFocusOpen.current || !e.currentTarget.matches(':focus-visible')) return;
    clearTimers();
    open(item.columns ? item.id : null);
  };

  const onTriggerKeyDown = (e: React.KeyboardEvent, item: NavItem) => {
    if (!item.columns) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      clearTimers();
      open(item.id);
      focusFirstLink(item.id);
    }
  };

  const onPanelKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape' && openIdRef.current) {
      const id = openIdRef.current;
      open(null);
      focusTrigger(id);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const links = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a'));
      const idx = links.indexOf(document.activeElement as HTMLElement);
      if (idx === -1) return;
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? Math.min(idx + 1, links.length - 1) : Math.max(idx - 1, 0);
      links[next]?.focus();
    }
  };

  // Esc anywhere closes; a tap or click outside the nav closes (touch: tap again on the trigger also closes);
  // focus leaving the whole nav closes.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        open(null);
        focusTrigger(openId);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) open(null);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [openId, open]);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="hidden h-full lg:block"
      onPointerEnter={onNavEnter}
      onPointerLeave={onNavLeave}
      onFocus={arm}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) open(null);
      }}
    >
      <ul className="flex h-full items-stretch gap-3 [font-family:var(--font-manrope)] xl:gap-[1.875rem]">
        {navigation.map((item) => {
          const isOpen = openId === item.id;
          const color = isOpen ? 'text-primary' : inverted ? 'text-[#F3EEE6] hover:text-white' : 'text-[#14110F] hover:text-primary';
          const ring = inverted ? 'focus-visible:outline-white' : 'focus-visible:outline-[#14110F]';
          const label = (
            <>
              {item.label}
              {item.columns && (
                <ChevronDown aria-hidden size={14} strokeWidth={2.2} className={`${d.chevron} ${isOpen ? d.chevronOpen : ''}`} />
              )}
              <span
                aria-hidden
                className={`absolute inset-x-0 bottom-0 h-0.5 origin-center rounded-pill transition-transform duration-200 ease-standard ${
                  inverted && !isOpen ? 'bg-white' : 'bg-primary'
                } ${isOpen ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
              />
            </>
          );
          const cls = `group relative flex h-full items-center gap-1 whitespace-nowrap text-[0.875rem] font-semibold transition-colors duration-200 xl:text-[0.9375rem] ${color} ${ring}`;
          return (
            <li key={item.id} className="h-full" onPointerEnter={(e) => onTriggerEnter(e, item)}>
              {item.columns ? (
                <button
                  ref={(el) => {
                    triggerRefs.current[item.id] = el;
                  }}
                  type="button"
                  className={cls}
                  aria-expanded={isOpen}
                  aria-controls={`panel-${item.id}`}
                  aria-haspopup="true"
                  onFocus={(e) => onItemFocus(e, item)}
                  onKeyDown={(e) => onTriggerKeyDown(e, item)}
                  onClick={(e) => {
                    // Mouse users already opened it on hover; clicks (touch / pen) toggle.
                    if (e.detail === 0) return; // keyboard-synthesised click handled in onKeyDown
                    clearTimers();
                    open(isOpen ? null : item.id);
                  }}
                >
                  {label}
                </button>
              ) : (
                <Link href={item.href} className={cls} onFocus={(e) => onItemFocus(e, item)}>
                  {label}
                </Link>
              )}
              {item.columns && armed && (
                <div
                  data-dropdown
                  data-open={isOpen ? '' : undefined}
                  data-instant={instantId === item.id ? '' : undefined}
                  className={`${d.dropdown} absolute inset-x-0 top-full z-megamenu px-4`}
                  onKeyDown={onPanelKeyDown}
                >
                  <MenuPanel item={item} onNavigate={() => open(null)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MenuPanel({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <div
      id={`panel-${item.id}`}
      className="mx-auto grid max-w-megamenu grid-cols-[1fr_1fr_1fr_1.15fr] gap-8 rounded-card border border-line bg-surface p-8 shadow-panel"
    >
      {item.columns?.map((col) => (
        <div key={col.heading}>
          <p className="eyebrow mb-4">{col.heading}</p>
          <ul className="space-y-1">
            {col.links.map((l, i) => (
              <li key={l.label} className={d.item} style={{ '--i': Math.min(i, 7) } as CSSProperties}>
                <Link
                  href={l.href}
                  className="group/link -mx-2 flex items-center gap-2 rounded-sm px-2 py-1.5 text-small text-ink-900 transition-colors hover:bg-surface-warm hover:text-primary"
                  onClick={onNavigate}
                >
                  {l.flag && <span aria-hidden className="text-base leading-none">{l.flag}</span>}
                  <span className="font-medium">{l.label}</span>
                  {l.badge && (
                    <span
                      className={`rounded-pill px-1.5 py-0.5 text-[0.625rem] font-bold uppercase leading-none ${
                        l.badge === 'hot' ? 'bg-accent-text text-white' : 'bg-gold text-ink-900'
                      }`}
                    >
                      {l.badge}
                    </span>
                  )}
                  {l.from && (
                    <span className="ml-auto text-micro text-ink-500 opacity-0 transition-opacity group-hover/link:opacity-100 group-focus-visible/link:opacity-100">
                      from <span className="font-semibold text-accent-text">{formatINR(l.from)}</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Promo promo={item.promo} onNavigate={onNavigate} />
    </div>
  );
}

function Promo({ promo, onNavigate }: { promo?: NavPromo; onNavigate: () => void }) {
  if (!promo) return null;
  if (promo.kind === 'card') {
    const p = photo(promo.photo);
    return (
      <Link href={promo.href} onClick={onNavigate} className="group/promo relative block min-h-[15rem] overflow-hidden rounded-card">
        <Image src={p.src} alt={p.alt} fill sizes="300px" className="object-cover transition-transform duration-500 group-hover/promo:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/95 via-ink-900/50 to-ink-900/0" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="inline-block rounded-pill bg-gold px-2 py-0.5 text-micro font-bold uppercase text-ink-900">{promo.title}</p>
          <p className="mt-2 font-display text-h4 text-white">{promo.subtitle}</p>
          <p className="mt-2 text-small">
            Starts @ <span className="font-bold">{formatINR(promo.from)}</span>
          </p>
        </div>
      </Link>
    );
  }
  if (promo.kind === 'carousel') return <PromoCarousel title={promo.title} slugs={promo.packageSlugs} onNavigate={onNavigate} />;
  return (
    <Link href={promo.href} onClick={onNavigate} className="flex flex-col justify-between rounded-card bg-primary p-6 text-white">
      <div>
        <p className="text-micro font-semibold uppercase tracking-wider text-gold">Ends soon</p>
        <p className="mt-1 font-display text-h3 text-white">{promo.title}</p>
        <p className="mt-1 text-small text-white/90">{promo.subtitle}</p>
      </div>
      <Countdown to={promo.endsAt ?? DEAL_ENDS_AT} tone="dark" />
    </Link>
  );
}

function PromoCarousel({ title, slugs, onNavigate }: { title: string; slugs: string[]; onNavigate: () => void }) {
  const items = slugs.map((s) => packages.find((p) => p.slug === s)).filter((p) => p !== undefined);
  const [i, setI] = useState(0);
  const pkg = items[i];
  if (!pkg) return null;
  const p = photo(pkg.photos[0]!);
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="eyebrow">{title}</p>
        <div className="flex gap-1">
          {(['‹', '›'] as const).map((ch, d) => (
            <button
              key={ch}
              type="button"
              aria-label={d === 0 ? 'Previous pick' : 'Next pick'}
              className="grid h-7 w-7 place-items-center rounded-pill border border-line text-ink-900 hover:border-primary hover:text-primary"
              onClick={() => setI((v) => (v + (d === 0 ? -1 : 1) + items.length) % items.length)}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>
      <Link href="/tour-packages" onClick={onNavigate} className="group/promo block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-card">
          <Image key={pkg.slug} src={p.src} alt={p.alt} fill sizes="300px" className="animate-fade object-cover" />
          <span className="absolute left-3 top-3 rounded-pill bg-surface/95 px-2 py-0.5 text-micro font-semibold text-ink-900">
            {pkg.nights}N/{pkg.nights + 1}D
          </span>
        </div>
        <p className="mt-3 font-semibold text-ink-900 group-hover/promo:text-primary">{pkg.title}</p>
        <p className="text-small text-ink-500">
          from <span className="font-bold text-accent-text">{formatINR(pkg.price)}</span> per person
        </p>
      </Link>
    </div>
  );
}

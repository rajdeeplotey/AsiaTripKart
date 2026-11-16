'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { SECTION_ALIASES, type TripSection } from './sections';
import s from './section-nav.module.css';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tabText = (x: TripSection) => (x.count ? `${x.label} (${x.count})` : x.label);

/** Soft edge fades on the tab row, only on a side that has more tabs to scroll to. */
function updateFades(row: HTMLElement) {
  if (row.scrollLeft > 1) row.dataset.fadeStart = '';
  else delete row.dataset.fadeStart;
  if (row.scrollLeft + row.clientWidth < row.scrollWidth - 1) row.dataset.fadeEnd = '';
  else delete row.dataset.fadeEnd;
}

/**
 * Sticky section navigation for a trip page. Fixed under the site header (it takes no space in the page), it slides in
 * once the hero has scrolled away and out again near the top. The tab for the section in the middle of the viewport is
 * marked (one IntersectionObserver), and a single amber indicator slides under it. Tabs are real #links; clicking one
 * scrolls smoothly to the section, keeps the URL hash shareable (replaceState) and moves focus to the section heading.
 *
 * `sections` must be the sections the page renders, in page order (see ./sections.ts); `aside` is the desktop summary
 * on the right (price, quote, save), hidden below 1024px.
 */
export function SectionNav({ sections, heroId, aside }: { sections: TripSection[]; heroId: string; aside?: ReactNode }) {
  const [list, setList] = useState(sections);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const current = active ?? list[0]?.id ?? null;

  const rootRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  // While a tab click (or an opening #hash) is scrolling, the scroll-spy holds that tab instead of walking through
  // every section in between.
  const lock = useRef<string | null>(null);
  const release = useRef<() => void>(() => {});

  // Only sections that are really on the page get a tab.
  useEffect(() => {
    const present = sections.filter((x) => document.getElementById(x.id));
    if (present.length !== sections.length) setList(present);
  }, [sections]);

  // Shown once the hero (title, price) is fully under the site header; hidden again when it comes back.
  useEffect(() => {
    const hero = document.getElementById(heroId);
    const root = rootRef.current;
    if (!hero || !root) return;
    let io: IntersectionObserver | undefined;
    const observe = () => {
      io?.disconnect();
      const headerH = Math.round(parseFloat(getComputedStyle(root).top) || 0);
      io = new IntersectionObserver(([e]) => e && setShown(!e.isIntersecting), { rootMargin: `-${headerH}px 0px 0px 0px`, threshold: 0 });
      io.observe(hero);
    };
    observe();
    // The header is shorter below 1024px: observe again with its height when the breakpoint changes.
    const mq = window.matchMedia('(min-width: 1024px)');
    mq.addEventListener('change', observe);
    return () => {
      io?.disconnect();
      mq.removeEventListener('change', observe);
    };
  }, [heroId]);

  // Scroll-spy: the section crossing the band at 45–50% of the viewport. State changes only when the section changes.
  useEffect(() => {
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        if (lock.current) return;
        const first = list.find((x) => visible.has(x.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const x of list) {
      const el = document.getElementById(x.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [list]);

  // The indicator: measured from the tab's box, moved with transform and width (no React state).
  const measure = useCallback(() => {
    const row = rowRef.current;
    const ind = indicatorRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-id="${current}"]`);
    if (!row || !ind) return;
    if (!tab) {
      ind.style.opacity = '0';
      return;
    }
    const r = row.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    const x = Math.round(t.left - r.left + row.scrollLeft);
    if (!placed.current) ind.style.transition = 'none'; // first placement: no slide in from the left edge
    ind.style.transform = `translateX(${x}px)`;
    ind.style.width = `${Math.round(t.width)}px`;
    ind.style.opacity = '1';
    if (!placed.current) {
      void ind.offsetWidth;
      ind.style.transition = '';
      placed.current = true;
    }
    updateFades(row);
  }, [current]);

  useLayoutEffect(measure, [measure, list]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(row);
    document.fonts?.ready.then(() => measure()).catch(() => {});
    const onRowScroll = () => updateFades(row);
    row.addEventListener('scroll', onRowScroll, { passive: true });
    return () => {
      ro.disconnect();
      row.removeEventListener('scroll', onRowScroll);
    };
  }, [measure]);

  // Narrow screens: keep the active tab centred in the tab row (scrolls the row only, never the page).
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-id="${current}"]`);
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const r = row.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    const left = t.left - r.left + row.scrollLeft - (row.clientWidth - t.width) / 2;
    row.scrollTo({ left: Math.max(0, Math.min(left, row.scrollWidth - row.clientWidth)), behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [current]);

  // Reading progress: a 2px amber line under the bar (transform only, one update per frame at most).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = progressRef.current;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (el) el.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  /** Scroll to `target` (a section or an alias anchor in it), marking `id`; the spy is held until the scroll ends. */
  const jump = useCallback((id: string, target: HTMLElement, smooth: boolean) => {
    release.current();
    lock.current = id;
    setActive(id);
    let timer = 0;
    const done = () => {
      window.clearTimeout(timer);
      window.clearTimeout(cap);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', done);
      lock.current = null;
      release.current = () => {};
    };
    // Ends on `scrollend`, or 160ms after the last scroll event where that event isn't supported; 2.5s at most.
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(done, 160);
    };
    const cap = window.setTimeout(done, 2500);
    release.current = done;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', done);
    onScroll();
    target.scrollIntoView({ behavior: smooth && !reduceMotion() ? 'smooth' : 'auto', block: 'start' });
  }, []);

  useEffect(() => () => release.current(), []);

  // Opened with a #hash (also an older alias such as #prices): land on that section once fonts have settled, mark it.
  useEffect(() => {
    const raw = decodeURIComponent(window.location.hash.slice(1));
    if (!raw) return;
    const id = list.some((x) => x.id === raw) ? raw : SECTION_ALIASES[raw];
    const target = document.getElementById(raw);
    if (!id || !target || !list.some((x) => x.id === id)) return;
    lock.current = id;
    setActive(id);
    const go = () => requestAnimationFrame(() => jump(id, target, false));
    if (document.fonts) document.fonts.ready.then(go).catch(go);
    else go();
  }, []); // first load only

  const onTab = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return; // let the browser follow the link
    e.preventDefault();
    jump(id, target, true);
    history.replaceState(history.state, '', `#${id}`);
    // Focus the section heading (made focusable) without scrolling, so keyboard and screen-reader users land there.
    const heading = target.querySelector<HTMLElement>('h2, h1, [data-section-heading]');
    if (heading) {
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };

  return (
    <div ref={rootRef} className={s.bar} data-shown={shown ? '' : undefined} aria-hidden={!shown} inert={!shown} data-noprint>
      <div className={`container-av ${s.inner}`}>
        <nav aria-label="Trip sections" className={s.nav}>
          <div ref={rowRef} className={s.row}>
            <ul className={s.list}>
              {list.map((x) => (
                <li key={x.id}>
                  <a
                    href={`#${x.id}`}
                    data-id={x.id}
                    data-text={tabText(x)}
                    aria-current={current === x.id ? 'true' : undefined}
                    className={s.tab}
                    onClick={(e) => onTab(e, x.id)}
                  >
                    <span className={s.label}>
                      {x.label}
                      {x.count && <span className={s.count}> ({x.count})</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <span ref={indicatorRef} className={s.indicator} aria-hidden />
          </div>
        </nav>
        {aside && <div className={s.aside}>{aside}</div>}
      </div>
      <span ref={progressRef} className={s.progress} aria-hidden />
    </div>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import type { City } from '@/data/destinations/types';
import { useDest } from './DestinationContext';
import s from './map.module.css';

type Pt = { x: number; y: number };

/**
 * The destination's outline (Natural Earth, see scripts/generate-destination-maps.mjs) in soft gold.
 * - `dots`: interactive city dots (hover/focus shows the label, click calls onPick).
 * - `route`: ordered stops drawn as an animated dashed line, with the nights at each stop.
 */
export function DestinationMap({
  dots: allDots, route: allRoute, label, onPick, className,
}: {
  dots?: { city: City; label: string; active?: boolean }[];
  route?: { city: City; nights: number }[];
  label: string;
  onPick?: (city: City) => void;
  className?: string;
}) {
  const { map: MAP } = useDest();
  const at = MAP.cities as Record<City, Pt | undefined>;
  // Only places the map has a position for (a city missing from map.json is simply not drawn).
  const route = allRoute?.filter((r) => at[r.city]);
  const dots = allDots?.filter((d) => at[d.city]);
  const P = at as Record<City, Pt>;
  const pct = (p: Pt) => ({ left: `${(p.x / MAP.width) * 100}%`, top: `${(p.y / MAP.height) * 100}%` });
  const routePath = route?.map((r, i) => `${i ? 'L' : 'M'}${P[r.city]!.x},${P[r.city]!.y}`).join(' ');
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  // Draw the route line once the map scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!route || !el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setDrawn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [allRoute]);

  return (
    <div ref={ref} className={`${s.map} ${className ?? ''}`} style={{ aspectRatio: `${MAP.width} / ${MAP.height}` }}>
      <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} role="img" aria-label={label}>
        <path d={MAP.path} className={s.land} />
        {routePath && <path d={routePath} className={`${s.route} ${drawn ? s.routeOn : ''}`} pathLength={1} />}
        {route?.map((r) => <circle key={r.city} cx={P[r.city]!.x} cy={P[r.city]!.y} r={6} className={s.stop} />)}
      </svg>
      {route?.map((r, i) => (
        <span key={r.city} className={`${s.stopLabel} ${P[r.city]!.x > MAP.width * 0.5 ? s.left : ''}`} style={pct(P[r.city]!)}>
          <b>{i + 1}</b> {r.city} · {r.nights}N
        </span>
      ))}
      {dots?.map((d) => (
        // Mouse shortcut only: some southern dots sit a few pixels apart, so the accessible control is the list of
        // place buttons the parent renders next to the map (bigger targets, keyboard reachable).
        <button
          key={d.city} type="button" className={`${s.dot} ${d.active ? s.dotOn : ''}`} style={pct(P[d.city]!)}
          tabIndex={-1} aria-hidden onClick={() => onPick?.(d.city)}
        >
          <span className={`${s.dotTip} ${P[d.city]!.x > MAP.width * 0.55 ? s.left : ''}`} aria-hidden>{d.label}</span>
        </button>
      ))}
    </div>
  );
}

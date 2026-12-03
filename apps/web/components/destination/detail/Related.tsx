// Kept on purpose, owner's request: part of the previous trip page, no longer rendered (the trip page is now
// components/trip-page). Its exported helpers may still be used there.
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Package } from '@/data/destinations/types';
import type { DestinationData } from '@/lib/destinations';
import { destinationHref } from '@/lib/trips';
import { PackageCard } from '../PackageCard';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

/** 4 related trips of the same destination: most shared trip styles and cities first. */
export function relatedTo(pkg: Package, all: Package[], n = 4) {
  const cities = new Set(pkg.cities.map((c) => c.name));
  return all.filter((p) => p.slug !== pkg.slug)
    .map((p) => ({ p, score: p.styles.filter((x) => pkg.styles.includes(x)).length * 2 + p.cities.filter((c) => cities.has(c.name)).length }))
    .sort((a, b) => b.score - a.score || a.p.popularity - b.p.popularity)
    .slice(0, n)
    .map((x) => x.p);
}

export function Related({ pkg, d }: { pkg: Package; d: DestinationData }) {
  const { config } = d;
  const related = relatedTo(pkg, d.packages);
  // The destination's only trip: just the link back to the destination.
  return (
    <section className={`container-av ${s.related}`} aria-labelledby="related-title">
      <div className={s.sectionHead}>
        <div>
          <p className={u.kicker}>{`More ${config.name}`}</p>
          <h2 id="related-title" className={u.h2}>{related.length ? <>You might also <em>like</em></> : <>Plan more of <em>{config.name}</em></>}</h2>
        </div>
        <Link href={destinationHref(config.slug)} className={`${u.btn} ${u.btnOutline} ${u.btnSm} ${u.btnArrow}`}>{`All ${config.name} tours `}<ArrowRight aria-hidden size={16} /></Link>
      </div>
      {related.length > 0 && (
        <div className={s.relatedGrid}>
          {related.map((p, i) => <PackageCard key={p.slug} pkg={p} view="compact" position={i + 1} />)}
        </div>
      )}
    </section>
  );
}

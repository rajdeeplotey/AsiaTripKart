import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Package } from '@/data/thailand/types';
import { PACKAGES } from '@/lib/thailand';
import { PackageCard } from '../PackageCard';
import u from '../ui/ui.module.css';
import s from './detail.module.css';

/** 4 related Thailand trips: most shared trip styles and cities first. */
export function relatedTo(pkg: Package, n = 4) {
  const cities = new Set(pkg.cities.map((c) => c.name));
  return PACKAGES.filter((p) => p.slug !== pkg.slug)
    .map((p) => ({ p, score: p.styles.filter((x) => pkg.styles.includes(x)).length * 2 + p.cities.filter((c) => cities.has(c.name)).length }))
    .sort((a, b) => b.score - a.score || a.p.popularity - b.p.popularity)
    .slice(0, n)
    .map((x) => x.p);
}

export function Related({ pkg }: { pkg: Package }) {
  return (
    <section className={`container-av ${s.related}`} aria-labelledby="related-title">
      <div className={s.sectionHead}>
        <div>
          <p className={u.kicker}>More Thailand</p>
          <h2 id="related-title" className={u.h2}>You might also <em>like</em></h2>
        </div>
        <Link href="/destinations/thailand" className={`${u.btn} ${u.btnOutline} ${u.btnSm} ${u.btnArrow}`}>All Thailand tours <ArrowRight aria-hidden size={16} /></Link>
      </div>
      <div className={s.relatedGrid}>
        {relatedTo(pkg).map((p, i) => <PackageCard key={p.slug} pkg={p} view="compact" position={i + 1} />)}
      </div>
    </section>
  );
}

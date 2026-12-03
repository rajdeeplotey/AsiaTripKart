import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Package } from '@/data/destinations/types';
import { PackageCard } from '@/components/destination/PackageCard';
import { relatedTo } from '@/components/destination/detail/Related';
import type { DestinationData } from '@/lib/destinations';
import { destinationHref } from '@/lib/trips';
import t from './trip.module.css';

/** "You might also like": the destination's related trips (the existing cards, unchanged) and its "All … tours" link. */
export function TripRelated({ pkg, d }: { pkg: Package; d: DestinationData }) {
  const { config } = d;
  const related = relatedTo(pkg, d.packages);
  return (
    <section className={`${t.container} ${t.related}`} aria-labelledby={related.length ? 'related-title' : undefined} aria-label={related.length ? undefined : `More ${config.name}`}>
      <div className={t.sectionHead}>
        {related.length > 0 && <h2 id="related-title" className={`${t.h2} ${t.hd}`}>You might also like</h2>}
        <Link href={destinationHref(config.slug)} className={t.allLink}>{`All ${config.name} tours`} <ArrowRight aria-hidden size={16} /></Link>
      </div>
      {related.length > 0 && (
        <div className={t.relatedGrid}>
          {related.map((p, i) => <PackageCard key={p.slug} pkg={p} view="compact" position={i + 1} />)}
        </div>
      )}
    </section>
  );
}

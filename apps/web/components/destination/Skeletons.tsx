import type { CSSProperties } from 'react';
import { ArrivalScroll } from './ArrivalScroll';
import listing from './listing/listing.module.css';
import detail from './detail/detail.module.css';
import k from './skeleton.module.css';

/* Loading states for the destination pages (app/destinations/[destination]/loading.tsx and [slug]/loading.tsx). Server
   components; the facts strip and page columns use the real pages' own classes, so the sizes match exactly. */

const Bar = ({ w, h, r, style }: { w: string | number; h: number; r?: number; style?: CSSProperties }) => (
  <span className={k.block} style={{ width: w, height: h, borderRadius: r, ...style }} />
);

function HeroLines({ detailPage = false }: { detailPage?: boolean }) {
  return (
    <div className={`container-av ${k.heroLines}`}>
      <Bar w={detailPage ? 280 : 120} h={14} />
      <Bar w="min(640px, 88%)" h={detailPage ? 52 : 60} r={12} />
      <Bar w="min(520px, 70%)" h={18} />
      <Bar w={220} h={28} style={{ marginTop: 6 }} />
      <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
        <Bar w={140} h={48} r={999} />
        <Bar w={150} h={48} r={999} />
      </div>
    </div>
  );
}

function Facts({ cls }: { cls: { facts?: string; fact?: string } }) {
  return (
    <div className="container-av">
      <div className={cls.facts}>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className={cls.fact}>
            <span className={k.factLines}>
              <Bar w="55%" h={13} />
              <Bar w="80%" h={18} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Status({ label }: { label: string }) {
  return (
    <>
      <p role="status" className="sr-only">{label}</p>
      <ArrivalScroll />
    </>
  );
}

/** /destinations/<destination>: hero, facts strip, the results heading and the first three package cards. */
export function ListingSkeleton() {
  return (
    <div className={`${listing.page} ${k.page}`} aria-busy="true">
      <Status label="Loading trips…" />
      <div className={k.hero} aria-hidden>
        <HeroLines />
      </div>
      <div aria-hidden>
        <Facts cls={listing} />
        <div className={`container-av ${k.results}`}>
          <Bar w={120} h={14} />
          <Bar w="min(420px, 80%)" h={36} r={10} style={{ marginTop: 12 }} />
          <div className={k.grid}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className={k.card}>
                <span className={`${k.block} ${k.cardPhoto}`} />
                <div className={k.cardBody}>
                  <Bar w="40%" h={12} />
                  <Bar w="85%" h={20} />
                  <Bar w="65%" h={14} />
                  <Bar w="50%" h={24} style={{ marginTop: 8 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** /destinations/<destination>/<slug>: hero, facts strip, the first section and the price card. */
export function PackageSkeleton() {
  return (
    <div className={`${detail.page} ${k.page}`} aria-busy="true">
      <Status label="Loading trip…" />
      <div className={`${k.hero} ${k.heroDetail}`} aria-hidden>
        <HeroLines detailPage />
      </div>
      <div aria-hidden>
        <Facts cls={detail} />
        <div className={`container-av ${detail.layout}`}>
          <div className={`${detail.main} ${k.section}`}>
            <Bar w={110} h={14} />
            <Bar w="min(460px, 80%)" h={38} r={10} />
            <Bar w="100%" h={16} style={{ marginTop: 8 }} />
            <Bar w="94%" h={16} />
            <Bar w="72%" h={16} />
            <Bar w="100%" h={240} r={20} style={{ marginTop: 16 }} />
          </div>
          <div className={detail.aside}>
            <div className={k.priceCard}>
              <Bar w="45%" h={14} />
              <Bar w="100%" h={46} r={12} />
              <Bar w="55%" h={34} />
              <Bar w="100%" h={46} r={999} />
              <Bar w="100%" h={46} r={999} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

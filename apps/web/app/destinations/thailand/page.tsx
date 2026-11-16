import type { Metadata } from 'next';
import { LISTING_FAQ } from '@/data/thailand/config';
import { inr, lowestPrice, packageHref, PACKAGES, parseFilters } from '@/lib/thailand';
import { Faq } from '@/components/thailand/Faq';
import { breadcrumbLd, faqLd, JsonLd, SITE_URL } from '@/components/thailand/JsonLd';
import { MobileQuoteBar, QuoteCard } from '@/components/thailand/QuoteCard';
import { CallbackModal } from '@/components/thailand/listing/CallbackModal';
import { Discover } from '@/components/thailand/listing/Discover';
import { FactsStrip } from '@/components/thailand/listing/FactsStrip';
import { ListingHero } from '@/components/thailand/listing/ListingHero';
import { ListingNavSummary } from '@/components/thailand/listing/ListingNavSummary';
import { ListingState } from '@/components/thailand/listing/ListingState';
import { Results } from '@/components/thailand/listing/Results';
import { BestTime, WhyBook } from '@/components/thailand/listing/Sections';
import s from '@/components/thailand/listing/listing.module.css';
import { SectionNav } from '@/components/trip/SectionNav';
import { LISTING_ALIASES, LISTING_SECTIONS } from '@/components/trip/sections';

const MIN = lowestPrice();
const FAQ = LISTING_FAQ.map((f) => ({ ...f, a: f.a.replace('{minPrice}', inr(MIN)) }));

export const metadata: Metadata = {
  title: 'Thailand Tour Packages 2026–27: Phuket, Krabi, Bangkok & More',
  description: `${PACKAGES.length} Thailand holiday packages from ${inr(MIN)} per person: island hopping, honeymoons, family trips and group tours, fully customisable with hotels, transfers and sightseeing.`,
  alternates: { canonical: '/destinations/thailand' },
  openGraph: {
    title: 'Thailand tours & trips 2026–27',
    description: 'Island hopping, honeymoons, family trips and group tours across Thailand, planned by specialists.',
    images: [{ url: '/images/thailand/hero-phi-phi-sunrise.webp', width: 2000, height: 1333, alt: 'Sunrise over the Phi Phi Islands, Thailand' }],
    type: 'website',
  },
};

type Search = Record<string, string | string[] | undefined>;

export default async function ThailandPage({ searchParams }: { searchParams: Promise<Search> }) {
  const initial = parseFilters(await searchParams);
  return (
    <div className={s.page}>
      <ListingState initial={initial}>
        <ListingHero />
        <FactsStrip />
        <SectionNav sections={[...LISTING_SECTIONS]} heroId="th-facts" label="Page sections" aliases={LISTING_ALIASES} aside={<ListingNavSummary />} />
        <Discover />
        <section id="results" className={`container-av ${s.resultsWrap}`} aria-labelledby="results-title">
          <Results />
          <div className={s.aside}>
            <QuoteCard fromPrice={MIN} source="listing-sticky" />
          </div>
        </section>
        <BestTime />
        <WhyBook />
        <Faq items={FAQ} />
        <CallbackModal />
        <MobileQuoteBar fromPrice={MIN} source="listing" />
      </ListingState>

      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Destinations', path: '/tour-packages' }, { name: 'Thailand', path: '/destinations/thailand' }])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Thailand tour packages',
          numberOfItems: PACKAGES.length,
          itemListElement: PACKAGES.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${packageHref(p)}`, name: p.title })),
        }}
      />
      <JsonLd data={faqLd(FAQ)} />
    </div>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DESTINATION_SLUGS, getDestination } from '@/lib/destinations';
import { withOwnerCover } from '@/lib/trip-cover-files';
import { destinationHref, durationLabel, fromPrice, inr, packageHref, tiersOf } from '@/lib/trips';
import { DestinationProvider } from '@/components/destination/DestinationContext';
import { breadcrumbLd, faqLd, JsonLd, SITE_URL } from '@/components/destination/JsonLd';
import { AskExpert } from '@/components/destination/detail/AskExpert';
import { DetailState } from '@/components/destination/detail/DetailState';
import { SectionNav } from '@/components/trip/SectionNav';
import { tripSections } from '@/components/trip/sections';
import { BookingCard, PhoneBookBar } from '@/components/trip-page/BookingCard';
import { TripFaqs, TripHotels, TripIncluded, TripItinerary, TripOverview, TripPolicies } from '@/components/trip-page/TripBody';
import { TripHero } from '@/components/trip-page/TripHero';
import { TripLegal } from '@/components/trip-page/TripLegal';
import { TripNavAside } from '@/components/trip-page/TripNavAside';
import { TripRelated } from '@/components/trip-page/TripRelated';
import { TripState } from '@/components/trip-page/TripState';
import { TripTheme } from '@/components/trip-page/TripTheme';
import t from '@/components/trip-page/trip.module.css';

// The trip page: one layout for every trip of every country (components/trip-page), in the trip destination's theme.
// The previous page's components (components/destination/detail: DetailHero, Overview, Itinerary, Inclusions, Related,
// NavSummary, HotelsPrices) are kept on purpose, owner's request, and no longer rendered here.

export const dynamicParams = false;
// Static pages, refreshed daily so "next departure" dates stay current.
export const revalidate = 86400;
export const generateStaticParams = () =>
  DESTINATION_SLUGS.flatMap((destination) => getDestination(destination)!.packages.map((p) => ({ destination, slug: p.slug })));

type Params = { params: Promise<{ destination: string; slug: string }> };

async function load(params: Params['params']) {
  const { destination, slug } = await params;
  const d = getDestination(destination);
  const pkg = d?.packages.find((p) => p.slug === slug);
  // The owner's cover from public/trip covers/, when there is one (lib/trip-cover-files.ts).
  return d && pkg ? { d, pkg: withOwnerCover(pkg, d.config) } : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const hit = await load(params);
  if (!hit) return {};
  const { d, pkg } = hit;
  const hero = d.images[pkg.images[0]!]!;
  const route = pkg.cities.map((c) => `${c.nights}N ${c.name}`).join(', ');
  // Catalogue trips have no written description: the route and what's included say what the trip is.
  const description = pkg.description
    ? `${pkg.description} ${route}. Hotels, transfers and sightseeing included; fully customisable.`
    : `${durationLabel(pkg)} in ${d.config.name}: ${route}. ${pkg.included.join(', ')}; fully customisable.`;
  return {
    title: `${pkg.title} (${durationLabel(pkg)}) from ${inr(fromPrice(pkg))}`,
    description,
    alternates: { canonical: packageHref(pkg) },
    openGraph: { title: pkg.title, description: pkg.intro ?? description, images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }], type: 'website' },
  };
}

export default async function PackagePage({ params }: Params) {
  const hit = await load(params);
  if (!hit) notFound();
  const { d, pkg } = hit;
  const { config } = d;
  const price = fromPrice(pkg);
  const url = `${SITE_URL}${packageHref(pkg)}`;
  const hasItinerary = pkg.itinerary.length > 0;
  const hasTiers = tiersOf(pkg).length > 0;
  // The sections this page renders, in page order; sections without data are left out. Each tab reads exactly as its
  // section's heading.
  const sections = tripSections({
    overview: true,
    ...(hasItinerary ? { itinerary: true as const } : {}),
    inclusions: true,
    ...(hasTiers ? { hotels: true as const } : {}),
    policies: true,
    ...(pkg.faq.length > 0 ? { faqs: true as const } : {}),
  });
  const offer = { '@type': 'Offer', price, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url, priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'INR', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'adult, twin sharing' } } };
  const image = `${SITE_URL}${d.images[pkg.images[0]!]!.src}`;
  const description = pkg.description ?? `${durationLabel(pkg)} in ${config.name}: ${pkg.cities.map((c) => `${c.nights}N ${c.name}`).join(', ')}.`;

  return (
    // tripMain: below 1024px a trip page has no site footer, only TripLegal's slim line (trip.module.css, prompt M5).
    <TripTheme config={config} className={`${t.page} ${t.tripMain}`}>
      <DestinationProvider value={d}>
        <DetailState pkg={pkg}>
          <TripState>
            <TripHero />
            <SectionNav sections={sections} heroId="top" aside={<TripNavAside />} />
            <div className={`${t.container} ${t.body}`}>
              <div className={t.main}>
                <TripOverview />
                {hasItinerary && <TripItinerary />}
                <TripIncluded />
                {hasTiers && <TripHotels />}
                <TripPolicies />
                <TripFaqs />
              </div>
              <aside className={t.aside} aria-label="Book this trip">
                <BookingCard />
              </aside>
            </div>
            <TripRelated pkg={pkg} d={d} />
            <AskExpert />
            <TripLegal />
            <PhoneBookBar />
          </TripState>
        </DetailState>
      </DestinationProvider>

      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: config.name, path: destinationHref(config.slug) }, { name: pkg.title, path: packageHref(pkg) }])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: pkg.title,
          description,
          url,
          image,
          touristType: pkg.styles,
          itinerary: { '@type': 'ItemList', itemListElement: pkg.cities.map((c, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'City', name: c.name, containedInPlace: { '@type': 'Country', name: config.jsonLdCountry ?? config.name } } })) },
          offers: offer,
          provider: { '@type': 'TravelAgency', name: 'AsiaTripKart', url: SITE_URL },
        }}
      />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Product', name: pkg.title, description, image, brand: { '@type': 'Brand', name: 'AsiaTripKart' }, offers: offer }} />
      {pkg.faq.length > 0 && <JsonLd data={faqLd(pkg.faq)} />}
    </TripTheme>
  );
}

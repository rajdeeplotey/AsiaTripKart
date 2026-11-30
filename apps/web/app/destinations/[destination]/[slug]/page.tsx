import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DESTINATION_SLUGS, getDestination } from '@/lib/destinations';
import { destinationHref, durationLabel, fromPrice, inr, packageHref } from '@/lib/trips';
import { DestinationProvider } from '@/components/destination/DestinationContext';
import { Faq } from '@/components/destination/Faq';
import { breadcrumbLd, faqLd, JsonLd, SITE_URL } from '@/components/destination/JsonLd';
import { MobileQuoteBar } from '@/components/destination/QuoteCard';
import { AskExpert } from '@/components/destination/detail/AskExpert';
import { DetailState } from '@/components/destination/detail/DetailState';
import { HotelsPrices, PriceCard } from '@/components/destination/detail/HotelsPrices';
import { ImportantInfo, Inclusions } from '@/components/destination/detail/Inclusions';
import { Itinerary } from '@/components/destination/detail/Itinerary';
import { Overview } from '@/components/destination/detail/Overview';
import { Related } from '@/components/destination/detail/Related';
import s from '@/components/destination/detail/detail.module.css';
import { SectionNav } from '@/components/trip/SectionNav';
import { tripSections } from '@/components/trip/sections';
import { tiersOf } from '@/lib/trips';
import { TripTheme } from '@/components/trip-page/TripTheme';
import { TripHero } from '@/components/trip-page/TripHero';
import { TripNavAside } from '@/components/trip-page/TripNavAside';
import { TripState } from '@/components/trip-page/TripState';
import t from '@/components/trip-page/trip.module.css';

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
  return d && pkg ? { d, pkg } : null;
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
  // The sections this page renders (no map or reviews section yet); sections without data are left out.
  const sections = tripSections({
    overview: true,
    ...(hasItinerary ? { itinerary: { count: `${pkg.days} ${pkg.days === 1 ? 'day' : 'days'}` } } : {}),
    inclusions: true,
    ...(hasTiers ? { hotels: true as const } : {}),
    policies: true,
    ...(pkg.faq.length > 0 ? { faqs: true as const } : {}),
  });
  const offer = { '@type': 'Offer', price, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url, priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'INR', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'adult, twin sharing' } } };
  const image = `${SITE_URL}${d.images[pkg.images[0]!]!.src}`;
  const description = pkg.description ?? `${durationLabel(pkg)} in ${config.name}: ${pkg.cities.map((c) => `${c.nights}N ${c.name}`).join(', ')}.`;

  return (
    <TripTheme config={config} className={`${s.page} ${t.page}`}>
      <DestinationProvider value={d}>
        <DetailState pkg={pkg}>
          <TripState>
          <TripHero />
          <SectionNav sections={sections} heroId="top" aside={<TripNavAside />} />
          <div className={`container-av ${s.layout}`}>
            <div className={s.main}>
              <Overview pkg={pkg} />
              {hasItinerary && <Itinerary />}
              <Inclusions />
              {hasTiers && <HotelsPrices />}
              <ImportantInfo />
            </div>
            <div className={s.aside}>
              <PriceCard />
            </div>
          </div>
          <Related pkg={pkg} d={d} />
          {pkg.faq.length > 0 && <Faq items={pkg.faq} id="faqs"title={<>Questions about this <em>trip</em></>} kicker="FAQ" />}
          <AskExpert />
          <MobileQuoteBar fromPrice={price} label="From" source="package" packageSlug={pkg.slug} cta="Get quote" />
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

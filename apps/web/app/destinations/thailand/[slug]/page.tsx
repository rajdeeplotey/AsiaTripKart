import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { durationLabel, fromPrice, getPackage, img, inr, packageHref, PACKAGES } from '@/lib/thailand';
import { Faq } from '@/components/thailand/Faq';
import { breadcrumbLd, faqLd, JsonLd, SITE_URL } from '@/components/thailand/JsonLd';
import { MobileQuoteBar } from '@/components/thailand/QuoteCard';
import { AskExpert } from '@/components/thailand/detail/AskExpert';
import { DetailFacts, DetailHero } from '@/components/thailand/detail/DetailHero';
import { DetailState } from '@/components/thailand/detail/DetailState';
import { HotelsPrices, PriceCard } from '@/components/thailand/detail/HotelsPrices';
import { ImportantInfo, Inclusions } from '@/components/thailand/detail/Inclusions';
import { Itinerary } from '@/components/thailand/detail/Itinerary';
import { Overview } from '@/components/thailand/detail/Overview';
import { Related } from '@/components/thailand/detail/Related';
import { NavSummary } from '@/components/thailand/detail/NavSummary';
import s from '@/components/thailand/detail/detail.module.css';
import { SectionNav } from '@/components/trip/SectionNav';
import { tripSections } from '@/components/trip/sections';

export const dynamicParams = false;
// Static pages, refreshed daily so "next departure" dates stay current.
export const revalidate = 86400;
export const generateStaticParams = () => PACKAGES.map((p) => ({ slug: p.slug }));

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const pkg = getPackage((await params).slug);
  if (!pkg) return {};
  const hero = img(pkg.images[0]!);
  return {
    title: `${pkg.title} (${durationLabel(pkg)}) from ${inr(fromPrice(pkg))}`,
    description: `${pkg.description} ${pkg.cities.map((c) => `${c.nights}N ${c.name}`).join(', ')}. Hotels, transfers and sightseeing included; fully customisable.`,
    alternates: { canonical: packageHref(pkg) },
    openGraph: { title: pkg.title, description: pkg.intro, images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }], type: 'website' },
  };
}

export default async function ThailandPackagePage({ params }: Params) {
  const pkg = getPackage((await params).slug);
  if (!pkg) notFound();
  const price = fromPrice(pkg);
  const url = `${SITE_URL}${packageHref(pkg)}`;
  // The sections this page renders (no map or reviews section yet); the itinerary tab shows the real day count.
  const sections = tripSections({
    overview: true,
    itinerary: { count: `${pkg.days} ${pkg.days === 1 ? 'day' : 'days'}` },
    inclusions: true,
    hotels: true,
    policies: true,
    ...(pkg.faq.length > 0 ? { faqs: true as const } : {}),
  });
  const offer = { '@type': 'Offer', price, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url, priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'INR', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'adult, twin sharing' } } };

  return (
    <div className={s.page}>
      <DetailState pkg={pkg}>
        <DetailHero pkg={pkg} />
        <DetailFacts pkg={pkg} />
        <SectionNav sections={sections} heroId="top" aside={<NavSummary />} />
        <div className={`container-av ${s.layout}`}>
          <div className={s.main}>
            <Overview pkg={pkg} />
            <Itinerary />
            <Inclusions />
            <HotelsPrices />
            <ImportantInfo />
          </div>
          <div className={s.aside}>
            <PriceCard />
          </div>
        </div>
        <Related pkg={pkg} />
        {pkg.faq.length > 0 && <Faq items={pkg.faq} id="faqs"title={<>Questions about this <em>trip</em></>} kicker="FAQ" />}
        <AskExpert />
        <MobileQuoteBar fromPrice={price} label="From" source="package" packageSlug={pkg.slug} cta="Get quote" />
      </DetailState>

      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Thailand', path: '/destinations/thailand' }, { name: pkg.title, path: packageHref(pkg) }])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: pkg.title,
          description: pkg.description,
          url,
          image: `${SITE_URL}${img(pkg.images[0]!).src}`,
          touristType: pkg.styles,
          itinerary: { '@type': 'ItemList', itemListElement: pkg.cities.map((c, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'City', name: c.name, containedInPlace: { '@type': 'Country', name: 'Thailand' } } })) },
          offers: offer,
          provider: { '@type': 'TravelAgency', name: 'AsiaTripKart', url: SITE_URL },
        }}
      />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Product', name: pkg.title, description: pkg.description, image: `${SITE_URL}${img(pkg.images[0]!).src}`, brand: { '@type': 'Brand', name: 'AsiaTripKart' }, offers: offer }} />
      {pkg.faq.length > 0 && <JsonLd data={faqLd(pkg.faq)} />}
    </div>
  );
}

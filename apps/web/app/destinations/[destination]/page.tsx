import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDestination } from '@/lib/destinations';
import { destinationHref, inr, lowestPrice, packageHref, parseFilters } from '@/lib/trips';
import { DestinationProvider } from '@/components/destination/DestinationContext';
import { Faq } from '@/components/destination/Faq';
import { breadcrumbLd, faqLd, JsonLd, SITE_URL } from '@/components/destination/JsonLd';
import { MobileQuoteBar, QuoteCard } from '@/components/destination/QuoteCard';
import { CallbackModal } from '@/components/destination/listing/CallbackModal';
import { Discover } from '@/components/destination/listing/Discover';
import { FactsStrip } from '@/components/destination/listing/FactsStrip';
import { ListingHero } from '@/components/destination/listing/ListingHero';
import { ListingNavSummary } from '@/components/destination/listing/ListingNavSummary';
import { ListingState } from '@/components/destination/listing/ListingState';
import { LeadCard, Results } from '@/components/destination/listing/Results';
import { PlaceTiles } from '@/components/destination/listing/PlaceTiles';
import { BestTime, Seasons, WhyBook, Worlds } from '@/components/destination/listing/Sections';
import { accentStyle } from '@/components/destination/accent';
import { themePageStyle, themeScope } from '@/components/destination/theme';
import { Themed, ThemeScopeProvider } from '@/components/destination/ThemeScope';
import s from '@/components/destination/listing/listing.module.css';
import { SectionNav } from '@/components/trip/SectionNav';
import { LISTING_ALIASES, LISTING_SECTIONS } from '@/components/trip/sections';

// Rendered per request (like the Thailand page before it): the URL's filters are applied on the server, so a shared
// link shows the filtered results at once. Unknown destinations 404 through getDestination.

type Params = { destination: string };
type Search = Record<string, string | string[] | undefined>;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const d = getDestination((await params).destination);
  if (!d) return {};
  const { config, packages, images } = d;
  const hero = images[config.hero.image]!;
  const fill = (t: string) => t.replace('{count}', String(packages.length)).replace('{minPrice}', inr(lowestPrice(packages)));
  return {
    title: config.seo.title,
    description: fill(config.seo.description),
    alternates: { canonical: destinationHref(config.slug) },
    openGraph: {
      title: config.seo.ogTitle,
      description: config.seo.ogDescription,
      images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }],
      type: 'website',
    },
  };
}

export default async function DestinationPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  const d = getDestination((await params).destination);
  if (!d) notFound();
  const { config, packages } = d;
  const initial = parseFilters(await searchParams, packages);
  const min = lowestPrice(packages);
  const faq = config.faq.map((f) => ({ ...f, a: f.a.replace('{minPrice}', inr(min)) }));
  const href = destinationHref(config.slug);
  // A themed destination (config.theme, Japan): the content below the hero and facts strip carries the theme.
  const theme = themeScope(config);
  // The themed page layout (Japan, Dubai): trips first, the destination's own sections in place of Discover, the help
  // block after "Why book". A standard-layout theme (Thailand) only recolours the standard page.
  const themedLayout = !!theme && config.theme?.layout !== 'standard';
  const content = (
    <>
      <SectionNav sections={[...LISTING_SECTIONS]} heroId="th-facts" label="Page sections" aliases={LISTING_ALIASES} aside={<ListingNavSummary />} />
      {/* A themed page opens with its trips; its own sections (seasons, places) follow them in place of Discover. */}
      {/* config.showDiscover false (Bali): the standard page leaves Discover out; the section bar follows the facts strip. */}
      {!themedLayout && config.showDiscover !== false && <Discover d={d} />}
      <section id="results" className={`container-av ${s.resultsWrap}`} aria-labelledby="results-title">
        <Results />
        <div className={s.aside}>
          <QuoteCard fromPrice={min} source="listing-sticky" />
        </div>
      </section>
      {themedLayout && <Seasons d={d} />}
      {themedLayout && <Worlds d={d} />}
      {themedLayout && <PlaceTiles />}
      <BestTime d={d} />
      <WhyBook d={d} />
      {themedLayout && (
        <div className={`container-av ${s.helpWrap}`}>
          {/* Japan: a pale panel; the Dubai look (theme.ornament): the coloured block with its pattern. */}
          <LeadCard panel={!config.theme?.ornament} />
        </div>
      )}
      <Faq items={faq} />
      <CallbackModal />
      {/* autoHide: tucks behind the tab bar while scrolling down (prompt M4). */}
      <MobileQuoteBar fromPrice={min} source="listing" autoHide />
    </>
  );
  // theme.cover (Dubai): the theme starts at the top of the page, so the cover and the facts strip carry it too.
  // hero.poster.firstScreen (Thailand): the cover and the facts strip in one block that ends exactly at the bottom of
  // the first screen (listing.module.css .firstScreen). Everywhere else they stay two plain siblings.
  const firstScreen = !!d.images[config.hero.image]?.poster?.firstScreen;
  const top = firstScreen ? (
    <div className={s.firstScreen}>
      <ListingHero d={d} />
      <FactsStrip d={d} />
    </div>
  ) : (
    <>
      <ListingHero d={d} />
      <FactsStrip d={d} />
    </>
  );
  const listing = (
    <ListingState initial={initial}>
      {theme && config.theme?.cover ? (
        <Themed scope={theme}>{top}{content}</Themed>
      ) : (
        <>
          {top}
          {theme ? <Themed scope={theme}>{content}</Themed> : content}
        </>
      )}
    </ListingState>
  );
  return (
    <div className={s.page} style={{ ...accentStyle(config), ...themePageStyle(config) }}>
      <DestinationProvider value={d}>
        {/* Dialogs render in a portal: the provider hands them the theme. */}
        {theme ? <ThemeScopeProvider value={theme}>{listing}</ThemeScopeProvider> : listing}
      </DestinationProvider>

      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Destinations', path: '/tour-packages' }, { name: config.name, path: href }])} />
      {packages.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: `${config.name} tour packages`,
            numberOfItems: packages.length,
            itemListElement: packages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${packageHref(p)}`, name: p.title })),
          }}
        />
      )}
      <JsonLd data={faqLd(faq)} />
    </div>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { DESTINATION_SLUGS, getDestination } from '@/lib/destinations';
import { withOwnerCover } from '@/lib/trip-cover-files';
import { DestinationProvider } from '@/components/destination/DestinationContext';
import { DetailState } from '@/components/destination/detail/DetailState';
import { BookingFlow } from '@/components/trip-page/BookingFlow';
import { TripTheme } from '@/components/trip-page/TripTheme';
import t from '@/components/trip-page/trip.module.css';

// The booking flow of a trip (components/trip-page/BookingFlow): the same trips as the trip pages, in the trip's
// destination theme. The choices travel in the query string, so the page itself is static.
export const dynamicParams = false;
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
  return hit ? { title: `Book ${hit.pkg.title}`, robots: { index: false, follow: false } } : {};
}

export default async function BookPage({ params }: Params) {
  const hit = await load(params);
  if (!hit) notFound();
  const { d, pkg } = hit;
  return (
    <TripTheme config={d.config} className={t.page}>
      <DestinationProvider value={d}>
        <DetailState pkg={pkg}>
          <Suspense>
            <BookingFlow />
          </Suspense>
        </DetailState>
      </DestinationProvider>
    </TripTheme>
  );
}

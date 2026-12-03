import { redirect } from 'next/navigation';
import { listingHref } from '@/lib/destination-links';
import { mockDestinations } from '@/lib/mock-destinations';

type Search = { destination?: string };

// HeroSearch submits to /packages. Until a results page exists, send visitors to the destination's listing in one hop
// (a country with its own page, e.g. Thailand, goes straight there instead of via /tour-packages).
export default async function PackagesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { destination } = await searchParams;
  if (!destination) redirect('/tour-packages');
  const known = mockDestinations.find((d) => d.id === destination);
  if (!known) redirect(listingHref(destination.replaceAll('-', ' ')));
  const query = new URLSearchParams(known.listingQuery);
  redirect(listingHref(query.get('q'), query.get('theme')));
}

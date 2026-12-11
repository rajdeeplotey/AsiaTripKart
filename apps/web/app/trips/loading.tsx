import { TripsLoading } from '@/components/glass/BarLoading';

// Shown the moment Trips is tapped, until the page is made (it is made per customer). This view is what is fetched
// ahead for Trips: it holds no personal data.
export default function Loading() {
  return <TripsLoading />;
}

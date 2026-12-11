import { HomeLoading } from '@/components/glass/BarLoading';

// Shown the moment Home is tapped if the page is not ready yet (it is built ahead and usually fetched before the tap).
// The page sits in the (home) group so this loading view belongs to it alone, not to every page of the site.
export default function Loading() {
  return <HomeLoading />;
}

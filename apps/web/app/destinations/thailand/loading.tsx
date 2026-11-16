import { ListingSkeleton } from '@/components/thailand/Skeletons';

// Shown at once while /destinations/thailand renders on the server (it reads the URL's filters, so it isn't static).
// Also what a prefetch of this page caches, so a click never waits on an empty page.
export default function Loading() {
  return <ListingSkeleton />;
}

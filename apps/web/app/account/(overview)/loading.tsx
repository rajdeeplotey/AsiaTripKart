import { AccountLoading } from '@/components/glass/BarLoading';

// Shown the moment Account is tapped, until the page is made (it is made per customer). This view is what is fetched
// ahead for Account: it holds no personal data. In the (overview) group so it belongs to /account alone: the
// account's other pages open as before.
export default function Loading() {
  return <AccountLoading />;
}

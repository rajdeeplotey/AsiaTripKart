// Resolves wishlist ids from a shared link (/wishlist?ids=th:slug,pkg:slug) back to trip snapshots from the data.
import { packages } from '@/lib/content';
import { getPackage, wishFromThailand } from '@/lib/thailand';
import { wishFromContent } from '@/lib/wishlist-content';
import type { WishItem } from '@/lib/wishlist';

export function lookupWishItems(ids: string[]): Omit<WishItem, 'savedAt'>[] {
  const out: Omit<WishItem, 'savedAt'>[] = [];
  for (const id of ids.slice(0, 30)) {
    const [src, slug] = id.split(':');
    if (!slug) continue;
    if (src === 'th') { const p = getPackage(slug); if (p) out.push(wishFromThailand(p)); }
    else if (src === 'pkg') { const p = packages.find((x) => x.slug === slug); if (p) out.push(wishFromContent(p)); }
  }
  return out;
}

'use client';

import { Heart } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDetentFeedback } from '@/hooks/useDetentFeedback';
import { useWishlist, wishlist, type WishItem } from '@/lib/wishlist';
import s from './wishlist.module.css';

type Props = {
  item: Omit<WishItem, 'savedAt'>;
  /** The button's own look (each heart on the site keeps its existing styling). */
  className?: string;
  size?: number;
  /** Extra visible text after the icon, e.g. "Save". */
  children?: ReactNode;
  /** Stop the click reaching a card link underneath. */
  stop?: boolean;
  /** Called instead of removing directly (the wishlist page animates the card out first). */
  onRemove?: () => void;
};

/**
 * The one wishlist heart. Save: spring pop, red fill from the centre, burst + ring + flight to the Wishlist tab (drawn
 * by WishlistHost), one light tick + 10ms vibration (respects the slider mute). Remove: a small shrink.
 */
export function HeartButton({ item, className, size = 18, children, stop = true, onRemove }: Props) {
  const { isSaved } = useWishlist();
  const saved = isSaved(item.id);
  const [anim, setAnim] = useState<'pop' | 'shrink' | null>(null);
  const { tick } = useDetentFeedback();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!anim) return; const t = window.setTimeout(() => setAnim(null), 460); return () => window.clearTimeout(t); }, [anim]);

  const onClick = (e: React.MouseEvent) => {
    if (stop) { e.preventDefault(); e.stopPropagation(); }
    if (saved) {
      setAnim('shrink');
      if (onRemove) onRemove();
      else wishlist.remove(item.id);
      return;
    }
    setAnim('pop');
    tick(1, 10);
    wishlist.add(item, btn.current?.getBoundingClientRect());
  };

  return (
    <button ref={btn} type="button" className={className} aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} onClick={onClick}>
      <span className={`${s.icon} ${anim === 'pop' ? s.pop : anim === 'shrink' ? s.shrink : ''}`} data-saved={saved}>
        <Heart aria-hidden size={size} className={s.outline} />
        <Heart aria-hidden size={size} className={s.fill} fill="currentColor" />
      </span>
      {children}
    </button>
  );
}

'use client';

import type { SyntheticEvent } from 'react';
import Image, { type ImageProps } from './Image';

const BOX = '[data-photo-box]';

/**
 * A photo inside a box that shows the loading shimmer under it (ui.module.css .photo, with data-photo-box on the box).
 * - When the page wakes up, a photo that is already there (browser cache) marks its box data-loaded at once: it stays
 *   as it is, with no shimmer and no fade. A photo still on its way marks the box data-wait: it is hidden over the
 *   shimmer until it arrives.
 * - When the photo has loaded, or has failed, the box is marked data-loaded: the shimmer is removed for good and the
 *   photo fades in (0.3s). It never comes back for that photo.
 */
export default function PhotoImage({ onLoad, onError, ...props }: ImageProps) {
  const done = (e: SyntheticEvent<HTMLImageElement>) => e.currentTarget.closest(BOX)?.setAttribute('data-loaded', '');
  return (
    <Image
      {...props}
      ref={(img: HTMLImageElement | null) => {
        const box = img?.closest(BOX);
        if (!img || !box || box.hasAttribute('data-loaded')) return;
        box.setAttribute(img.complete ? 'data-loaded' : 'data-wait', '');
      }}
      onLoad={(e) => { done(e); onLoad?.(e); }}
      onError={(e) => { done(e); onError?.(e); }}
    />
  );
}

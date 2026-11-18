import type { CSSProperties } from 'react';
import type { ImageMeta } from '@/data/destinations/types';

/** object-position around the photo's subject, when the photo has a focal point (Thailand's photos don't: no style). */
export const focalStyle = (im: ImageMeta): CSSProperties | undefined =>
  im.focal ? { objectPosition: `${Math.round(im.focal.fx * 100)}% ${Math.round(im.focal.fy * 100)}%` } : undefined;

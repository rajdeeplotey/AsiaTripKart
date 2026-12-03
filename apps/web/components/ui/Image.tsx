import NextImage, { type ImageProps } from 'next/image';
import type { Ref } from 'react';
import tones from '@/lib/photo-tones.json';

const TONES = tones as Record<string, string>;

/** A box-filling block of one colour, as an image Next can use as a placeholder (scaled to the box, cover). */
const toneFill = (hex: string) =>
  `data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23${hex.slice(1)}'/%3E%3C/svg%3E`;

/**
 * next/image, plus a placeholder for every photo: while a photo loads, its box shows the photo's own average colour
 * (lib/photo-tones.json, made by scripts/photo-tones.cjs), so there is never an empty box. A photo given its own
 * blurred preview (placeholder="blur" with blurDataURL) keeps that. Next removes the placeholder once the photo has
 * loaded, so the finished look is exactly next/image's. Logos, SVGs and see-through PNGs have no tone and are unchanged.
 */
export default function Image({ ref, ...props }: ImageProps & { ref?: Ref<HTMLImageElement> }) {
  if (props.blurDataURL || (props.placeholder && props.placeholder !== 'empty') || typeof props.src !== 'string') {
    return <NextImage ref={ref} {...props} />;
  }
  let key = props.src;
  try {
    key = decodeURIComponent(key);
  } catch {}
  const tone = TONES[key];
  return <NextImage ref={ref} {...props} placeholder={tone ? (toneFill(tone) as ImageProps['placeholder']) : props.placeholder} />;
}

export { getImageProps } from 'next/image';
export type { ImageProps } from 'next/image';

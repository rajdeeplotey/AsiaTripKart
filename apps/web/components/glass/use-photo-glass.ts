'use client';

import { useEffect, type DependencyList, type RefObject } from 'react';
import { fitGlassToPhoto } from './photo-glass';

/**
 * Glass on photos (photo-glass.ts) for every `[data-photo] img` inside `root`: fitted to each photo when it has loaded
 * (now, if it already has: a photo from the browser's cache fires no load event), again whenever `deps` change (the
 * cards changed), and after a resize. Shared by the phone pages (Explore, Trips).
 */
export function usePhotoGlass(root: RefObject<HTMLElement | null>, deps: DependencyList) {
  useEffect(() => {
    const imgs = root.current?.querySelectorAll<HTMLImageElement>('[data-photo] img') ?? [];
    const waiting: HTMLImageElement[] = [];
    const onLoad = (e: Event) => fitGlassToPhoto(e.currentTarget as HTMLImageElement);
    imgs.forEach((i) => {
      if (i.complete && i.naturalWidth) fitGlassToPhoto(i);
      i.addEventListener('load', onLoad);
      waiting.push(i);
    });
    return () => waiting.forEach((i) => i.removeEventListener('load', onLoad));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    let t = 0;
    const refit = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => root.current?.querySelectorAll<HTMLImageElement>('[data-photo] img').forEach((i) => { if (i.complete && i.naturalWidth) fitGlassToPhoto(i); }), 150);
    };
    window.addEventListener('resize', refit);
    return () => { window.removeEventListener('resize', refit); window.clearTimeout(t); };
  }, [root]);
}

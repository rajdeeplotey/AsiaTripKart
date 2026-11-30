// Server only (reads the file system): the owner's own trip covers, no code needed (guide: docs/trip-covers.md).
//
// A photo in public/trip covers/ named after a trip's slug (e.g. phuket-krabi-escape.jpg; .jpg, .jpeg, .png or .webp)
// is that trip's cover on its trip page and booking summary strip, ahead of the cover set in the data
// (data/destinations/trip-covers.ts) and the trip's main photo. Replacing the file changes the cover; removing it
// brings the previous cover back. The trip pages are static: in development a change shows on the next refresh; on the
// live site after the next build and deploy (the folder is read while the pages are built).
import fs from 'node:fs';
import path from 'node:path';
import type { DestinationConfig, Package } from '@/data/destinations/types';

/** The folder in public/ (with a space, like the site's other owner folders). */
export const TRIP_COVERS_FOLDER = 'trip covers';
/** Accepted file types, in order of preference when two files share a slug. */
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

function coversDir(): string | null {
  // The app's own public folder; the second path covers a server started from the repository root.
  for (const dir of [path.join(process.cwd(), 'public', TRIP_COVERS_FOLDER), path.join(process.cwd(), 'apps', 'web', 'public', TRIP_COVERS_FOLDER)]) {
    if (fs.existsSync(dir)) return dir;
  }
  return null;
}

/** The public path of the owner's cover for a trip (as on disk, spaces kept), or null. Names match without case. */
export function ownerCoverFile(slug: string): string | null {
  const dir = coversDir();
  if (!dir) return null;
  let names: string[];
  try { names = fs.readdirSync(dir); } catch { return null; }
  const want = slug.toLowerCase();
  const hits = names.filter((n) => {
    const ext = path.extname(n).toLowerCase();
    return EXTENSIONS.includes(ext) && path.basename(n, path.extname(n)).toLowerCase() === want;
  });
  hits.sort((a, b) => EXTENSIONS.indexOf(path.extname(a).toLowerCase()) - EXTENSIONS.indexOf(path.extname(b).toLowerCase()));
  return hits[0] ? `/${TRIP_COVERS_FOLDER}/${hits[0]}` : null;
}

/**
 * The trip with the owner's cover put in, when there is one: the photo centred (the focus set in the data belongs to
 * the data's photo), its alt text from the trip's name and country. Otherwise the trip as it is.
 */
export function withOwnerCover(pkg: Package, config: DestinationConfig): Package {
  const src = ownerCoverFile(pkg.slug);
  const alt = pkg.title.toLowerCase().includes(config.name.toLowerCase()) ? pkg.title : `${pkg.title}, ${config.name}`;
  return src ? { ...pkg, coverImage: { src, alt }, coverPosition: undefined } : pkg;
}

import { useId } from 'react';

/**
 * The paper plane from the AsiaTripKart logo, as a two-tone amber/orange SVG.
 *
 * TODO: the logo only exists as PNG (public/brand/asiatripkart-*.png). These five pieces were traced by hand from that
 * PNG. Swap them for the official plane paths once a vector (SVG) copy of the logo is available.
 *
 * In the logo the plane's nose points up and to the left; here it is mirrored so it flies up and to the right.
 */
export function BrandPlane({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 690 490" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}b`} x1="20" y1="0" x2="640" y2="488" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F26A1B" />
          <stop offset="1" stopColor="#FCB213" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="62" y1="48" x2="608" y2="482" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F2721A" />
          <stop offset="1" stopColor="#FAA21A" />
        </linearGradient>
      </defs>
      <g transform="matrix(-1 0 0 1 690 0)">
        {/* top wing */}
        <path d="M20 0 L690 35 L460 165 Z" fill="#FCB213" />
        {/* body, orange to amber */}
        <path d="M20 0 L460 165 L640 488 Z" fill={`url(#${id}b)`} />
        {/* lower fold, separated from the body by the logo's thin white crease */}
        <path d="M62 48 L608 482 L238 285 Z" fill={`url(#${id}f)`} />
        {/* left wing and its shadow sliver */}
        <path d="M62 48 L225 268 L160 488 Z" fill="#FCB213" />
        <path d="M225 268 L238 285 L160 488 Z" fill="#EE7414" />
      </g>
    </svg>
  );
}

import Image from '@/components/ui/Image';
import { Plane } from 'lucide-react';

/**
 * NOT RENDERED since the section's clean-up (Nov 2026, owner's request): kept, with its image files, in case it is
 * wanted again; its styles were removed from trending-destinations.css (see git history).
 * Background art for the "Where travellers are heading" section. Purely decorative: aria-hidden, no pointer events,
 * and always below the content (z-0 vs the content's z-[1]). Styles live in trending-destinations.css (.td-*).
 */
export function TrendingBackdrop() {
  return (
    <div aria-hidden className="td-deco">
      {/* Plane with a looping dashed flight path that curves down towards the tabs */}
      <div className="td-flight">
        <svg className="td-path" viewBox="0 0 300 170" fill="none">
          <path
            d="M6 164 C 70 162 128 150 158 124 C 186 100 172 66 146 70 C 120 75 126 112 166 108 C 206 104 234 72 258 48"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />
        </svg>
        <Plane className="td-plane" fill="currentColor" strokeWidth={1} />
      </div>

      {/* Soft scenery fading in from the far edges, behind the cards (desktop only; credits in public/images/trending/CREDITS.md).
          Left: Railay Beach, Thailand. Right: Li River karsts, Guilin, China. */}
      <div className="td-side td-side--l">
        <Image src="/images/trending/side-left.webp" alt="" fill sizes="320px" className="object-cover object-[45%_35%]" />
      </div>
      <div className="td-side td-side--r">
        <Image src="/images/trending/side-right.webp" alt="" fill sizes="320px" className="object-cover object-[30%_50%]" />
      </div>

      <Skyline />
      <Wave />
    </div>
  );
}

/* A pagoda tier: body plus an upturned roof. `y` is the tier's base line. */
function tier(cx: number, y: number, i: number) {
  const wb = 24 - i * 3.5;
  const wr = 46 - i * 6;
  return (
    <g key={i}>
      <rect x={cx - wb / 2} y={y - 10} width={wb} height={10} />
      <path d={`M${cx - wr / 2} ${y - 9} Q${cx - wr / 2 + 5} ${y - 13} ${cx - wb / 2 - 1} ${y - 17} L${cx + wb / 2 + 1} ${y - 17} Q${cx + wr / 2 - 5} ${y - 13} ${cx + wr / 2} ${y - 9} Z`} />
    </g>
  );
}

/* Angkor-style corn-cob tower */
function prasat(cx: number, top: number, w: number, base: number) {
  const h = base - top;
  return `M${cx - w / 2} 170 L${cx - w / 2} ${base} C${cx - w / 2} ${top + h * 0.45} ${cx - 2} ${top + 6} ${cx} ${top} C${cx + 2} ${top + 6} ${cx + w / 2} ${top + h * 0.45} ${cx + w / 2} ${base} L${cx + w / 2} 170 Z`;
}

/* Minaret: shaft, two balconies, pointed cap */
function minaret(cx: number, top: number, key: string) {
  return (
    <g key={key}>
      <rect x={cx - 3} y={top} width={6} height={170 - top} />
      <rect x={cx - 5} y={top + 22} width={10} height={2.5} />
      <rect x={cx - 5} y={top + 46} width={10} height={2.5} />
      <path d={`M${cx - 5} ${top} Q${cx} ${top - 13} ${cx + 5} ${top} Z`} />
      <rect x={cx - 0.6} y={top - 19} width={1.2} height={8} />
    </g>
  );
}

/** Asian landmarks only: Thai chedi, Japanese pagoda, Angkor Wat, Taj Mahal, a Gulf mosque and Wat Arun. */
function Skyline() {
  return (
    <svg className="td-skyline" viewBox="0 0 680 170" preserveAspectRatio="xMaxYMax meet">
      <defs>
        <linearGradient id="td-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--brand-gold)', stopOpacity: 0.45 }} />
          <stop offset="1" style={{ stopColor: 'var(--brand-accent)', stopOpacity: 0.55 }} />
        </linearGradient>
      </defs>
      <g fill="url(#td-sky)">
        {/* soft hills */}
        <path opacity="0.45" d="M0 170 C 80 150 140 158 220 146 C 320 132 420 152 520 140 C 600 131 650 138 680 132 L680 170 Z" />

        {/* Thai chedi */}
        <rect x="44" y="152" width="32" height="18" />
        <rect x="48" y="144" width="24" height="8" />
        <path d="M48 144 Q48 120 60 113 Q72 120 72 144 Z" />
        <path d="M56.5 114 L60 68 L63.5 114 Z" />

        {/* Japanese five-storey pagoda */}
        <rect x="114" y="160" width="32" height="10" />
        {[0, 1, 2, 3, 4].map((i) => tier(130, 160 - i * 17, i))}
        <rect x="128.8" y="56" width="2.4" height="21" />

        {/* Angkor Wat */}
        <rect x="178" y="146" width="76" height="24" />
        <path d={prasat(190, 102, 18, 142)} />
        <path d={prasat(242, 102, 18, 142)} />
        <path d={prasat(216, 74, 24, 132)} />

        {/* Taj Mahal */}
        <rect x="280" y="158" width="180" height="12" />
        {minaret(290, 84, 'm1')}
        {minaret(450, 84, 'm2')}
        <rect x="318" y="118" width="104" height="40" />
        <rect x="324" y="108" width="12" height="10" />
        <path d="M322 109 Q330 92 338 109 Z" />
        <rect x="404" y="108" width="12" height="10" />
        <path d="M402 109 Q410 92 418 109 Z" />
        <rect x="348" y="106" width="44" height="12" />
        <path d="M344 107 C 336 82 356 66 370 55 C 384 66 404 82 396 107 Z" />
        <rect x="369.3" y="36" width="1.4" height="20" />

        {/* Gulf mosque */}
        {minaret(478, 92, 'm3')}
        <rect x="492" y="130" width="78" height="40" />
        <path d="M500 131 C 500 104 518 94 531 90 C 544 94 562 104 562 131 Z" />
        <rect x="530.3" y="76" width="1.4" height="15" />
        {minaret(586, 70, 'm4')}

        {/* Wat Arun prang */}
        <path d="M614 170 C 626 150 631 122 635 98 L640 64 L645 98 C 649 122 654 150 666 170 Z" />
        <rect x="639.4" y="48" width="1.2" height="18" />
      </g>
    </svg>
  );
}

/** Thin orange / white / green ribbon in the bottom-left corner, behind the buttons. */
function Wave() {
  const d = (dy: number) => `M0 ${96 + dy} C 160 ${62 + dy} 360 ${54 + dy} 520 ${74 + dy} S 760 ${112 + dy} 820 ${106 + dy}`;
  return (
    <svg className="td-wave" viewBox="0 0 820 130" preserveAspectRatio="xMinYMax meet" fill="none">
      <path d={`${d(18)} L820 130 L0 130 Z`} style={{ fill: 'rgb(var(--brand-primary-rgb) / 0.08)' }} />
      <path d={d(-8)} style={{ stroke: 'var(--brand-accent)' }} strokeWidth="5" strokeLinecap="round" />
      <path d={d(0)} style={{ stroke: 'var(--surface)' }} strokeWidth="5" strokeLinecap="round" />
      <path d={d(8)} style={{ stroke: 'var(--brand-primary)' }} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

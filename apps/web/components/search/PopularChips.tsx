'use client';

const CHIPS = [
  { id: 'bali', name: 'Bali' },
  { id: 'thailand', name: 'Thailand' },
  { id: 'maldives', name: 'Maldives' },
  { id: 'vietnam', name: 'Vietnam' },
  { id: 'japan', name: 'Japan' },
];

export function PopularChips({ onPick }: { onPick: (id: string, name: string) => void }) {
  return (
    // The focus ring is white here because these sit on the photo, where the dark ring would disappear.
    <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x items-center gap-1.5 overflow-x-auto px-4 py-1 max-lg:mx-[calc(-1*var(--m-side))] max-lg:px-[var(--m-side)] [--focus-ring:#FFFFFF] lg:mx-0 lg:mt-3.5 lg:justify-center lg:gap-2 lg:overflow-visible lg:px-0">
      <span className="shrink-0 snap-start rounded-full px-1.5 py-0.5 text-[12px] font-semibold text-[#E8E2D8] backdrop-brightness-[0.6] lg:text-[12.5px]">Popular:</span>
      {CHIPS.map((chip) => (
        <a
          key={chip.id}
          href={`/packages?destination=${chip.id}`}
          onClick={(e) => {
            e.preventDefault();
            onPick(chip.id, chip.name);
          }}
          // Darkening the photo behind the chip keeps the white text readable on the brightest slides.
          className="relative shrink-0 snap-start rounded-full border border-white/[0.24] bg-white/[0.14] backdrop-brightness-[0.6] flex h-[30px] items-center px-3 text-[12px] font-semibold leading-none text-white lg:text-[12.5px] max-lg:h-[var(--m-chip-h)] max-lg:text-[length:var(--m-chip-text)] transition-colors before:absolute before:inset-x-0 before:-inset-y-1 hover:bg-white/[0.24]"
        >
          {chip.name}
        </a>
      ))}
    </div>
  );
}

'use client';

import { ChevronDown } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useDetail } from '@/components/destination/detail/DetailState';
import t from './trip.module.css';

/**
 * A row that opens and closes: title on the left, an optional short summary and a small arrow on the right. A real
 * button (Enter / Space) with aria-expanded and aria-controls; the panel is hidden when closed. Every row opens while
 * the page prints (Download PDF).
 */
export function Row({ title, aside, open, onToggle, children, id, lead, as: H = 'h3' }: {
  title: ReactNode;
  aside?: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  id?: string;
  /** Shown before the title ("Day 1"). */
  lead?: ReactNode;
  as?: 'h3' | 'h4';
}) {
  const { printing } = useDetail();
  const auto = useId();
  const panel = `${id ?? auto}-panel`;
  const shown = open || printing;
  return (
    <div id={id} className={shown ? t.rowOpen : undefined}>
      <H className={t.rowH}>
        <button type="button" className={t.rowBtn} aria-expanded={shown} aria-controls={panel} onClick={onToggle}>
          {lead}
          <span className={t.rowTitle}>{title}</span>
          {aside && <span className={t.rowAside}>{aside}</span>}
          <ChevronDown aria-hidden size={18} className={t.rowArrow} />
        </button>
      </H>
      <div id={panel} className={t.rowPanel} hidden={!shown}>{children}</div>
    </div>
  );
}

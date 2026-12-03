'use client';

import { ChevronDown } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import s from './ui.module.css';

type Props = {
  open: boolean;
  onToggle: () => void;
  header: ReactNode;
  children: ReactNode;
  id?: string;
  className?: string;
  /** Heading level wrapping the toggle button (keeps the page outline correct). */
  as?: 'h3' | 'h4';
};

/**
 * Disclosure with a smooth height animation (grid-template-rows 0fr → 1fr, no measuring, so no layout reads) and a
 * real button with aria-expanded / aria-controls. Closed content is `inert` so it can't be tabbed into.
 */
export function Accordion({ open, onToggle, header, children, id, className, as: H = 'h3' }: Props) {
  const auto = useId();
  const panelId = `${id ?? auto}-panel`;
  return (
    <div id={id} className={`${s.acc} ${open ? s.accOpen : ''} ${className ?? ''}`}>
      <H className={s.accHeading}>
        <button type="button" className={s.accButton} aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <span className={s.accHeader}>{header}</span>
          <ChevronDown aria-hidden className={s.accChevron} size={20} />
        </button>
      </H>
      <div id={panelId} className={s.accPanel} inert={!open}>
        <div className={s.accInner}>{children}</div>
      </div>
    </div>
  );
}

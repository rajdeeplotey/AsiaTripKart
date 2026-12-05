'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Themed, useThemeScope } from '../ThemeScope';
import s from './ui.module.css';

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name; shown as the heading unless `hideTitle`. */
  title: string;
  hideTitle?: boolean;
  /** center: modal. sheet: bottom sheet on phones, modal from 700px. drawer: slides in from the right. full: lightbox. */
  variant?: 'center' | 'sheet' | 'drawer' | 'full';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** A class on the dialog's root (the backdrop's parent), e.g. a softer backdrop for one dialog. */
  rootClassName?: string;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible dialog: focus moves in and is trapped, Esc / overlay / × close it, page scroll is locked, and focus returns
 * to whatever opened it. Rendered in a portal so no parent's overflow or transform can clip it.
 */
export function Dialog({ open, onClose, title, hideTitle, variant = 'center', size = 'md', children, footer, className, rootClassName }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const theme = useThemeScope();
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const first = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    requestAnimationFrame(() => (first ?? panel.current)?.focus({ preventScroll: true }));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const firstEl = items[0]!, lastEl = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      html.style.overflow = prevOverflow;
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!mounted || !open) return null;
  const dialog = (
    <div className={`${s.dialog} ${s[`dialog--${variant}`]}${rootClassName ? ` ${rootClassName}` : ''}`} role="presentation">
      <div className={s.backdrop} onClick={onClose} aria-hidden />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={`${s.panel} ${s[`panel--${size}`]} ${className ?? ''}`}>
        <div className={hideTitle ? s.headHidden : s.head}>
          <h2 id={titleId} className={hideTitle ? 'sr-only' : s.title}>{title}</h2>
          <button type="button" className={s.close} onClick={onClose} aria-label="Close">
            <X aria-hidden size={20} />
          </button>
        </div>
        <div className={s.body}>{children}</div>
        {footer && <div className={s.footer}>{footer}</div>}
      </div>
    </div>
  );
  // On a themed destination page the dialog carries the theme into the portal (ThemeScope); elsewhere nothing changes.
  return createPortal(theme ? <Themed scope={theme}>{dialog}</Themed> : dialog, document.body);
}

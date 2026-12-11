/**
 * The home page's sliders (the hero, Where travellers are heading, Offers For You, Handpicked Asia Deals, Travel by
 * theme, Things to do) each move with the Left and Right arrow keys while they are on screen, without the visitor
 * having to click into them first. Several can be on screen at once, so one arrow press must move only one of them:
 * the one nearest the middle of the window. Each slider marks its box with `data-arrow-carousel` and asks
 * ownsArrowKeys(box) before it moves.
 */

export const CAROUSEL_ATTR = 'data-arrow-carousel';

/** Fields and widgets that use the arrow keys themselves: an arrow press there is theirs, never a slider's. */
const ARROW_WIDGETS =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="dialog"], [role="listbox"], [role="combobox"], [role="grid"], [role="slider"], [role="tablist"], [role="tab"], [role="menu"], [role="menubar"], [role="menuitem"], [role="radiogroup"], [role="option"]';

/**
 * -1 (Left), 1 (Right) or 0: a plain Left/Right arrow press that no field, widget or earlier handler has taken. A press
 * inside `own` (the slider's own box) always counts, whatever has focus there.
 */
export function arrowDir(e: KeyboardEvent, own?: Element | null): -1 | 0 | 1 {
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!dir || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return 0;
  const t = e.target as HTMLElement | null;
  if (t && t !== document.body && !own?.contains(t) && t.closest?.(ARROW_WIDGETS)) return 0;
  return dir;
}

/**
 * Whether `el` is the slider that takes the arrow keys now: of every marked slider at least half on screen (or filling
 * half the screen) and not covered by something else (the hero under the page that slides over it from 768px), the
 * one whose visible part is nearest the window's middle. A hidden slider (display: none, other layout) never is.
 */
export function ownsArrowKeys(el: Element | null): boolean {
  if (!el) return false;
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  let best: Element | null = null;
  let bestD = Infinity;
  for (const c of document.querySelectorAll(`[${CAROUSEL_ATTR}]`)) {
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const top = Math.max(0, r.top);
    const bottom = Math.min(vh, r.bottom);
    if (bottom - top < Math.min(r.height, vh) * 0.5) continue;
    const mid = (top + bottom) / 2;
    const x = Math.min(vw - 1, Math.max(0, Math.max(r.left, 0) + (Math.min(r.right, vw) - Math.max(r.left, 0)) / 2));
    const hit = document.elementFromPoint(x, mid);
    if (!hit || !c.contains(hit)) continue;
    const d = Math.abs(mid - vh / 2);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best === el;
}

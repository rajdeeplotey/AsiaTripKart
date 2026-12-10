/*
 * Test helper only (never imported by the app, so never in a build): imitates an iPhone keyboard in a desktop browser.
 * Inject it before the page loads (Playwright: context.addInitScript({ path })).
 *
 * Like iOS Safari:
 * - focusing a text field slides a 336px "keyboard" up over the bottom of the screen (300ms); taking focus away from
 *   every text field slides it down again;
 * - the page is told late: window.visualViewport's height changes by 336px and its "resize" event is sent 350ms AFTER
 *   the focus or blur, when the keyboard has finished moving;
 * - the layout viewport (fixed elements, document.documentElement.clientHeight) never changes.
 *
 * window.__fakeKeyboard.log lists { t, what } for each slide start and each late event (t = performance.now()).
 */
(() => {
  const KEYBOARD = 336;
  const LATE_MS = 350;
  const SLIDE_MS = 300;
  const real = window.visualViewport;
  const fake = new EventTarget();
  let keyboardUp = false;
  let reported = false;
  const layoutH = () => document.documentElement.clientHeight;
  Object.defineProperties(fake, {
    width: { get: () => (real ? real.width : window.innerWidth) },
    height: { get: () => layoutH() - (reported ? KEYBOARD : 0) },
    offsetTop: { get: () => 0 },
    offsetLeft: { get: () => 0 },
    pageTop: { get: () => window.scrollY },
    pageLeft: { get: () => window.scrollX },
    scale: { get: () => 1 },
  });
  Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => fake });
  // Rotation and window resizes still reach the page (the keyboard keeps its state).
  real?.addEventListener('resize', () => fake.dispatchEvent(new Event('resize')));

  const log = [];
  window.__fakeKeyboard = { log, height: KEYBOARD, lateMs: LATE_MS };
  const typing = (el) =>
    !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|email|tel|url|number|password)$/.test(el.type)));

  let board = null;
  let timer = 0;
  const ensureBoard = () => {
    if (board) return board;
    board = document.createElement('div');
    board.setAttribute('data-fake-keyboard', '');
    board.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${KEYBOARD}px;background:#c9ccd3;z-index:2147483647;pointer-events:none;transform:translateY(100%);transition:transform ${SLIDE_MS}ms cubic-bezier(0.2,0.8,0.2,1);background-image:repeating-linear-gradient(90deg,transparent 0 36px,#b7bac2 36px 38px)`;
    document.documentElement.appendChild(board);
    return board;
  };
  const move = (up) => {
    if (up === keyboardUp) return;
    keyboardUp = up;
    ensureBoard().style.transform = up ? 'translateY(0)' : 'translateY(100%)';
    log.push({ t: performance.now(), what: up ? 'slide-up' : 'slide-down' });
    clearTimeout(timer);
    timer = setTimeout(() => {
      reported = up;
      log.push({ t: performance.now(), what: up ? 'late-resize-up' : 'late-resize-down' });
      fake.dispatchEvent(new Event('resize'));
    }, LATE_MS);
  };
  document.addEventListener('focusin', (e) => move(typing(e.target)), true);
  document.addEventListener('focusout', (e) => {
    if (!typing(e.target) || typing(e.relatedTarget)) return;
    // A removed field fires no focusin elsewhere: check where focus ended up once the browser has settled it.
    setTimeout(() => { if (!typing(document.activeElement)) move(false); }, 0);
  }, true);
})();

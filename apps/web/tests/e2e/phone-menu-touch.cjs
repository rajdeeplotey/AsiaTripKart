/*
 * Touch tests for the phone menu (components/header/MobileDrawer.tsx): the swipe-to-close must never fire while someone
 * scrolls inside the list. Real touch events (Chrome DevTools Protocol), so the browser's own scrolling, touch-action
 * and click rules apply. Needs a running site (the dev server is fine). Development and tests only.
 *
 *   node tests/e2e/phone-menu-touch.cjs [url=http://localhost:3000/] [sizes=393x852,360x640]
 *
 * Exits 1 if any check fails. Uses playwright-core with Microsoft Edge (PW_CHANNEL to change).
 */
const path = require('path');
const { chromium } = require(path.join(__dirname, '../../node_modules/playwright-core'));

const url = process.argv[2] || 'http://localhost:3000/';
const sizes = (process.argv[3] || '393x852,360x640').split(',').map((s) => s.split('x').map(Number));

let failed = 0;
const check = (ok, what, extra = '') => {
  if (!ok) failed++;
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${what}${extra ? `  (${extra})` : ''}`);
};

(async () => {
  const br = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
  for (const [W, H] of sizes) {
    console.log(`\n${W}x${H}`);
    const ctx = await br.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
    await p.goto(url, { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(1200);
    const cdp = await ctx.newCDPSession(p);

    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    /** A finger from (x, y) moving by (dx, dy) over `ms` milliseconds. */
    const drag = async (x, y, dx, dy, ms) => {
      const steps = Math.max(2, Math.round(ms / 16));
      await touch('touchStart', x, y);
      for (let k = 1; k <= steps; k++) {
        await touch('touchMove', Math.round(x + (dx * k) / steps), Math.round(y + (dy * k) / steps));
        await p.waitForTimeout(ms / steps);
      }
      await touch('touchEnd');
    };
    const tapAt = async (x, y) => {
      await touch('touchStart', x, y);
      await p.waitForTimeout(40);
      await touch('touchEnd');
    };
    const state = () =>
      p.evaluate(() => {
        const root = document.querySelector('[role="dialog"][aria-label="Menu"]');
        const list = root?.querySelector('[data-menu-list]');
        // shown: on screen (open or closing); the menu stays built, hidden, at rest.
        const shown = !!root && (root.hasAttribute('data-open') || !!root.dataset.close) && getComputedStyle(root).visibility !== 'hidden';
        return { mounted: shown, open: !!root?.hasAttribute('data-open'), scrollTop: list?.scrollTop ?? 0, max: list ? list.scrollHeight - list.clientHeight : 0, expanded: root?.querySelector('[aria-expanded="true"]')?.textContent ?? null, path: location.pathname + location.search };
      });
    const box = async (sel, n = 0) => p.locator(sel).nth(n).boundingBox();
    const openMenu = async () => {
      const b = await box('button[aria-label="Open menu"]');
      await tapAt(b.x + b.width / 2, b.y + b.height / 2);
      await p.waitForTimeout(1100);
    };
    const closeMenu = async () => {
      await p.keyboard.press('Escape');
      await p.waitForTimeout(900);
    };
    const settled = async () => {
      await p.waitForTimeout(900);
      return state();
    };

    // 1. A category open: drags inside the list only scroll it.
    await openMenu();
    check((await state()).open, 'the menu opens');
    const cat = await box('[role="dialog"] button[aria-expanded]', 0); // Destinations: the longest category
    await tapAt(cat.x + 40, cat.y + cat.height / 2);
    await p.waitForTimeout(600);
    let s = await state();
    check(s.expanded !== null, 'tapping a category opens it', s.expanded);
    check(s.max > 0 || H > 900, 'the open category makes the list scroll (a tall tablet may not need to)', `can scroll ${s.max}px`);
    const list = await box('[role="dialog"] [data-menu-list]');
    const cx = list.x + list.width / 2;
    const low = list.y + list.height - 20;
    const high = list.y + 20;
    const reach = Math.min(300, list.height - 40);
    const listDrags = [
      ['up 300px slowly', low, -reach, 900],
      ['up 300px fast', low, -reach, 90],
      ['down 300px', high, reach, 400],
    ];
    for (const at of ['', ' at the end of the list']) {
      for (const [what, y, dy, ms] of listDrags) {
        // From the start of the list a drag up has room to scroll (and down starts from the end); the second round
        // starts every drag at the end of the list, where a drag up can only meet the rubber band.
        const toEnd = at || dy > 0;
        await p.evaluate((e) => { const l = document.querySelector('[data-menu-list]'); l.scrollTop = e ? l.scrollHeight : 0; }, toEnd);
        await p.waitForTimeout(100);
        const before = (await state()).scrollTop;
        await drag(cx, y, 0, dy, ms);
        s = await settled();
        const moved = Math.abs(s.scrollTop - before) > 1;
        const atEnd = (dy < 0 && before >= s.max - 1) || (dy > 0 && before <= 1);
        check(s.open, `list drag ${what}${at}: the menu stays open`);
        check(moved || atEnd || s.max <= 1, `list drag ${what}${at}: the list scrolled${atEnd && !moved ? ' (already at that end)' : ''}`, `${before.toFixed(0)} → ${s.scrollTop.toFixed(0)}`);
      }
    }
    // Rubber band: flicks past the very top and the very end.
    await p.evaluate(() => { document.querySelector('[data-menu-list]').scrollTop = 0; });
    await drag(cx, high, 0, reach, 80);
    check((await settled()).open, 'a fast flick down at the very top: the menu stays open');
    await p.evaluate(() => { const l = document.querySelector('[data-menu-list]'); l.scrollTop = l.scrollHeight; });
    await drag(cx, low, 0, -reach, 80);
    check((await settled()).open, 'a fast flick up at the very end: the menu stays open');

    // 2. The handle: a clear pull closes, a short slow one springs back.
    let h = await box('[role="dialog"] [data-edge][aria-hidden]');
    await drag(h.x + h.width / 2, h.y + h.height / 2, 0, -30, 700);
    check((await settled()).open, 'handle dragged up 30px slowly: stays open');
    h = await box('[role="dialog"] [data-edge][aria-hidden]');
    await drag(h.x + h.width / 2, h.y + h.height / 2, 0, -120, 300);
    s = await settled();
    check(!s.open && !s.mounted, 'handle dragged up 120px (category open): closes');

    // 3. No category open: a swipe up from a row closes (on a short screen or in landscape, where even the closed list
    //    scrolls, it only scrolls); a 6px wobble is still a tap.
    await openMenu();
    s = await state();
    check(s.expanded === null, 'reopened with no category open', s.max ? `the list still scrolls ${s.max}px: a short screen` : 'nothing to scroll');
    let row = await box('[role="dialog"] button[aria-expanded]', 1);
    const short = s.max > 1; // a 1px overflow is rounding, not a list to scroll
    await drag(row.x + 60, row.y + row.height / 2, 0, -150, 250);
    s = await settled();
    if (short) check(s.open && s.scrollTop > 0, 'short screen, no category open: a swipe up from a row only scrolls the list', `scrolled to ${s.scrollTop.toFixed(0)}`);
    else check(!s.open, 'no category open: swipe up from a menu row closes');
    if (s.open) await closeMenu();
    await openMenu();
    row = await box('[role="dialog"] button[aria-expanded]', 1);
    await drag(row.x + 60, row.y + row.height / 2, 0, 6, 120);
    await p.waitForTimeout(500);
    s = await state();
    check(s.open && s.expanded !== null, 'finger moved 6px on a category row: a tap, the category opens', s.expanded);
    // A sideways drag does nothing.
    row = await box('[role="dialog"] button[aria-expanded]', 0);
    await drag(row.x + 200, row.y + row.height / 2, -150, -20, 300);
    s = await settled();
    check(s.open, 'a sideways drag: nothing happens');
    // The top bar always pulls, even with a category open.
    const bar = await box('[role="dialog"] [data-edge]', 0);
    await drag(bar.x + bar.width / 2 - 40, bar.y + bar.height / 2, 0, -120, 250);
    s = await settled();
    check(!s.open, 'category open: swipe up on the top bar closes');

    // 4. A link: the address changes at once.
    await openMenu();
    row = await box('[role="dialog"] button[aria-expanded]', 1);
    await tapAt(row.x + 60, row.y + row.height / 2);
    await p.waitForTimeout(600);
    const link = p.locator('[role="dialog"] [data-open] a').first();
    await link.evaluate((a) => a.scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(300);
    const lb = await link.boundingBox();
    const href = await link.getAttribute('href');
    // A dev server compiles a page on its first visit: load it once, so the timing measures the menu, not the compiler.
    await p.request.get(new URL(href, url).href, { timeout: 180000 }).catch(() => {});
    const t0 = Date.now();
    await tapAt(lb.x + lb.width / 2, lb.y + lb.height / 2);
    let went = null;
    for (let k = 0; k < 120; k++) {
      if (new URL(p.url()).pathname !== '/') { went = Date.now() - t0; break; }
      await p.waitForTimeout(25);
    }
    check(went !== null && went < 1500, 'tapping a link changes the address at once', `${href} after ${went}ms`);
    s = await settled();
    check(!s.mounted, 'the menu has gone (hidden, at rest) after the link');

    // 5. 20 fast taps on the menu button: ends in the state of the last tap, never half open.
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1000);
    const mb = await box('button[aria-label="Open menu"]');
    for (let k = 0; k < 20; k++) {
      await tapAt(mb.x + mb.width / 2, mb.y + mb.height / 2);
      await p.waitForTimeout(30 + (k % 3) * 25);
    }
    check(p.url() === url, '20 fast taps: still on the same page', p.url());
    const lastAction = await p.evaluate(() => (document.querySelector('[role="dialog"][aria-label="Menu"]')?.hasAttribute('data-open') ? 'open' : 'closed'));
    await p.waitForTimeout(1400);
    const end = await p.evaluate(() => {
      const root = document.querySelector('[role="dialog"][aria-label="Menu"]');
      if (!root || (!root.hasAttribute('data-open') && !root.dataset.close)) return { state: 'closed', clean: true };
      const panel = root.children[1];
      const t = getComputedStyle(panel).transform;
      return { state: root.hasAttribute('data-open') ? 'open' : 'closing', clean: root.hasAttribute('data-open') && (t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)') };
    });
    check(end.state === lastAction && end.clean, '20 fast taps on the menu button: ends in the state of the last tap, fully', `last tap → ${lastAction}, end ${end.state}`);

    check(errors.length === 0, 'no console errors', errors.join(' | '));
    await ctx.close();
  }
  await br.close();
  console.log(failed ? `\n${failed} FAILED` : '\nall passed');
  process.exit(failed ? 1 : 0);
})();

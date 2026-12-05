#!/usr/bin/env node
/**
 * Homepage hero search screen ("Where to") below 1024px: keyboard sizing and the remembered page position
 * (Playwright, the installed Google Chrome, against a running site).
 *
 *   node scripts/hero-search-sheet.test.mjs [--base http://localhost:3000]
 *
 * Chrome has no on-screen keyboard, so the page's window.visualViewport is replaced (before any script runs) by a
 * stand-in the test can move the way the iPhone keyboard moves it: shorter (keyboard up), panned (offsetTop) and full
 * again (keyboard down), each with its resize / scroll events. Safari's own scroll to a focused field is imitated by
 * scrolling the page while the screen is open.
 *
 * At 375 × 667, 393 × 852 and 430 × 932, from the top of the page, scrolled 30px (the capsule partly under the header)
 * and halfway down the hero (the capsule off the screen, so opened by a click):
 *  1. tap the capsule: the screen opens, the typing box has focus, the page has not moved;
 *  2. keyboard up (+ a forced page scroll): the screen is exactly the visible area; title, ✕ and typing box at its top,
 *     the button just above the keyboard; the page is back where it was;
 *  3. type: results show; the list alone scrolls; a drag on the screen's title never moves the page;
 *  4. the view pans (offsetTop 90): the screen follows; keyboard down: full height; keyboard up again;
 *  5. close with ✕, with Back (the phone's back gesture), and after choosing a result (the screen moves on to "When"):
 *     each time the page is exactly where it was (within 0.5px), the URL unchanged, no history entry left behind.
 * Exit 1 on any failure.
 */
import { chromium } from 'playwright-core';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg('base', 'http://localhost:3000');
const SIZES = [[375, 667, 260], [393, 852, 336], [430, 932, 346]]; // width, height, keyboard height
const FAKE_VV = () => {
  const vv = new EventTarget();
  const st = { offsetTop: 0, offsetLeft: 0, height: null };
  Object.defineProperties(vv, {
    width: { get: () => window.innerWidth },
    height: { get: () => st.height ?? window.innerHeight },
    offsetTop: { get: () => st.offsetTop },
    offsetLeft: { get: () => st.offsetLeft },
    pageTop: { get: () => window.scrollY + st.offsetTop },
    pageLeft: { get: () => window.scrollX },
    scale: { get: () => 1 },
  });
  Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => vv });
  window.__vv = (height, offsetTop = 0) => {
    st.height = height;
    st.offsetTop = offsetTop;
    vv.dispatchEvent(new Event('resize'));
    vv.dispatchEvent(new Event('scroll'));
  };
};

const browser = await chromium.launch({ executablePath: arg('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true });
let fails = 0;
const resultTimes = [];
let checks = 0;
const errors = [];
const expect = (ok, what) => {
  checks++;
  if (!ok) {
    fails++;
    console.log(`  FAIL ${what}`);
  }
};

for (const [w, h, kb] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(FAKE_VV);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${w} ${String(e).slice(0, 160)}`));
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('webpack-hmr') && errors.push(`${w} ${m.text().slice(0, 160)}`));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 180000 });
  await page.waitForTimeout(3500); // hydration
  const heroHalf = await page.evaluate(() => Math.round(document.querySelector('section[aria-label="Discover Asia"]').getBoundingClientRect().height / 2));

  const sheet = () => page.evaluate(() => {
    const d = document.querySelector('[role=dialog][aria-modal=true]');
    if (!d) return null;
    const r = (el) => { const q = el.getBoundingClientRect(); return { t: q.top, b: q.bottom, h: q.height }; };
    const input = d.querySelector('input[role=combobox]');
    const list = d.querySelector('[data-sheet-scroll] [data-sheet-scroll]') || d.querySelector('[data-sheet-scroll]');
    return {
      title: d.getAttribute('aria-label'),
      box: r(d),
      h2: r(d.querySelector('h2')),
      x: r(d.querySelector('button[aria-label=Close]')),
      input: input ? r(input.closest('label')) : null,
      btn: r([...d.querySelectorAll('button')].at(-1)),
      focused: document.activeElement === input,
      options: d.querySelectorAll('[role=option]').length,
      listScrolls: list ? list.scrollHeight > list.clientHeight : false,
      vv: { top: window.visualViewport.offsetTop, h: window.visualViewport.height },
    };
  });
  const scrollY = () => page.evaluate(() => window.scrollY);
  let byClick = false;
  const capsule = page.locator('section[aria-label="Discover Asia"] form button', { hasText: 'Search destinations or trips' });
  const tapCapsule = async () => {
    if (byClick) await capsule.evaluate((b) => b.click()); // off-screen: as a keyboard or script would open it
    else {
      const box = await capsule.boundingBox();
      // the lowest 10px of the capsule (it may be partly under the header)
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height - 10);
    }
    await page.waitForTimeout(450);
  };
  const visibleTop = (s) => s.h2.t >= s.vv.top - 0.5 && s.x.t >= s.vv.top - 0.5 && s.input && s.input.t >= s.vv.top - 0.5 && s.input.b <= s.vv.top + s.vv.h;
  const keyboardUp = (pan = 0) => page.evaluate(([kbh, p]) => { window.__vv(window.innerHeight - kbh, p); }, [kb, pan]);
  const keyboardDown = () => page.evaluate(() => window.__vv(null, 0));

  // The capsule sits just under the header at the top of the hero: from the top; scrolled until it is partly under the
  // header (still tappable); and halfway down the hero, where it is off the screen (opened by a click, not a tap).
  for (const [where, y0, click] of [['top of the page', 0, false], ['scrolled, capsule partly under the header', 30, false], ['halfway down the hero (opened by click)', heroHalf, true]]) {
    byClick = click;
    console.log(`${w}×${h}, ${where}:`);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y0);
    await page.waitForTimeout(500);
    const y = await scrollY();
    const len0 = await page.evaluate(() => history.length);
    const url0 = page.url();

    // 1. open
    await tapCapsule();
    let s = await sheet();
    expect(s && s.title === 'Where to', 'the Where to screen opens');
    expect(s?.focused, 'the typing box has focus');
    expect(Math.abs((await scrollY()) - y) <= 0.5, 'the page has not moved on opening');

    // 2. keyboard up, and Safari's scroll to the focused field imitated
    await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
    await keyboardUp();
    await page.waitForTimeout(120);
    s = await sheet();
    expect(Math.abs(s.box.t - s.vv.top) <= 0.5 && Math.abs(s.box.h - s.vv.h) <= 0.5, `screen = visible area (screen ${s.box.t}/${s.box.h}, visible ${s.vv.top}/${s.vv.h})`);
    expect(visibleTop(s), 'title, ✕ and typing box visible at the top with the keyboard up');
    expect(s.btn.b <= s.vv.top + s.vv.h + 0.5 && s.btn.b >= s.vv.top + s.vv.h - 20, `button just above the keyboard (button bottom ${s.btn.b}, keyboard top ${s.vv.top + s.vv.h})`);
    expect(Math.abs((await scrollY()) - y) <= 0.5, 'the page behind is put back at once after a scroll');

    // 3. type; the list scrolls inside; a drag on the title does not move the page
    await page.locator('[role=dialog] input[role=combobox]').fill('');
    await page.keyboard.type('Japan', { delay: 40 });
    const t0 = Date.now();
    // The list fills from /api (debounced); on the dev server that can take a moment, so wait for it (up to 4s).
    await page.waitForSelector('[role=dialog] [role=option]', { timeout: 4000 }).catch(() => {});
    const took = Date.now() - t0;
    s = await sheet();
    expect(s.options > 0, `results show while typing (${s.options} after ${took}ms)`);
    resultTimes.push(took);
    const title = await page.locator('[role=dialog] h2').boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: title.x + 20, y: title.y + 10 }] });
    for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: title.x + 20, y: title.y + 10 + 40 * k }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    expect(Math.abs((await scrollY()) - y) <= 0.5, 'a drag on the screen does not move the page');
    s = await sheet();
    expect(visibleTop(s), 'typing box still at the top after typing and dragging');

    // 4. pan, keyboard down, keyboard up again
    await keyboardUp(90);
    await page.waitForTimeout(120);
    s = await sheet();
    expect(Math.abs(s.box.t - 90) <= 0.5 && visibleTop(s), `the screen follows a panned view (top ${s.box.t})`);
    await keyboardDown();
    await page.waitForTimeout(120);
    s = await sheet();
    expect(Math.abs(s.box.h - h) <= 0.5 && Math.abs(s.box.t) <= 0.5, `keyboard down: full height (${s.box.h})`);
    expect(s.title === 'Where to', 'keyboard down keeps the screen open');
    await keyboardUp();
    await page.waitForTimeout(120);
    s = await sheet();
    expect(visibleTop(s) && Math.abs(s.box.h - (h - kb)) <= 0.5, 'keyboard up again: title and typing box at the top');

    // 5a. close with ✕
    await page.locator('[role=dialog] button[aria-label=Close]').tap();
    await keyboardDown();
    await page.waitForTimeout(700);
    expect(!(await sheet()), 'closed with ✕');
    expect(Math.abs((await scrollY()) - y) <= 0.5, `✕: page exactly where it was (${await scrollY()} vs ${y})`);
    expect(page.url() === url0 && (await page.evaluate(() => !history.state?.__searchSheet)), '✕: same URL, no history entry left');

    // 5b. close with Back (the back gesture)
    await tapCapsule();
    await keyboardUp();
    await page.evaluate(() => window.scrollBy({ top: 200, behavior: 'instant' }));
    await page.goBack({ waitUntil: 'commit' }).catch(() => {});
    await keyboardDown();
    await page.waitForTimeout(800);
    expect(!(await sheet()), 'closed with Back');
    expect(page.url() === url0, `Back stays on the page (${page.url()})`);
    expect(Math.abs((await scrollY()) - y) <= 0.5, `Back: page exactly where it was (${await scrollY()} vs ${y})`);

    // 5c. choose a result (the screen moves on to When), then close
    await tapCapsule();
    await keyboardUp();
    await page.waitForTimeout(900);
    await page.locator('[role=dialog] [role=option]').first().tap();
    await keyboardDown();
    await page.waitForTimeout(500);
    s = await sheet();
    expect(s?.title === 'When', `choosing a result moves on to When (${s?.title})`);
    await page.locator('[role=dialog] button[aria-label=Close]').tap();
    await page.waitForTimeout(700);
    expect(!(await sheet()), 'closed after choosing');
    expect(Math.abs((await scrollY()) - y) <= 0.5, `after choosing: page exactly where it was (${await scrollY()} vs ${y})`);
    expect((await page.evaluate(() => history.length)) <= len0 + 1 && (await page.evaluate(() => !history.state?.__searchSheet)), 'no history entry left after choosing');
    console.log(`  ok so far: ${checks - fails}/${checks}`);
  }
  await ctx.close();
}
await browser.close();
if (errors.length) { console.log('CONSOLE ERRORS\n' + errors.join('\n')); fails++; }
console.log(`results appeared ${Math.min(...resultTimes)}–${Math.max(...resultTimes)}ms after the last key`);
console.log(fails ? `FAILED: ${fails} of ${checks} checks` : `PASSED: ${checks} checks`);
process.exit(fails ? 1 : 0);

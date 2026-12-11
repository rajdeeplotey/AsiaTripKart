#!/usr/bin/env node
/**
 * The phone task bar opens the right page on every tap, and its bubble never bounces back (Playwright, the installed
 * Google Chrome, against a running site; a production build shows the real speed and prefetching).
 *
 *   node scripts/tab-bar.test.mjs [--base http://localhost:3000] [--taps 40] [--seed 7] [--cpu 1] [--latency 400]
 *
 * A 393 × 852 touch phone, signed out, on a slowed network (--latency ms each way, about 1.6 Mbps). From the home page
 * it taps --taps random items of the bar. About a third of the taps come 150ms after the one before (a burst); the
 * others wait for the page first. Some taps move the finger up to 9px within 120ms (still a tap). Checked:
 * - after each pause: the address, the page on screen and the bubble (with aria-current) all match the LAST tap;
 * - all the time, on every animation frame: once a tap has moved the bubble, it stays on that item until the next
 *   tap (it never glides back to the page still on screen while the new one loads);
 * - after a tap on Trips or Account, the address never becomes the home page (until another item is tapped);
 * - every tap is taken (none lost to something lying over the bar).
 * Then, with the network off: a tap on another item leaves the page and address as they are, brings the bubble back
 * to the page on screen and shows "Could not open the page. Check your connection."; back online, the next tap works.
 * Exit 1 on any failure.
 */
import { chromium } from 'playwright-core';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg('base', 'http://localhost:3000');
const TAPS = Number(arg('taps', 40));
const CPU = Number(arg('cpu', 1));
const LATENCY = Number(arg('latency', 400));
const DEBUG = process.argv.includes('--debug'); // print the taps and frames around a failure
let seed = Number(arg('seed', 7));
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const ITEMS = ['Home', 'Explore', 'Trips', 'Wishlist', 'Account'];
const HREF = { Home: '/', Explore: '/tour-packages', Trips: '/trips', Wishlist: '/wishlist', Account: '/account' };
// The real page (never its loading view) for each item.
const PAGE = {
  Home: '[class*="hero_hero"]',
  Explore: '[class*="explore-mobile_root"]',
  Trips: '[class*="trips_root"]',
  Wishlist: '[class*="wishlist-phone_root"]',
  // The login page (the frontend-only copy's has no data-login-page; its step marker is enough).
  Account: '[data-login-page], [data-account-phone], [class*="login_page"][data-step]',
};

const browser = await chromium.launch({ executablePath: arg('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true });
const fails = [];
const fail = (msg) => {
  fails.push(msg);
  console.log('  FAIL', msg);
};

try {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  // In the page: a log of every address and every place the bubble is sent to, stamped per frame.
  await ctx.addInitScript(() => {
    window.__log = [];
    let lastPath = '';
    let lastTx = '';
    const frame = () => {
      const b = document.querySelector('nav[data-tabbar] [class*="bubble"]');
      // Where the bubble is sent: its translate, or before any move its place from the server render (--i).
      const tx = b ? `${b.style.translate || `${Number(getComputedStyle(b).getPropertyValue('--i')) * 100}% 0`}|${b.hasAttribute('data-none') ? 'none' : ''}` : '';
      if (location.pathname !== lastPath || tx !== lastTx) {
        lastPath = location.pathname;
        lastTx = tx;
        window.__log.push({ t: performance.now(), path: lastPath, tx });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  const net = (offline) => cdp.send('Network.emulateNetworkConditions', { offline, latency: LATENCY, downloadThroughput: (1.6 * 1e6) / 8 * 0.9, uploadThroughput: (0.75 * 1e6) / 8 * 0.9 });
  await net(false);
  if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });

  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(4000);

  const centre = async (label) => {
    const b = await page.locator(`nav[data-tabbar] a:has-text("${label}")`).boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const tap = async (label, jitter) => {
    const { x, y } = await centre(label);
    const t = await page.evaluate(() => performance.now());
    if (!jitter) await page.touchscreen.tap(x, y);
    else {
      const dx = Math.round((rand() * 2 - 1) * 9);
      const dy = Math.round((rand() * 2 - 1) * 5);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await page.waitForTimeout(50);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy }] });
      await page.waitForTimeout(60);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    return t;
  };
  /** The page of `label` is on screen: its address, its real content (not the loading view). */
  const settled = (label) =>
    page.waitForFunction(([href, sel]) => {
      const main = document.querySelector('main');
      const real = main && [...main.querySelectorAll(sel)].some((e) => !e.closest('[data-skeleton]'));
      return location.pathname === href && real && !main.querySelector('[data-skeleton]');
    }, [HREF[label], PAGE[label]], { timeout: 25000, polling: 100 }).then(() => true, () => false);
  const state = () =>
    page.evaluate(() => {
      const nav = document.querySelector('nav[data-tabbar]');
      if (!nav) return { path: location.pathname, current: null, bubble: null };
      const links = [...nav.querySelectorAll('a')];
      const b = nav.querySelector('[class*="bubble"]');
      const br = b.getBoundingClientRect();
      const bc = br.x + br.width / 2;
      const under = links.findIndex((a) => { const r = a.getBoundingClientRect(); return bc >= r.left && bc <= r.right; });
      return {
        path: location.pathname,
        current: links.find((a) => a.getAttribute('aria-current') === 'page')?.textContent?.trim() ?? null,
        bubble: b.hasAttribute('data-none') || getComputedStyle(b).opacity === '0' ? null : links[under]?.textContent?.trim() ?? null,
      };
    });

  const taps = [];
  let last = 'Home';
  for (let n = 0; n < TAPS; n++) {
    const label = ITEMS[Math.floor(rand() * ITEMS.length)];
    const jitter = rand() < 0.3;
    const t = await tap(label, jitter);
    taps.push({ n, label, t, jitter });
    last = label;
    const burst = n < TAPS - 1 && rand() < 0.35;
    taps.at(-1).burst = burst;
    if (burst) {
      await page.waitForTimeout(150);
      continue;
    }
    // The page is there, and the address has then stayed still for 1.5s (a page tapped earlier may still be drawing and
    // land after it, on a slow phone), and the page is still there.
    let ok = await settled(label);
    if (ok) {
      await page.waitForFunction(() => performance.now() - (window.__log.at(-1)?.t ?? 0) > 1500, null, { timeout: 25000, polling: 100 }).catch(() => {});
      ok = await settled(label);
    }
    await page.waitForTimeout(600); // the glide (420ms) has landed
    const s = await state();
    const tag = `tap ${n + 1} ${label}${jitter ? ' (finger moved)' : ''}`;
    if (!ok) fail(`${tag}: its page did not finish opening (address ${s.path})`);
    if (!ok && DEBUG) {
      const seen = await page.evaluate(() => {
        const m = document.querySelector('main');
        return `main=${!!m} skeletons=${document.querySelectorAll('[data-skeleton]').length} inMain=${m?.querySelectorAll('[data-skeleton]').length} classes=${[...new Set([...(m?.querySelectorAll('[class]') ?? [])].slice(0, 12).map((e) => e.className.toString().split(' ')[0]))].join(',')}`;
      });
      console.log(`    on screen: ${seen}`);
      await page.screenshot({ path: `tab-bar-fail-${n + 1}.png` }).catch(() => {});
    }
    if (s.path !== HREF[label]) fail(`${tag}: address is ${s.path}`);
    if (s.current !== label) fail(`${tag}: current item is ${s.current}`);
    if (s.bubble !== label) fail(`${tag}: bubble is on ${s.bubble}`);
    console.log(`${String(n + 1).padStart(2)} ${label.padEnd(8)} ${jitter ? 'moved ' : '      '} ok=${ok} path=${s.path} bubble=${s.bubble}`);
  }

  // The frame log, tap by tap.
  const log = await page.evaluate(() => window.__log);
  const place = (label) => `${ITEMS.indexOf(label) * 100}%`;
  for (let i = 0; i < taps.length; i++) {
    const { label, t, n } = taps[i];
    const end = taps[i + 1]?.t ?? Infinity;
    const during = log.filter((e) => e.t > t && e.t < end);
    const before = log.filter((e) => e.t <= t).at(-1);
    // The bubble: once sent to this item (or already there), never sent anywhere else before the next tap.
    const already = !!before?.tx.startsWith(place(label));
    const k = during.findIndex((e) => e.tx.startsWith(place(label)));
    if (k < 0 && !already) fail(`tap ${n + 1} ${label}: the bubble never went to it`);
    const from = k < 0 ? (already ? 0 : -1) : k;
    const away = from < 0 ? null : during.slice(from).find((e) => !e.tx.startsWith(place(label)));
    if (away) fail(`tap ${n + 1} ${label}: the bubble moved away to ${away.tx} (address ${away.path}) before the next tap`);
    // The address CHANGING to the home page (it may still be there for a moment when the tap came from it).
    // Not counted: Home was the tap just before and its page had not arrived yet (on a slow phone the browser may still
    // finish drawing it before this page comes; the bubble checks above still apply, and this page must follow).
    const prev = taps[i - 1];
    const homeLate = prev?.label === 'Home' && !log.some((e) => e.t > prev.t && e.t <= t && e.path === '/');
    const toHome = during.some((e, j) => e.path === '/' && (j ? during[j - 1].path : before?.path) !== '/');
    const reached = during.some((e, j) => j > during.findIndex((x) => x.path === '/') && e.path === HREF[label]);
    if ((label === 'Trips' || label === 'Account') && toHome && !(homeLate && (reached || taps[i].burst || i === taps.length - 1)))
      fail(`tap ${n + 1} ${label}: the address became the home page${homeLate ? ' and stayed there' : ''}`);
    if (DEBUG && (away || toHome || (k < 0 && !already))) {
      const near = taps.slice(Math.max(0, i - 2), i + 2).map((x) => `${x.n + 1}:${x.label}@${Math.round(x.t)}`).join(' ');
      console.log(`    taps ${near}\n    frames ${[before, ...during].filter(Boolean).map((e) => `${Math.round(e.t)} ${e.path} ${e.tx}`).join(' | ')}`);
    }
  }

  // No connection: nothing opens, the bubble comes back, the note shows; back online, a tap works.
  const from = last;
  const other = from === 'Wishlist' ? 'Explore' : 'Wishlist';
  await net(true);
  await tap(other, false);
  await page.waitForTimeout(1200);
  const off = await state();
  const note = await page.locator('nav[data-tabbar] [role="status"]').innerText();
  if (off.path !== HREF[from]) fail(`offline: the address changed to ${off.path}`);
  if (off.bubble !== from) fail(`offline: the bubble is on ${off.bubble}, not back on ${from}`);
  if (!/Could not open the page\. Check your connection\./.test(note)) fail(`offline: the note says "${note}"`);
  await net(false);
  await tap(other, false);
  const back = await settled(other);
  await page.waitForTimeout(600);
  const on = await state();
  if (!back || on.bubble !== other) fail(`back online: ${other} did not open (address ${on.path}, bubble ${on.bubble})`);
  console.log(`offline: path=${off.path} bubble=${off.bubble} note="${note}"; online again: path=${on.path} bubble=${on.bubble}`);

  if (errors.length) fail(`page errors: ${errors.join(' | ')}`);
  console.log(`\n${taps.length} taps (${taps.filter((x) => x.jitter).length} with the finger moving), ${fails.length} failures`);
} finally {
  await browser.close();
}
process.exit(fails.length ? 1 : 0);

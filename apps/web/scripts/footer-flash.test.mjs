#!/usr/bin/env node
/**
 * Footer-flash regression test (Playwright, the installed Google Chrome).
 *
 *   node scripts/footer-flash.test.mjs --base http://localhost:3000 [--flow home|package] [--out <dir>] [--throttle fast4g]
 *
 * flow "home":    homepage → scroll to "Where travellers are heading" → click the Thailand card ("View trips").
 * flow "package": /destinations/thailand → scroll to the results → click the first "View trip".
 *
 * From the click, every 50 ms for 3 s: a screenshot plus one table row (URL, scrollY, footer in the viewport, Thailand
 * hero h1 visible, <main> height). An in-page recorder also checks every animation frame, so a flash shorter than the
 * 50 ms sampling can't slip through. FAILS (exit 1) if any frame shows the footer while the Thailand hero isn't visible.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg('base', 'http://localhost:3000');
const FLOW = arg('flow', 'home');
const OUT = arg('out', join(process.cwd(), 'footer-flash-out'));
const THROTTLE = arg('throttle', '');
const W = Number(arg('width', 1440));
const H = Number(arg('height', 900));
const MOBILE = process.argv.includes('--mobile');
const WAIT = Number(arg('wait', 2000)); // ms the link is on screen before the click (0 = click at once, no prefetch)
const DURATION = 3000;
const STEP = 50;
mkdirSync(OUT, { recursive: true });

// Runs in the page: one sample of what is on screen. `heroRe` matches the h1 we expect after the click.
const SAMPLE = (heroRe) => {
  const vis = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.bottom > 0 && r.top < innerHeight && r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  };
  const footer = document.querySelector('body > footer') ?? document.querySelector('footer');
  const h1 = document.querySelector('#main h1');
  const heroVisible = !!h1 && new RegExp(heroRe, 'i').test(h1.textContent ?? '') && vis(h1);
  const main = document.getElementById('main');
  return {
    url: location.pathname + location.search + location.hash,
    scrollY: Math.round(scrollY),
    footerInViewport: vis(footer),
    heroVisible,
    mainHeight: Math.round(main?.getBoundingClientRect().height ?? -1),
    h1: (h1?.textContent ?? '').trim().slice(0, 36),
  };
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: MOBILE ? 3 : 1, isMobile: MOBILE, hasTouch: MOBILE });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 200)));

if (THROTTLE === 'fast4g') {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  // Chrome DevTools "Fast 4G": ~150 ms RTT, ~9 Mbps down, ~1.5 Mbps up.
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
}

let heroRe;
let clickTarget;
if (FLOW === 'home') {
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 120_000 });
  const heading = page.getByText('Where travellers are heading', { exact: false }).first();
  await heading.scrollIntoViewIfNeeded();
  clickTarget = page.locator('a.td-card[aria-label^="Thailand"]').first();
  heroRe = 'Thailand';
} else {
  await page.goto(`${BASE}/destinations/thailand`, { waitUntil: 'load', timeout: 120_000 });
  await page.locator('#results').scrollIntoViewIfNeeded();
  clickTarget = page.locator('#results a[aria-label^="View trip:"]').first();
  const label = await clickTarget.getAttribute('aria-label');
  heroRe = (label ?? '').replace(/^View trip:\s*/, '').split(/\s+/).slice(0, 2).join('\\s+');
}
await clickTarget.scrollIntoViewIfNeeded();
if (WAIT) await page.waitForTimeout(WAIT); // like a person: the link has been on screen a moment (prefetch in production)
const href = await clickTarget.getAttribute('href');

// Every-frame recorder, started right before the click.
await page.evaluate(([sampleSrc, re, dur]) => {
  const sample = new Function(`return (${sampleSrc})`)();
  window.__frames = [];
  const t0 = performance.now();
  const tick = () => {
    const s = sample(re);
    window.__frames.push({ t: Math.round(performance.now() - t0), ...s });
    if (performance.now() - t0 < dur) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, [SAMPLE.toString(), heroRe, DURATION + 200]);

const box = await clickTarget.boundingBox();
const t0 = Date.now();
const [cx, cy] = [box.x + box.width / 2, box.y + Math.min(box.height / 2, 120)];
if (MOBILE) await page.touchscreen.tap(cx, cy);
else await page.mouse.click(cx, cy);

const rows = [];
for (let i = 0; Date.now() - t0 < DURATION; i++) {
  const due = t0 + i * STEP;
  if (Date.now() < due) await new Promise((r) => setTimeout(r, due - Date.now()));
  const t = Date.now() - t0;
  let s;
  try {
    s = await page.evaluate(SAMPLE, heroRe);
  } catch {
    s = { url: '(navigating)', scrollY: -1, footerInViewport: false, heroVisible: false, mainHeight: -1, h1: '' };
  }
  const file = `frame-${String(t).padStart(4, '0')}ms.jpg`;
  try {
    await page.screenshot({ path: join(OUT, file), type: 'jpeg', quality: 55 });
  } catch { /* page mid-navigation */ }
  rows.push({ t, ...s, file });
}

let frames = [];
try {
  frames = await page.evaluate(() => window.__frames ?? []);
} catch { /* hard navigation wiped the recorder */ }
await browser.close();

const bad = (r) => r.footerInViewport && !r.heroVisible;
const badRows = rows.filter(bad);
const badFrames = frames.filter(bad);

const table = [
  `flow=${FLOW} base=${BASE} viewport=${W}x${H}${MOBILE ? ' mobile' : ''}${THROTTLE ? ` throttle=${THROTTLE}` : ''} wait=${WAIT}ms clicked=${href}`,
  '  t(ms) | url                                             | scrollY | footer in view | Thailand hero visible | <main> h | h1',
  '  ------+-------------------------------------------------+---------+----------------+-----------------------+----------+-----',
  ...rows.map((r) => `  ${String(r.t).padStart(5)} | ${r.url.padEnd(47).slice(0, 47)} | ${String(r.scrollY).padStart(7)} | ${String(r.footerInViewport).padEnd(14)} | ${String(r.heroVisible).padEnd(21)} | ${String(r.mainHeight).padStart(8)} | ${r.h1}${bad(r) ? '   <-- FOOTER FLASH' : ''}`),
  '',
  `every-frame recorder: ${frames.length} frames; frames with the footer on screen and no Thailand hero: ${badFrames.length}${badFrames.length ? ` (${badFrames[0].t}–${badFrames.at(-1).t} ms after the click)` : ''}`,
  `sampled rows with the footer on screen and no Thailand hero: ${badRows.length}`,
  pageErrors.length ? `page errors: ${pageErrors.join(' | ')}` : 'page errors: none',
  badRows.length || badFrames.length ? 'RESULT: FAIL (footer shown before the Thailand page)' : 'RESULT: PASS',
].join('\n');
writeFileSync(join(OUT, 'result.txt'), table);
writeFileSync(join(OUT, 'frames.json'), JSON.stringify({ rows, frames }, null, 1));
console.log(table);
process.exit(badRows.length || badFrames.length ? 1 : 0);

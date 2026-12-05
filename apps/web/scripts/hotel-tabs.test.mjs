#!/usr/bin/env node
/**
 * Trip page "Hotels & prices": choosing a hotel category never moves the heading, the tabs or the page menu
 * (Playwright, the installed Google Chrome, against a running site).
 *
 *   node scripts/hotel-tabs.test.mjs [--base http://localhost:3000] [--cpu 4] [--random 10] [--modes safari,chrome]
 *
 * Runs twice: "safari" with scroll anchoring off everywhere (Safari, the owner's iPhone, has none, so a height change
 * above the section moved the heading by its full amount) and "chrome" with Chrome's own scroll anchoring.
 * Phone sizes 344 × 882 and 393 × 852 (touch), CPU slowed --cpu times. On each trip with three categories, at three
 * scroll positions (the heading 120, 320 and 480px from the top), it taps Standard → Premium → Luxury → Standard and then
 * --random more categories in a seeded random order. For every tap, on EVERY animation frame for 900ms (the push
 * animation runs 280ms), it reads the heading's and the tab row's distance from the top of the screen and the page
 * menu's height; all must stay within 0.5px of their value before the tap.
 * The trips include the ones with the most hotels (nine); at 344px their longer hotel names wrap, which is what used to
 * change the height of the itinerary above the section.
 * Exit 1 on any failure.
 */
import { chromium } from 'playwright-core';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg('base', 'http://localhost:3000');
const CPU = Number(arg('cpu', 4));
const RANDOM = Number(arg('random', 10));
const TRIPS = arg('trips', 'thailand/bangkok-pattaya-classic,thailand/andaman-island-hopper,thailand/thailand-family-fun').split(',');
const SIZES = [[344, 882], [393, 852]];
const SPOTS = [120, 320, 480];
const TOL = 0.5;
// safari: scroll anchoring off everywhere, as in Safari; chrome: Chrome's own scroll anchoring on.
const MODES = arg('modes', 'safari,chrome').split(',');

let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const browser = await chromium.launch({ executablePath: arg('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true });
let fails = 0;
let taps = 0;
const errors = [];
for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  for (const mode of MODES) for (const run of [...TRIPS, `stress:${TRIPS[1] ?? TRIPS[0]}`]) {
    const stress = run.startsWith('stress:');
    const trip = run.replace('stress:', '');
    const page = await ctx.newPage();
    if (stress) {
      // Stress run: the same trip with one category's hotel names made very long (in this test's copy of the page only,
      // markup and data alike), so they wrap over several lines in the itinerary above and in the list.
      const names = await (async () => {
        const p = await ctx.newPage();
        await p.goto(`${BASE}/destinations/${trip}`, { waitUntil: 'networkidle', timeout: 180000 });
        const n = await p.evaluate(() => {
          const panels = [...document.querySelectorAll('#hotels [role=tabpanel] > div')];
          const tabs = [...document.querySelectorAll('#hotels [role=tab]')].map((x) => x.textContent);
          const all = panels.map((d) => [...d.querySelectorAll('li strong')].map((s) => s.firstChild?.textContent ?? ''));
          const other = new Set(all.flat());
          return { tabs, all, other: [...other] };
        });
        await p.close();
        return n;
      })();
      // The panel whose names appear in no other panel is taken as one category (the ghost order varies); lengthen it.
      const counts = new Map();
      names.all.flat().forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
      const own = names.all.find((list) => list.length && list.every((x) => counts.get(x) === 1)) ?? names.all[0];
      const long = own.filter(Boolean);
      await page.route(`${BASE}/destinations/${trip}`, async (route) => {
        const res = await route.fetch();
        let body = await res.text();
        for (const x of long) body = body.split(x).join(`${x} Beachfront Resort and Spa, Sea View Wing by the Andaman Coast`);
        await route.fulfill({ response: res, body });
      });
      console.log(`stress: lengthened ${long.length} hotel names (${long.join(', ')})`);
    }
    page.on('pageerror', (e) => errors.push(`${trip} ${String(e).slice(0, 160)}`));
    page.on('console', (m) => m.type() === 'error' && !m.text().includes('webpack-hmr') && errors.push(`${trip} ${m.text().slice(0, 160)}`));
    const cdp = await ctx.newCDPSession(page);
    await page.goto(`${BASE}/destinations/${trip}`, { waitUntil: 'networkidle', timeout: 180000 });
    await page.waitForTimeout(3500); // hydration
    // safari: Safari (the owner's iPhone) has no scroll anchoring, so the page never makes up for a height change above.
    if (mode === 'safari') await page.addStyleTag({ content: '*, html, body { overflow-anchor: none !important; }' });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const tabs = await page.locator('#hotels [role=tab]').allTextContents();
    if (tabs.length < 2) { console.log(`SKIP ${trip}: ${tabs.length} categories`); await page.close(); continue; }
    const hotels = await page.evaluate(() => Math.max(...[...document.querySelectorAll('#hotels [role=tabpanel] > div')].map((d) => d.querySelectorAll('li').length)));
    const order = [0, 1, 2, 0].filter((i) => i < tabs.length);
    for (let k = 0; k < RANDOM; k++) order.push(Math.floor(rand() * tabs.length));
    for (const spot of SPOTS) {
      await page.evaluate((spot) => {
        const hd = document.getElementById('hotels-title');
        window.scrollTo({ top: window.scrollY + hd.getBoundingClientRect().top - spot, behavior: 'instant' });
      }, spot);
      await page.waitForTimeout(600);
      let worst = 0;
      for (const i of order) {
        const tab = page.locator('#hotels [role=tab]').nth(i);
        const box = await tab.boundingBox();
        await page.evaluate(() => {
          const hd = document.getElementById('hotels-title');
          const row = document.querySelector('#hotels [role=tablist]');
          const menu = document.querySelector('nav[aria-label="Page sections"], [data-subnav], nav[aria-label*="section" i]');
          const read = () => [hd.getBoundingClientRect().top, row.getBoundingClientRect().top, menu ? menu.getBoundingClientRect().height : 0];
          const t0 = read();
          window.__move = { t0, max: [0, 0, 0] };
          const start = performance.now();
          const tick = () => {
            const now = read();
            now.forEach((v, j) => { window.__move.max[j] = Math.max(window.__move.max[j], Math.abs(v - t0[j])); });
            if (performance.now() - start < 900) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(1000);
        const r = await page.evaluate(() => {
          const hd = document.getElementById('hotels-title');
          const end = hd.getBoundingClientRect().top - window.__move.t0[0];
          const sel = document.querySelector('#hotels [role=tab][aria-selected=true]')?.textContent;
          return { max: window.__move.max, end, sel };
        });
        taps++;
        const m = Math.max(...r.max, Math.abs(r.end));
        worst = Math.max(worst, m);
        if (m > TOL || r.sel !== tabs[i]) {
          fails++;
          console.log(`FAIL ${w}px ${mode} ${stress ? "STRESS " : ""}${trip} heading at ${spot}: ${tabs[i]} → heading moved ${r.max[0].toFixed(2)}px, tabs ${r.max[1].toFixed(2)}px, menu height ${r.max[2].toFixed(2)}px, after ${r.end.toFixed(2)}px; selected ${r.sel}`);
        }
      }
      console.log(`${w}px ${mode} ${stress ? "STRESS " : ""}${trip} (${tabs.length} categories, up to ${hotels} hotels) heading at ${spot}px: ${order.length} taps, largest movement ${worst.toFixed(2)}px`);
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
if (errors.length) { console.log('CONSOLE ERRORS\n' + errors.join('\n')); fails++; }
console.log(fails ? `FAILED: ${fails} problem(s) in ${taps} taps` : `PASSED: ${taps} taps, nothing at or above the tabs moved more than ${TOL}px`);
process.exit(fails ? 1 : 0);

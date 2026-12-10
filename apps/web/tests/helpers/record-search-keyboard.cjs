/*
 * Records the phone search screen while the fake iPhone keyboard (fake-ios-keyboard.js) opens and closes, and checks
 * every animation frame. Development and tests only.
 *
 *   node tests/helpers/record-search-keyboard.cjs [url=http://localhost:3000/] [393x852] [out dir] [tag]
 *   (REDUCE=1 records with "reduce motion" on.)
 *
 * Scenarios: first open (no keyboard height known yet), keyboard closes ("Done"), reopen (height known), keyboard
 * closes again with the sheet still open then the ✕. For each it prints per-frame numbers and writes a frame strip.
 * Uses playwright-core with Microsoft Edge (PW_CHANNEL to change).
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '../../node_modules/playwright-core'));

const url = process.argv[2] || 'http://localhost:3000/';
const [W, H] = (process.argv[3] || '393x852').split('x').map(Number);
const out = process.argv[4] || path.join(process.cwd(), 'keyboard-shots');
const tag = process.argv[5] || `${W}x${H}`;
fs.mkdirSync(out, { recursive: true });

/** Runs in the page every frame: where the white layer, the button, the keyboard and the rows are. */
function installSampler() {
  window.__frames = [];
  const tick = () => {
    const d = document.querySelector('[role="dialog"][aria-modal="true"]');
    const kb = document.querySelector('[data-fake-keyboard]');
    const ih = document.documentElement.clientHeight;
    const iw = document.documentElement.clientWidth;
    const f = { t: performance.now(), open: !!d, ih, iw };
    if (d) {
      const layer = d.firstElementChild.getBoundingClientRect();
      const btn = [...d.querySelectorAll('button')].find((b) => /packages|Finding/i.test(b.textContent || ''));
      const foot = btn?.parentElement?.getBoundingClientRect();
      const kbTop = kb ? Math.min(ih, kb.getBoundingClientRect().top) : ih;
      const rows = [...d.querySelectorAll('[role="option"]')];
      const heading = [...d.querySelectorAll('p')].find((p) => p.textContent === 'Popular destinations');
      const footTop = foot ? foot.top : ih;
      const coverTop = Math.min(kbTop, footTop);
      f.layer = [layer.left, layer.top, layer.right, layer.bottom].map((v) => +v.toFixed(1));
      f.layerOpacity = +getComputedStyle(d.firstElementChild).opacity;
      f.footBottom = foot ? +foot.bottom.toFixed(2) : null;
      f.btnBottom = btn ? +btn.getBoundingClientRect().bottom.toFixed(2) : null;
      f.kbTop = +kbTop.toFixed(1);
      f.rows = rows.length;
      f.rowTops = rows.map((r) => +r.getBoundingClientRect().top.toFixed(1)).join(',');
      f.rowsShown = rows.filter((r) => { const q = r.getBoundingClientRect(); return q.top >= 0 && q.bottom <= coverTop + 0.5; }).length;
      f.heading = !!heading;
      // Bare page showing: any part of the screen above the keyboard that the white layer does not cover.
      f.gap = +Math.max(0, kbTop - layer.bottom, layer.top, layer.left, iw - layer.right).toFixed(1);
      f.contentOpacity = +getComputedStyle(d.querySelector('[data-sheet-content]')).opacity;
    }
    window.__frames.push(f);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

(async () => {
  const br = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
  const ctx = await br.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: process.env.REDUCE ? 'reduce' : 'no-preference' });
  await ctx.addInitScript({ path: path.join(__dirname, 'fake-ios-keyboard.js') });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  // A dev server compiles the suggest route on its first request; a production server answers at once.
  await p.request.get(new URL('/api/destinations/suggest?q=', url).href, { timeout: 180000 });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 180000 });
  await p.waitForTimeout(1500);
  const origin = await p.evaluate(() => performance.timeOrigin);
  await p.evaluate(installSampler);

  const cdp = await ctx.newCDPSession(p);
  const frames = [];
  cdp.on('Page.screencastFrame', async (e) => {
    frames.push({ t: e.metadata.timestamp * 1000 - origin, data: e.data });
    cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 });

  const tapCapsule = async () => {
    const b = await p.locator('button', { hasText: 'Search destinations or trips' }).first().boundingBox();
    await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  };
  const lastLog = (what) => p.evaluate((w) => [...window.__fakeKeyboard.log].reverse().find((x) => x.what === w)?.t ?? null, what);
  const now = () => p.evaluate(() => performance.now());

  const report = [];
  const scenario = async (name, act, fromWhat, ms = 1100) => {
    const t0 = await now();
    await act();
    await p.waitForTimeout(ms);
    const start = (fromWhat && (await lastLog(fromWhat))) || t0;
    const fr = await p.evaluate(([a, b]) => window.__frames.filter((f) => f.t >= a && f.t <= b), [start - 34, start + 1000]);
    const late = await p.evaluate(([a]) => window.__fakeKeyboard.log.filter((x) => x.t >= a && /late/.test(x.what)).map((x) => x.t)[0] ?? null, [start]);
    report.push(analyse(name, fr, start, late));
    strip(name, start, late);
  };

  function analyse(name, fr, start, late) {
    const open = fr.filter((f) => f.open);
    const after = open.filter((f) => f.t >= start);
    const settled = name.startsWith('open') ? after.filter((f) => f.t >= start + 300) : after; // the grow takes 280ms
    const gaps = settled.filter((f) => f.gap > 0.5);
    const foot = after.map((f) => f.footBottom);
    let maxStep = 0, firstMove = null, steps = [];
    for (let i = 1; i < after.length; i++) {
      const d = Math.abs(after[i].footBottom - after[i - 1].footBottom);
      steps.push(+d.toFixed(1));
      maxStep = Math.max(maxStep, d);
      if (firstMove === null && d > 0.3) firstMove = +(after[i].t - start).toFixed(0);
    }
    const around = late ? after.filter((f) => f.t >= late - 20 && f.t <= late + 120).map((f) => f.footBottom) : [];
    const lateJump = around.length > 1 ? Math.max(...around.slice(1).map((v, i) => Math.abs(v - around[i]))) : 0;
    const rowsFirst = after[0]?.rows, rowsLast = after.at(-1)?.rows;
    const rowsMoved = new Set(after.filter((f) => f.rows).map((f) => f.rowTops)).size > 1;
    const intervals = after.slice(1).map((f, i) => f.t - after[i].t);
    return {
      name,
      frames: after.length,
      fps: intervals.length ? +(1000 / (intervals.reduce((a, b) => a + b, 0) / intervals.length)).toFixed(0) : 0,
      framesShowingPage: gaps.length,
      worstGapPx: gaps.length ? Math.max(...gaps.map((f) => f.gap)) : 0,
      footStart: foot[0], footEnd: foot.at(-1), screenBottom: after[0]?.ih,
      buttonFirstMovesAtMs: firstMove,
      biggestFrameStepPx: +maxStep.toFixed(1),
      jumpWhenLateEventArrivesPx: +lateJump.toFixed(1),
      lateEventAtMs: late ? +(late - start).toFixed(0) : null,
      rows: `${rowsFirst} → ${rowsLast}`,
      rowsShownFirstFrame: after[0]?.rowsShown, rowsShownLastFrame: after.at(-1)?.rowsShown,
      rowsMovedDuring: rowsMoved,
      headingFirstFrame: after[0]?.heading,
      steps: steps.join(' '),
    };
  }

  const pending = [];
  function strip(name, start, late) {
    const at = [0, 33, 67, 100, 150, 200, 250, 300, 350, 400, 500, 700];
    const pick = at.map((ms) => {
      const want = start + ms;
      let best = null;
      for (const f of frames) if (f.t <= want + 8 && (!best || f.t > best.t)) best = f;
      return best && { ms, b64: best.data, late: late && best.t >= late };
    }).filter(Boolean);
    pending.push({ name, pick });
  }

  // 1. First open: nothing known about the keyboard yet.
  await scenario('open-first', tapCapsule, 'slide-up', 1400);
  // 2. The keyboard closes (iOS "Done"): the input loses focus, the sheet stays.
  await scenario('close-keyboard', () => p.evaluate(() => document.activeElement?.blur()), 'slide-down');
  // 3. Close the sheet, reopen: the keyboard height is now known.
  await p.evaluate(() => document.querySelector('[role="dialog"] button[aria-label="Close"]')?.click());
  await p.waitForTimeout(1200);
  await scenario('open-known', tapCapsule, 'slide-up', 1400);
  // 4. The keyboard closes again (a second time, height known).
  await scenario('close-keyboard-2', () => p.evaluate(() => document.activeElement?.blur()), 'slide-down');

  await cdp.send('Page.stopScreencast');
  const page = await br.newPage();
  for (const { name, pick } of pending) {
    const jpg = await page.evaluate(async ({ pick, label }) => {
      const imgs = await Promise.all(pick.map((s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/jpeg;base64,' + s.b64; })));
      const Hh = 420, sc = Hh / imgs[0].height, w = imgs[0].width * sc;
      const c = document.createElement('canvas'); c.width = (w + 6) * imgs.length; c.height = Hh + 34;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = '#000'; x.font = 'bold 12px sans-serif'; x.fillText(label, 2, 12);
      imgs.forEach((im, k) => {
        x.drawImage(im, k * (w + 6), 30, w, Hh);
        x.fillStyle = pick[k].late ? '#b00' : '#000'; x.font = '11px sans-serif';
        x.fillText(`+${pick[k].ms}ms${pick[k].late ? ' (late event in)' : ''}`, k * (w + 6) + 2, 26);
      });
      return c.toDataURL('image/jpeg', 0.8).split(',')[1];
    }, { pick, label: `${tag} ${name}` });
    fs.writeFileSync(path.join(out, `${tag}-${name}.jpg`), Buffer.from(jpg, 'base64'));
  }
  console.log(JSON.stringify({ size: tag, errors, report }, null, 1));
  await br.close();
})();

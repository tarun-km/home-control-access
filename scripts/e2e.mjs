// Runs the real app in Chrome and uses it the way people will. Also takes the README screenshots.
// Usage: npm run e2e        Needs Google Chrome.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { KEY, mockHomeAssistant } from './mock-ha.mjs';
import { serve } from './serve.mjs';

const SHOTS = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');

// A made-up sound for the pretend microphone: two notes, then a long quiet, over and over.
function wav() {
  const rate = 16000; const n = rate * 4; const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < rate; i++) b.writeInt16LE(Math.round(9000 * Math.sin((2 * Math.PI * (i < rate / 2 ? 400 : 1100) * i) / rate)), 44 + (i + rate) * 2);
  const file = join(mkdtempSync(join(tmpdir(), 'hca-')), 'sound.wav');
  writeFileSync(file, b);
  return file;
}

const server = await serve(0);
const BASE = `http://localhost:${server.address().port}/`;
const mock = await mockHomeAssistant(0);
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${wav()}`, '--autoplay-policy=no-user-gesture-required'] });

const PHONE = { width: 390, height: 844 };
const TABLET = { width: 1180, height: 820 };
const problems = [];

async function open(settings = {}, viewport = PHONE, { base = BASE, ...options } = {}) {
  const ctx = await browser.newContext({ viewport, locale: 'en-IN', deviceScaleFactor: 2, ...options });
  await ctx.addInitScript((s) => {
    if (localStorage.getItem('hca.settings')) return;
    localStorage.setItem('hca.settings', JSON.stringify({ speak: false, ...s }));
  }, settings);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) problems.push(`console: ${m.text()}`); });
  await page.goto(base);
  await page.locator('.choice').first().waitFor();
  return page;
}
const tap = (page, key) => page.locator(`[data-key="${key}"]`).click();
const said = (page, words) => page.locator('#status', { hasText: words }).waitFor({ timeout: 9000 });
const marked = (page, key) => page.locator(`.marked[data-key="${key}"]`).waitFor({ timeout: 15000 });
const shot = (page, name) => page.screenshot({ path: `${SHOTS}${name}.png` });

const checks = [];
const check = (name, fn) => checks.push([name, fn]);
async function runCheck([name, fn]) {
  try { await fn(); console.log(`ok    ${name}`); } catch (e) { problems.push(`${name}: ${e.message}`); console.log(`FAIL  ${name}\n      ${e.message.split('\n').slice(0, 6).join('\n      ')}`); }
}

check('touch: light, fan speed, TV, lock', async () => {
  const p = await open();
  await shot(p, 'home');
  await tap(p, 'go:group:lights');
  await tap(p, 'light.bedroom#toggle');
  await said(p, 'Bedroom: On');
  await shot(p, 'lights');
  await tap(p, 'allOff'); await said(p, 'Lights: All off');
  await tap(p, 'back'); await tap(p, 'go:group:cooling'); await tap(p, 'go:device:fan.bedroom');
  await tap(p, 'fan.bedroom#faster'); await said(p, 'Bedroom fan: On, 60%');
  await tap(p, 'back'); await tap(p, 'back'); await tap(p, 'go:group:tv');
  await shot(p, 'tv');
  await tap(p, 'remote.ir_blaster#volume_up'); await said(p, 'Sent: TV, Louder');
});

check('door: No is safe, Yes unlocks', async () => {
  const p = await open();
  await tap(p, 'go:group:door'); await tap(p, 'lock.front_door#unlock');
  await shot(p, 'confirm');
  await tap(p, 'no');
  assert.match(await p.locator('#title').textContent(), /Front door/);
  await tap(p, 'back');
  assert.match(await p.locator('[data-key="go:group:door"]').textContent(), /Locked/);
  await tap(p, 'go:group:door'); await tap(p, 'lock.front_door#unlock'); await tap(p, 'yes');
  await said(p, 'Front door: Unlocked');
});

check('one switch: five things with one key', async () => {
  const p = await open({ mode: 'one', paceMs: 900 }, TABLET);
  await p.evaluate(() => addEventListener('keydown', () => { window.pressedOn = [document.querySelector('.marked')?.dataset.key, Math.round(performance.now() - window.markedAt)]; }, true));
  await p.evaluate(() => new MutationObserver(() => { const k = document.querySelector('.marked')?.dataset.key; if (k !== window.lastKey) { window.lastKey = k; window.markedAt = performance.now(); } }).observe(document.body, { subtree: true, childList: true, attributes: true }));
  const pick = async (key) => {
    await marked(p, key);
    await p.keyboard.press('Space');
    const [on, after] = await p.evaluate(() => window.pressedOn);
    if (on !== key) throw new Error(`pressed too late: wanted ${key}, got ${on}, ${after} ms after it was marked`);
  };
  await marked(p, 'go:group:cooling'); await shot(p, 'scanning');
  await pick('go:group:lights'); await pick('light.bedroom#toggle'); await said(p, 'Bedroom: On');
  await pick('back'); await pick('go:group:cooling'); await pick('go:device:fan.bedroom'); await pick('fan.bedroom#toggle'); await said(p, 'Bedroom fan: Off');
  await pick('back'); await pick('back'); await pick('go:group:tv'); await pick('remote.ir_blaster#power'); await said(p, 'Sent: TV');
  await pick('back'); await pick('go:group:door'); await pick('lock.front_door#unlock'); await pick('yes'); await said(p, 'Front door: Unlocked');
  await pick('back'); await pick('go:group:routines'); await pick('script.good_night#run'); await pick('yes'); await said(p, 'Sent: Good night');
});

check('one switch: a touch anywhere presses the marked button, not the touched one', async () => {
  const p = await open({ mode: 'one', paceMs: 1200 });
  await marked(p, 'go:group:lights');
  const box = await p.locator('[data-key="go:menu:"]').boundingBox();
  await p.mouse.click(box.x + 20, box.y + 20);
  assert.equal(await p.locator('#title').textContent(), 'Lights');
});

check('one switch: rests after three rounds, then wakes', async () => {
  const p = await open({ mode: 'one', paceMs: 600 });
  await p.locator('#hint', { hasText: 'Resting' }).waitFor({ timeout: 20000 });
  assert.equal(await p.locator('.marked').count(), 0);
  await p.keyboard.press('Space');
  await marked(p, 'go:group:lights');
  assert.equal(await p.locator('#title').textContent(), 'My home');
});

check('helper can leave scanning by holding for three seconds', async () => {
  const p = await open({ mode: 'one' });
  const b = await p.locator('[data-hold]').boundingBox();
  await p.mouse.move(b.x + 10, b.y + 10); await p.mouse.down(); await p.waitForTimeout(3200); await p.mouse.up();
  assert.equal(await p.locator('html').getAttribute('data-mode'), 'touch');
  assert.equal(await p.locator('#title').textContent(), 'My home');
});

check('two switches: move and press', async () => {
  const p = await open({ mode: 'two' });
  await marked(p, 'go:group:lights');
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await marked(p, 'go:group:tv');
  await p.keyboard.press('Enter');
  assert.equal(await p.locator('#title').textContent(), 'TV');
});

check('dwell: resting presses once, and the next screen waits for a move', async () => {
  const p = await open({ mode: 'dwell', paceMs: 700 }, TABLET);
  const b = await p.locator('[data-key="go:group:lights"]').boundingBox();
  await p.mouse.move(5, 5); await p.mouse.move(b.x + 60, b.y + 60);
  await p.waitForTimeout(400); await shot(p, 'dwell');
  await p.locator('#title', { hasText: 'Lights' }).waitFor();
  await p.mouse.move(b.x + 64, b.y + 62); await p.waitForTimeout(1500);
  assert.match(await p.locator('[data-key="light.living_room#toggle"]').textContent(), /On/, 'the light under the gaze must not change');
  const c = await p.locator('[data-key="light.bedroom#toggle"]').boundingBox();
  await p.mouse.move(c.x + 40, c.y + 40);
  await said(p, 'Bedroom: On');
});

check('own voice: teach three times, speak, choose, done', async () => {
  const p = await open();
  await tap(p, 'go:menu:'); await tap(p, 'go:phrases:'); await tap(p, 'teach');
  await tap(p, 'go:group:lights'); await tap(p, 'light.bedroom#toggle');
  await shot(p, 'teach');
  for (let i = 1; i <= 3; i++) {
    await p.locator('[data-key="record"]').click();
    await p.locator('.meter').waitFor();
    await said(p, i < 3 ? 'Recorded' : 'ready');
    if (i < 3) await p.evaluate(() => { document.getElementById('status').textContent = ''; });
  }
  await tap(p, 'back'); await tap(p, 'back');
  await tap(p, 'talk');
  await p.locator('#title', { hasText: 'Did you mean' }).waitFor({ timeout: 15000 });
  await p.locator('[data-key^="guess:"]').first().click();
  await said(p, 'Bedroom: On');
  await p.reload();
  await p.locator('[data-key="talk"]').waitFor();
});

check('Home Assistant: connect, choose, use, and be told when it fails', async () => {
  const p = await open({}, TABLET);
  await tap(p, 'go:menu:'); await tap(p, 'go:setup:');
  await p.fill('#ha-url', mock.url); await p.fill('#ha-token', 'wrong');
  await p.getByRole('button', { name: 'Find devices' }).click();
  await p.locator('#find-msg', { hasText: 'refused' }).waitFor();
  await p.fill('#ha-token', KEY); await p.getByRole('button', { name: 'Find devices' }).click();
  await p.locator('#find-msg', { hasText: 'Found' }).waitFor();
  assert.equal(await p.getByLabel(/Outside/).count(), 0, 'sensors are not offered');
  await p.getByLabel(/Gate buzzer/).selectOption('door');
  await p.getByRole('button', { name: 'Learn: Louder' }).click();
  await p.locator('#learn-msg', { hasText: 'finished' }).waitFor();
  assert.equal(mock.learned.at(-1).command, 'volume_up');
  await shot(p, 'setup');
  await p.getByRole('button', { name: 'Save and use this home' }).click();
  await said(p, 'connected');
  await tap(p, 'go:group:lights'); await tap(p, 'light.stuck#toggle'); await said(p, 'has not changed yet');
  await tap(p, 'back'); await tap(p, 'go:group:door'); await tap(p, 'go:device:switch.gate'); await tap(p, 'switch.gate#toggle');
  await p.locator('#title', { hasText: 'Open Gate buzzer?' }).waitFor();
  await tap(p, 'no'); await tap(p, 'back'); await tap(p, 'back');
  mock.down = true;
  await tap(p, 'go:group:lights'); await tap(p, 'light.bedroom#toggle'); await said(p, 'The home did not answer');
  await p.locator('#where.bad').waitFor();
  assert.match(await p.locator('[data-key="light.bedroom#toggle"]').textContent(), /Not known/);
  await shot(p, 'not-answering');
  await p.reload();
  assert.match(await p.locator('[data-key="go:group:lights"]').textContent(), /Not known/);
  mock.down = false;
  await p.locator('#where', { hasText: 'Connected' }).waitFor({ timeout: 9000 });
});

const places = [[], ['go:group:lights'], ['go:group:cooling'], ['go:group:tv'], ['go:group:door', 'lock.front_door#unlock'], ['go:menu:'], ['go:menu:', 'go:setup:'], ['go:menu:', 'go:phrases:'], ['go:menu:', 'go:settings:'],
    ...['press', 'timing', 'look', 'sound', 'language'].map((s) => ['go:menu:', 'go:settings:', `go:${s}:`])];
for (const [theme, lang, size] of [['light', 'en', 1], ['dark', 'hi', 1.5], ['contrast', 'ta', 1.5], ['light', 'ta', 1.5]]) {
  check(`accessibility: every screen, ${theme}, ${lang}, text ${size * 100}%`, async () => {
    const p = await open({ theme, lang, text: size }, { width: 360, height: 640 }, { bypassCSP: true });
    await p.addScriptTag({ content: axe });
    for (const path of places) {
      for (const key of path) await tap(p, key);
      const found = await p.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
        const wide = document.documentElement.scrollWidth > innerWidth ? ['page is wider than the screen'] : [];
        const cut = [...document.querySelectorAll('.choice')].filter((n) => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1).map((n) => `cut off: ${n.textContent.trim()}`);
        const small = [...document.querySelectorAll('button, input, select')].filter((n) => n.offsetParent && (n.offsetHeight < 48 || n.offsetWidth < 48)).map((n) => `small: ${n.textContent.trim()}`);
        return [...r.violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 120)} ${v.nodes[0].failureSummary}`), ...wide, ...cut, ...small];
      });
      if (found.length) problems.push(`${theme}/${lang} ${path.join(' > ') || 'home'}: ${found.join(' | ')}`);
      for (const _ of path) await tap(p, await p.locator('[data-key="no"]').count() ? 'no' : 'back');
    }
  });
}

check('more screenshots', async () => {
  let p = await open({ lang: 'ta', theme: 'dark' }); await shot(p, 'home-tamil-dark');
  p = await open({ theme: 'contrast', mode: 'one', paceMs: 2500 }, TABLET); await marked(p, 'go:group:lights'); await shot(p, 'high-contrast');
  p = await open(); await tap(p, 'go:menu:'); await tap(p, 'go:settings:'); await shot(p, 'settings'); await tap(p, 'go:press:'); await shot(p, 'how-i-press');
});

check('opens with no network after the first visit', async () => {
  const own = await serve(0); // Its own server, because this one gets switched off.
  const p = await open({}, PHONE, { base: `http://localhost:${own.address().port}/` });
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  own.closeAllConnections(); await new Promise((r) => { own.close(r); });
  await p.reload();
  await tap(p, 'go:group:lights');
  assert.equal(await p.locator('#title').textContent(), 'Lights');
});

// Each check has its own browser profile, so they can run side by side.
const only = process.argv[2]; // npm run e2e -- dwell
const queue = checks.filter(([name]) => !only || name.includes(only));
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await runCheck(queue.shift()); }));

await browser.close();
server.closeAllConnections(); server.close();
mock.server.closeAllConnections(); mock.server.close();
if (problems.length) { console.log(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`); process.exit(1); }
console.log('\nAll good.');

// Puts everything together: what is on screen, what was pressed, and what the home answered.

import { LANGUAGES, text } from '../strings.js';
import { Dwell, Scanner, pressFilter } from './core/access.js';
import { allLightsOff, findControl, run } from './core/home.js';
import { buildScreen, stateText } from './core/screens.js';
import { EXAMPLES_NEEDED, PhraseRecognizer, decide } from './core/voice.js';
import { DemoHome } from './home/demo.js';
import { HomeAssistant } from './home/homeassistant.js';
import { icon } from './ui/icons.js';
import { micAvailable, record } from './ui/mic.js';
import { openSetup } from './ui/setup.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const POLL_MS = 4000;

// ---------- Saved on this device only ----------
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(`hca.${key}`)) ?? fallback; } catch { return fallback; }
};
function store(key, value) {
  try {
    if (value === null) localStorage.removeItem(`hca.${key}`);
    else localStorage.setItem(`hca.${key}`, JSON.stringify(value));
  } catch { tell('notSaved'); }
}

const systemLang = (navigator.language ?? 'en').slice(0, 2);
const settings = {
  mode: 'touch', paceMs: 1500, filterMs: 0, speak: true, speakScan: false, text: 1,
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  lang: LANGUAGES[systemLang] ? systemLang : 'en',
  ...load('settings', {}),
};
let config = load('home', null);
let phrases = load('phrases', []);
const recogniser = PhraseRecognizer.fromJSON(load('voice', {}));

// ---------- State ----------
const HOME = { screen: 'home' };
let stack = [HOME];
let home = config ? new HomeAssistant(config) : new DemoHome();
let devices = [];
let online = true;
let guesses = [];
let mic = null; // AbortController while listening
let screen = null;
let status = '';
const busy = new Set();
const at = () => stack.at(-1);
const t = (key, vars) => text(settings.lang, key, vars);
const show = (label) => (label == null ? '' : label.key ? t(label.key, label.vars) : label.text ?? '');
const scanning = () => settings.mode === 'one' || settings.mode === 'two';

// ---------- Speaking ----------
function speak(words) {
  if (mic || !words || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(words);
  u.lang = LANGUAGES[settings.lang].speech;
  u.voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(settings.lang)) ?? null;
  speechSynthesis.speak(u);
}
function tell(key, vars, aloud = true) {
  status = t(key, vars);
  $('status').textContent = status;
  if (aloud && settings.speak) speak(status);
}

// ---------- Drawing ----------
function draw({ moved = false } = {}) {
  const here = at();
  screen = here.screen === 'setup'
    ? { title: { key: 'connectHome' }, note: { key: 'setupIntro' }, items: [{ key: 'back', act: 'back', label: { key: 'back' }, icon: 'back' }] }
    : buildScreen(here, {
      devices, online, settings, phrases, guesses, teach: !!here.teach, listening: !!mic, recorded: here.param ? recogniser.examples(here.param) : 0,
    });
  const root = document.documentElement;
  root.lang = settings.lang;
  root.dataset.theme = settings.theme;
  root.dataset.mode = settings.mode;
  root.dataset.screen = here.screen;
  root.style.setProperty('--text', settings.text);

  $('where').textContent = config ? (online ? t('connected') : t('notConnected')) : t('practice');
  $('where').className = online ? '' : 'bad';
  $('title').textContent = show(screen.title);
  document.title = `${show(screen.title)} · ${t('appName')}`;
  $('note').textContent = show(screen.note);
  $('hint').textContent = t(scanner.resting && scanning() ? 'hintRest' : { touch: 'hintTouch', one: 'hintOne', two: 'hintTwo', dwell: 'hintDwell' }[settings.mode]);

  setHtml($('tools'), (phrases.length && !scanning() && !['listen', 'record'].includes(here.screen)
    ? `<button type="button" class="tool" data-key="talk">${icon('mic')}<span>${esc(t('speakToHome'))}</span></button>` : '')
    + (scanning() ? `<button type="button" class="tool" data-hold tabindex="-1">${icon('touch')}<span>${esc(t('stopScan'))}</span></button>` : ''));
  setHtml($('choices'), screen.items.map((i) => `
    <button type="button" class="choice${i.lit ? ' lit' : ''}${i.chosen ? ' chosen' : ''}" data-key="${esc(i.key)}" ${i.act === 'set' && i.state?.key === 'chosen' ? 'aria-pressed="true"' : ''}>
      ${icon(i.icon)}<span class="name"${i.label.lang ? ` lang="${i.label.lang}"` : ''}>${esc(show(i.label))}</span>${i.state ? `<span class="state">${esc(show(i.state))}</span>` : ''}
    </button>`).join('') + (screen.meter ? '<div class="meter" aria-hidden="true"><i id="level"></i></div>' : ''));
  $('choices').dataset.count = screen.items.length;

  const inSetup = here.screen === 'setup';
  if (inSetup && $('setup').hidden) openSetup($('setup'), { t, config, save: useHome, usePractice: () => useHome(null) });
  if (!inSetup) $('setup').replaceChildren();
  $('setup').hidden = !inSetup;

  if (moved) {
    window.scrollTo(0, 0);
    $('main').scrollTop = 0;
    if (!scanning()) $('title').focus({ preventScroll: true });
  }
  scan(moved);
}

/** Replace the contents only when they changed, keeping keyboard focus and a dwell in progress. */
function setHtml(node, html) {
  if (node.drawn === html) return;
  const key = node.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  node.innerHTML = html;
  node.drawn = html;
  if (key) byKey(key)?.focus({ preventScroll: true });
  if (dwelling) showDwell();
}
const byKey = (key) => document.querySelector(`[data-key="${CSS.escape(key)}"]`);

// ---------- Scanning ----------
const scanner = new Scanner({
  onMove(i) {
    const item = screen.items[i];
    mark(item?.key);
    if (settings.speakScan && item) speak([show(item.label), show(item.state)].filter(Boolean).join(', '));
    $('hint').textContent = t(settings.mode === 'one' ? 'hintOne' : 'hintTwo');
  },
  onRest() {
    mark(null);
    $('hint').textContent = t('hintRest');
  },
});
let marked = null;
function mark(key) {
  marked = key;
  document.querySelectorAll('.marked').forEach((n) => n.classList.remove('marked'));
  const n = key && byKey(key);
  if (!n) return;
  void n.offsetWidth; // Restart the countdown bar.
  n.classList.add('marked');
  n.scrollIntoView({ block: 'nearest' });
}
function scan(moved, restart = false) {
  if (!scanning()) { scanner.stop(); mark(null); return; }
  const count = screen.items.length;
  const kept = screen.items.findIndex((i) => i.key === marked);
  document.documentElement.style.setProperty('--pace', `${settings.paceMs}ms`);
  if (moved || restart || (kept < 0 && !scanner.resting)) {
    if (document.activeElement !== document.body && at().screen !== 'setup') document.activeElement?.blur();
    scanner.start({ count, index: moved ? 0 : Math.max(0, kept), auto: settings.mode === 'one', paceMs: settings.paceMs, maxRounds: count === 1 ? Infinity : 3 });
  } else if (!scanner.resting) {
    scanner.count = count;
    scanner.index = kept;
    if (!byKey(marked)?.classList.contains('marked')) byKey(marked)?.classList.add('marked');
  }
}

// ---------- Pressing ----------
const accept = pressFilter(() => settings.filterMs);

function switchPress() {
  if (!accept(performance.now())) return;
  const i = scanner.press();
  if (i === null) return;
  const before = at();
  const item = screen.items[i];
  press(item);
  // Same screen: stay on this button, so "Louder" can be pressed again.
  if (at() === before && item?.act !== 'page') scan(false, true);
}

function press(item) {
  if (!item) return;
  const here = at();
  switch (item.act) {
    case 'go': return move({ screen: item.screen, param: item.param, teach: here.teach });
    case 'back': return back();
    case 'page': here.page = (here.page ?? 0) + 1; return draw({ moved: true });
    case 'set': return change(item.set, item.value);
    case 'control': return here.teach ? startTeaching(item.control) : ask(findControl(item.control, devices));
    case 'allOff': return doAllOff();
    case 'yes': stack.pop(); draw({ moved: true }); return here.forget ? forget(here.forget) : perform(here.control);
    case 'teach': return move({ screen: 'home', teach: true });
    case 'forget': return move({ screen: 'confirm', question: 'confirmForget', vars: { name: phrases.find((p) => p.id === item.phrase)?.name }, forget: item.phrase });
    case 'record': return learnPhrase(here.param, here.name);
    case 'listen': return listen();
    case 'again': stack = stack.slice(0, -1); return listen();
    case 'stopMic': return mic?.abort();
  }
}

function move(next) { stack.push(next); draw({ moved: true }); }
function back() {
  mic?.abort();
  if (stack.length > 1) stack.pop();
  draw({ moved: true });
}

function change(key, value) {
  settings[key] = value;
  store('settings', settings);
  const modeChanged = key === 'mode';
  if (key === 'lang') loadNames();
  status = '';
  $('status').textContent = '';
  draw({ moved: modeChanged });
  if (key === 'paceMs') scan(false, true);
  if (key === 'speak' && !value) window.speechSynthesis?.cancel();
}

// ---------- Doing things ----------
const nameOf = (c) => devices.find((d) => d.entity_id === c.entityId)?.name ?? c.entityId;

function ask(c) {
  if (!c) return tell('resultRefused', { name: '' });
  if (!c.confirm) return perform(c);
  const d = devices.find((x) => x.entity_id === c.entityId);
  // Keep the exact action that was asked about, so "yes" can never do something else if the state changes meanwhile.
  move({ screen: 'confirm', question: c.confirm, vars: { name: nameOf(c) }, note: d?.noteKey ? { key: d.noteKey } : null, control: c });
}

async function perform(c) {
  if (busy.has(c.entityId)) return;
  busy.add(c.entityId);
  const name = nameOf(c);
  tell('working', { name }, false);
  const { result, error } = await run(home, c);
  busy.delete(c.entityId);
  await refresh();
  report(result, error, name, c);
}

function report(result, error, name, c) {
  const actionName = t(`do_${c.action}`);
  if (result === 'done') {
    const d = devices.find((x) => x.entity_id === c.entityId);
    tell('resultDone', { name, state: c.action === 'mute' ? actionName : show(stateText(d, online)) });
  } else if (result === 'sent') tell('resultSent', { name, action: actionName });
  else if (result === 'unsure') tell('resultUnsure', { name });
  else tell({ auth: 'resultAuth', network: 'resultNetwork' }[error?.kind] ?? 'resultRefused', { name });
}

async function doAllOff() {
  const list = allLightsOff(devices) ?? [];
  tell('working', { name: t('allLightsOff') }, false);
  const results = await Promise.all(list.map(async (c) => ({ c, name: nameOf(c), ...(await run(home, c)) })));
  await refresh();
  const bad = results.find((r) => r.result === 'failed') ?? results.find((r) => r.result === 'unsure');
  if (bad) report(bad.result, bad.error, bad.name, bad.c);
  else tell('resultDone', { name: t('lights'), state: t('allOff') });
}

// ---------- The home ----------
const loadNames = () => { devices = devices.map((d) => (d.nameKey ? { ...d, name: t(d.nameKey) } : d)); };

async function refresh() {
  const asked = home;
  try {
    const list = await asked.states();
    if (asked !== home) return;
    devices = list;
    loadNames();
    online = true;
  } catch {
    if (asked !== home) return;
    online = false;
    // Keep the buttons in place even if the first look at the home failed.
    if (!devices.length && config) devices = config.devices.map((d) => ({ entity_id: d.id, group: d.group, name: d.name, state: 'unknown', attributes: {} }));
  }
  draw();
}

function useHome(next) {
  config = next;
  store('home', next);
  home = next ? new HomeAssistant(next) : new DemoHome();
  devices = [];
  stack = [HOME];
  refresh().then(() => { draw({ moved: true }); tell(next ? 'setupSaved' : 'practice'); });
}

async function poll() {
  if (!document.hidden && !busy.size) await refresh();
  setTimeout(poll, POLL_MS);
}

// ---------- Personal voice ----------
function beep() {
  const ctx = new AudioContext();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  g.gain.value = 0.08;
  o.frequency.value = 660;
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.12);
  o.onended = () => ctx.close();
}

/** Listen once. Returns the recording, or null after telling the person why there is none. */
async function hear() {
  if (mic) return null;
  if (!micAvailable()) { tell('noMic'); return null; }
  window.speechSynthesis?.cancel();
  const mine = new AbortController();
  mic = mine;
  const here = at();
  try {
    const clip = await record({
      signal: mine.signal,
      onReady: () => { beep(); draw({ moved: true }); },
      onLevel: (v) => $('level')?.style.setProperty('--level', v),
    });
    mic = null;
    if (at() !== here) return null; // They went back while it was listening.
    if (!clip.spoke) { tell('heardNothing'); return null; }
    return clip;
  } catch {
    mic = null;
    tell('noMic');
    return null;
  } finally {
    draw({ moved: at() === here });
  }
}

function startTeaching(controlId) {
  const c = findControl(controlId, devices);
  const d = devices.find((x) => x.entity_id === c.entityId);
  const name = ['toggle', 'run'].includes(c.action) ? d.name : `${d.name}: ${t(`do_${c.action}`)}`;
  stack = [HOME, { screen: 'menu' }, { screen: 'phrases' }];
  move({ screen: 'record', param: controlId, name });
}

async function learnPhrase(id, name) {
  const before = recogniser.examples(id);
  const clip = await hear();
  if (!clip) return;
  if (!recogniser.addExample(id, clip.samples, clip.rate)) return tell('heardNothing');
  if (!phrases.some((p) => p.id === id)) phrases = [...phrases, { id, name }];
  store('phrases', phrases);
  store('voice', recogniser.toJSON());
  if (before + 1 >= EXAMPLES_NEEDED) {
    stack.pop();
    draw({ moved: true });
    tell('phraseReady', { name: phrases.find((p) => p.id === id).name });
  } else {
    draw({ moved: true });
    tell('recorded');
  }
}

function forget(id) {
  recogniser.removePhrase(id);
  phrases = phrases.filter((p) => p.id !== id);
  store('phrases', phrases);
  store('voice', recogniser.toJSON());
  if (at().screen === 'phrase') stack.pop();
  draw({ moved: true });
  tell('phraseForgotten');
}

async function listen() {
  if (at().screen !== 'listen') stack.push({ screen: 'listen' });
  draw({ moved: true });
  if (!phrases.length) return;
  const clip = await hear();
  if (!clip) return;
  const answer = decide(recogniser.recognise(clip.samples, clip.rate));
  if (answer.kind === 'none') return tell('heardNothing');
  if (answer.kind === 'run') return ask(findControl(answer.id, devices));
  guesses = answer.ids;
  move({ screen: 'guess' });
  if (settings.speak) speak(t('didYouMean'));
}

// ---------- Touch, mouse, keyboard, switches ----------
function pressKey(key) {
  if (key === 'talk') return listen();
  press(screen.items.find((i) => i.key === key));
}

let held = null;
let holdDone = false;
document.addEventListener('pointerdown', (e) => {
  holdDone = false;
  if (!e.target.closest('[data-hold]')) return;
  held = setTimeout(() => { holdDone = true; change('mode', 'touch'); }, 3000);
});
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => clearTimeout(held));

document.addEventListener('click', (e) => {
  const inForm = e.target.closest('#setup');
  if (inForm) return;
  if (holdDone) { holdDone = false; return; }
  if (scanning()) { e.preventDefault(); return switchPress(); } // A touch anywhere is a switch press.
  const b = e.target.closest('[data-key]');
  if (!b || !accept(performance.now())) return;
  if (settings.mode === 'dwell') dwell.block(b.getBoundingClientRect());
  pressKey(b.dataset.key);
});
document.addEventListener('contextmenu', (e) => { if (!e.target.closest('#setup')) e.preventDefault(); }); // Long presses must not open a menu.

document.addEventListener('keydown', (e) => {
  if (e.target.closest('#setup')) return;
  if (e.key === 'Escape') return scanning() ? change('mode', 'touch') : back();
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const isPress = e.key === 'Enter' || e.key === ' ';
  if (e.repeat && (isPress || scanning())) return e.preventDefault(); // A held switch counts once.
  if (!scanning()) return;
  if (isPress) { e.preventDefault(); switchPress(); return; }
  const forward = ['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key) && !e.shiftKey;
  const backward = ['ArrowLeft', 'ArrowUp'].includes(e.key) || (e.key === 'Tab' && e.shiftKey);
  if (!forward && !backward) return;
  e.preventDefault();
  if (settings.mode === 'two') { if (accept(performance.now())) scanner.next(forward ? 1 : -1); }
});
document.addEventListener('keyup', (e) => { if (scanning() && e.key === ' ' && !e.target.closest('#setup')) e.preventDefault(); });

// ---------- Dwell ----------
let dwelling = null;
function showDwell() {
  document.querySelectorAll('.dwelling').forEach((n) => n.classList.remove('dwelling'));
  const n = dwelling && byKey(dwelling.key);
  if (!n) return;
  n.style.setProperty('--dwell', `${dwelling.ms}ms`);
  n.style.setProperty('--dwelt', `${dwelling.since - performance.now()}ms`);
  n.classList.add('dwelling');
}
const dwell = new Dwell({
  onStart(key, ms) { dwelling = { key, ms, since: performance.now() }; showDwell(); },
  onCancel() { dwelling = null; showDwell(); },
  onFire(key) { dwelling = null; showDwell(); pressKey(key); },
});
document.addEventListener('pointermove', (e) => {
  if (settings.mode !== 'dwell' || e.pointerType === 'touch') return;
  const b = e.target.closest?.('[data-key]');
  dwell.move({ x: e.clientX, y: e.clientY }, b ? { key: b.dataset.key, rect: b.getBoundingClientRect() } : null, settings.paceMs);
});
document.documentElement.addEventListener('pointerleave', () => dwell.cancel());

// ---------- Start ----------
async function stayAwake() {
  try { await navigator.wakeLock?.request('screen'); } catch { /* Not allowed on this device. */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { stayAwake(); refresh(); } });
stayAwake();
await refresh();
draw({ moved: true });
setTimeout(poll, POLL_MS);
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

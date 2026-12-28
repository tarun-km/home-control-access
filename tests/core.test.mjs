import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KEYS, LANGUAGES, hasText, text } from '../app/strings.js';
import { Dwell, Scanner, pressFilter } from '../app/js/core/access.js';
import { GROUPS, allLightsOff, controlsFor, findControl, isOn, run } from '../app/js/core/home.js';
import { MAX_CHOICES, buildScreen, paginate } from '../app/js/core/screens.js';
import { PhraseRecognizer, decide } from '../app/js/core/voice.js';
import { DemoHome } from '../app/js/home/demo.js';
import { HomeAssistant, cleanAddress } from '../app/js/home/homeassistant.js';
import { KEY, mockHomeAssistant } from '../scripts/mock-ha.mjs';

const dev = (entity_id, state, attributes = {}, group = undefined) => ({ entity_id, state, attributes, group, name: entity_id });
const act = (d, a) => controlsFor(d).find((c) => c.action === a);
const now = { wait: async () => {}, timeoutMs: 800, everyMs: 400 };

/** Timers that only move when told to. */
function fakeTimers() {
  let t = 0; let id = 0; const jobs = new Map();
  return {
    set: (fn, ms) => { jobs.set(++id, { fn, at: t + ms }); return id; },
    clear: (x) => jobs.delete(x),
    pass(ms) {
      const end = t + ms;
      for (;;) {
        const next = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        t = next[1].at; jobs.delete(next[0]); next[1].fn();
      }
      t = end;
    },
  };
}

// ---------- Safety ----------
test('anything that can open a door asks first; locking does not', () => {
  assert.equal(act(dev('lock.a', 'locked'), 'unlock').confirm, 'confirmUnlock');
  assert.equal(act(dev('lock.a', 'unlocked'), 'lock').confirm, null);
  assert.ok(act(dev('cover.gate', 'closed'), 'open').confirm);
  assert.ok(act(dev('cover.gate', 'open'), 'close').confirm);
  assert.ok(act(dev('switch.gate', 'off', {}, 'door'), 'toggle').confirm);
  assert.equal(act(dev('switch.lamp', 'off', {}, 'lights'), 'toggle').confirm, null);
});

test('routines always ask first', () => {
  for (const id of ['script.x', 'scene.x']) assert.ok(act(dev(id, 'off'), 'run').confirm);
});

test('"No" comes before "Yes"', () => {
  const s = buildScreen({ screen: 'confirm', question: 'confirmUnlock', vars: {} }, { devices: [], online: true, settings: {}, phrases: [] });
  assert.deepEqual(s.items.map((i) => i.key), ['no', 'yes']);
});

// ---------- Honest results ----------
test('done only when the device reports the change', async () => {
  const home = new DemoHome();
  assert.deepEqual(await run(home, act((await home.states())[1], 'toggle'), now), { result: 'done' });
  assert.equal(home.list[1].state, 'on');
});
test('infrared is "sent", never "done"', async () => {
  const home = new DemoHome();
  const remote = (await home.states()).find((s) => s.entity_id === 'remote.ir_blaster');
  assert.equal((await run(home, act(remote, 'power'), now)).result, 'sent');
});
test('a device that does not change is "unsure"; an error is "failed"', async () => {
  const c = act(dev('light.a', 'off'), 'toggle');
  assert.equal((await run({ call: async () => {}, states: async () => [dev('light.a', 'off')] }, c, now)).result, 'unsure');
  assert.equal((await run({ call: async () => { throw new Error('x'); } }, c, now)).result, 'failed');
});
test('an unavailable device is never shown as on', () => assert.equal(isOn(dev('light.a', 'unavailable')), false));

// ---------- Controls ----------
test('fan speed follows the fan\'s own steps and stops at its limits', () => {
  const fan = (p) => dev('fan.a', 'on', { percentage: p, percentage_step: 25, supported_features: 1 });
  assert.equal(act(fan(50), 'faster').data.percentage, 75);
  assert.equal(act(fan(100), 'faster').data.percentage, 100);
  assert.equal(act(fan(25), 'slower').data.percentage, 25);
  assert.equal(act(dev('fan.b', 'on', {}), 'faster'), undefined);
});
test('all lights off leaves lights that are already off alone', () => {
  const list = [dev('light.a', 'on', {}, 'lights'), dev('light.b', 'off', {}, 'lights'), dev('fan.a', 'on', {}, 'cooling')];
  assert.deepEqual(allLightsOff(list).map((c) => c.entityId), ['light.a']);
  assert.equal(allLightsOff(list.slice(1)), null);
});
test('good night turns off lights and locks the door', async () => {
  const home = new DemoHome();
  home.list.find((d) => d.entity_id === 'lock.front_door').state = 'unlocked';
  await run(home, findControl('script.good_night#run', await home.states()), now);
  assert.ok(home.list.filter((d) => d.group === 'lights').every((d) => d.state === 'off'));
  assert.equal(home.list.find((d) => d.entity_id === 'lock.front_door').state, 'locked');
});

// ---------- Screens ----------
const settings = { mode: 'touch', paceMs: 1500, filterMs: 0, theme: 'light', text: 1, lang: 'en' };
test('no screen has more than six choices, and none is a dead end', () => {
  const many = GROUPS.flatMap((g) => Array.from({ length: 13 }, (_, i) => dev({ lights: `light.l${i}`, cooling: `fan.f${i}`, tv: `remote.r${i}`, door: `lock.k${i}`, routines: `script.s${i}` }[g], 'on', {}, g)));
  const phrases = many.slice(0, 9).map((d) => ({ id: `${d.entity_id}#toggle`, name: d.name }));
  const names = ['home', 'menu', 'settings', 'press', 'timing', 'look', 'sound', 'language', 'phrases', 'record', 'listen', 'guess'];
  const places = [...names.map((screen) => ({ screen })), ...GROUPS.map((param) => ({ screen: 'group', param })), { screen: 'device', param: 'remote.r1' }];
  for (const devices of [many, []]) {
    for (const at of places) {
      for (const page of [0, 1, 2]) {
        const s = buildScreen({ ...at, page }, { devices, online: true, settings, phrases, guesses: phrases.slice(0, 3).map((p) => p.id), recorded: 0 });
        assert.ok(s.items.length <= MAX_CHOICES, `${at.screen} ${at.param ?? ''}: ${s.items.length}`);
        assert.ok(at.screen === 'home' || s.items.at(-1).key === 'back', at.screen);
        assert.equal(new Set(s.items.map((i) => i.key)).size, s.items.length, `${at.screen}: repeated key`);
      }
    }
  }
});
test('paging reaches every item and wraps round', () => {
  const items = Array.from({ length: 11 }, (_, i) => ({ key: i }));
  const seen = new Set([0, 1, 2].flatMap((p) => paginate(items, p, { key: 'more' }, [{ key: 'back' }]).map((i) => i.key)));
  assert.equal(seen.size, 13);
  assert.deepEqual(paginate(items, 3, {}, [])[0], paginate(items, 0, {}, [])[0]);
});
test('when the home is not answering, states are "not known"', async () => {
  const devices = (await new DemoHome().states()).map((d) => ({ ...d, name: 'x' }));
  const s = buildScreen({ screen: 'group', param: 'lights' }, { devices, online: false, settings, phrases: [] });
  assert.equal(s.items[0].state.key, 'stateUnknown');
  assert.equal(s.items[0].lit, false);
});

// ---------- Access methods ----------
test('scanning moves on time, gives the first choice longer, rests, and wakes without pressing', () => {
  const timers = fakeTimers(); const seen = []; let rested = 0;
  const s = new Scanner({ onMove: (i) => seen.push(i), onRest: () => { rested++; }, timers });
  s.start({ count: 3, auto: true, paceMs: 1000, maxRounds: 2 });
  timers.pass(1400); assert.deepEqual(seen, [0]);
  timers.pass(100); assert.deepEqual(seen, [0, 1]);
  assert.equal(s.press(), 1);
  timers.pass(20000);
  assert.equal(rested, 1);
  assert.equal(s.press(), null, 'the waking press must not choose anything');
  assert.equal(s.press(), 0);
});
test('two switches: nothing moves by itself', () => {
  const timers = fakeTimers(); const seen = [];
  const s = new Scanner({ onMove: (i) => seen.push(i), onRest() {}, timers });
  s.start({ count: 3, auto: false, paceMs: 1000 });
  timers.pass(60000); s.next(); s.next(); s.next(); s.next(-1);
  assert.deepEqual(seen, [0, 1, 2, 0, 2]);
});
test('repeated presses are ignored for the chosen time', () => {
  const ok = pressFilter(() => 600);
  assert.deepEqual([0, 200, 599, 600, 900].map(ok), [true, false, false, true, false]);
});
test('dwell presses once and not again until the pointer leaves that place', () => {
  const timers = fakeTimers(); const fired = [];
  const d = new Dwell({ onStart() {}, onCancel() {}, onFire: (k) => fired.push(k), timers });
  const A = { key: 'a', rect: { left: 0, top: 0, right: 100, bottom: 100 } };
  const B = { ...A, key: 'b' }; // A new screen has put another button in the same place.
  d.move({ x: 50, y: 50 }, A, 1000); timers.pass(900); assert.deepEqual(fired, []);
  timers.pass(100); assert.deepEqual(fired, ['a']);
  d.move({ x: 55, y: 50 }, B, 1000); timers.pass(5000); assert.deepEqual(fired, ['a']);
  d.move({ x: 150, y: 50 }, null, 1000); d.move({ x: 50, y: 50 }, B, 1000); timers.pass(1000);
  assert.deepEqual(fired, ['a', 'b']);
});

// ---------- Personal voice (made-up sounds, not real speech) ----------
function sound(notes, { stretch = 1, noise = 0.002, seed = 1 } = {}) {
  const rate = 16000; const out = []; let r = seed;
  const rand = () => { r = (r * 16807) % 2147483647; return r / 2147483647 - 0.5; };
  const quiet = () => { for (let i = 0; i < 3200; i++) out.push(rand() * noise); };
  quiet();
  for (const f of notes) for (let i = 0; i < 3200 * stretch; i++) out.push(0.3 * Math.sin((2 * Math.PI * f * i) / rate) + 0.12 * Math.sin((6 * Math.PI * f * i) / rate) + rand() * noise);
  quiet();
  return Float32Array.from(out);
}
test('taught sounds are told apart, also when said slower, and survive saving', () => {
  const r = new PhraseRecognizer();
  for (const [i, stretch] of [1, 1.15, 0.9].entries()) {
    r.addExample('light', sound([300, 900, 500], { stretch, seed: i + 2 }), 16000);
    r.addExample('fan', sound([1200, 400], { stretch, seed: i + 9 }), 16000);
  }
  const again = PhraseRecognizer.fromJSON(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(decide(again.recognise(sound([300, 900, 500], { stretch: 1.05, seed: 77 }), 16000)), { kind: 'run', id: 'light' });
  assert.equal(again.recognise(sound([1200, 400], { stretch: 1.4, seed: 5 }), 16000).ranked[0].phraseId, 'fan');
});
test('an unclear match is asked about, never run', () => {
  const ranked = ['a', 'b', 'c', 'd'].map((phraseId) => ({ phraseId }));
  assert.deepEqual(decide({ phraseId: 'a', confidence: 0.1, ranked }), { kind: 'ask', ids: ['a', 'b', 'c'] });
  assert.equal(decide({ phraseId: null, confidence: 1, ranked }).kind, 'ask');
  assert.equal(decide({ phraseId: 'a', confidence: 1, ranked: ranked.slice(0, 1) }).kind, 'ask', 'one phrase cannot be clear');
  assert.equal(decide({ phraseId: null, confidence: 0, ranked: [] }).kind, 'none');
});

// ---------- Home Assistant ----------
test('addresses are tidied', () => {
  assert.equal(cleanAddress(' 192.168.1.10:8123/lovelace '), 'http://192.168.1.10:8123');
  assert.equal(cleanAddress('https://ha.local/'), 'https://ha.local');
  assert.equal(cleanAddress(''), '');
  assert.equal(cleanAddress('http://'), '');
});
test('Home Assistant: read, act, teach, and explain failures', async (t) => {
  const mock = await mockHomeAssistant(0);
  t.after(() => { mock.server.closeAllConnections(); mock.server.close(); });
  const devices = [{ id: 'light.bedroom', group: 'lights' }, { id: 'light.stuck', group: 'lights' }, { id: 'light.gone', group: 'lights', name: 'Gone' }];
  const ha = new HomeAssistant({ url: mock.url, token: KEY, devices });
  const list = await ha.states();
  assert.deepEqual(list.map((d) => [d.name, d.state]), [['Bedroom', 'off'], ['Stuck light', 'off'], ['Gone', 'unavailable']]);
  assert.equal((await run(ha, controlsFor(list[0])[0], now)).result, 'done');
  assert.equal((await run(ha, controlsFor(list[1])[0], now)).result, 'unsure');
  await ha.learn('remote.ir_blaster', 'power');
  assert.deepEqual(mock.learned, [{ entity_id: 'remote.ir_blaster', device: 'tv', command: 'power' }]);
  await assert.rejects(ha.call('light', 'explode', { entity_id: 'light.bedroom' }), { kind: 'refused' });
  await assert.rejects(new HomeAssistant({ url: mock.url, token: 'wrong' }).all(), { kind: 'auth' });
  mock.down = true;
  assert.equal((await run(ha, controlsFor(list[0])[0], now)).error.kind, 'network');
});

// ---------- Strings ----------
test('every text exists in every language, with the same blanks', () => {
  const blanks = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
  const raw = Object.fromEntries(['name', 'n', 'total', 'state', 'action'].map((k) => [k, `{${k}}`]));
  for (const lang of Object.keys(LANGUAGES)) {
    for (const key of KEYS) {
      assert.ok(hasText(key, lang), `${lang}: ${key}`);
      assert.equal(blanks(text(lang, key, raw)), blanks(text('en', key, raw)), `${lang}: ${key}`);
    }
  }
});

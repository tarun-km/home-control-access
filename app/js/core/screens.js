// Which buttons each screen shows. Returns plain data; ui/view.js draws it.
// Rule for every screen: never more than MAX_CHOICES buttons, and Back is always last.

import { GROUPS, allLightsOff, controlsFor, domainOf, isKnown, isOn } from './home.js';

export const MAX_CHOICES = 6;
export const PACE = { min: 600, max: 6000, step: 300 };
const GROUP_ICON = { lights: 'light', cooling: 'fan', tv: 'tv', door: 'door', routines: 'routine' };

/** Fit any number of choices: one page if they fit, otherwise pages with a "More" button that wraps round. */
export function paginate(items, page, more, last) {
  const room = MAX_CHOICES - last.length;
  if (items.length <= room) return [...items, ...last];
  const size = room - 1;
  const pages = Math.ceil(items.length / size);
  const p = page % pages;
  return [...items.slice(p * size, (p + 1) * size), { ...more, state: { key: 'pageOf', vars: { n: p + 1, total: pages } } }, ...last];
}

export function stateText(d, online = true) {
  if (!online || !isKnown(d)) return domainOf(d.entity_id) === 'remote' && online ? null : { key: 'stateUnknown' };
  const a = d.attributes;
  switch (domainOf(d.entity_id)) {
    case 'lock': return { key: { locked: 'locked', unlocked: 'unlocked', open: 'unlocked' }[d.state] ?? 'stateMoving' };
    case 'cover': return { key: { closed: 'closed', open: 'open' }[d.state] ?? 'stateMoving' };
    case 'fan':
      return isOn(d) && a.percentage ? { key: 'onPercent', vars: { n: Math.round(a.percentage) } } : { key: isOn(d) ? 'on' : 'off' };
    case 'climate':
      return isOn(d) && a.temperature ? { key: 'onDegrees', vars: { n: a.temperature } } : { key: isOn(d) ? 'on' : 'off' };
    case 'remote': case 'scene': case 'script': return null;
    default: return { key: isOn(d) ? 'on' : 'off' };
  }
}

function groupSummary(group, devices, online) {
  const list = devices.filter((d) => d.group === group);
  if (!list.length) return { key: 'notSetUp' };
  if (group === 'routines' || list.every((d) => domainOf(d.entity_id) === 'remote')) return null;
  if (!online) return { key: 'stateUnknown' };
  if (list.length === 1) return stateText(list[0], online);
  const on = list.filter(isOn).length;
  if (group === 'door') return list.some((d) => !isKnown(d)) ? { key: 'stateUnknown' } : { key: on ? 'someOpen' : 'allLocked' };
  return on ? { key: 'countOn', vars: { n: on } } : { key: 'allOff' };
}

const go = (screen, label, icon, extra = {}) => ({ key: `go:${screen}:${extra.param ?? ''}`, act: 'go', screen, label: { key: label }, icon, ...extra });
const BACK = { key: 'back', act: 'back', label: { key: 'back' }, icon: 'back' };
const MORE = { key: 'more', act: 'page', label: { key: 'more' }, icon: 'more' };
const choice = (set, value, label, icon, current, state = null) => ({
  key: `set:${set}:${value}`, act: 'set', set, value, label: { key: label }, icon, chosen: current, state: state ?? (current ? { key: 'chosen' } : null),
});

const SWITCHABLE = ['light', 'switch'];

function deviceTile(d, online) {
  const [first] = controlsFor(d);
  return { key: first.id, act: 'control', control: first.id, label: { text: d.name }, icon: first.icon, lit: online && isOn(d), state: stateText(d, online) };
}

function deviceControls(d, online) {
  return controlsFor(d).map((c) => ({
    key: c.id,
    act: 'control',
    control: c.id,
    label: { key: c.action === 'toggle' ? (isOn(d) ? 'turnOff' : 'turnOn') : `do_${c.action}` },
    icon: c.icon,
    lit: online && ['toggle', 'power'].includes(c.action) && isOn(d),
    state: ['toggle', 'power', 'faster', 'cooler'].includes(c.action) ? stateText(d, online) : null,
  }));
}

/**
 * @param {{screen:string, param?:string, page?:number}} at
 * @param {{devices:object[], online:boolean, settings:object, phrases:object[], teach:boolean, guesses:string[], recorded:number, listening:boolean}} ctx
 */
export function buildScreen(at, ctx) {
  const { devices, online, settings: s } = ctx;
  const page = at.page ?? 0;
  const paged = (items, title, extra = {}) => ({ title, items: paginate(items, page, MORE, [BACK]), ...extra });
  const say = (key, vars) => ({ key, vars });

  switch (at.screen) {
    case 'home': {
      const items = GROUPS.map((g) => go('group', g, GROUP_ICON[g], {
        param: g, state: groupSummary(g, devices, online), lit: online && ['lights', 'cooling'].includes(g) && devices.some((d) => d.group === g && isOn(d)),
      }));
      return { title: say(ctx.teach ? 'choosePhraseTarget' : 'home'), items: [...items, ctx.teach ? BACK : go('menu', 'menu', 'menu')], summary: !ctx.teach };
    }
    case 'group': {
      const list = devices.filter((d) => d.group === at.param);
      const title = say(at.param);
      if (!list.length) return { title, note: say('groupEmpty'), items: [go('setup', 'connectHome', 'plug'), BACK] };
      if (at.param === 'lights') {
        const items = list.map((d) => (SWITCHABLE.includes(domainOf(d.entity_id)) ? deviceTile(d, online) : go('device', '', 'plug', { param: d.entity_id, label: { text: d.name } })));
        if (!ctx.teach && list.length > 1 && allLightsOff(devices)) items.push({ key: 'allOff', act: 'allOff', label: { key: 'allLightsOff' }, icon: 'moon' });
        return paged(items, title);
      }
      if (at.param === 'routines') return paged(list.map((d) => deviceTile(d, online)), title);
      if (list.length === 1) return paged(deviceControls(list[0], online), { text: list[0].name });
      return paged(list.map((d) => go('device', '', controlsFor(d)[0].icon, { param: d.entity_id, label: { text: d.name }, state: stateText(d, online), lit: online && at.param !== 'door' && isOn(d) })), title);
    }
    case 'device': {
      const d = devices.find((x) => x.entity_id === at.param);
      return d ? paged(deviceControls(d, online), { text: d.name }) : { title: say('groupEmpty'), items: [BACK] };
    }
    case 'confirm':
      return {
        title: say(at.question, at.vars),
        note: at.note ?? null,
        items: [
          { key: 'no', act: 'back', label: { key: 'no' }, icon: 'close' },
          { key: 'yes', act: 'yes', label: { key: 'yes' }, icon: 'check' },
        ],
      };
    case 'menu':
      return { title: say('menu'), items: [go('listen', 'speakToHome', 'mic'), go('phrases', 'myPhrases', 'voice'), go('settings', 'settings', 'settings'), go('setup', 'connectHome', 'plug'), BACK] };
    case 'settings':
      return { title: say('settings'), items: [go('press', 'howIPress', 'switch'), go('timing', 'timing', 'clock'), go('look', 'look', 'eye'), go('sound', 'sound', 'volumeUp'), go('language', 'language', 'language'), BACK] };
    case 'press':
      return {
        title: say('howIPress'),
        items: [
          choice('mode', 'touch', 'modeTouch', 'touch', s.mode === 'touch'),
          choice('mode', 'one', 'modeOne', 'switch', s.mode === 'one'),
          choice('mode', 'two', 'modeTwo', 'switch2', s.mode === 'two'),
          choice('mode', 'dwell', 'modeDwell', 'eye', s.mode === 'dwell'),
          BACK,
        ],
      };
    case 'timing': {
      const seconds = (ms) => ({ key: 'seconds', vars: { n: (ms / 1000).toFixed(1) } });
      const filters = [0, 300, 600, 1000];
      return {
        title: say('timing'),
        items: [
          choice('paceMs', Math.min(PACE.max, s.paceMs + PACE.step), 'slowerPace', 'plus', false, seconds(s.paceMs)),
          choice('paceMs', Math.max(PACE.min, s.paceMs - PACE.step), 'fasterPace', 'minus', false, seconds(s.paceMs)),
          choice('filterMs', filters[(filters.indexOf(s.filterMs) + 1) % filters.length], 'ignoreRepeats', 'switch', false, s.filterMs ? seconds(s.filterMs) : { key: 'off' }),
          BACK,
        ].map((i, n) => (i === BACK ? i : { ...i, key: `timing:${n}` })), // stable key, so a scan stays on "Slower"
      };
    }
    case 'look': {
      const sizes = [1, 1.25, 1.5];
      return {
        title: say('look'),
        items: [
          choice('theme', 'light', 'themeLight', 'sun', s.theme === 'light'),
          choice('theme', 'dark', 'themeDark', 'moon', s.theme === 'dark'),
          choice('theme', 'contrast', 'themeContrast', 'contrast', s.theme === 'contrast'),
          { ...choice('text', sizes[(sizes.indexOf(s.text) + 1) % sizes.length], 'textSize', 'text', false, { key: 'percent', vars: { n: s.text * 100 } }), key: 'text' },
          BACK,
        ],
      };
    }
    case 'sound':
      return {
        title: say('sound'),
        items: [
          { ...choice('speak', !s.speak, 'speakResults', 'volumeUp', s.speak, { key: s.speak ? 'on' : 'off' }), key: 'speak' },
          { ...choice('speakScan', !s.speakScan, 'speakScan', 'voice', s.speakScan, { key: s.speakScan ? 'on' : 'off' }), key: 'speakScan' },
          BACK,
        ],
      };
    case 'language':
      return {
        title: say('language'),
        items: [...[['en', 'English'], ['hi', 'हिन्दी'], ['ta', 'தமிழ்']].map(([v, text]) => ({ ...choice('lang', v, '', 'language', s.lang === v), label: { text, lang: v } })), BACK],
        note: say('draftNote'),
      };
    case 'phrases':
      return paged(
        [{ key: 'teach', act: 'teach', label: { key: 'teachPhrase' }, icon: 'plus' }, ...ctx.phrases.map((p) => go('phrase', '', 'voice', { param: p.id, label: { text: p.name } }))],
        say('myPhrases'), { note: say(ctx.phrases.length ? 'phrasesNote' : 'phrasesEmpty') },
      );
    case 'phrase': {
      const p = ctx.phrases.find((x) => x.id === at.param);
      return {
        title: p ? { text: p.name } : say('myPhrases'),
        items: p ? [go('record', 'recordAgain', 'mic', { param: p.id }), { key: 'forget', act: 'forget', phrase: p.id, label: { key: 'forgetPhrase' }, icon: 'close' }, BACK] : [BACK],
      };
    }
    case 'record':
      return {
        title: ctx.listening ? say('sayItNow') : ctx.recorded >= 3 ? say('recordAgain') : say('recordTitle', { n: ctx.recorded + 1 }),
        note: ctx.listening ? null : say('recordNote'),
        items: ctx.listening ? [{ key: 'stop', act: 'stopMic', label: { key: 'stop' }, icon: 'close' }] : [{ key: 'record', act: 'record', label: { key: 'record' }, icon: 'mic' }, BACK],
        meter: ctx.listening,
      };
    case 'listen':
      if (!ctx.phrases.length) return { title: say('speakToHome'), note: say('phrasesEmpty'), items: [{ key: 'teach', act: 'teach', label: { key: 'teachPhrase' }, icon: 'plus' }, BACK] };
      return {
        title: say(ctx.listening ? 'listening' : 'speakToHome'),
        note: ctx.listening ? null : say('listenNote'),
        items: ctx.listening ? [{ key: 'stop', act: 'stopMic', label: { key: 'stop' }, icon: 'close' }] : [{ key: 'listen', act: 'listen', label: { key: 'startSpeaking' }, icon: 'mic' }, BACK],
        meter: ctx.listening,
      };
    case 'guess':
      return {
        title: say('didYouMean'),
        items: [
          ...ctx.guesses.map((id) => ctx.phrases.find((p) => p.id === id)).filter(Boolean).map((p) => ({ key: `guess:${p.id}`, act: 'control', control: p.id, label: { text: p.name }, icon: 'voice' })),
          { key: 'again', act: 'again', label: { key: 'sayAgain' }, icon: 'mic' },
          BACK,
        ],
      };
    default:
      return { title: say('home'), items: [BACK] };
  }
}

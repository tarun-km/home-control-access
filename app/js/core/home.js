// What a home contains and what can be done with it. No browser code here.
//
// Devices are Home Assistant states: { entity_id, state, attributes }.
// The practice home uses the same shape, so both run through the same code.

export const GROUPS = ['lights', 'cooling', 'tv', 'door', 'routines'];

const DEFAULT_GROUP = {
  light: 'lights', switch: 'lights', fan: 'cooling', climate: 'cooling',
  media_player: 'tv', remote: 'tv', lock: 'door', cover: 'door', scene: 'routines', script: 'routines',
};

/** Names used when teaching infrared commands, in the order the TV screens show them. */
export const TV_COMMANDS = [
  'power', 'volume_up', 'volume_down', 'mute',
  'channel_up', 'channel_down', 'source', 'ok',
  'up', 'down', 'left', 'right',
];

export const domainOf = (id) => id.split('.')[0];
export const defaultGroup = (id) => DEFAULT_GROUP[domainOf(id)] ?? null;
export const isSupported = (id) => defaultGroup(id) !== null;
export const isKnown = (s) => !!s && !['unavailable', 'unknown', undefined, null].includes(s.state);
export const isOn = (s) => isKnown(s) && !['off', 'standby', 'closed', 'locked'].includes(s.state);

const FAN_SET_SPEED = 1;
const TV_ICONS = {
  power: 'power', volume_up: 'volumeUp', volume_down: 'volumeDown', mute: 'mute', channel_up: 'plus',
  channel_down: 'minus', source: 'source', ok: 'check', up: 'up', down: 'down', left: 'left', right: 'right',
};

function control(state, action, service, extra = {}) {
  const [domain, name] = service.split('.');
  return {
    id: `${state.entity_id}#${action}`,
    entityId: state.entity_id,
    action,
    domain,
    service: name,
    data: { entity_id: state.entity_id, ...extra.data },
    icon: extra.icon ?? 'power',
    // Text key of a yes/no question to ask first, or null when safe to do at once.
    confirm: extra.confirm ?? null,
    // Given the new state, did it work? null when the device cannot tell us.
    expect: extra.expect ?? null,
  };
}

function onOff(state, icon) {
  const on = isOn(state);
  // Anything the family files under "door" can let someone in, even a plain switch.
  const confirm = state.group === 'door' && !on ? 'confirmOpen' : null;
  const domain = domainOf(state.entity_id);
  return control(state, 'toggle', `${domain}.turn_${on ? 'off' : 'on'}`, {
    icon, confirm, expect: (s) => isKnown(s) && isOn(s) === !on,
  });
}

function fanControls(state) {
  const list = [onOff(state, 'fan')];
  const a = state.attributes;
  if ((a.supported_features ?? 0) & FAN_SET_SPEED) {
    const step = a.percentage_step || 33.34;
    const now = isOn(state) ? a.percentage ?? 0 : 0;
    const speed = (action, icon, target) => {
      const percentage = Math.round(Math.min(100, Math.max(step, target)));
      return control(state, action, 'fan.set_percentage', {
        icon,
        data: { percentage },
        expect: (s) => isOn(s) && Math.abs((s.attributes.percentage ?? 0) - percentage) <= step / 2,
      });
    };
    list.push(speed('faster', 'plus', now + step), speed('slower', 'minus', now - step));
  }
  return list;
}

function climateControls(state) {
  const list = [onOff(state, 'cool')];
  const { temperature, target_temp_step: step = 1, min_temp: min = 16, max_temp: max = 30 } = state.attributes;
  if (typeof temperature === 'number') {
    const set = (action, icon, target) => {
      const t = Math.min(max, Math.max(min, target));
      return control(state, action, 'climate.set_temperature', {
        icon, data: { temperature: t }, expect: (s) => s?.attributes.temperature === t,
      });
    };
    list.push(set('cooler', 'minus', temperature - step), set('warmer', 'plus', temperature + step));
  }
  return list;
}

function tvControls(state) {
  if (domainOf(state.entity_id) === 'remote') {
    // Infrared only sends. The TV never answers, so there is nothing to check.
    return TV_COMMANDS.map((command) => control(state, command, 'remote.send_command', {
      icon: TV_ICONS[command], data: { device: 'tv', command },
    }));
  }
  if (domainOf(state.entity_id) !== 'media_player') return [onOff(state, 'power')];
  const muted = !!state.attributes.is_volume_muted;
  return [
    { ...onOff(state, 'power'), id: `${state.entity_id}#power`, action: 'power' },
    control(state, 'volume_up', 'media_player.volume_up', { icon: 'volumeUp' }),
    control(state, 'volume_down', 'media_player.volume_down', { icon: 'volumeDown' }),
    control(state, 'mute', 'media_player.volume_mute', {
      icon: 'mute', data: { is_volume_muted: !muted }, expect: (s) => !!s?.attributes.is_volume_muted === !muted,
    }),
    control(state, 'channel_up', 'media_player.media_next_track', { icon: 'plus' }),
    control(state, 'channel_down', 'media_player.media_previous_track', { icon: 'minus' }),
  ];
}

/** Everything a person can do with one device. */
export function controlsFor(state) {
  const domain = domainOf(state.entity_id);
  switch (domain) {
    case 'fan': return fanControls(state);
    case 'climate': return climateControls(state);
    case 'remote':
    case 'media_player': return tvControls(state);
    case 'lock':
      return [
        control(state, 'lock', 'lock.lock', { icon: 'lock', expect: (s) => s?.state === 'locked' }),
        control(state, 'unlock', 'lock.unlock', {
          icon: 'unlock', confirm: 'confirmUnlock', expect: (s) => ['unlocked', 'open'].includes(s?.state),
        }),
      ];
    case 'cover':
      // A closing gate or shutter can hurt someone, so both directions ask first.
      return [
        control(state, 'close', 'cover.close_cover', { icon: 'lock', confirm: 'confirmClose', expect: (s) => s?.state === 'closed' }),
        control(state, 'open', 'cover.open_cover', { icon: 'unlock', confirm: 'confirmOpen', expect: (s) => s?.state === 'open' }),
      ];
    case 'scene':
    case 'script':
      // We cannot see what the family put inside a routine, so always ask.
      return [control(state, 'run', `${domain}.turn_on`, { icon: 'routine', confirm: 'confirmRoutine' })];
    case 'light': return [onOff(state, 'light')];
    case 'switch': return [onOff(state, state.group === 'cooling' ? 'fan' : state.group === 'door' ? 'door' : 'plug')];
    default: return [];
  }
}

export function findControl(id, devices) {
  const [entityId, action] = id.split('#');
  const device = devices.find((d) => d.entity_id === entityId);
  return (device && controlsFor(device).find((c) => c.action === action)) ?? null;
}

/** Turn off every lit light, in one step. Returns null when there is nothing to do. */
export function allLightsOff(devices) {
  const on = devices.filter((d) => d.group === 'lights' && isOn(d));
  return on.length ? on.map((d) => onOff(d, 'light')) : null;
}

/**
 * Do it, then look at the device to see if it happened.
 * @returns {Promise<{result:'done'|'sent'|'unsure'|'failed', error?:Error}>}
 *   done: the device reports the new state. sent: it cannot report back.
 *   unsure: the home accepted it but the device has not changed. failed: the home refused or did not answer.
 */
export async function run(home, c, { timeoutMs = 6000, everyMs = 400, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  try {
    await home.call(c.domain, c.service, c.data);
  } catch (error) {
    return { result: 'failed', error };
  }
  if (!c.expect) return { result: 'sent' };
  for (let waited = 0; ; waited += everyMs) {
    try {
      const states = await home.states();
      if (c.expect(states.find((s) => s.entity_id === c.entityId))) return { result: 'done' };
    } catch { /* keep trying until time is up */ }
    if (waited >= timeoutMs) return { result: 'unsure' };
    await wait(everyMs);
  }
}

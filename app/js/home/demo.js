// A practice home with made-up devices. Nothing here is connected to anything.

const seed = () => [
  { entity_id: 'light.living_room', state: 'on', group: 'lights', nameKey: 'demoLiving', attributes: {} },
  { entity_id: 'light.bedroom', state: 'off', group: 'lights', nameKey: 'demoBedroom', attributes: {} },
  { entity_id: 'switch.table_lamp', state: 'off', group: 'lights', nameKey: 'demoLamp', attributes: {} },
  { entity_id: 'fan.bedroom', state: 'on', group: 'cooling', nameKey: 'demoFan', attributes: { percentage: 40, percentage_step: 20, supported_features: 1 } },
  { entity_id: 'climate.bedroom', state: 'off', group: 'cooling', nameKey: 'demoAc', attributes: { temperature: 26, target_temp_step: 1, min_temp: 16, max_temp: 30 } },
  { entity_id: 'remote.ir_blaster', state: 'on', group: 'tv', nameKey: 'demoTv', attributes: {} },
  { entity_id: 'lock.front_door', state: 'locked', group: 'door', nameKey: 'demoDoor', attributes: {} },
  { entity_id: 'script.good_night', state: 'off', group: 'routines', nameKey: 'demoNight', noteKey: 'demoNightNote', attributes: {} },
  { entity_id: 'script.good_morning', state: 'off', group: 'routines', nameKey: 'demoMorning', noteKey: 'demoMorningNote', attributes: {} },
];

export class DemoHome {
  constructor() { this.kind = 'demo'; this.list = seed(); this.log = []; }

  async states() { return structuredClone(this.list); }

  async call(domain, service, data) {
    this.log.push({ domain, service, data });
    const d = this.list.find((x) => x.entity_id === data.entity_id);
    if (!d) throw new Error(`No such device: ${data.entity_id}`);
    if (domain === 'script') return this.#routine(d.entity_id);
    const set = (id, state, attributes) => { const x = this.list.find((y) => y.entity_id === id); x.state = state; Object.assign(x.attributes, attributes); };
    const on = domain === 'climate' ? 'cool' : 'on';
    switch (service) {
      case 'turn_on': set(d.entity_id, on, domain === 'fan' && !d.attributes.percentage ? { percentage: 40 } : {}); break;
      case 'turn_off': set(d.entity_id, 'off'); break;
      case 'set_percentage': set(d.entity_id, 'on', { percentage: data.percentage }); break;
      case 'set_temperature': set(d.entity_id, d.state, { temperature: data.temperature }); break;
      case 'lock': set(d.entity_id, 'locked'); break;
      case 'unlock': set(d.entity_id, 'unlocked'); break;
      case 'send_command': break; // Infrared: goes out, nothing comes back.
      default: throw new Error(`Practice home cannot do ${domain}.${service}`);
    }
  }

  async #routine(id) {
    const steps = id === 'script.good_night'
      ? [['light', 'turn_off', 'light.living_room'], ['light', 'turn_off', 'light.bedroom'], ['switch', 'turn_off', 'switch.table_lamp'], ['lock', 'lock', 'lock.front_door']]
      : [['light', 'turn_on', 'light.bedroom'], ['light', 'turn_on', 'light.living_room']];
    for (const [domain, service, entity_id] of steps) await this.call(domain, service, { entity_id });
  }
}

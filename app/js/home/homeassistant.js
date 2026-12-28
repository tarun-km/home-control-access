// Talks to Home Assistant on the local network through its REST API.
// https://contributors.home-assistant.io/core/internals/rest-api/

export class HomeError extends Error {
  /** @param {'auth'|'network'|'refused'} kind */
  constructor(kind, message) { super(message); this.kind = kind; }
}

export function cleanAddress(text) {
  let t = text.trim();
  if (!t) return '';
  if (!/^https?:\/\//i.test(t)) t = `http://${t}`;
  try { return new URL(t).origin; } catch { return ''; }
}

export class HomeAssistant {
  /** @param {{url:string, token:string, devices?:{id:string, group:string}[], fetch?:typeof fetch}} o */
  constructor({ url, token, devices = [], fetch: f = (...a) => fetch(...a) }) {
    Object.assign(this, { kind: 'ha', url: cleanAddress(url), token, devices, fetch: f });
  }

  async #request(path, body, timeoutMs = 8000) {
    let res;
    try {
      res = await this.fetch(`${this.url}${path}`, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${this.token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      throw new HomeError('network', e.message);
    }
    if (res.status === 401 || res.status === 403) throw new HomeError('auth', 'Access key refused');
    if (!res.ok) throw new HomeError('refused', `Home Assistant answered ${res.status}`);
    return res.json();
  }

  /** Every device in Home Assistant, for the setup screen. */
  all() { return this.#request('/api/states'); }

  /** Only the devices the family chose, each with its group. A device that has gone is shown as unavailable. */
  async states() {
    const byId = new Map((await this.all()).map((s) => [s.entity_id, s]));
    return this.devices.map(({ id, group, name }) => {
      const s = byId.get(id) ?? { entity_id: id, state: 'unavailable', attributes: {} };
      return { ...s, group, name: s.attributes.friendly_name ?? name ?? id };
    });
  }

  call(domain, service, data) { return this.#request(`/api/services/${domain}/${service}`, data); }

  /** Waits while someone presses the button on the real remote. */
  learn(entityId, command) {
    return this.#request('/api/services/remote/learn_command', { entity_id: entityId, device: 'tv', command }, 45000);
  }
}

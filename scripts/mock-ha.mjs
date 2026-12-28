// A pretend Home Assistant, for tests and for trying the setup screen without one.
// Usage: npm run mock-ha   then connect to http://localhost:8124 with the access key "practice-key".
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { DemoHome } from '../app/js/home/demo.js';
import { text } from '../app/strings.js';

export const KEY = 'practice-key';

export async function mockHomeAssistant(port = 8124) {
  const demo = new DemoHome();
  demo.list.push(
    { entity_id: 'light.stuck', state: 'off', attributes: { friendly_name: 'Stuck light' } }, // Accepts commands, never changes.
    { entity_id: 'switch.gate', state: 'off', attributes: { friendly_name: 'Gate buzzer' } },
    { entity_id: 'sensor.outside', state: '31', attributes: { friendly_name: 'Outside' } },
  );
  const learned = [];
  const mock = { demo, learned, down: false };
  mock.server = createServer(async (req, res) => {
    const send = (code, body) => res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type' }).end(JSON.stringify(body));
    if (mock.down) return req.socket.destroy();
    if (req.method === 'OPTIONS') return send(200, {});
    if (req.headers.authorization !== `Bearer ${KEY}`) return send(401, { message: 'Unauthorized' });
    if (req.url === '/api/states') {
      return send(200, (await demo.states()).map(({ entity_id, state, nameKey, attributes }) => ({ entity_id, state, attributes: { ...(nameKey ? { friendly_name: text('en', nameKey) } : {}), ...attributes } })));
    }
    const [, domain, service] = req.url.match(/^\/api\/services\/(\w+)\/(\w+)$/) ?? [];
    if (!domain || req.method !== 'POST') return send(404, {});
    let raw = '';
    for await (const part of req) raw += part;
    const data = JSON.parse(raw);
    if (service === 'learn_command') { learned.push(data); return send(200, []); }
    if (data.entity_id === 'light.stuck') return send(200, []);
    try { await demo.call(domain, service, data); return send(200, []); } catch (e) { return send(500, { message: e.message }); }
  });
  await new Promise((ok, fail) => mock.server.once('error', fail).listen(port, '127.0.0.1', ok));
  mock.url = `http://localhost:${mock.server.address().port}`;
  return mock;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await mockHomeAssistant();
  console.log(`Pretend Home Assistant: ${url}   access key: ${KEY}`);
}

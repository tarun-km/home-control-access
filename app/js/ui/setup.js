// The helper's screen: connect Home Assistant, choose devices, teach the TV remote.
// Built once when opened, so typing is never interrupted by updates from the home.

import { GROUPS, TV_COMMANDS, defaultGroup, domainOf, isSupported } from '../core/home.js';
import { HomeAssistant, cleanAddress } from '../home/homeassistant.js';

const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

/**
 * @param {HTMLElement} root
 * @param {{t:Function, config:object|null, save:(config:object)=>void, usePractice:()=>void}} api
 */
export function openSetup(root, { t, config, save, usePractice }) {
  // When Home Assistant itself serves this page (/local/...), its address is this page's address.
  const guess = config?.url ?? (location.pathname.startsWith('/local/') ? location.origin : '');
  const address = el('input', { id: 'ha-url', type: 'text', inputMode: 'url', autocomplete: 'off', spellcheck: false, value: guess });
  const token = el('input', { id: 'ha-token', type: 'password', autocomplete: 'off', value: config?.token ?? '' });
  const message = (id) => el('p', { id, className: 'message', role: 'status' });
  const findMsg = message('find-msg');
  const saveMsg = message('save-msg');
  const learnMsg = message('learn-msg');
  const find = el('button', { type: 'submit', className: 'primary', textContent: t('setupFind') });
  const later = el('div');

  const errorText = (e) => t({ auth: 'resultAuth', network: 'errNetwork' }[e.kind] ?? 'errRefused');

  const form = el('form', {}, el('h2', { textContent: t('setupStep1') }),
    el('label', { htmlFor: 'ha-url', textContent: t('setupAddress') }), address,
    el('label', { htmlFor: 'ha-token', textContent: t('setupToken') }), token,
    el('p', { textContent: t('setupTokenNote') }), find, findMsg);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    later.replaceChildren();
    const url = cleanAddress(address.value);
    if (!url) { findMsg.textContent = t('errAddress'); address.focus(); return; }
    find.disabled = true;
    findMsg.textContent = t('setupFinding');
    const ha = new HomeAssistant({ url, token: token.value.trim() });
    try {
      const found = (await ha.all()).filter((s) => isSupported(s.entity_id));
      findMsg.textContent = t('setupFound', { n: found.length });
      showDevices(ha, found);
    } catch (err) {
      findMsg.textContent = errorText(err);
    }
    find.disabled = false;
  });

  function showDevices(ha, found) {
    saveMsg.textContent = '';
    const nameOf = (s) => s.attributes.friendly_name ?? s.entity_id;
    // First time: suggest physical devices, but leave out routines and plain switches, which are often internal.
    const suggest = (id) => (config ? 'hide' : ['script', 'scene', 'switch'].includes(domainOf(id)) ? 'hide' : defaultGroup(id));
    const rows = found.sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map((s, i) => {
      const chosen = config?.devices.find((d) => d.id === s.entity_id)?.group ?? suggest(s.entity_id);
      const own = defaultGroup(s.entity_id);
      // Only plain switches can be anything. Everything else has one right place.
      const groups = domainOf(s.entity_id) === 'switch' ? GROUPS.filter((g) => g !== 'routines') : [own];
      const select = el('select', { id: `dev-${i}` }, ...['hide', ...groups].map((g) => el('option', { value: g, textContent: t(g === 'hide' ? 'setupHide' : g), selected: g === chosen })));
      return { s, select, row: el('div', { className: 'device' }, el('label', { htmlFor: `dev-${i}` }, nameOf(s), el('small', { textContent: s.entity_id })), select) };
    });
    const saveBtn = el('button', { type: 'button', className: 'primary', textContent: t('setupSave') });
    saveBtn.addEventListener('click', () => {
      const devices = rows.filter((r) => r.select.value !== 'hide').map((r) => ({ id: r.s.entity_id, group: r.select.value, name: nameOf(r.s) }));
      if (!devices.length) { saveMsg.textContent = t('setupPickOne'); return; }
      save({ url: ha.url, token: ha.token, devices });
    });
    const step2 = [el('h2', { textContent: t('setupStep2') }), el('p', { textContent: t('setupChooseNote') }), ...rows.map((r) => r.row), saveBtn, saveMsg];
    const remotes = found.filter((s) => domainOf(s.entity_id) === 'remote');
    later.replaceChildren(...step2, ...(remotes.length ? teachRemote(ha, remotes, nameOf) : []));
  }

  function teachRemote(ha, remotes, nameOf) {
    const which = el('select', { id: 'which-remote' }, ...remotes.map((r) => el('option', { value: r.entity_id, textContent: nameOf(r) })));
    const buttons = TV_COMMANDS.map((command) => {
      const name = t(`do_${command}`);
      const b = el('button', { type: 'button', textContent: t('setupLearn', { name }) });
      b.addEventListener('click', async () => {
        buttons.forEach((x) => { x.disabled = true; });
        learnMsg.textContent = t('setupLearning', { name });
        try {
          await ha.learn(which.value, command);
          learnMsg.textContent = t('setupLearned', { name });
        } catch (err) {
          learnMsg.textContent = errorText(err);
        }
        buttons.forEach((x) => { x.disabled = false; });
        b.focus();
      });
      return b;
    });
    learnMsg.textContent = '';
    return [el('h2', { textContent: t('setupStep3') }), el('label', { htmlFor: 'which-remote', textContent: t('tv') }), which, el('p', { textContent: t('setupTeachNote') }), learnMsg, el('div', { className: 'learn' }, ...buttons)];
  }

  const kids = [form, later];
  if (config) {
    const practice = el('button', { type: 'button', textContent: t('setupPractice') });
    practice.addEventListener('click', usePractice);
    kids.push(el('h2', { textContent: t('practice') }), el('p', { textContent: t('setupPracticeNote') }), practice);
  }
  root.replaceChildren(...kids);
}

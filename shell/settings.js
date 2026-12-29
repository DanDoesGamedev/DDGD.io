// The settings screen, built from data/settings.json. A new setting is a new row there plus its words in data/text.json.
import { load, save } from './store.js';
import { t, has } from './text.js';
import { el, isTouch } from './dom.js';
import { actions, askForKey, keysOf, resetKeys, stopAsking } from './input.js';
import { level, play, soundList } from './sound.js';
import { FILE, pack, unpack } from './backup.js';

let tabs = [], values = {}, tab = null, testing = false;
const listeners = [];
export function setupSettings(data) {
  tabs = data.tabs;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const row of tabs.flatMap(q => q.rows)) if ('default' in row) values[row.id] = row.default === 'motion' ? calm : row.default;
  Object.assign(values, load('settings', {}));
}
export const get = id => values[id];
export const onChange = fn => listeners.push(fn);
export function set(id, value) { values[id] = value; save('settings', values); listeners.forEach(fn => fn(id)); }

// run: what each action row does. inPlay: opened from the pause menu. seen: ids of what the player has watched.
export function drawSettings(box, { run, inPlay, seen }) {
  stopAsking();
  if (testing) return drawTest(box, { run, inPlay, seen });
  const redraw = () => drawSettings(box, { run, inPlay, seen });
  tab ??= tabs[0].id;
  const visible = row => (!row.on || (row.on === 'touch') === isTouch()) && (!row.needs || seen.includes(row.needs));
  const bar = el('div', { className: 'tabs' }, ...tabs.map(q => el('button', { type: 'button', 'aria-pressed': q.id === tab, onclick: () => { tab = q.id; redraw(); box.querySelector('[aria-pressed=true]').focus(); } }, t('tabs.' + q.id))));
  const rows = tabs.find(q => q.id === tab).rows.filter(visible).map(row => {
    const name = t('settings.' + row.id), control = draw[row.type](row, name, { run, redraw, inPlay, locked: row.locked_in_play && inPlay });
    return el('div', { className: 'row' }, control, ...(has(`settings.${row.id}_tip`) ? [el('small', {}, t(`settings.${row.id}_tip`))] : []));
  });
  box.replaceChildren(bar, ...rows);
}

// The sound test: every sound by name, with a button that plays it and a level of its own.
function drawTest(box, args) {
  const leave = () => { testing = false; drawSettings(box, args); box.querySelector('[data-sound-test]').focus(); };
  const levelRow = ([id, row]) => {
    const out = el('output', {}, Math.round(level(id) * 100) + '%');
    const input = el('input', { type: 'range', min: 0, max: 2, step: 0.05, 'aria-label': row.name, oninput: () => { set('fx', { ...values.fx, [id]: +input.value }); out.textContent = Math.round(input.value * 100) + '%'; } });
    input.value = level(id);
    return el('div', { className: 'fx' }, el('button', { type: 'button', 'aria-label': t('settings.play_sound', { name: row.name }), onclick: () => play(id) }, '▶'), el('span', {}, row.name), input, out);
  };
  box.replaceChildren(el('button', { type: 'button', onclick: leave }, t('settings.sound_test_back')), ...soundList().map(levelRow),
    el('button', { type: 'button', onclick: () => { set('fx', {}); drawTest(box, args); } }, t('settings.sound_test_reset')));
}
// Export and import. Import reloads the page, so it is for the title screen only.
function backupRow({ inPlay }) {
  const note = el('small', { role: 'status' });
  const picker = el('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async () => {
    const file = picker.files[0];
    if (!file) return;
    const got = unpack(await file.text().catch(() => ''), tabs.flatMap(q => q.rows), soundList().map(([id]) => id));
    if (!got) { note.textContent = t('settings.import_bad'); return; }
    Object.assign(values, got.values); save('settings', values); if (got.keys) save('keys', got.keys); location.reload();
  } });
  const out = () => {
    const a = el('a', { download: FILE, href: URL.createObjectURL(new Blob([pack(values, load('keys', {}))], { type: 'application/json' })) });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); note.textContent = t('settings.exported', { file: FILE });
  };
  return el('div', { className: 'choices' }, el('button', { type: 'button', onclick: out }, t('settings.export')),
    el('button', { type: 'button', disabled: inPlay, onclick: () => picker.click() }, t('settings.import')), picker, note);
}

const draw = {
  soundtest(row, name, { redraw }) {
    return el('button', { type: 'button', 'data-sound-test': '', onclick: () => { testing = true; redraw(); } }, name);
  },
  backup(row, name, { inPlay }) {
    return el('div', { role: 'group', 'aria-label': name }, el('span', {}, name), backupRow({ inPlay }));
  },
  range(row, name) {
    const { min = 0, max = 1, step = 0.05, unit } = row, shown = v => (unit ? v + unit : Math.round(v * 100) + '%');
    const out = el('output', {}, shown(values[row.id]));
    const input = el('input', { type: 'range', oninput: () => { set(row.id, +input.value); out.textContent = shown(+input.value); } });
    Object.assign(input, { min, max, step }).value = values[row.id]; // the limits first, or the value is clipped to 0-100
    return el('label', {}, el('span', {}, name), out, input);
  },
  toggle(row, name) {
    const input = el('input', { type: 'checkbox', checked: values[row.id], onchange: () => set(row.id, input.checked) });
    return el('label', { className: 'switch' }, el('span', {}, name), input);
  },
  choice(row, name, { redraw, locked }) {
    return el('div', { role: 'group', 'aria-label': name }, el('span', {}, name), el('div', { className: 'choices' }, ...row.options.map(o =>
      el('button', { type: 'button', disabled: !!locked, 'aria-pressed': values[row.id] === o, onclick: () => { set(row.id, o); redraw(); } }, t(`${row.id}.${o}`)))));
  },
  action(row, name, { run }) {
    const button = el('button', { type: 'button', onclick: () => { if (run[row.id]() === 'done') button.textContent = t('settings.done'); } }, name);
    return button;
  },
  keys(row, name, { redraw }) {
    return el('div', { className: 'keys' }, ...actions().map(a => {
      const button = el('button', { type: 'button', onclick: () => { redrawKeys(button); askForKey(a, redraw); } }, keysOf(a));
      return el('label', {}, el('span', {}, t('controls.' + a)), button);
    }), el('button', { type: 'button', onclick: () => { resetKeys(); redraw(); } }, t('settings.reset_keys')));
  },
};
function redrawKeys(button) { // only one key can be waiting at a time
  for (const b of button.closest('.keys').querySelectorAll('label button')) if (b.dataset.was) { b.textContent = b.dataset.was; delete b.dataset.was; }
  button.dataset.was = button.textContent; button.textContent = t('settings.press_key');
}

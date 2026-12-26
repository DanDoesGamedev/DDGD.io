// The settings screen, built from data/settings.json. A new setting is a new row there plus its words in data/text.json.
import { load, save } from './store.js';
import { t, has } from './text.js';
import { el, isTouch } from './dom.js';
import { actions, askForKey, keysOf, resetKeys, stopAsking } from './input.js';

let tabs = [], values = {}, tab = null;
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
  const redraw = () => drawSettings(box, { run, inPlay, seen });
  tab ??= tabs[0].id;
  const visible = row => (!row.on || (row.on === 'touch') === isTouch()) && (!row.needs || seen.includes(row.needs));
  const bar = el('div', { className: 'tabs' }, ...tabs.map(q => el('button', { type: 'button', 'aria-pressed': q.id === tab, onclick: () => { tab = q.id; redraw(); box.querySelector('[aria-pressed=true]').focus(); } }, t('tabs.' + q.id))));
  const rows = tabs.find(q => q.id === tab).rows.filter(visible).map(row => {
    const name = t('settings.' + row.id), control = draw[row.type](row, name, { run, redraw, locked: row.locked_in_play && inPlay });
    return el('div', { className: 'row' }, control, ...(has(`settings.${row.id}_tip`) ? [el('small', {}, t(`settings.${row.id}_tip`))] : []));
  });
  box.replaceChildren(bar, ...rows);
}

const draw = {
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

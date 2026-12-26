// Debug menu: a slider for every number in data/tunables.json, plus the game's own buttons. Only with Debug mode on, or ?debug in the address.
import { t } from './text.js';
import { el } from './dom.js';
import { get } from './settings.js';

export const debugOn = () => get('debug') || new URLSearchParams(location.search).has('debug');
export const speed = { value: 1 };
export function drawDebug(box, tunables, buttons, used) { // buttons: [[words, fn]]. used() marks the run, so it sets no score
  const slider = (name, value, max, change) => {
    const out = el('output', {}, String(value)), input = el('input', { type: 'range', oninput: () => { change(+input.value); out.textContent = input.value; used(); } });
    Object.assign(input, { min: 0, max, step: max / 100 }).value = value;
    return el('label', {}, el('span', {}, name), out, input);
  };
  const copy = el('button', { type: 'button', onclick: async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(tunables, null, 2)); copy.textContent = t('debug.copied'); } catch { copy.textContent = t('debug.copy_failed'); }
  } }, t('debug.copy'));
  box.replaceChildren(
    ...buttons.map(([words, fn]) => el('button', { type: 'button', onclick: () => { used(); fn(); } }, words)), copy,
    slider(t('debug.speed'), speed.value, 4, v => { speed.value = v; }),
    ...Object.entries(tunables).filter(([, v]) => typeof v === 'number').map(([k, v]) => slider(k, v, v * 3 || 1, n => { tunables[k] = n; })));
}

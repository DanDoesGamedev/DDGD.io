// The library: everything met so far, from data/library.json, plus best scores. Things not met yet show a teaser and ???.
import { load, save } from './store.js';
import { t } from './text.js';
import { el } from './dom.js';

let data = { tabs: [] }, tab = null;
export const setupLibrary = d => { data = d; };
export const entries = () => data.tabs.flatMap(q => q.entries);
const found = () => load('found', []);
export function meet(id) { // true the first time
  const list = found();
  if (list.includes(id)) return false;
  save('found', [...list, id]);
  return true;
}
export function drawLibrary(box, scores) { // scores: [[name, words]]
  tab ??= data.tabs[0].id;
  const list = found(), pick = id => () => { tab = id; drawLibrary(box, scores); box.querySelector('[aria-pressed=true]').focus(); };
  const bar = el('div', { className: 'tabs' }, ...[...data.tabs.map(q => [q.id, q.name]), ['scores', t('library.scores')]].map(([id, name]) => el('button', { type: 'button', 'aria-pressed': id === tab, onclick: pick(id) }, name)));
  if (tab === 'scores') return box.replaceChildren(bar, ...scores.map(([name, words]) => el('div', { className: 'row' }, el('b', {}, name), ' ' + words)));
  const rows = data.tabs.find(q => q.id === tab).entries;
  box.replaceChildren(bar, el('p', {}, t('library.count', { n: rows.filter(e => list.includes(e.id)).length, total: rows.length })), ...rows.map(e => {
    const met = list.includes(e.id);
    return el('div', { className: 'entry' + (met ? '' : ' unmet') },
      el('span', { className: 'icon', 'aria-hidden': 'true' }, e.icon),
      el('div', {}, el('b', {}, met ? e.name : t('library.unknown')), el('p', {}, met ? e.text : e.teaser),
        el('small', {}, Object.entries(e.stats).map(([k, v]) => `${t('stat.' + k)}: ${met ? t('level.' + v) : t('library.unknown')}`).join(' · '))));
  }));
}

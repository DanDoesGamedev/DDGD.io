// Every word on screen comes from data/text.json: t('hud.found', { n: 1, total: 3 }).
let table = {};
export const setText = data => { table = data; };
const find = key => key.split('.').reduce((o, k) => o?.[k], table);
export const has = key => find(key) !== undefined;
export function t(key, values = {}) {
  const words = find(key);
  if (words === undefined) { console.error(`text.json has no "${key}"`); return key; }
  return typeof words === 'string' ? words.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all) : words;
}
export function applyText(root) { // <button data-t="menu.play">
  for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
}

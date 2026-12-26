// Actions, not keys: the game asks axis() or on('debug', fn). Default keys are in data/controls.json; the player's own are saved.
import { load, save } from './store.js';
import { get } from './settings.js';

let defaults = {}, keys = {};
const held = new Set(), handlers = {};
let capture = null; // set while the settings screen waits for a new key
let stick = null;   // { id, x, y, dx, dy } while a finger is down

const clone = o => JSON.parse(JSON.stringify(o));
export function setupInput(data, surface) {
  defaults = Object.fromEntries(Object.entries(data).filter(([k]) => !k.startsWith('_')));
  keys = { ...clone(defaults), ...load('keys', {}) };
  addEventListener('keydown', e => {
    if (capture) { e.preventDefault(); e.stopImmediatePropagation(); const done = capture; capture = null; return done(e.code); }
    if (e.repeat || e.target.closest?.('input')) return;
    held.add(e.code);
    for (const [action, codes] of Object.entries(keys)) if (codes.includes(e.code)) handlers[action]?.();
  });
  addEventListener('keyup', e => held.delete(e.code));
  addEventListener('blur', letGo);
  surface.addEventListener('pointerdown', e => {
    if (stick || e.button) return;
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove', e => { if (stick?.id === e.pointerId) { stick.dx = e.clientX - stick.x; stick.dy = e.clientY - stick.y; } });
  for (const type of ['pointerup', 'pointercancel']) surface.addEventListener(type, e => { if (stick?.id === e.pointerId) stick = null; });
}
export function letGo() { held.clear(); stick = null; }
export const on = (action, fn) => { handlers[action] = fn; };
const down = action => keys[action].some(k => held.has(k));
export const stickNow = () => stick;
export function axis() { // { x, y }, never longer than 1
  let x = down('right') - down('left'), y = down('down') - down('up');
  if (stick) { x = stick.dx / get('touch_stick'); y = stick.dy / get('touch_stick'); }
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}

// --- remapping ---
export const actions = () => Object.keys(defaults);
export const keyName = code => ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Backquote: '`' })[code] ?? code.replace(/^(Key|Digit)/, '');
export const keysOf = action => keys[action].map(keyName).join(' / ');
export const mainKey = action => keyName(keys[action][0]);
export function askForKey(action, done) {
  capture = code => { if (code !== 'Escape') bind(action, code); done(); };
}
export const stopAsking = () => { capture = null; };
function bind(action, code) { // a key another action uses swaps with it, so none is bound twice
  const old = keys[action][0];
  for (const codes of Object.values(keys)) { const i = codes.indexOf(code); if (i >= 0) codes[i] = old; }
  keys[action][0] = code;
  save('keys', keys);
}
export function resetKeys() { keys = clone(defaults); save('keys', {}); }

// The player's settings as a file, to carry to another device (Settings > Extras). Progress is not in it.
import { actions } from './input.js';

const GAME = location.pathname.split('/')[1] || 'game';
export const FILE = GAME + '-settings.json';
const object = v => v && typeof v === 'object' && !Array.isArray(v);
const within = (v, row) => Math.min(row.max ?? 1, Math.max(row.min ?? 0, v));

// Keeps only what this version knows, each of the right kind and in range. null if the file is not this game's.
export function unpack(text, rows, sounds) {
  let file;
  try { file = JSON.parse(text); } catch { return null; }
  if (!object(file) || file.game !== GAME || file.kind !== 'settings') return null;
  const values = {};
  for (const row of rows) {
    const v = file.settings?.[row.id];
    if (row.type === 'range' && Number.isFinite(v)) values[row.id] = within(v, row);
    if (row.type === 'toggle' && typeof v === 'boolean') values[row.id] = v;
    if (row.type === 'choice' && row.options.includes(v)) values[row.id] = v;
  }
  if (object(file.settings?.fx)) values.fx = Object.fromEntries(Object.entries(file.settings.fx).filter(([id, v]) => sounds.includes(id) && Number.isFinite(v)).map(([id, v]) => [id, within(v, { max: 2 })]));
  const known = actions();
  const keys = object(file.keys) ? Object.fromEntries(Object.entries(file.keys).filter(([a, codes]) => known.includes(a) && Array.isArray(codes) && codes.every(c => typeof c === 'string'))) : null;
  return { values, keys };
}
export const pack = (values, keys) => JSON.stringify({ game: GAME, kind: 'settings', version: 1, settings: values, keys }, null, 1);

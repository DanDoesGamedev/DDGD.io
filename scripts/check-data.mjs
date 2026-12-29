// Checks the content rules in specs/standards.md. Run: node scripts/check-data.mjs
// Words: every one the code asks for is in data/text.json, none there is unused, and none is typed into the code or the page.
// Data: every file parses; every setting, control, preset and library entry is complete; credits and licence are there.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const errors = [], read = f => readFileSync(f, 'utf8'), data = {};
for (const f of readdirSync('data').filter(f => f.endsWith('.json'))) {
  try { data[f.slice(0, -5)] = JSON.parse(read(`data/${f}`)); } catch (e) { errors.push(`data/${f}: ${e.message}`); }
}
for (const f of ['text', 'settings', 'controls', 'difficulty', 'library', 'credits', 'tunables', 'sounds']) if (!data[f] && !errors.some(e => e.startsWith(`data/${f}.json`))) errors.push(`data/${f}.json is missing`);
for (const f of ['LICENSE', 'CREDITS.md']) if (!existsSync(f)) errors.push(`${f} is missing`);
stopIfErrors();

const { text, settings, controls, difficulty, library, credits, tunables } = data;
const rows = o => Object.entries(o).filter(([k]) => !k.startsWith('_')); // "_about" and other notes are for people
const has = key => key.split('.').reduce((o, k) => o?.[k], text) !== undefined;
const need = (key, where) => { if (!has(key)) errors.push(`${where}: text.json has no "${key}"`); };

// --- words ---
const scripts = [...readdirSync('.'), ...readdirSync('shell').map(f => `shell/${f}`)].filter(f => f.endsWith('.js'));
const html = read('index.html'), used = new Set(), groups = new Set(['settings', 'controls']); // looked up by id, checked below
for (const f of scripts) {
  const code = read(f).replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
  for (const m of code.matchAll(/\bt\([`']([\w.]+)[`']\s*[,)]/g)) { used.add(m[1]); need(m[1], f); }
  for (const m of code.matchAll(/\bt\([`'](\w+)\.(?:'\s*\+|\$\{)/g)) groups.add(m[1]); // t('menu.' + id)
  for (const [q] of code.matchAll(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g)) if (/^.[A-Z][a-z]+[!?.,:]?(?: [\w']+)*[!?.]?.$/.test(q) && !/^.(Escape|Key|Digit|Arrow|Shift|Space|Enter|Tab|Back)/.test(q)) errors.push(`${f}: move ${q} into text.json`);
}
for (const [, key] of html.matchAll(/data-t="([\w.]+)"/g)) { used.add(key); need(key, 'index.html'); }
for (const m of html.replace(/<!--[\s\S]*?-->|<head>[\s\S]*<\/head>|<script[\s\S]*?<\/script>/g, '').matchAll(/>([^<]*[A-Za-z][^<]*)</g)) errors.push(`index.html: move "${m[1].trim()}" into text.json`);
for (const [g, words] of rows(text)) if (!groups.has(g)) for (const [k] of rows(words)) if (!used.has(`${g}.${k}`)) errors.push(`text.json: nothing uses "${g}.${k}"`);

const title = html.match(/<section[^>]*id="title"[\s\S]*?<\/section>/)?.[0] ?? '';
for (const [, tag] of title.matchAll(/<(\w+)[^>]*\sdata-t=/g)) if (!['h1', 'button', 'a'].includes(tag)) errors.push(`index.html: the title screen has a <${tag}> with words; only the name and the buttons go there`);

// --- settings, controls, difficulty ---
const list = settings.tabs.flatMap(q => q.rows);
for (const q of settings.tabs) need('tabs.' + q.id, 'settings.json');
for (const r of list) {
  need('settings.' + r.id, 'settings.json');
  if (!['range', 'toggle', 'choice', 'keys', 'action', 'soundtest', 'backup'].includes(r.type)) errors.push(`settings.json: "${r.id}" has an unknown type`);
  if (['range', 'toggle', 'choice'].includes(r.type) && r.default === undefined) errors.push(`settings.json: "${r.id}" needs a default`);
  if (r.type === 'choice') { if (!r.options.includes(r.default)) errors.push(`settings.json: "${r.id}" starts on something that is not an option`); for (const o of r.options) need(`${r.id}.${o}`, 'settings.json'); }
}
for (const id of ['master', 'music', 'sfx', 'mute', 'text_size', 'reduced_motion', 'high_contrast', 'captions', 'keys', 'view_credits', 'debug', 'sound_test', 'backup']) if (!list.some(r => r.id === id)) errors.push(`settings.json: every game has "${id}"`);
const taken = {};
for (const [action, codes] of rows(controls)) {
  need('controls.' + action, 'controls.json');
  for (const c of codes) { if (c === 'Escape') errors.push('controls.json: Escape is kept for the pause menu'); if (taken[c]) errors.push(`controls.json: ${c} is on both "${taken[c]}" and "${action}"`); taken[c] = action; }
}
for (const [id, changes] of rows(difficulty)) for (const k of Object.keys(changes)) if (!(k in tunables)) errors.push(`difficulty.json: "${id}" changes "${k}", which is not in tunables.json`);
for (const o of list.find(r => r.id === 'difficulty')?.options ?? []) if (!difficulty[o]) errors.push(`difficulty.json has no "${o}"`);

// --- sounds ---
for (const [id, s] of rows(data.sounds)) { if (!s.name || !['music', 'ambience', 'sfx'].includes(s.bus)) errors.push(`sounds.json: "${id}" needs a name and a bus`); if (s.file ? !existsSync(s.file) : !(s.pitch && s.secs)) errors.push(`sounds.json: "${id}" needs a file that exists, or a pitch and secs`); }
for (const f of scripts) for (const [, id] of read(f).matchAll(/\bplay\('(\w+)'\)/g)) if (!data.sounds[id]) errors.push(`${f}: sounds.json has no "${id}"`);

// --- library, credits ---
const ids = new Set();
for (const e of library.tabs.flatMap(q => q.entries)) {
  for (const k of ['id', 'name', 'teaser', 'text']) if (typeof e[k] !== 'string' || !e[k]) errors.push(`library.json: "${e.id}" needs "${k}"`);
  if (ids.has(e.id)) errors.push(`library.json: "${e.id}" is there twice`); ids.add(e.id);
  for (const [k, v] of Object.entries(e.stats ?? {})) { need('stat.' + k, 'library.json'); if (!['high', 'medium', 'low'].includes(v)) errors.push(`library.json: "${e.id}" ${k} must be high, medium or low`); }
}
if (!credits.lines?.length || !credits.licence?.name) errors.push('credits.json needs lines and a licence');

if (/NOT CHOSEN YET/.test(read('LICENSE')) && JSON.parse(read('ddgd.json')).status === 'live') errors.push('LICENSE: choose a licence before the game goes live (README, "Licence")');

stopIfErrors();
console.log(`data OK: ${rows(text).reduce((n, [, g]) => n + rows(g).length, 0)} texts, ${list.length} settings, ${ids.size} library entries`);
function stopIfErrors() { if (errors.length) { errors.forEach(e => console.error(e)); process.exit(1); } }

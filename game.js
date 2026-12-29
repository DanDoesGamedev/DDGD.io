// Entry point: loads data/*.json, wires up the screens in shell/, and runs a small example game (pick up what shines). Replace the example part.
import { load, save } from './shell/store.js';
import { t, setText, applyText } from './shell/text.js';
import { el, isTouch } from './shell/dom.js';
import { get, onChange, setupSettings, drawSettings } from './shell/settings.js';
import { axis, letGo, mainKey, on, setupInput, stickNow } from './shell/input.js';
import { drawLibrary, entries, meet, setupLibrary } from './shell/library.js';
import { play, setupSounds } from './shell/sound.js';
import { debugOn, drawDebug, speed } from './shell/debug.js';

const files = ['text', 'settings', 'controls', 'difficulty', 'library', 'credits', 'tunables', 'sounds'];
const data = Object.fromEntries(await Promise.all(files.map(async f => [f, await fetch(`data/${f}.json`).then(r => r.json())])));
const $ = id => document.getElementById(id), box = id => document.querySelector(`#${id} .box`);
const canvas = $('game'), ctx = canvas.getContext('2d');
const T = {}; // the tunables in use: data/tunables.json with the difficulty's changes on top

setText(data.text); setupSettings(data.settings); setupInput(data.controls, canvas); setupLibrary(data.library); setupSounds(data.sounds); applyText(document);

// --- screens: 'play' is the game itself, everything else is a <section> in index.html ---
let state = 'title', from = 'title', inPlay = false;
function go(next) {
  if (['title', 'play', 'results'].includes(next)) inPlay = next === 'play';
  if (['title', 'play'].includes(state)) from = state;
  state = next; letGo();
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== next;
  $('hud').hidden = !inPlay;
  fill[next]?.();
  syncDebug();
  if (next === 'play') document.activeElement?.blur(); else $(next).querySelector('button').focus({ preventScroll: true });
}
const back = () => { if (state === 'help' && from === 'title' && helpThenPlay) { helpThenPlay = false; return start(); } go(from); };
const fill = { // what a screen shows is drawn each time it opens
  settings: () => drawSettings(box('settings'), { inPlay, seen: load('seen', []), run: {
    reset_help: () => { save('helped', false); return 'done'; },
    play_intro: () => story('intro', () => go(from)), play_outro: () => story('outro', () => go(from)), view_credits: () => go('credits'),
  } }),
  library: () => drawLibrary(box('library'), data.settings.tabs.flatMap(q => q.rows).find(r => r.id === 'difficulty').options.map(d => [t('difficulty.' + d), load('best', {})[d] ? t('results.best', { time: load('best', {})[d] }) : t('library.no_score')])),
  help: () => { $('helpText').textContent = isTouch() ? t('help.touch') : t('help.keyboard', Object.fromEntries(['up', 'down', 'left', 'right'].map(a => [a, mainKey(a)]))); },
  credits: () => box('credits').replaceChildren(...data.credits.lines.map(c => el('p', {}, el('small', {}, c.role), el('br'), c.name)), data.credits.licence.url ? el('a', { href: data.credits.licence.url, style: 'color: var(--accent)' }, data.credits.licence.name) : el('p', {}, data.credits.licence.name)),
};
for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => go(b.dataset.go);
for (const b of document.querySelectorAll('[data-back]')) b.onclick = back;
addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.fx')) play('click'); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (state === 'story') endStory(); else if (document.querySelector(`#${state} [data-back]`)) back(); } });

// Intro and outro: one line at a time, always skippable, kept in Settings > Extras once seen.
let endStory = () => {};
function story(id, then) {
  const lines = t('story.' + id); let n = 0, timer = 0;
  endStory = () => { clearTimeout(timer); endStory = () => {}; save('seen', [...new Set([...load('seen', []), id])]); then(); };
  const next = () => { if (n === lines.length) return endStory(); box('story').replaceChildren(el('p', { className: 'line' }, lines[n])); timer = setTimeout(next, 1500 + lines[n++].length * 55); };
  go('story'); next();
}
$('btnSkip').onclick = () => endStory();

let helpThenPlay = false;
function begin() { // first time ever: the intro, then How to play
  if (!load('seen', []).includes('intro')) return story('intro', begin);
  if (!load('helped', false)) { save('helped', true); go('title'); helpThenPlay = true; return go('help'); }
  start();
}
$('btnPlay').onclick = begin; $('btnAgain').onclick = () => start();

const timers = {};
function flash(id, words) { $(id).textContent = words; clearTimeout(timers[id]); timers[id] = setTimeout(() => { $(id).textContent = ''; }, data.tunables.toast_ms); }
const toast = words => flash('toast', words);
function say(words, sound) { flash('caption', words); if (sound) play(sound); } // captions show it, screen readers always hear it

// --- settings that act on the page ---
let colours = {};
function applySettings() {
  const root = document.documentElement, css = getComputedStyle(root);
  root.style.setProperty('--text', get('text_size'));
  root.classList.toggle('contrast', get('high_contrast')); root.classList.toggle('calm', get('reduced_motion'));
  canvas.style.filter = `brightness(${get('brightness')})`; $('caption').classList.toggle('silent', !get('captions'));
  colours = Object.fromEntries(['bg', 'ink', 'accent', 'line'].map(c => [c, css.getPropertyValue('--' + c)]));
  syncDebug();
}
onChange(applySettings);

// --- debug ---
function syncDebug() { $('btnDebug').hidden = !(debugOn() && state === 'play'); if ($('btnDebug').hidden) $('debug').hidden = true; }
function toggleDebug() {
  if (!debugOn() || state !== 'play') return;
  $('debug').hidden = !$('debug').hidden;
  if (!$('debug').hidden) drawDebug($('debug'), T, [[t('debug.win'), finish], [t('debug.unlock'), () => entries().forEach(e => meet(e.id))]], () => { run.debug = true; });
}
on('debug', toggleDebug); $('btnDebug').onclick = toggleDebug;

// --- the example game ---
let run = { me: { x: 0.5, y: 0.5 }, things: [], time: 0, debug: false };
function start() {
  for (const k in T) delete T[k];
  Object.assign(T, data.tunables, data.difficulty[get('difficulty')]); speed.value = 1;
  run = { me: { x: 0.5, y: 0.5 }, time: 0, debug: false, things: [['star', 0.2, 0.3], ['star', 0.8, 0.7], ['comet', 0.5, 0.2]].map(([id, x, y]) => ({ id, x, y, home: x })) };
  run.total = run.things.length;
  go('play');
}
function finish() {
  const time = run.time.toFixed(1), best = load('best', {}), d = get('difficulty'), record = !run.debug && !(best[d] <= +time);
  if (record) save('best', { ...best, [d]: +time });
  $('resultText').textContent = [t('results.time', { time }), run.debug ? t('results.debug') : record ? t('results.new_best') : t('results.best', { time: best[d] })].join(' ');
  story('outro', () => go('results'));
}
function update(dt) {
  const { x, y } = axis(), w = innerWidth, h = innerHeight, clamp = v => Math.min(0.97, Math.max(0.03, v));
  run.time += dt;
  run.me.x = clamp(run.me.x + x * T.player_speed * dt / w); run.me.y = clamp(run.me.y + y * T.player_speed * dt / h);
  for (const q of [...run.things]) {
    if (q.id === 'comet') q.x = q.home + Math.sin(run.time * T.comet_speed) * 0.3;
    if (Math.hypot((q.x - run.me.x) * w, (q.y - run.me.y) * h) > T.pickup_radius) continue;
    run.things.splice(run.things.indexOf(q), 1);
    const { name } = entries().find(e => e.id === q.id);
    say(t('hud.picked_up', { name }), 'pickup');
    if (meet(q.id)) toast(t('hud.new_entry', { name }));
  }
  $('hud').textContent = t('hud.found', { n: run.total - run.things.length, total: run.total });
  if (!run.things.length) finish();
}
function draw() {
  const w = innerWidth, h = innerHeight, d = devicePixelRatio;
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.fillStyle = colours.bg; ctx.fillRect(0, 0, w, h);
  if (!inPlay) return;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = colours.accent; ctx.font = '34px system-ui';
  for (const q of run.things) ctx.fillText(entries().find(e => e.id === q.id).icon, q.x * w, q.y * h);
  ctx.fillStyle = colours.ink; ctx.beginPath(); ctx.arc(run.me.x * w, run.me.y * h, T.player_size, 0, 7); ctx.fill();
  const s = stickNow();
  if (s && isTouch()) { ctx.strokeStyle = colours.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, get('touch_stick'), 0, 7); ctx.stroke(); }
}
let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * speed.value; last = now;
  if (state === 'play') update(dt);
  draw();
  requestAnimationFrame(frame);
}

canvas.setAttribute('aria-label', t('menu.stage', { move: ['up', 'left', 'down', 'right'].map(mainKey).join(' ') }));
applySettings(); go('title'); requestAnimationFrame(frame);
window.DDGDMenu?.setup({
  playing: () => state === 'play', toTitle: () => go('title'),
  settings: ['settings', 'help', 'library'].map(id => ({ label: () => t('menu.' + id), close: true, click: () => go(id) })),
});

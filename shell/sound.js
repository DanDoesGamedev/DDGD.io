// Sound goes through a bus (music, ambience or sfx) so its slider in Settings works: connect to bus('music').
import { get, onChange } from './settings.js';

let sounds = {};
const buffers = {};
export const setupSounds = data => { sounds = Object.fromEntries(Object.entries(data).filter(([k]) => !k.startsWith('_'))); };
export const soundList = () => Object.entries(sounds);
export const level = id => get('fx')?.[id] ?? 1; // the player's own level for one sound, on top of its group's

let ctx = null;
const buses = {};
export function bus(name) {
  if (!ctx) {
    ctx = new AudioContext();
    buses.master = ctx.createGain(); buses.master.connect(ctx.destination);
    for (const n of ['music', 'ambience', 'sfx']) { buses[n] = ctx.createGain(); buses[n].connect(buses.master); }
    onChange(levels); levels();
  }
  if (ctx.state === 'suspended') ctx.resume(); // browsers only allow sound after a press
  return buses[name];
}
function levels() {
  for (const n in buses) buses[n].gain.value = n === 'master' && get('mute') ? 0 : get(n);
}
// Plays one row of data/sounds.json: its recording if it has one, otherwise a tone.
export function play(id) {
  const row = sounds[id], loud = level(id);
  if (!row || !loud) return;
  const out = bus(row.bus), gain = ctx.createGain(), now = ctx.currentTime;
  gain.connect(out);
  if (row.file && buffers[id]) {
    const source = ctx.createBufferSource();
    source.buffer = buffers[id]; gain.gain.value = loud * (row.vol ?? 1); source.connect(gain); source.start();
    return;
  }
  if (row.file) fetch(row.file).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { buffers[id] = b; }).catch(() => {}); // ready for next time
  const osc = ctx.createOscillator();
  osc.frequency.value = row.pitch * (0.95 + Math.random() * 0.1); // never exactly the same twice
  gain.gain.setValueAtTime(0.15 * loud, now); gain.gain.exponentialRampToValueAtTime(0.001, now + row.secs);
  osc.connect(gain); osc.start(now); osc.stop(now + row.secs);
}

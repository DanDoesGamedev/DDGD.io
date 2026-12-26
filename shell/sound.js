// Sound goes through a bus (music, ambience or sfx) so its slider in Settings works: connect to bus('music').
import { get, onChange } from './settings.js';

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
export function blip(pitch = 520, seconds = 0.07) { // placeholder until the game has real sounds
  const out = bus('sfx'), osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
  osc.frequency.value = pitch * (0.95 + Math.random() * 0.1); // never exactly the same twice
  gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain).connect(out); osc.start(now); osc.stop(now + seconds);
}

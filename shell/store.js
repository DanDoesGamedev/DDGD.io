// Saved data. Keys are <game>.v1.<slot>, because every DDGD game shares one origin. Never throws: private windows can refuse storage.
const PREFIX = (location.pathname.split('/')[1] || 'game') + '.v1.';
export const load = (slot, fallback) => {
  try { return JSON.parse(localStorage.getItem(PREFIX + slot)) ?? fallback; } catch { return fallback; }
};
export const save = (slot, value) => {
  try { localStorage.setItem(PREFIX + slot, JSON.stringify(value)); } catch { /* play on without saving */ }
};

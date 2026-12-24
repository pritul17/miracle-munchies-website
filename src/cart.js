import { useSyncExternalStore } from 'react';
import menu from './content/menu.js';

// "Your box": what the visitor has picked, kept on their own phone so it survives moving between pages.
// Each entry is "category|item": how many.
const KEY = 'mm-box';
// things that have left the menu since the last visit are dropped
const known = new Set(menu.flatMap((c) => c.all.map((i) => `${c.id}|${i}`)));
const read = () => { try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(KEY)) || {}).filter(([k]) => known.has(k))); } catch { return {}; } };
let box = typeof window === 'undefined' ? {} : read();
const ears = new Set();
const tell = () => ears.forEach((f) => f());

export function setQty(key, n) {
  const next = { ...box };
  if (n > 0) next[key] = Math.min(n, 99); else delete next[key];
  box = next;
  lost = null;
  try { localStorage.setItem(KEY, JSON.stringify(box)); } catch { /* private mode: the box still works on this page */ }
  tell();
}
// Emptying can be undone until something new is added or the page is left
let lost = null;
export const canRestore = () => !!lost;
export function restoreBox() { if (!lost) return; box = lost; lost = null; try { localStorage.setItem(KEY, JSON.stringify(box)); } catch { /* still works on this page */ } tell(); }
export function clearBox() { lost = box; box = {}; try { localStorage.removeItem(KEY); } catch { /* nothing saved */ } tell(); }

const listen = (f) => {
  const other = (e) => { if (e.key === KEY) { box = read(); f(); } };
  ears.add(f);
  window.addEventListener('storage', other);
  return () => { ears.delete(f); window.removeEventListener('storage', other); };
};
export const useBox = () => useSyncExternalStore(listen, () => box);
export const count = (b) => Object.values(b).reduce((a, n) => a + n, 0);

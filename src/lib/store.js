import { useSyncExternalStore } from 'react';

/* What Nakshi changes on the admin board. For now it lives on her own device only, so the board can be tried
   safely; the database will replace read() and write() and nothing else has to change.
   { menu, hidden[], sold[], loved[], fest{}, shop{}, photos{} }  - hidden, sold and loved hold "category|item"
   orders{} holds what she adds to an order (status, name, phone, price, note), by order number */
const KEY = 'mm-admin';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const write = (v) => { try { if (Object.keys(v).length) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); return true; } catch { return false; } };

let now = typeof window === 'undefined' ? {} : read();
let before = null;
const ears = new Set();
const tell = () => ears.forEach((f) => f());

export const saved = () => now;
export function change(patch) {
  const next = { ...now, ...patch };
  if (!write(next)) return false; // the device is out of room (big photos)
  before = now;
  now = next;
  tell();
  return true;
}
export function undo() { if (!before) return; now = before; before = null; write(now); tell(); }
export function reset() { before = now; now = Object.fromEntries(Object.entries(now).filter(([k]) => k === 'orders' || k === 'samplesOff')); write(now); tell(); }
export const useStore = () => useSyncExternalStore((f) => { ears.add(f); return () => ears.delete(f); }, () => now);
export const changed = () => Object.keys(now).some((k) => k !== 'orders' && k !== 'samplesOff');

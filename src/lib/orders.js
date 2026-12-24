import { useSyncExternalStore } from 'react';
import { india } from './hours.js';

/* Orders sent from the website. Each gets a short number that is also in the WhatsApp message, so Nakshi can match the
   two. Only what was ordered is kept, never who ordered it. For now the list lives on the device that placed the order;
   with the database, record() will send it there and the board will see everyone's.
   { ref, at, kind: 'box' | 'cake', day, how, items: [[category, name, count]], lines: [text] } */
const KEY = 'mm-orders', TALK = 'mm-order-now';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const LETTERS = 'ACDEFGHJKLMNPQRTUVWXY34679'; // none that look alike
const number = () => `MM-${Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => LETTERS[n % LETTERS.length]).join('')}`;

// The same order keeps its number, so pressing Send twice doesn't make two
export function refFor(what) {
  try {
    const last = JSON.parse(sessionStorage.getItem(TALK));
    if (last?.what === what) return last.ref;
    const ref = number();
    sessionStorage.setItem(TALK, JSON.stringify({ what, ref }));
    return ref;
  } catch { return number(); }
}
export function record(order) {
  const list = read();
  if (list.some((o) => o.ref === order.ref)) return;
  try { localStorage.setItem(KEY, JSON.stringify([{ ...order, at: Date.now() }, ...list].slice(0, 60))); } catch { /* the WhatsApp message still goes */ }
}

const dayFrom = (n) => india(new Date(Date.now() + n * 864e5)).date;
// Made-up orders that show how the screen works. Always marked as samples.
const born = Date.now();
export const samples = [
  { ref: 'SAMPLE-1', at: born - 12 * 6e4, kind: 'box', day: dayFrom(1), how: 'Pick-up', items: [['brownies', 'Classic Fudge', 6], ['cookies', 'Nankhatai', 2]] },
  { ref: 'SAMPLE-2', at: born - 55 * 6e4, kind: 'cake', day: '', how: '', items: [], style: 'berries', lines: ['Birthday cake, Berries and drip', 'Cream: Blush', 'Words: Happy Birthday', 'For: 10 to 20 people'] },
  { ref: 'SAMPLE-3', at: born - 26 * 36e5, kind: 'box', day: dayFrom(0), how: 'Delivery', items: [['cakes', 'Chocolate Truffle', 1], ['gifting', 'Cookie Boxes', 4]], status: 'confirmed' },
  { ref: 'SAMPLE-4', at: born - 30 * 36e5, kind: 'box', day: dayFrom(0), how: 'Pick-up', items: [['cookies', 'Jeera Cookies', 3]], status: 'ready' },
].map((o) => ({ ...o, sample: true }));

let text = typeof window === 'undefined' ? '[]' : localStorage.getItem(KEY) || '[]', list = typeof window === 'undefined' ? [] : read();
const listen = (f) => {
  const g = () => { const t = localStorage.getItem(KEY) || '[]'; if (t !== text) { text = t; list = read(); f(); } };
  window.addEventListener('storage', g); window.addEventListener('focus', g);
  return () => { window.removeEventListener('storage', g); window.removeEventListener('focus', g); };
};
export const useOrders = (s) => {
  const real = useSyncExternalStore(listen, () => list);
  return [...real, ...(s.samplesOff ? [] : samples)].map((o) => ({ status: 'new', ...o, ...s.orders?.[o.ref] }));
};

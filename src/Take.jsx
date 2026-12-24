import { setQty, useBox } from './cart.js';
import { flyToBox } from './lib/fly.js';
import { Star, Stepper } from './ui.jsx';

/* The Add button for one thing on the menu, or a quiet "Sold out" */
export default function Take({ c, item, label = item, small }) {
  const k = `${c.id}|${label}`;
  const n = useBox()[k] || 0;
  if (c.sold.has(item)) return <span className="sold">Sold out</span>;
  return <Stepper small={small} name={label} n={n} set={(v, e) => { if (v > n && e) flyToBox(e.currentTarget, c.id); setQty(k, v); }} />;
}
export const Loved = ({ c, item }) => (c.loved.has(item) ? <em className="loved"><Star />Most loved</em> : null);

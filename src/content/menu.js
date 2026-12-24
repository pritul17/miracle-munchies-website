import data from './menu.json';
import { saved } from '../lib/store.js';

// menu.json holds Nakshi's printed menu, word for word. What she changes on the admin board is laid over it.
// Here each category also gets:
//   total  how many things it lists
//   items  what can be added as it is (no size to choose)
//   all    every name the box can hold, sizes included, without what is sold out
//   sold, loved  sets of item names
export const printed = data;
export const sized = (item, group, size) => `${item} (${group.tag}, ${size})`;
const live = saved();
const names = (list, id) => new Set((list || []).filter((k) => k.startsWith(`${id}|`)).map((k) => k.slice(id.length + 1)));

export default (live.menu || data).map((c) => {
  const gone = names(live.hidden, c.id), sold = names(live.sold, c.id), loved = names(live.loved, c.id);
  const groups = c.groups.map((g) => ({ ...g, items: g.items.filter((i) => !gone.has(i)) })).filter((g) => g.items.length);
  const items = groups.filter((g) => !g.sizes).flatMap((g) => g.items);
  const extra = groups.filter((g) => g.sizes).flatMap((g) => g.items.filter((i) => !sold.has(i)).flatMap((i) => g.sizes.map((s) => sized(i, g, s))));
  return { ...c, groups, items, sold, loved, all: [...items.filter((i) => !sold.has(i)), ...extra], more: extra.length > 0, total: groups.reduce((n, g) => n + g.items.length, 0) };
}).filter((c) => c.total);

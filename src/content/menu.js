import data from './menu.json';

// menu.json holds Nakshi's printed menu, word for word. Here each category also gets:
//   total  how many things it lists
//   items  what can be added as it is (no size to choose)
//   all    every name the box can hold, sizes included
export const sized = (item, group, size) => `${item} (${group.tag}, ${size})`;
export default data.map((c) => {
  const plain = c.groups.filter((g) => !g.sizes);
  const items = plain.flatMap((g) => g.items);
  const extra = c.groups.filter((g) => g.sizes).flatMap((g) => g.items.flatMap((i) => g.sizes.map((s) => sized(i, g, s))));
  return { ...c, items, all: [...items, ...extra], more: extra.length > 0, total: c.groups.reduce((n, g) => n + g.items.length, 0) };
});

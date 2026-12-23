// All site text lives here. The full menu is in menu.json.
export const site = {
  name: 'Miracle Munchies',
  whatsapp: '919904535542',
  phone: '+91 99045 35542',
  email: 'miracle.munchies21@gmail.com',
  instagram: 'https://www.instagram.com/miracle_munchies/',
  area: 'Ahmedabad, Gujarat',
};

export const wa = (text) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
export const orderLink = (item) =>
  wa(`Hi Miracle Munchies! I'd like to order: ${item}.`);

// The opening film. `from` = the second at which each step starts in the video.
export const film = {
  title: ['Addictively', 'delicious'],
  text: '100% eggless cakes, baked at home in Ahmedabad.',
  alt: 'Melted chocolate pours over a tall rose cake, a chocolate crown lands on top, and the cake is packed in a Miracle Munchies box',
  length: 15.79,
  steps: [
    { name: 'Pour', from: 0, text: 'Dark chocolate over rose cream' },
    { name: 'Crown', from: 5.38, text: 'Shards, berries and sugar roses' },
    { name: 'Ready', from: 7.29, text: 'Made to order, just for you' },
    { name: 'Pack', from: 9.96, text: 'Boxed and on its way' },
  ],
};

export const flavours = {
  title: 'Choose your flavour',
  note: 'Pictures on this page are computer-made previews. Photos of Nakshi’s own cakes will replace them.',
};

// deep and dark = the two background colours of the flavour section. White text must stay readable on both.
// DRAFT: Nakshi to check each line. PICTURES: AI preview images, replace with her photos before launch.
export const cakes = [
  { id: 'strawberry', item: 'Strawberry Cake', name: ['Strawberry', 'Cake'], line: 'Soft pink cream with a flower of fresh strawberries.', deep: '#A2485F', dark: '#5C1E30', crumbs: ['#D8323C', '#F3B4BF', '#FFF3F1'] },
  { id: 'truffle', item: 'Dark Chocolate Truffle', name: ['Dark Choc', 'Truffle'], line: 'Glossy dark ganache, chocolate curls and a ring of truffles.', deep: '#4B2C25', dark: '#1E0E0A', crumbs: ['#3A1F19', '#7A4A36', '#D9A441'] },
  { id: 'pistachio', item: 'Saffron Pistachio', name: ['Saffron', 'Pistachio'], line: 'Crushed pistachio, strands of saffron and rose petals.', deep: '#5C692F', dark: '#2C3514', crumbs: ['#7D9438', '#C4D07A', '#A81E4B'] },
  { id: 'pineapple', item: 'Pineapple Infused', name: ['Pineapple', 'Infused'], line: 'Juicy pineapple, whipped cream and a cherry on every swirl.', deep: '#95600C', dark: '#5A3503', crumbs: ['#F2C230', '#FFF6DC', '#C81E25'] },
  { id: 'redvelvet', item: 'Red Velvet Reverie', name: ['Red Velvet', 'Reverie'], line: 'Deep red sponge crumbs around swirls of ivory cream.', deep: '#7B1F2B', dark: '#3D0A12', crumbs: ['#7B1F2B', '#A93240', '#FFF4DF'] },
  { id: 'biscoff', item: 'Biscoff Brilliance', name: ['Biscoff', 'Brilliance'], line: 'Caramel biscuit glaze, piped cream and plenty of crunch.', deep: '#874C1F', dark: '#4A240A', crumbs: ['#A8622A', '#D99C5C', '#F6DDB9'] },
];

export const promise = {
  title: 'All of it eggless. All of it made with care.',
  points: [
    ['100% eggless', 'Every cake, cookie and brownie on the menu. No need to ask.'],
    ['Top-notch quality', 'Good ingredients and precision in everything we bake.'],
    ['Clean kitchen', 'Strict hygiene at every stage, from mixing to packing.'],
  ],
};

export const menuText = {
  title: 'The whole menu',
  intro: 'All the cakes, plus brownies, breads and even crisps. Choose a shelf, then tap anything to ask about it on WhatsApp.',
};

export const custom = {
  title: 'Got a cake in your head?',
  text: 'Tell us your dream dessert and we’ll make it a reality. What are you celebrating?',
  occasions: ['Birthday', 'Wedding', 'Engagement', 'Anniversary', 'Something else'],
};

// PLACEHOLDER: swap for Nakshi's photo and her own words.
export const nakshi = {
  title: 'Baked by Nakshi',
  placeholder: 'Nakshi Shah runs Miracle Munchies from her home kitchen in Ahmedabad.',
  todo: 'Her story, in her own words, goes here.',
  photo: 'Nakshi’s photo goes here',
};

export const order = {
  title: 'Shall we save you a slice?',
  steps: ['Pick what you’re craving', 'Send it to us on WhatsApp', 'We’ll confirm the price, date and pick-up or delivery'],
};

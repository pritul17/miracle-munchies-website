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

export const hero = {
  headline: '100% eggless cakes, baked at home in Ahmedabad',
  cta: 'Order on WhatsApp',
};

// deep = panel colour (white text must stay readable on it), tint = page and card colour.
// DRAFT: Nakshi to check each line. PICTURES: AI preview images, replace with her photos before launch.
export const cakes = [
  { id: 'strawberry', item: 'Strawberry Cake', name: ['Strawberry', 'Cake'], line: 'Soft pink cream with a flower of fresh strawberries.', deep: '#A2485F', tint: '#FBE3E6', crumbs: ['#D8323C', '#F3B4BF', '#FFF3F1'] },
  { id: 'truffle', item: 'Dark Chocolate Truffle', name: ['Dark Choc', 'Truffle'], line: 'Glossy dark ganache, chocolate curls and a ring of truffles.', deep: '#4B2C25', tint: '#EFE0D6', crumbs: ['#3A1F19', '#7A4A36', '#D9A441'] },
  { id: 'pistachio', item: 'Saffron Pistachio', name: ['Saffron', 'Pistachio'], line: 'Crushed pistachio, strands of saffron and rose petals.', deep: '#5C692F', tint: '#ECEFD3', crumbs: ['#7D9438', '#C4D07A', '#A81E4B'] },
  { id: 'pineapple', item: 'Pineapple Infused', name: ['Pineapple', 'Infused'], line: 'Juicy pineapple, whipped cream and a cherry on every swirl.', deep: '#95600C', tint: '#FCEDC4', crumbs: ['#F2C230', '#FFF6DC', '#C81E25'] },
  { id: 'redvelvet', item: 'Red Velvet Reverie', name: ['Red Velvet', 'Reverie'], line: 'Deep red sponge crumbs around swirls of ivory cream.', deep: '#7B1F2B', tint: '#F7E0DB', crumbs: ['#7B1F2B', '#A93240', '#FFF4DF'] },
  { id: 'biscoff', item: 'Biscoff Brilliance', name: ['Biscoff', 'Brilliance'], line: 'Caramel biscuit glaze, piped cream and plenty of crunch.', deep: '#874C1F', tint: '#F8E3CB', crumbs: ['#A8622A', '#D99C5C', '#F6DDB9'] },
];

export const promise = {
  title: 'All of it is eggless. All of it is delicious.',
  points: [
    ['100% eggless', 'Every cake, cookie and brownie on the menu. No need to ask.'],
    ['Made with care', 'Top-notch quality and precision in everything we bake.'],
    ['Clean kitchen', 'Strict hygiene at every stage, from mixing to packing.'],
  ],
};

export const shelf = {
  title: 'Pick your cake',
  note: 'Preview pictures. Photos of Nakshi’s own cakes will go here.',
};

export const menuText = {
  title: 'And here’s the whole menu',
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

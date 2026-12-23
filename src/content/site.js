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
  small: '100% eggless, baked in Ahmedabad',
  title: ['Addictively', 'Delicious'],
  text: 'Celebration cakes, cheesecakes, brownies and gift boxes, made fresh in Nakshi’s home kitchen.',
  alt: 'Red velvet cake with ivory cream, glossy dark red sauce, chocolate truffles and sugar flowers, standing in a pool of sauce',
};

export const box = {
  title: 'Packed with love',
  text: 'Every cake leaves the kitchen in its own Miracle Munchies box, ready for your celebration.',
  note: 'Cake and box pictures on this page are computer-made previews. Photos of Nakshi’s own cakes will replace them.',
  alt: 'Rose Miracle Munchies box with a clear window and the red velvet cake inside',
};

// Not on the page for now. Kept for the menu page, which is still to be designed (full list in menu.json).
// DRAFT: Nakshi to check each line. PICTURES: AI preview images, replace with her photos before launch.
export const cakes = [
  { id: 'strawberry', item: 'Strawberry Cake', line: 'Soft pink cream with a flower of fresh strawberries.' },
  { id: 'truffle', item: 'Dark Chocolate Truffle', line: 'Glossy dark ganache, chocolate curls and a ring of truffles.' },
  { id: 'pistachio', item: 'Saffron Pistachio', line: 'Crushed pistachio, strands of saffron and rose petals.' },
  { id: 'pineapple', item: 'Pineapple Infused', line: 'Juicy pineapple, whipped cream and a cherry on every swirl.' },
  { id: 'redvelvet', item: 'Red Velvet Reverie', line: 'Deep red sponge crumbs around swirls of ivory cream.' },
  { id: 'biscoff', item: 'Biscoff Brilliance', line: 'Caramel biscuit glaze, piped cream and plenty of crunch.' },
];

export const promise = {
  points: [
    ['100% eggless', 'Every cake, cookie and brownie on the menu. No need to ask.'],
    ['Top-notch quality', 'Good ingredients and precision in everything we bake.'],
    ['Clean kitchen', 'Strict hygiene at every stage, from mixing to packing.'],
  ],
};

export const menuText = {
  title: 'The whole menu',
  intro: 'Tap anything to ask about it on WhatsApp.',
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

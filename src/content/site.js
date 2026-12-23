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
  alt: 'Red velvet cake with ivory cream, glossy dark red sauce, chocolate truffles and sugar flowers',
};

// Every name below is on her menu (menu.json). PICTURES: AI previews, replace with her photos before launch.
export const cravings = {
  title: 'What are you craving?',
  text: 'Tap a cake to ask for it on WhatsApp.',
  items: [
    { id: 'strawberry', name: 'Something fruity', cakes: 'Strawberry, Pineapple, Fruit Medley', ask: 'a fruity cake' },
    { id: 'truffle', name: 'All chocolate', cakes: 'Dark Truffle, Cocoa Noir, Mocha Maestro', ask: 'a chocolate cake' },
    { id: 'pistachio', name: 'A little nutty', cakes: 'Saffron Pistachio, Hazelnut, Almond', ask: 'a nutty cake' },
    { id: 'biscoff', name: 'Biscuit crunch', cakes: 'Biscoff, KitKat, Cookies & Dreams', ask: 'a biscuit cake' },
  ],
};

export const note = 'Cake pictures on this page are computer-made previews. Photos of Nakshi’s own cakes will replace them.';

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
  title: 'You dream it, we decorate it',
  text: 'Every custom cake starts plain. Tell us the occasion, send your idea or a photo, and we’ll confirm the price and date on WhatsApp.',
  occasions: ['Birthday', 'Wedding', 'Engagement', 'Anniversary', 'Something else'],
};

// PLACEHOLDER: swap for Nakshi's photo and her own words.
export const nakshi = {
  title: 'Baked by Nakshi',
  placeholder: 'Nakshi Shah runs Miracle Munchies from her home kitchen in Ahmedabad.',
  todo: 'Her story, in her own words, goes here.',
};

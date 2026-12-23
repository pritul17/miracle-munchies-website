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

export const hero = {
  small: '100% eggless, baked in Ahmedabad',
  title: ['Addictively', 'Delicious'],
  text: 'Celebration cakes, cheesecakes, brownies and gift boxes, made fresh in Nakshi’s home kitchen.',
  alt: 'Red velvet cake with ivory cream, glossy dark red sauce, chocolate truffles and sugar flowers, on a rose counter in window light',
};

export const cravings = { title: 'What are you craving?' };

export const note = 'Pictures on this website are computer-made previews. Photos of Nakshi’s own bakes will replace them.';


export const promise = {
  points: [
    ['100% eggless', 'Every cake, cookie and brownie on the menu. No need to ask.'],
    ['Top-notch quality', 'Good ingredients and precision in everything we bake.'],
    ['Clean kitchen', 'Strict hygiene at every stage, from mixing to packing.'],
  ],
};

export const menuText = {
  title: 'The whole menu',
  intro: 'Everything is 100% eggless. Tap what you’d like, then send your list to Nakshi on WhatsApp.',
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

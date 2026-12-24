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
  title: ['Miracle', 'Munchies'],
  tag: 'Addictively Delicious',
  text: 'Celebration cakes, cheesecakes, brownies and gift boxes, made fresh in our Ahmedabad studio.',
  alt: 'Red velvet cake with ivory cream, glossy dark red sauce, chocolate truffles and sugar flowers, on a rose counter in window light',
};

export const cravings = { title: 'What are you craving?' };

export const note = 'Food pictures on this website are previews. Photos of Nakshi’s own bakes will replace them.';


export const promise = {
  points: [
    ['100% eggless', 'Every cake, cookie and brownie on the menu. No need to ask.'],
    ['Top-notch quality', 'Good ingredients and precision in everything we bake.'],
    ['Clean kitchen', 'Strict hygiene at every stage, from mixing to packing.'],
  ],
};

export const menuText = {
  title: 'The whole menu',
  intro: 'Everything is 100% eggless. Fill your box, then send it to us on WhatsApp.',
};

// The cake designer. Pictures are in public/build. [id, name, dot colour, background tint]
export const designer = {
  title: 'Design your cake',
  text: 'Pick the colours, the drip and what goes on top. We’ll take it from there.',
  note: 'This is a preview to start from. Nakshi will confirm what’s possible, the price and the date.',
  creams: [
    ['blush', 'Blush', '#f4c6cb', '#f7d3d6'], ['ivory', 'Ivory', '#f3ead3', '#f6e4d4'], ['caramel', 'Caramel', '#e3b67f', '#f6dcbb'],
    ['chocolate', 'Chocolate', '#6d4030', '#e8c9bb'], ['pistachio', 'Pistachio', '#d0d8ab', '#e6e8cf'], ['lavender', 'Lavender', '#d6c6e2', '#e9dcec'],
  ],
  drips: [
    ['white', 'White chocolate', '#f3e9d8'], ['chocolate', 'Dark chocolate', '#4c1c18'], ['raspberry', 'Raspberry', '#a3203f'],
    ['caramel', 'Caramel', '#b8702a'], ['pink', 'Rose', '#e08a9d'], ['none', 'No drip', ''],
  ],
  // pictures: top-{id}.webp on the cake, pick-{id}.webp on the button
  tops: [
    ['berries', 'Fresh berries'], ['roses', 'Roses'], ['macarons', 'Macarons'], ['cherries', 'Cherries and cream'], ['cookies', 'Cookies and cream'],
    ['chocolates', 'Chocolates'], ['curls', 'Curls and hazelnuts'], ['truffles', 'Truffles'], ['none', 'Plain'],
  ],
  occasions: ['Birthday', 'Wedding', 'Engagement', 'Anniversary', 'Baby shower', 'Something else'],
  people: ['Up to 10 people', '10 to 20 people', '20 to 40 people', 'More than 40 people'],
};

// PLACEHOLDER: address and hours. The photo and the quote are from Nakshi's Instagram post of 29 September.
export const visit = {
  title: 'Visit our studio',
  text: 'Come and see what’s baking, talk through your cake with Nakshi, or pick up your order.',
  quote: 'When your dream finally becomes a place you can walk into.',
  facts: [['Where', 'Studio address goes here, Ahmedabad'], ['Open', 'Days and hours go here']],
  ask: "Hi Miracle Munchies! I'd like to visit the studio. When is a good time? ",
  alt: 'Nakshi at the counter of her studio, beside a lit arch with the Miracle Munchies name on it',
};

export const gifting = {
  title: 'Gifts they’ll open first',
  text: 'Cookies, brownies, tea cakes and chocolates, boxed for festivals, celebrations and offices. Tell us how many you need and when.',
  ask: "Hi Miracle Munchies! I'd like to order gift boxes. How many and for when: ",
  alt: 'Open rose gift box tied with an ivory ribbon, filled with cookies, truffles and brownies',
};

export const how = {
  title: 'How to order',
  steps: [
    ['Fill your box', 'Add what you like from the menu.'],
    ['Send it to us', 'It opens in WhatsApp, ready to send.'],
    ['We confirm', 'Price, date, and pick-up or delivery.'],
  ],
};

// PLACEHOLDER: her story, in her own words.
export const nakshi = {
  title: 'Baked by Nakshi',
  placeholder: 'Nakshi Shah runs Miracle Munchies from her baking studio in Ahmedabad.',
  todo: 'Her story, in her own words, goes here.',
};

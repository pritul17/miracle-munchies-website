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

// The Design page. Pictures are in public/styles: {id}.webp and {id}-240.webp for the button.
// They are licensed stock photos that show a style, not Nakshi's own cakes. Swap in hers when they arrive.
export const designer = {
  title: 'Design your cake',
  text: 'Start from a style you like or add your own photo. Choose the colour, the flavour and the words, and we’ll take it from there.',
  note: 'The photos show a style to start from. Nakshi will confirm what’s possible, the price and the date.',
  styles: [
    ['berries', 'Berries and drip'], ['macarons', 'Macarons and roses'], ['flowers', 'Fresh flowers'], ['chocolate', 'Chocolate drip'],
    ['rustic', 'Rustic rose'], ['gold', 'Golden celebration'], ['kids', 'Doughnut party'], ['wedding', 'Wedding tiers'],
    ['citrus', 'Orange and spice'], ['forest', 'Black Forest'], ['candy', 'Candy drip'],
  ],
  // the ones that float on the home page: [style id, top colour, bottom colour, picture width, height] ({id}-cut.webp)
  shows: [
    ['berries', '#7c2038', '#b5566c', 1000, 757], ['citrus', '#6f2c0d', '#ab5f27', 1000, 983], ['chocolate', '#3a1a14', '#8c5745', 1000, 939],
    ['kids', '#6f2050', '#b04c86', 1000, 774], ['forest', '#4a0d1d', '#a04c5e', 1000, 827], ['wedding', '#434a26', '#747c47', 726, 1000],
  ],
  creams: [
    ['white', 'White', '#fbf7f0'], ['ivory', 'Ivory', '#f3e6c8'], ['blush', 'Blush', '#f4c6cb'], ['rose', 'Rose', '#e08a9d'], ['lavender', 'Lavender', '#cdb8dd'],
    ['blue', 'Baby blue', '#b9d5e6'], ['pistachio', 'Pistachio', '#c8d2a0'], ['caramel', 'Caramel', '#d9a566'], ['chocolate', 'Chocolate', '#6d4030'],
  ],
  uses: [['copy', 'Make it like this'], ['print', 'Print it on the cake']],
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

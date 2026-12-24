// All site text lives here. The full menu is in menu.json.
export const site = {
  name: 'Miracle Munchies',
  whatsapp: '919904535542',
  phones: ['+91 99045 35542', '+91 87585 88332'],
  email: 'miraclemunchies7@gmail.com',
  instagram: 'https://www.instagram.com/miracle_munchies/',
  address: 'Shop No. 30, First floor, Vraj Vihar 3, Prernatirth Derasar Rd, Jodhpur Village, Ahmedabad, Gujarat 380015',
  // from her Google listing. hours: Sunday first, [opens, closes] or null when closed
  hours: [null, ['11:00', '20:00'], ['11:00', '20:00'], ['11:00', '20:00'], ['11:00', '20:00'], ['11:00', '20:00'], ['11:00', '20:00']],
  geo: [23.0236875, 72.5204911],
  map: 'https://www.google.com/maps/search/?api=1&query=Miracle%20Munchies%20Ahmedabad&query_place_id=ChIJ5xar7GKFXjkRhh38Plg9e1Y',
  rate: 'https://search.google.com/local/writereview?placeid=ChIJ5xar7GKFXjkRhh38Plg9e1Y',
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
    ['citrus', 'Orange and spice'], ['forest', 'Cherries and chocolate'], ['candy', 'Candy drip'],
  ],
  // picture shapes of the cut-outs: [width, height]
  sizes: { berries: [1000, 757], candy: [1000, 604], chocolate: [1000, 939], citrus: [1000, 983], flowers: [862, 662], forest: [1000, 827], gold: [818, 824], kids: [1000, 774], macarons: [879, 887], rustic: [936, 985], wedding: [726, 1000] },
  // the colour behind each one on the Design page: [top, bottom]
  coats: {
    berries: ['#7c2038', '#b5566c'], macarons: ['#8c2f57', '#d17a9a'], flowers: ['#4b2f63', '#9775ae'], chocolate: ['#3a1a14', '#8c5745'], rustic: ['#3d4a33', '#7d8a68'], gold: ['#5b3413', '#ab7a3b'],
    kids: ['#6f2050', '#b04c86'], wedding: ['#75804f', '#b9bf8c'], citrus: ['#6f2c0d', '#ab5f27'], forest: ['#4a0d1d', '#a04c5e'], candy: ['#5c2410', '#b0683a'],
  },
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

// The photo and the quote are from Nakshi's Instagram post of 29 September.
export const visit = {
  title: 'Visit our studio',
  text: 'Talk through your cake with Nakshi or pick up your order. For a cake design, message us first so she can keep time for you.',
  quote: 'When your dream finally becomes a place you can walk into.',
  ask: "Hi Miracle Munchies! I'd like to visit the studio. When is a good time? ",
  alt: 'Nakshi at the counter of her studio, beside a lit arch with the Miracle Munchies name on it',
};

export const gifting = {
  title: 'Gifts they’ll open first',
  text: 'Brownies, cookies, tea cakes and desserts, boxed for your clients, your team or your guests.',
  extras: [['Custom Branding', 'Logo stickers, cards, tags'], ['Custom Menus', 'Choose your flavours, products & budget'], ['Bulk Orders', 'Tell us how many and when']],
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

// From her printed menu
export const nakshi = {
  name: 'Chef Nakshi Shah',
  role: 'Founder, Miracle Munchies. Diploma in Culinary Arts & Pâtisserie, AHLEI Certified.',
  story: 'Chef Nakshi Shah is the founder behind Miracle Munchies, bringing together her passion for culinary arts, creativity and thoughtfully crafted food. She continues to turn her love for baking into creations made to be remembered.',
};

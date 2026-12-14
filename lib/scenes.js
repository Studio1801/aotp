// Concept scenes generated at build time (see scripts/generate-images.mjs).
// gpt-image-1 renders at 1536x1024, 1024x1536 or 1024x1024, so each scene is
// generated at the closest size and center-cropped to its target ratio.

const PLUSH =
  'The plush characters are soft glossy 3D plush toys with pink accents and a small black spiral mark on the forehead: ' +
  'Raury is a round orange lion with a puffy mane, Cottyn is a fluffy white cloud-shaped lamb, Whyspr is a small round white bird with an orange beak.';

const LOOK =
  'Soft diffused daylight-pink lighting, blush pink #ffc7cf as the dominant color with cream and a little warm orange, ' +
  'gentle shadows, shallow depth of field, editorial product photography, calm and premium. ' +
  'No text, no letters, no logos, no signage, no brand names, no people, no hands.';

export const SCENES = [
  {
    id: 'pink-room',
    file: 'pink-room.webp',
    ratio: [16, 9],
    size: '1536x1024',
    alt: 'Concept: a pink event room set for a girls night with a long craft table and paper lanterns',
    prompt: `A pink event room set up for a girls' night: pink walls, one long craft table covered in beads and ribbons, round paper lanterns overhead, rows of tiny pink cups, and three plush characters sitting on the table. ${PLUSH} ${LOOK}`,
  },
  {
    id: 'cart',
    file: 'cart.webp',
    ratio: [16, 9],
    size: '1536x1024',
    alt: 'Concept: a small pink café cart at an outdoor celebration with balloons',
    prompt: `A small pink café cart at an outdoor celebration on a sunny lawn, iced drinks lined up on top of the cart, clusters of pink and cream balloons, a plush lion perched on the cart corner. ${PLUSH} ${LOOK}`,
  },
  {
    id: 'party-table',
    file: 'party-table.webp',
    ratio: [4, 5],
    size: '1024x1536',
    alt: 'Concept: a pink and cream party table with plush toppers on the drinks',
    prompt: `A baby shower or launch party table styled in pink and cream, linen tablecloth, small florals, iced drinks in clear cups each topped with a tiny plush character topper. ${PLUSH} ${LOOK}`,
  },
  {
    id: 'night-cafe',
    file: 'night-cafe.webp',
    ratio: [16, 9],
    size: '1536x1024',
    alt: 'Concept: a café interior glowing pink at night with string lights and a star neon',
    prompt: `A small café interior glowing pink at night, warm string lights, a star-shaped pink neon light on the back wall, the three plush characters sitting together on the counter beside iced drinks. ${PLUSH} ${LOOK.replace('Soft diffused daylight-pink lighting', 'Soft night lighting with a pink glow')}`,
  },
  {
    id: 'drink',
    file: 'drink.webp',
    ratio: [4, 5],
    size: '1024x1536',
    alt: 'Concept: macro of a pink iced drink with a small star charm',
    prompt: `Macro close-up of a pink iced drink in a clear cup with ice, a small silver star charm hanging from the straw, soft pink bokeh background. ${LOOK}`,
  },
  {
    id: 'hero-bg',
    file: 'hero-bg.webp',
    ratio: [21, 9],
    size: '1536x1024',
    alt: '',
    prompt: `A seamless soft blush pink background, very subtle, with faint falling snow and a few tiny soft star sparkles, mostly empty space for text, no objects. ${LOOK}`,
  },
];

export const sceneById = (id) => SCENES.find((s) => s.id === id);

// Until a scene is generated, show one of AOTP's own photos instead.
export const REAL_FALLBACK = {
  'night-cafe': { src: '/aotp/catering-bar.jpg', alt: 'The AOTP catering bar: coupe glasses with pink star drinks under the neon logo' },
  cart: { src: '/aotp/catering-cup.jpg', alt: 'A pink AOTP cup with a lipstick mark on the lid' },
  'pink-room': { src: '/aotp/craft-table.jpg', alt: 'The craft table: beads, polaroids and iced lattes on a pink table' },
  'party-table': { src: '/aotp/crew-holiday.jpg', alt: 'Cottyn, Raury and Whyspr in holiday costumes in a pink winter scene' },
  drink: { src: '/aotp/north-star.jpg', alt: 'The crew in pink hats in the snow under the North Star, cups in hand' },
};

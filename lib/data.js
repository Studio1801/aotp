// Packages, copy and prices come from aotpcafe.com. Nothing here is invented.
export const PACKAGES = [
  {
    id: 'pull',
    name: 'The Pull Up',
    sub: 'Takeover Party',
    desc: 'The café and event space. Your people, our room, doors closed behind you.',
    price: 'from $2,600',
    scene: 'night-cafe',
  },
  {
    id: 'cart',
    name: 'The Cart',
    sub: 'Café cart celebrations',
    desc: "Catering, on the road. The café rolls up to your shower, your launch, your girls' night with the line already open.",
    price: 'from $1,250',
    scene: 'cart',
  },
  {
    id: 'room',
    name: 'The Pink Room',
    sub: 'Book the café',
    desc: 'Photoshoots, parties and hosting. The pink room is yours.',
    price: 'from a flat $26',
    scene: 'pink-room',
  },
  {
    id: 'act',
    name: 'The Activation',
    sub: 'Brand activations',
    desc: 'Your brand in the room, never the whole room.',
    price: 'Quoted to the vision',
    scene: 'party-table',
  },
  {
    id: 'drop',
    name: 'The Drop-Off',
    sub: 'Catering without the cart',
    desc: "Batch carriers and the crew's drinks on your table, nobody to tip.",
    price: 'Quoted to the vision',
    scene: 'drink',
  },
];
export const pkgById = (id) => PACKAGES.find((p) => p.id === id);

export const DRINKS = [
  { name: 'Mynt Condition', note: 'Peppermint latte or matcha' },
  { name: 'Snowball', note: 'Toasted coconut iced latte or matcha' },
  { name: "Baby It's Cold Outside", note: 'Choco Pie cocoa, hot or iced' },
  { name: 'Let It Go', note: 'Iced berry Red Bull' },
  { name: 'Full Gas', note: 'Brigadeiro Latte' },
  { name: 'No Speed Limit', note: 'Brazilian Cherry Limeade' },
];

export const HOURS = [
  'Mon + Wed 7 AM to 3:30 PM',
  'Tue, Thu + Fri 11 AM to 8:30 PM',
  'Sat 9 AM to 4:30 PM',
];

export const STATUSES = ['New', 'Contacted', 'Confirmed', 'Done'];

// Sample requests for the Crew board. Made up, and labeled as such in the UI.
// Dates are offsets in days from today so the board always looks current.
export const SAMPLE_REQUESTS = [
  { id: 's1', name: 'Maya Thompson', occasion: 'Her 30th', pkg: 'pull', inDays: 33, guests: 40, city: 'Tampa', phone: '(813) 555-0142', email: 'maya.t@example.com', vision: 'All pink, Raury drinks for everyone, a polaroid wall. She thinks it is just dinner.', status: 'New' },
  { id: 's2', name: 'Danielle Reyes', occasion: 'Glow Theory skincare launch', pkg: 'act', inDays: 54, guests: 120, city: 'St. Petersburg', phone: '(727) 555-0188', email: 'danielle@example.com', vision: 'Launch night for our new serum. A custom drink in our colors and the cart at the door.', status: 'New' },
  { id: 's3', name: 'Bri Okafor', occasion: 'Baby shower', pkg: 'cart', inDays: 41, guests: 35, city: 'Brandon', phone: '(813) 555-0117', email: 'bri.okafor@example.com', vision: 'Soft and cozy, Cottyn energy. Decaf options for mom please.', status: 'Contacted' },
  { id: 's4', name: 'Sam Patel', occasion: 'Team breakfast', pkg: 'drop', inDays: 25, guests: 25, city: 'Tampa', phone: '(813) 555-0163', email: 'sam.p@example.com', vision: 'Monday 8:30 drop at our office. Mix of hot and iced.', status: 'Contacted' },
  { id: 's5', name: 'Kiara Lewis', occasion: 'Senior photoshoot', pkg: 'room', inDays: 15, guests: 4, city: 'Tampa', phone: '(813) 555-0129', email: 'kiara.l@example.com', vision: 'Two hours in the pink room with my photographer and my mom.', status: 'Confirmed' },
  { id: 's6', name: 'Ana Souza', occasion: "Girls' night", pkg: 'cart', inDays: 20, guests: 18, city: 'Wesley Chapel', phone: '(813) 555-0175', email: 'ana.souza@example.com', vision: 'North Star szn menu, craft table, matching tees.', status: 'Confirmed' },
  { id: 's7', name: 'Lexi Tran', occasion: 'Book club takeover', pkg: 'pull', inDays: 61, guests: 22, city: 'Tampa', phone: '(813) 555-0151', email: 'lexi.tran@example.com', vision: 'Quiet corner energy. Whyspr matcha for the whole club.', status: 'New' },
  { id: 's8', name: 'Jordan Mills', occasion: 'Bridal brunch', pkg: 'room', inDays: -16, guests: 12, city: 'Tampa', phone: '(813) 555-0136', email: 'jordan.m@example.com', vision: 'Brunch with the bridesmaids before the fitting.', status: 'Done' },
];

// Date helpers that stay in local time (date-only strings parse as UTC otherwise).
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const todayLocal = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
export const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmtDate = (s) => { const d = parseIso(s); return `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`; };
export const plusDays = (n) => { const t = todayLocal(); return toIso(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n)); };

export const STORE_KEY = 'aotp-concept-requests';

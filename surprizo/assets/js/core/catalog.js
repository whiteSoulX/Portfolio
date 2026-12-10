// The 20 surprises. Each entry describes its builder form (fields) and
// sample content, so a new creator starts from something that already
// looks finished and only has to make it theirs.

const day = 864e5;
const isoDate = (offsetDays = 0) => new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);
const isoLocal = (offsetDays = 0, hour = 19) => {
  const d = new Date(Date.now() + offsetDays * day);
  d.setHours(hour, 0, 0, 0);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:00`;
};

export const CATEGORIES = [
  { id: 'love', name: 'For your love' },
  { id: 'fun', name: 'Just for fun' },
  { id: 'cel', name: 'Celebrations' },
];

export const MUSIC = [
  { v: 'none', l: 'No music' },
  { v: 'musicbox', l: 'Music box' },
  { v: 'piano', l: 'Soft piano' },
  { v: 'party', l: 'Party bells' },
];

export const TIMEZONES = [
  'Asia/Dhaka', 'Asia/Kolkata', 'Asia/Karachi', 'Asia/Kathmandu', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Qatar',
  'Asia/Singapore', 'Asia/Kuala_Lumpur', 'Asia/Shanghai', 'Asia/Tokyo', 'Asia/Seoul', 'Australia/Sydney',
  'Australia/Melbourne', 'Pacific/Auckland', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Rome',
  'Europe/Madrid', 'Europe/Stockholm', 'Europe/Istanbul', 'Africa/Cairo', 'Africa/Johannesburg',
  'America/New_York', 'America/Toronto', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Vancouver', 'America/Sao_Paulo',
].map((z) => ({ v: z, l: z.split('/').pop().replace(/_/g, ' ') }));

export const TEMPLATES = [
  // ───────────── For your love ─────────────
  {
    id: 'valentine', cat: 'love', emoji: '💘', tint: '#E8174F', music: 'musicbox',
    name: 'Runaway No',
    blurb: 'A glossy 3D heart asks the big question. The No button refuses to be caught.',
    fields: [
      { k: 'question', type: 'text', label: 'Your question', max: 70, def: 'Will you be my Valentine?' },
      { k: 'yes', type: 'text', label: 'Yes button', max: 24, def: 'Yes!' },
      { k: 'pleas', type: 'list', label: 'What the No button says as it runs', item: 'Line', max: 10, min: 2,
        def: ['No', 'Are you sure?', 'Really sure?', 'Think again 🥺', 'Pretty please?', "You're breaking my heart", 'Last chance!'] },
      { k: 'after', type: 'textarea', label: 'Message after they say yes', max: 300,
        def: "I knew it. Dinner's on me this Friday — wear something comfy, we're walking after. 💖" },
    ],
  },
  {
    id: 'bouquet', cat: 'love', emoji: '💐', tint: '#D6336C', music: 'piano',
    name: 'Digital bouquet',
    blurb: 'Pick the flowers. Watch them grow into a bouquet with your note.',
    fields: [
      { k: 'flowers', type: 'chips', label: 'Flowers', min: 1, max: 4,
        options: [
          { v: 'rose', l: '🌹 Rose' }, { v: 'tulip', l: '🌷 Tulip' }, { v: 'sunflower', l: '🌻 Sunflower' },
          { v: 'daisy', l: '🌼 Daisy' }, { v: 'lily', l: '🪷 Lily' }, { v: 'blossom', l: '🌸 Blossom' },
        ], def: ['rose', 'tulip', 'daisy'] },
      { k: 'wrap', type: 'select', label: 'Wrapping paper',
        options: [{ v: 'blush', l: 'Blush pink' }, { v: 'kraft', l: 'Brown kraft' }, { v: 'lilac', l: 'Lilac' }, { v: 'navy', l: 'Midnight blue' }],
        def: 'blush' },
      { k: 'note', type: 'textarea', label: 'Note on the card', max: 240,
        def: 'Just because you make ordinary days feel like spring.' },
    ],
  },
  {
    id: 'openwhen', cat: 'love', emoji: '✉️', tint: '#B5446E', music: 'piano',
    name: '"Open when…" letters',
    blurb: 'A stack of letters for different moods. Some stay sealed until a date.',
    fields: [
      { k: 'letters', type: 'rows', label: 'Letters', item: 'Letter', min: 1, max: 8,
        fields: [
          { k: 'title', type: 'text', label: 'Open when…', max: 40 },
          { k: 'body', type: 'textarea', label: 'Letter', max: 600 },
          { k: 'unlock', type: 'date', label: 'Keep sealed until (optional)' },
        ],
        def: () => [
          { title: 'you miss me', body: "Close your eyes. I'm probably thinking about you right now too. Call me — even if it's late.", unlock: '' },
          { title: "you can't sleep", body: 'Count the things we still have to do together. You will run out of sleep before you run out of list.', unlock: '' },
          { title: 'you need a laugh', body: 'Remember the rickshaw in the rain, the umbrella that flipped, and your face. I still laugh about it.', unlock: '' },
          { title: "it's our anniversary", body: 'Another year of choosing each other. I would choose you again, every single time.', unlock: isoDate(30) },
        ] },
    ],
  },
  {
    id: 'timeline', cat: 'love', emoji: '📖', tint: '#C2255C', music: 'piano', photo: true,
    name: 'Our love story',
    blurb: 'From "how we met" to today, with a live counter of every second together.',
    fields: [
      { k: 'since', type: 'date', label: 'Together since', def: () => isoDate(-640) },
      { k: 'photo', type: 'photo', label: 'Cover photo (optional)' },
      { k: 'events', type: 'rows', label: 'Moments', item: 'Moment', min: 1, max: 8,
        fields: [
          { k: 'date', type: 'date', label: 'Date' },
          { k: 'title', type: 'text', label: 'Title', max: 50 },
          { k: 'text', type: 'textarea', label: 'What happened', max: 240 },
        ],
        def: () => [
          { date: isoDate(-660), title: 'The first hello', text: 'You asked if the seat was free. It was. It still is, for you.' },
          { date: isoDate(-640), title: 'Our first fuchka date', text: 'Too spicy for you, perfect for me. You finished mine anyway.' },
          { date: isoDate(-400), title: 'The long-distance month', text: 'Thirty days, a thousand voice notes.' },
          { date: isoDate(-30), title: 'Today, and every day after', text: 'Still my favourite notification.' },
        ] },
      { k: 'closing', type: 'textarea', label: 'Closing line', max: 200, def: 'And this is only chapter one.' },
    ],
  },
  {
    id: 'jar', cat: 'love', emoji: '🫙', tint: '#E64980', music: 'musicbox',
    name: 'Reasons jar',
    blurb: 'A jar of folded notes — every tap pulls out one reason you love them.',
    fields: [
      { k: 'reasons', type: 'list', label: 'Reasons', item: 'Reason', min: 3, max: 60,
        def: [
          'The way you laugh at your own jokes before the punchline.',
          'You always save me the last bite.',
          'You remember the small things I forget I told you.',
          'Your voice notes are longer than podcasts and I listen to all of them.',
          'You make chai exactly how I like it.',
          'You are brave even when you are scared.',
          'You hold my hand in crowded places.',
          'You believe in me louder than I do.',
          'Your terrible singing in the shower.',
          'You make every plan feel like an adventure.',
        ] },
      { k: 'mode', type: 'select', label: 'How notes come out',
        options: [{ v: 'all', l: 'One per tap' }, { v: 'daily', l: 'One new note each day' }], def: 'all' },
    ],
  },
  {
    id: 'distance', cat: 'love', emoji: '✈️', tint: '#3B5BDB', music: 'piano',
    name: 'Countdown to us',
    blurb: 'For long distance: a plane flies across the map until the day you meet.',
    fields: [
      { k: 'cityA', type: 'text', label: 'Your city', max: 30, def: 'Dhaka' },
      { k: 'tzA', type: 'select', label: 'Your time zone', options: TIMEZONES, def: 'Asia/Dhaka' },
      { k: 'cityB', type: 'text', label: 'Their city', max: 30, def: 'Toronto' },
      { k: 'tzB', type: 'select', label: 'Their time zone', options: TIMEZONES, def: 'America/Toronto' },
      { k: 'meet', type: 'datetime', label: 'When you meet', def: () => isoLocal(45, 18) },
      { k: 'note', type: 'textarea', label: 'Note', max: 220, def: 'Every sunrise here is a goodnight there. Soon it will be the same sky.' },
    ],
  },
  {
    id: 'stars', cat: 'love', emoji: '🌌', tint: '#5F3DC4', music: 'piano',
    name: 'Our night sky',
    blurb: 'A sky for the night you met. The stars draw a heart with your initials.',
    fields: [
      { k: 'date', type: 'date', label: 'The night you met', def: () => isoDate(-500) },
      { k: 'place', type: 'text', label: 'Where', max: 40, def: 'Dhaka' },
      { k: 'note', type: 'textarea', label: 'Message', max: 260, def: 'Out of all the skies in all the cities, I am glad I was under this one with you.' },
    ],
  },
  {
    id: 'proposal', cat: 'love', emoji: '💍', tint: '#7B1E3A', music: 'piano',
    name: 'The ring box',
    blurb: 'A 3D velvet box opens under a spotlight and a diamond ring rises out.',
    fields: [
      { k: 'speech', type: 'textarea', label: 'What you want to say first', max: 500,
        def: "Every plan I make has you in it. Every good day I've had, I wanted to tell you about first. So I'm asking —" },
      { k: 'question', type: 'text', label: 'The question', max: 60, def: 'Will you marry me?' },
      { k: 'yes', type: 'text', label: 'Yes button', max: 30, def: 'Yes, a thousand times' },
    ],
  },

  // ───────────── Just for fun ─────────────
  {
    id: 'apology', cat: 'fun', emoji: '🥺', tint: '#5C7CFA', music: 'none',
    name: 'Forgive me?',
    blurb: 'A soggy kitten says sorry. The No button shrinks every time they press it.',
    fields: [
      { k: 'apology', type: 'textarea', label: 'Your apology', max: 400,
        def: "I was wrong, I was grumpy, and I ate your leftover biryani. I'm sorry. Let me make it up to you." },
      { k: 'yes', type: 'text', label: 'Forgive button', max: 30, def: 'I forgive you' },
      { k: 'pleas', type: 'list', label: 'What the No button says', item: 'Line', min: 2, max: 8,
        def: ['No', 'Still no?', 'Look at the kitten', 'The kitten is crying', 'Fine, I’ll buy two biryanis'] },
      { k: 'after', type: 'textarea', label: 'Message after they forgive you', max: 240, def: 'Best day ever. Biryani is on its way. 🍛' },
    ],
  },
  {
    id: 'quiz', cat: 'fun', emoji: '🧠', tint: '#F08C00', music: 'none',
    name: 'How well do you know me?',
    blurb: 'Write your own questions. They get a score and you find out how they did.',
    fields: [
      { k: 'questions', type: 'rows', label: 'Questions', item: 'Question', min: 1, max: 10,
        fields: [
          { k: 'q', type: 'text', label: 'Question', max: 90 },
          { k: 'a', type: 'text', label: 'Right answer', max: 50 },
          { k: 'b', type: 'text', label: 'Wrong answer', max: 50 },
          { k: 'c', type: 'text', label: 'Wrong answer', max: 50 },
          { k: 'd', type: 'text', label: 'Wrong answer (optional)', max: 50 },
        ],
        def: [
          { q: 'What is my comfort food?', a: 'Khichuri on a rainy day', b: 'Pizza', c: 'Burger', d: 'Sushi' },
          { q: 'What would I do with a free Friday?', a: 'Sleep till noon', b: 'Go hiking', c: 'Clean the house', d: 'Study' },
          { q: 'Which season do I love most?', a: 'Monsoon', b: 'Summer', c: 'Winter', d: 'Spring' },
          { q: 'My go-to drink?', a: 'Milk tea', b: 'Black coffee', c: 'Green tea', d: 'Juice' },
          { q: 'What am I most scared of?', a: 'Cockroaches', b: 'Heights', c: 'The dark', d: 'Exams' },
        ] },
      { k: 'high', type: 'text', label: 'Message for a high score', max: 100, def: 'Okay, you really know me. Bestie certified.' },
      { k: 'low', type: 'text', label: 'Message for a low score', max: 100, def: 'We need to hang out more. Tomorrow?' },
    ],
  },
  {
    id: 'scratch', cat: 'fun', emoji: '🎟️', tint: '#E67700', music: 'none',
    name: 'Scratch card',
    blurb: 'Hide a date invite or a secret under gold foil. They scratch to reveal it.',
    fields: [
      { k: 'headline', type: 'text', label: 'Headline', max: 50, def: "You've got a surprise" },
      { k: 'secret', type: 'textarea', label: 'Hidden message', max: 160, def: 'Saturday, 7 pm. Rooftop dinner. Dress nice. 🌙' },
      { k: 'foil', type: 'select', label: 'Foil colour', options: [{ v: 'gold', l: 'Gold' }, { v: 'silver', l: 'Silver' }, { v: 'rose', l: 'Rose gold' }], def: 'gold' },
    ],
  },
  {
    id: 'puzzle', cat: 'fun', emoji: '🧩', tint: '#0C8599', music: 'none', photo: true,
    name: 'Photo puzzle',
    blurb: 'Your photo, scrambled. They swap tiles to put it back together.',
    fields: [
      { k: 'photo', type: 'photo', label: 'Photo to scramble (a heart pattern is used if you skip this)' },
      { k: 'size', type: 'select', label: 'Difficulty', options: [{ v: '3', l: 'Easy — 3 × 3' }, { v: '4', l: 'Harder — 4 × 4' }], def: '3' },
      { k: 'after', type: 'textarea', label: 'Message when solved', max: 200, def: 'You put us back together. You always do.' },
    ],
  },

  // ───────────── Celebrations ─────────────
  {
    id: 'candles', cat: 'cel', emoji: '🎂', tint: '#F76707', music: 'party',
    name: 'Blow out the candles',
    blurb: 'A 3D cake — they blow into their phone’s mic and the candles really go out.',
    fields: [
      { k: 'age', type: 'number', label: 'Age (optional)', min: 1, max: 120, def: 23 },
      { k: 'wish', type: 'textarea', label: 'Birthday message', max: 300,
        def: 'May this year bring you less traffic, more naps and everything your heart is quietly hoping for.' },
    ],
  },
  {
    id: 'gift', cat: 'cel', emoji: '🎁', tint: '#C92A2A', music: 'party', photo: true,
    name: 'Unwrap a gift',
    blurb: 'A 3D gift box shakes, the lid blasts off and your card rises out of the light.',
    fields: [
      { k: 'inside', type: 'textarea', label: "What's inside", max: 200, def: 'One full day of me doing whatever you want. No complaints. Valid forever.' },
      { k: 'photo', type: 'photo', label: 'Photo inside the box (optional)' },
      { k: 'wrap', type: 'select', label: 'Wrapping', options: [{ v: 'red', l: 'Red & gold' }, { v: 'green', l: 'Green & gold' }, { v: 'blue', l: 'Blue & silver' }, { v: 'pink', l: 'Pink & white' }], def: 'red' },
    ],
  },
  {
    id: 'eid', cat: 'cel', emoji: '🌙', tint: '#2E7D5B', music: 'musicbox',
    name: 'Eid salami card',
    blurb: 'Lanterns, a crescent moon and a cheeky “send salami” button.',
    fields: [
      { k: 'lang', type: 'select', label: 'Card language', options: [{ v: 'bn', l: 'বাংলা' }, { v: 'en', l: 'English' }], def: 'bn' },
      { k: 'message', type: 'textarea', label: 'Eid message', max: 260, def: 'ঈদের আনন্দ ছড়িয়ে পড়ুক তোমার ঘরে। অনেক অনেক শুভেচ্ছা!' },
      { k: 'bkash', type: 'text', label: 'Your bKash number for salami (optional)', max: 14, def: '' },
    ],
  },
  {
    id: 'recap', cat: 'cel', emoji: '🎞️', tint: '#1971C2', music: 'party', photo: true,
    name: 'Our year together',
    blurb: 'A story-style recap of your year with someone, with numbers that count up.',
    fields: [
      { k: 'year', type: 'number', label: 'Year', min: 1990, max: 2100, def: () => new Date().getFullYear() },
      { k: 'stats', type: 'rows', label: 'Numbers', item: 'Number', min: 1, max: 6,
        fields: [{ k: 'value', type: 'text', label: 'Number', max: 12 }, { k: 'label', type: 'text', label: 'What it counts', max: 60 }],
        def: [
          { value: '1240', label: 'hours on calls' },
          { value: '86', label: 'cups of tea together' },
          { value: '9', label: 'times you said "last episode"' },
        ] },
      { k: 'moments', type: 'list', label: 'Highlights', item: 'Highlight', min: 1, max: 8,
        def: ['Cox’s Bazar sunrise', 'The cake that collapsed', 'Your graduation', 'Rain on the rooftop'] },
      { k: 'photo', type: 'photo', label: 'Photo of the year (optional)' },
      { k: 'closing', type: 'textarea', label: 'Closing line', max: 160, def: "Here's to the next one. Same seat, same chaos." },
    ],
  },
  {
    id: 'wishwall', cat: 'cel', emoji: '📌', tint: '#9C36B5', music: 'party',
    name: 'Wishes wall',
    blurb: 'Collect wishes from friends with one link, then send the finished wall.',
    fields: [
      { k: 'occasion', type: 'text', label: 'Headline', max: 50, def: 'Happy birthday!' },
      { k: 'wishes', type: 'rows', label: 'Wishes (friends can add theirs later)', item: 'Wish', min: 1, max: 40,
        fields: [{ k: 'name', type: 'text', label: 'From', max: 30 }, { k: 'text', type: 'textarea', label: 'Wish', max: 220 }, { k: 'color', type: 'hidden', max: 2 }],
        def: [
          { name: 'Rafi', text: 'Happiest birthday to the person who always shows up. Treat soon?' },
          { name: 'Tania', text: 'Another year of you being the funniest one in the group chat.' },
          { name: 'Arif', text: 'Wishing you a year with zero load-shedding and full battery.' },
        ] },
    ],
  },
  {
    id: 'capsule', cat: 'cel', emoji: '⏳', tint: '#087F5B', music: 'piano',
    name: 'Time capsule',
    blurb: 'A message sealed until a date you pick. Until then, only a countdown.',
    fields: [
      { k: 'unlock', type: 'datetime', label: 'Opens on', def: () => isoLocal(7, 9) },
      { k: 'hint', type: 'text', label: 'Hint shown while sealed', max: 80, def: 'Something I want you to read on your first day.' },
      { k: 'message', type: 'textarea', label: 'Sealed message', max: 800,
        def: 'If you are reading this, the day has come. I am proud of you — not for what happens next, but for everything it took to get here.' },
    ],
  },
  {
    id: 'letter', cat: 'cel', emoji: '✍️', tint: '#364FC7', music: 'piano',
    name: 'Handwritten letter',
    blurb: 'Your letter writes itself in ink, line by line, while they watch.',
    fields: [
      { k: 'body', type: 'textarea', label: 'Your letter', max: 1200,
        def: 'Dear you,\n\nI never say this enough, so I am writing it down where you can keep it: thank you. For the late-night talks, the patience, and for being home when home felt far away.\n\nWith all my heart,' },
      { k: 'paper', type: 'select', label: 'Paper', options: [{ v: 'lined', l: 'Lined' }, { v: 'kraft', l: 'Kraft' }, { v: 'rose', l: 'Rose' }], def: 'lined' },
      { k: 'ink', type: 'select', label: 'Ink', options: [{ v: 'blue', l: 'Royal blue' }, { v: 'black', l: 'Black' }, { v: 'red', l: 'Red' }], def: 'blue' },
    ],
  },
  {
    id: 'lantern', cat: 'cel', emoji: '🏮', tint: '#E8590C', music: 'piano',
    name: 'Sky lanterns',
    blurb: '3D lanterns rise over a lake carrying your wish. They can send one back.',
    fields: [
      { k: 'wish', type: 'textarea', label: 'Your wish for them', max: 220, def: 'I wish you a year as warm and bright as you make everyone else’s.' },
      { k: 'count', type: 'number', label: 'Number of lanterns', min: 5, max: 30, def: 14 },
      { k: 'reply', type: 'select', label: 'Let them release a wish back to you?', options: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }], def: 'yes' },
    ],
  },
];

export const byId = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));

export function defaultsFor(t) {
  const d = {};
  for (const f of t.fields) {
    const v = typeof f.def === 'function' ? f.def() : f.def;
    d[f.k] = v === undefined ? (f.type === 'list' || f.type === 'rows' || f.type === 'chips' ? [] : '') : structuredClone(v);
  }
  return d;
}

// Clamps every value from an (untrusted) link to its field's shape.
export function sanitize(t, raw = {}) {
  const out = {};
  const str = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : '');
  const one = (f, v) => {
    switch (f.type) {
      case 'number': { const n = Number(v); return Number.isFinite(n) ? n : ''; }
      case 'photo': return typeof v === 'string' && v.startsWith('blob:') ? v : null;
      case 'select': return f.options.some((o) => o.v === v) ? v : (typeof f.def === 'function' ? f.def() : f.def);
      case 'chips': return Array.isArray(v) ? v.filter((x) => f.options.some((o) => o.v === x)).slice(0, f.max || 9) : [];
      case 'list': return Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, f.max || 20) : [];
      case 'rows': return Array.isArray(v)
        ? v.slice(0, f.max || 10).map((row) => {
          const r = {};
          for (const sf of f.fields) r[sf.k] = one(sf, row?.[sf.k]);
          return r;
        })
        : [];
      default: return str(v, f.max || 400);
    }
  };
  for (const f of t.fields) out[f.k] = one(f, raw[f.k]);
  return out;
}

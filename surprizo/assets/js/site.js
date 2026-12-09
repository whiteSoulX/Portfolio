// Landing page: the stamp gallery, the runaway-No demo and the unread badge.
import { h, $, rand } from './core/ui.js';
import { TEMPLATES, CATEGORIES, defaultsFor } from './core/catalog.js';
import { encode } from './core/codec.js';
import { listEvents, lastRead } from './core/store.js';
import * as fx from './core/fx.js';

// Gallery
const stamps = $('#stamps');
const filters = $('#filters');
const tilts = ['-1.6deg', '1.2deg', '-.6deg', '1.8deg', '-1.1deg', '.7deg'];
const cards = TEMPLATES.map((t, i) => {
  const cat = CATEGORIES.find((c) => c.id === t.cat);
  const a = h('a', { class: 'stamp', href: `create.html?t=${t.id}`, style: { '--tilt': tilts[i % tilts.length] }, 'data-cat': t.cat },
    h('div', { class: 'stamp-art', style: { '--tint': t.tint } }, h('span', { 'aria-hidden': 'true' }, t.emoji), h('em', {}, cat.name)),
    h('h3', {}, t.name),
    h('p', {}, t.blurb),
  );
  stamps.append(a);
  return a;
});
const opts = [{ id: 'all', name: 'All' }, ...CATEGORIES];
for (const c of opts) {
  const n = c.id === 'all' ? TEMPLATES.length : TEMPLATES.filter((t) => t.cat === c.id).length;
  const b = h('button', { type: 'button', 'aria-pressed': String(c.id === 'all') }, c.name, h('small', {}, n));
  b.addEventListener('click', () => {
    filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    cards.forEach((card) => { card.hidden = c.id !== 'all' && card.dataset.cat !== c.id; });
  });
  filters.append(b);
}

// Unread badge
const unread = listEvents().filter((e) => e.time > lastRead()).length;
if (unread) {
  const badge = $('#badge');
  badge.textContent = unread > 9 ? '9+' : unread;
  badge.hidden = false;
  badge.setAttribute('aria-label', `${unread} new`);
}

// Example link: a ready-made Runaway No surprise
(async () => {
  const t = TEMPLATES[0];
  const enc = await encode({ v: 1, t: t.id, id: 'example', c: Date.now(), to: 'Nusrat', from: 'Rafi', mu: t.music, d: defaultsFor(t) });
  $('#exampleLink').href = `view.html?demo=1#${enc}`;
})();

// Hero demo: the No button won't be caught
const demo = $('#demo');
const row = $('#demoRow');
const no = $('#demoNo');
const yes = $('#demoYes');
const cap = $('#demoCap');
const lines = ['Are you sure?', 'Really?', 'Think again 🥺', 'Pretty please?', 'Last chance!'];
let tries = 0;
const dodge = (e) => {
  e?.preventDefault();
  tries++;
  const box = demo.getBoundingClientRect();
  if (!no.classList.contains('loose')) {
    const r = no.getBoundingClientRect();
    row.insertBefore(h('span', { style: { width: r.width + 'px' }, 'aria-hidden': 'true' }), no);
    no.style.left = r.left - box.left + 'px';
    no.style.top = r.top - box.top + 'px';
    no.classList.add('loose');
    demo.append(no);
    no.getBoundingClientRect();
  }
  const w = no.offsetWidth, hh = no.offsetHeight;
  const yr = yes.getBoundingClientRect();
  let x, y, n = 0;
  do {
    x = rand(10, box.width - w - 10);
    y = rand(10, box.height - hh - 10);
    n++;
  } while (n < 40 && x + box.left < yr.right + 10 && x + box.left + w > yr.left - 10 && y + box.top < yr.bottom + 10 && y + box.top + hh > yr.top - 10);
  no.style.left = x + 'px';
  no.style.top = y + 'px';
  no.textContent = lines[Math.min(tries - 1, lines.length - 1)];
  yes.style.transform = `scale(${Math.min(1 + tries * 0.1, 1.5)})`;
  cap.textContent = tries > 2 ? 'Told you. Now press Yes.' : 'It runs away.';
};
no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(e); });
no.addEventListener('pointerdown', dodge);
no.addEventListener('click', dodge);
yes.addEventListener('click', () => {
  const r = yes.getBoundingClientRect();
  fx.hearts({ x: r.left + r.width / 2, y: r.top, count: 40 });
  $('#demoQ').textContent = 'That feeling, in a link.';
  no.remove();
  row.replaceChildren(h('a', { class: 'btn', href: 'create.html?t=valentine' }, 'Make this one'));
  cap.textContent = tries ? `You tried No ${tries} ${tries === 1 ? 'time' : 'times'}. They will too.` : 'Your person gets this, with your words.';
});

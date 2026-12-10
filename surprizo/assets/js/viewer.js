// Opens a surprise from the link fragment, tells the sender it was opened,
// and hands over to the template.
import { h, $, sleep, toast } from './core/ui.js';
import { decode } from './core/codec.js';
import { byId, sanitize } from './core/catalog.js';
import { makeNotifier } from './core/notify.js';
import { isMine, TOPIC_RE } from './core/store.js';
import * as fx from './core/fx.js';
import * as audio from './core/audio.js';

const params = new URLSearchParams(location.search);
const preview = params.has('preview');
const demo = params.has('demo');
const stage = $('#stage');

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

boot().catch((err) => {
  console.error(err);
  lost('This surprise could not be opened', 'Something in the link was damaged. Ask the sender to copy the whole link and send it again.');
});

async function boot() {
  const hash = location.hash.slice(1);
  if (!hash) {
    return lost('Nothing here yet', 'Surprizo links carry the surprise inside them. This one is empty — maybe it was cut off while being sent.');
  }
  let p;
  try {
    p = await decode(hash);
  } catch {
    return lost('This link is incomplete', 'The surprise lives inside the link, and part of it is missing. Ask the sender to copy the whole link again.');
  }
  const t = byId[p?.t];
  if (!t || p.v !== 1) return lost('Unknown surprise', 'This link was made with a version of Surprizo that no longer exists.');

  const data = sanitize(t, p.d || {});
  const toRaw = clean(p.to, 40);
  const fromRaw = clean(p.from, 40);
  const id = clean(p.id, 24);
  const topic = typeof p.n === 'string' && TOPIC_RE.test(p.n) ? p.n : null;
  const created = Number.isFinite(Number(p.c)) ? Number(p.c) : Date.now();
  const music = ['musicbox', 'piano', 'party', 'none'].includes(p.mu) ? p.mu : t.music;
  const mine = !!id && isMine(id);
  const live = !preview && !demo && !mine && !!topic;
  const collect = p.k === 'collect';
  const notify = live ? makeNotifier({ id, n: topic }, t.name) : () => {};
  const who = toRaw || 'Someone';

  document.title = fromRaw ? `${fromRaw} sent you a surprise` : 'You have a surprise';
  document.documentElement.style.setProperty('--tint', t.tint);
  fx.setPalette([t.tint, '#FFB627', '#FF85B3', '#ffffff', '#7B5CFF', '#2E7D5B']);

  const mod = await import(`./t/${t.id}.js`);
  if (mod.css) document.head.append(h('style', { text: mod.css }));

  if (live && !collect) notify('open', `${who} opened your surprise ${t.emoji}`, `${t.name}, opened just now`, { emoji: 'eyes', key: 'open' });
  if (mine && !preview && !collect) ownerBanner();

  const ctx = {
    t, id, created, preview, demo, mine,
    to: toRaw || 'you',
    from: fromRaw || 'Someone',
    toRaw, fromRaw, who,
    topic,
    // Tells the sender something happened. `title` is what their phone shows.
    act(title, { emoji = 'sparkles', key, message, name, color } = {}) {
      notify('act', title, message || `${t.emoji} ${t.name}`, { emoji, key, name, color });
    },
    rawNotify: notify,
    fx, audio, toast, sleep,
    finale,
  };

  if (collect && mod.collect) {
    await mod.collect(stage, ctx);
    return;
  }

  if (!preview && !mod.noGate) {
    await openGate(t, ctx);
  }
  if (!preview && music !== 'none') {
    audio.playMusic(music);
    soundButton();
  }
  await mod.mount(stage, data, ctx);
}

// Prefer the 3D envelope; fall back to the CSS one when WebGL is missing,
// motion is reduced, or the 3D code takes too long to arrive.
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

async function openGate(t, ctx) {
  if (!hasWebGL() || matchMedia('(prefers-reduced-motion: reduce)').matches) return gate(t, ctx);
  // Shown while the 3D code downloads, so the screen is never blank.
  const pre = h('div', { class: 'pregate', 'aria-hidden': 'true' },
    h('p', { class: 'gate-to' }, ctx.toRaw ? `For ${ctx.toRaw}` : 'For you'),
    h('span', { class: 'pregate-glow' }));
  document.body.append(pre);
  try {
    const mod = await Promise.race([
      import('./core/gate3d.js'),
      new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 9000)),
    ]);
    document.head.append(h('style', { text: mod.css }));
    const done = mod.gate3d({ t, to: ctx.toRaw, from: ctx.fromRaw, audio, fx });
    setTimeout(() => pre.remove(), 1200);
    await done;
  } catch (err) {
    if (err?.message !== 'slow') console.warn('3D opening unavailable:', err);
    pre.remove();
    await gate(t, ctx);
  }
}

function gate(t, ctx) {
  return new Promise((resolve) => {
    const seal = h('span', { class: 'env-seal', 'aria-hidden': 'true' }, t.emoji);
    const env = h('button', { class: 'env', type: 'button', 'aria-label': 'Open the envelope' },
      h('span', { class: 'env-back' }),
      h('span', { class: 'env-letter' }),
      h('span', { class: 'env-front' }),
      h('span', { class: 'env-flap' }),
      seal,
    );
    const g = h('div', { class: 'gate', role: 'dialog', 'aria-label': 'A sealed surprise' },
      h('h1', { class: 'gate-to' }, ctx.toRaw ? `For ${ctx.toRaw}` : 'For you'),
      env,
      h('p', { class: 'gate-sub' }, ctx.fromRaw ? `${ctx.fromRaw} sealed something in here for you.` : 'Someone sealed something in here for you.'),
      h('p', { class: 'gate-hint' }, 'Tap the seal to open'),
    );
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      audio.unlock();
      audio.sfx('paper');
      g.classList.add('open');
      setTimeout(() => {
        g.classList.add('out');
        resolve();
      }, 900);
      setTimeout(() => g.remove(), 2200);
    };
    env.addEventListener('click', open);
    document.body.append(g);
    env.focus({ preventScroll: true });
  });
}

function soundButton() {
  const b = h('button', { class: 'sound-btn', type: 'button', 'aria-label': 'Mute music', title: 'Mute music' }, '🔊');
  b.addEventListener('click', () => {
    const m = !audio.isMuted();
    audio.setMuted(m);
    b.textContent = m ? '🔇' : '🔊';
    b.setAttribute('aria-label', m ? 'Play music' : 'Mute music');
  });
  document.body.append(b);
}

function ownerBanner() {
  const close = h('button', { type: 'button', 'aria-label': 'Hide this note' }, '✕');
  const b = h('div', { class: 'owner-banner', role: 'note' },
    h('span', {}, '👋'),
    h('span', {}, 'You made this one, so opening it here won’t alert you. ',
      h('a', { href: 'moments.html' }, 'See who opened it')),
    close,
  );
  close.addEventListener('click', () => b.remove());
  document.body.append(b);
  setTimeout(() => b.remove(), 9000);
}

let finaleShown = false;
function finale({ delay = 1800 } = {}) {
  if (finaleShown) return;
  finaleShown = true;
  const replay = h('button', { class: 'sz-btn ghost', type: 'button', style: { color: '#fff' } }, '↺ Play again');
  replay.addEventListener('click', () => location.reload());
  const bar = h('div', { class: 'finale-bar' },
    replay,
    preview ? null : h('a', { class: 'sz-btn', href: 'index.html#gallery' }, 'Make one for someone'),
  );
  document.body.append(bar);
  setTimeout(() => bar.classList.add('show'), delay);
}

function lost(title, text) {
  stage.replaceChildren(
    h('section', { class: 'lost' },
      h('h1', {}, title),
      h('p', {}, text),
      h('a', { class: 'sz-btn primary', href: 'index.html' }, 'Make a surprise'),
    ),
  );
}

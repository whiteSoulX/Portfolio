import { h } from '../core/ui.js';

export const css = `
.pz{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:34px 16px 150px;color:#E6FCF5;text-align:center;background:linear-gradient(180deg,#0B4F5C 0%,#0C8599 100%)}
.pz h1{font-family:var(--display);font-size:clamp(1.8rem,7.5vw,2.6rem);margin:0;line-height:1.08;color:#FFF3BF}
.pz-sub{margin:8px 0 16px;opacity:.85}
.pz-stats{display:flex;gap:18px;justify-content:center;font-weight:700;margin-bottom:12px;font-variant-numeric:tabular-nums}
.pz-board{position:relative;width:min(90vw,380px);aspect-ratio:1;border-radius:14px;background:rgba(0,0,0,.25);box-shadow:0 18px 40px rgba(0,0,0,.35);transition:box-shadow .6s}
.pz-tile{position:absolute;border:0;padding:0;cursor:pointer;border-radius:6px;background-repeat:no-repeat;transition:left .28s cubic-bezier(.3,1.2,.5,1),top .28s cubic-bezier(.3,1.2,.5,1),inset .5s,border-radius .5s,box-shadow .2s;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.pz-tile.sel{box-shadow:inset 0 0 0 4px #FFD43B,0 0 0 3px rgba(255,212,59,.4);z-index:2}
.pz-board.solved{box-shadow:0 0 0 6px #FFD43B,0 0 60px rgba(255,212,59,.6)}
.pz-board.solved .pz-tile{border-radius:0;box-shadow:none;cursor:default}
.pz-after{font-family:var(--serif);font-style:italic;font-size:1.4rem;line-height:1.4;max-width:28ch;margin:22px auto 4px;opacity:0;transition:opacity 1s .4s}
.pz-after.in{opacity:1}
.pz-from{font-family:var(--hand);font-size:1.5rem;color:#FFF3BF;margin:0;opacity:0;transition:opacity 1s .8s}
.pz-from.in{opacity:1}
.pz-peek{margin-top:14px}
`;

function fallbackArt() {
  const c = document.createElement('canvas');
  c.width = c.height = 480;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 480, 480);
  g.addColorStop(0, '#FF6B9A'); g.addColorStop(0.5, '#FFB627'); g.addColorStop(1, '#7B5CFF');
  x.fillStyle = g; x.fillRect(0, 0, 480, 480);
  x.font = '64px system-ui, "Apple Color Emoji", "Segoe UI Emoji"';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const icons = ['💖', '🌸', '⭐', '🫶', '🌙', '✨'];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) x.fillText(icons[(r * 4 + k) % icons.length], 60 + k * 120, 60 + r * 120);
  x.fillStyle = 'rgba(255,255,255,.9)';
  x.font = 'bold 96px Georgia, serif';
  x.fillText('♥', 240, 240);
  return c.toDataURL('image/jpeg', 0.85);
}

function squareFrom(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = 480;
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 480, 480);
      resolve(c.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => resolve(fallbackArt());
    img.src = url;
  });
}

export async function mount(root, d, ctx) {
  const N = d.size === '4' ? 4 : 3;
  const src = d.photo ? await squareFrom(d.photo) : fallbackArt();
  const board = h('div', { class: 'pz-board', role: 'grid', 'aria-label': 'Photo puzzle' });
  const movesEl = h('span', {}, 'Moves 0');
  const timeEl = h('span', {}, '0:00');
  const after = h('p', { class: 'pz-after' }, d.after || '');
  const from = h('p', { class: 'pz-from' }, `— ${ctx.from}`);
  const peek = h('button', { class: 'sz-btn ghost pz-peek', type: 'button', style: { color: '#E6FCF5' } }, 'Hold to peek');
  root.replaceChildren(h('section', { class: 'pz' },
    h('h1', {}, 'Put us back together'),
    h('p', { class: 'pz-sub' }, 'Tap two tiles to swap them.'),
    h('div', { class: 'pz-stats' }, movesEl, timeEl),
    board, after, from, peek,
  ));

  const total = N * N;
  const pos = [...Array(total).keys()];
  do {
    for (let i = total - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pos[i], pos[j]] = [pos[j], pos[i]]; }
  } while (pos.filter((p, i) => p === i).length > total / 3);

  const gap = 0.6;
  const tiles = pos.map((_, i) => {
    const t = h('button', { class: 'pz-tile', type: 'button', 'aria-label': `Tile ${i + 1}` });
    t.style.backgroundImage = `url(${src})`;
    t.style.backgroundSize = `${N * 100}% ${N * 100}%`;
    t.style.backgroundPosition = `${(i % N) * 100 / (N - 1)}% ${Math.floor(i / N) * 100 / (N - 1)}%`;
    t.style.width = `calc(${100 / N}% - ${gap * 2}%)`;
    t.style.height = `calc(${100 / N}% - ${gap * 2}%)`;
    board.append(t);
    return t;
  });
  const place = () => tiles.forEach((t, i) => {
    t.style.left = `calc(${(pos[i] % N) * 100 / N}% + ${gap}%)`;
    t.style.top = `calc(${Math.floor(pos[i] / N) * 100 / N}% + ${gap}%)`;
  });
  place();

  let sel = null, moves = 0, started = 0, solved = false;
  const timer = setInterval(() => {
    if (!started || solved) return;
    const s = Math.floor((Date.now() - started) / 1000);
    timeEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }, 500);

  tiles.forEach((t, i) => t.addEventListener('click', () => {
    if (solved) return;
    if (!started) started = Date.now();
    if (sel === null) { sel = i; t.classList.add('sel'); ctx.audio.sfx('tick'); return; }
    tiles[sel].classList.remove('sel');
    if (sel !== i) {
      [pos[sel], pos[i]] = [pos[i], pos[sel]];
      moves++;
      movesEl.textContent = `Moves ${moves}`;
      ctx.audio.sfx('pop');
      place();
      if (pos.every((p, k) => p === k)) win();
    }
    sel = null;
  }));

  const win = () => {
    solved = true;
    clearInterval(timer);
    setTimeout(() => {
      board.classList.add('solved');
      tiles.forEach((t, i) => {
        t.style.width = `${100 / N}%`; t.style.height = `${100 / N}%`;
        t.style.left = `${(i % N) * 100 / N}%`; t.style.top = `${Math.floor(i / N) * 100 / N}%`;
      });
      after.classList.add('in'); from.classList.add('in');
      peek.remove();
      ctx.fx.confetti({ count: 180 });
      ctx.audio.sfx('success');
      ctx.act(`${ctx.who} solved your photo puzzle 🧩`, { emoji: 'jigsaw', key: 'solved', message: `${timeEl.textContent} minutes, ${moves} moves.` });
      ctx.finale({ delay: 2500 });
    }, 350);
  };

  const showAll = (on) => tiles.forEach((t, i) => {
    const p = on ? i : pos[i];
    t.style.left = `calc(${(p % N) * 100 / N}% + ${gap}%)`;
    t.style.top = `calc(${Math.floor(p / N) * 100 / N}% + ${gap}%)`;
  });
  peek.addEventListener('pointerdown', () => showAll(true));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => peek.addEventListener(ev, () => !solved && showAll(false)));
}

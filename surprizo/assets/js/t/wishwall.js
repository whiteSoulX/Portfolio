import { h } from '../core/ui.js';

export const css = `
.ww{min-height:100dvh;padding:40px 14px 150px;color:#3A2210;background:radial-gradient(circle at 30% 40%,rgba(120,70,30,.18) 1px,transparent 2px) 0 0/9px 9px,radial-gradient(circle at 70% 70%,rgba(255,255,255,.25) 1px,transparent 2px) 0 0/13px 13px,#D9A877}
.ww-head{text-align:center;max-width:560px;margin:0 auto 26px}
.ww-head h1{font-family:var(--display);font-size:clamp(2.1rem,9vw,3.4rem);margin:0;line-height:1.05;color:#8E1B4A;text-shadow:0 2px 0 rgba(255,255,255,.4)}
.ww-head p{margin:8px 0 14px;font-weight:600}
.ww-board{columns:2 160px;column-gap:14px;max-width:760px;margin:0 auto}
.ww-note{break-inside:avoid;position:relative;display:block;width:100%;margin:0 0 16px;border:0;text-align:left;cursor:pointer;padding:26px 14px 14px;background:var(--c);color:#2A1A10;border-radius:3px;box-shadow:0 10px 18px rgba(80,40,10,.25);transform:rotate(var(--r));animation:wwDrop .7s cubic-bezier(.3,1.5,.5,1) both;animation-delay:var(--dl)}
.ww-note::before{content:"";position:absolute;top:8px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FF8FA3,#C2255C);box-shadow:0 2px 3px rgba(0,0,0,.35)}
@keyframes wwDrop{from{opacity:0;transform:translateY(-40px) rotate(calc(var(--r) * -3)) scale(1.1)}}
.ww-note p{font-family:var(--hand);font-size:1.4rem;line-height:1.2;margin:0}
.ww-note small{display:block;margin-top:8px;font-weight:700;font-size:.9rem;opacity:.75}
.ww-show{position:fixed;inset:0;z-index:60;background:#2A1033;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px 24px;text-align:center}
.ww-show p{font-family:var(--hand);font-size:clamp(1.9rem,8vw,3rem);line-height:1.2;max-width:22ch;margin:0;animation:wwFade .6s both}
.ww-show small{font-size:1.1rem;margin-top:18px;opacity:.85;animation:wwFade .6s .2s both}
@keyframes wwFade{from{opacity:0;transform:translateY(16px)}}
.ww-show nav{position:absolute;bottom:calc(28px + env(safe-area-inset-bottom));display:flex;gap:10px}
.ww-form{max-width:440px;margin:0 auto;background:#FFF8E7;border-radius:16px;padding:22px 18px;box-shadow:0 14px 30px rgba(80,40,10,.25)}
.ww-form label{display:block;font-weight:700;margin:14px 0 6px}
.ww-form input,.ww-form textarea{width:100%;font:inherit;font-size:1.05rem;padding:12px 14px;border-radius:12px;border:2px solid #E3C9A0;background:#fff;color:#2A1A10}
.ww-form textarea{min-height:120px;resize:vertical;font-family:var(--hand);font-size:1.4rem;line-height:1.2}
.ww-form input:focus,.ww-form textarea:focus{outline:none;border-color:#C2255C}
.ww-colors{display:flex;gap:10px}
.ww-colors button{width:38px;height:38px;border-radius:8px;border:3px solid transparent;cursor:pointer}
.ww-colors button[aria-pressed="true"]{border-color:#2A1033}
.ww-form .sz-btn{width:100%;margin-top:18px}
.ww-err{color:#C92A2A;font-weight:600;margin:10px 0 0;min-height:1.2em}
`;

export const NOTE_COLORS = ['#FFF3A3', '#FFD1DC', '#C9F2D7', '#CFE3FF', '#E9D5FF', '#FFE0C2'];

export function mount(root, d, ctx) {
  const wishes = d.wishes.filter((w) => w.text);
  const board = h('div', { class: 'ww-board' });
  wishes.forEach((w, i) => {
    const note = h('button', { class: 'ww-note', type: 'button', style: { '--c': NOTE_COLORS[(/^\d$/.test(w.color || '') ? +w.color : i) % NOTE_COLORS.length], '--r': ((i * 47) % 7 - 3) + 'deg', '--dl': 0.15 + i * 0.12 + 's' } },
      h('p', {}, w.text), h('small', {}, `— ${w.name || 'A friend'}`));
    note.addEventListener('click', () => play(i));
    board.append(note);
  });
  const playBtn = h('button', { class: 'sz-btn primary', type: 'button', style: { '--tint': '#8E1B4A' } }, '▶ Play as a slideshow');
  playBtn.addEventListener('click', () => play(0));
  const last = board.lastElementChild;
  root.replaceChildren(h('section', { class: 'ww' },
    h('header', { class: 'ww-head' },
      h('h1', {}, d.occasion ? (ctx.toRaw ? `${d.occasion.replace(/[!.]$/, '')}, ${ctx.toRaw}!` : d.occasion) : `For ${ctx.to}`),
      h('p', {}, `${wishes.length} ${wishes.length === 1 ? 'wish' : 'wishes'} from your people, collected by ${ctx.from}`),
      playBtn,
    ),
    board,
  ));
  setTimeout(() => ctx.audio.sfx('pop'), 300);

  if (last) {
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) {
        io.disconnect();
        ctx.act(`${ctx.who} read all ${wishes.length} wishes on your wall 📌`, { emoji: 'pushpin', key: 'read' });
        ctx.finale({ delay: 2500 });
      }
    }, { threshold: 0.6 });
    setTimeout(() => io.observe(last), 1500);
  }

  function play(start) {
    let k = start;
    const text = h('div');
    const close = h('button', { class: 'sz-btn', type: 'button' }, 'Close');
    const next = h('button', { class: 'sz-btn ghost', type: 'button' }, 'Next');
    const show = h('div', { class: 'ww-show', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Wishes slideshow' }, text, h('nav', {}, next, close));
    const render = () => {
      const w = wishes[k];
      show.style.background = ['#2A1033', '#8E1B4A', '#2E7D5B', '#1971C2', '#E8590C'][k % 5];
      text.replaceChildren(h('p', {}, w.text), h('small', {}, `— ${w.name || 'A friend'}`));
    };
    let timer = setInterval(() => { k = (k + 1) % wishes.length; render(); }, 4200);
    next.addEventListener('click', () => { k = (k + 1) % wishes.length; render(); clearInterval(timer); timer = setInterval(() => { k = (k + 1) % wishes.length; render(); }, 4200); });
    close.addEventListener('click', () => { clearInterval(timer); show.remove(); });
    render();
    document.body.append(show);
    close.focus();
    ctx.fx.confetti({ count: 90 });
    ctx.act(`${ctx.who} is playing your wishes slideshow 📌`, { emoji: 'tada', key: 'play' });
  }
}

// The page friends see when the organiser shares the "add your wish" link.
export function collect(root, ctx) {
  let color = 0;
  const name = h('input', { id: 'wwName', maxlength: '30', autocomplete: 'name', placeholder: 'e.g. Rafi' });
  const text = h('textarea', { id: 'wwText', maxlength: '220', placeholder: 'Write something they will smile at' });
  const err = h('p', { class: 'ww-err', role: 'alert' });
  const colors = h('div', { class: 'ww-colors' }, NOTE_COLORS.map((c, i) => {
    const b = h('button', { type: 'button', style: { background: c }, 'aria-label': `Note colour ${i + 1}`, 'aria-pressed': String(i === 0) });
    b.addEventListener('click', () => { color = i; colors.querySelectorAll('button').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); });
    return b;
  }));
  const send = h('button', { class: 'sz-btn primary', type: 'submit', style: { '--tint': '#8E1B4A' } }, 'Pin my wish');
  const form = h('form', { class: 'ww-form' },
    h('label', { for: 'wwName' }, 'Your name'), name,
    h('label', { for: 'wwText' }, 'Your wish'), text,
    h('label', {}, 'Note colour'), colors,
    err, send,
  );
  const who = ctx.toRaw || 'them';
  root.replaceChildren(h('section', { class: 'ww' },
    h('header', { class: 'ww-head' },
      h('h1', {}, `Add a wish for ${who}`),
      h('p', {}, `${ctx.from} is collecting wishes for a surprise wall. ${who === 'them' ? 'They' : who} won’t see it until it’s ready.`),
    ),
    form,
  ));
  if (ctx.mine) err.textContent = 'You made this link, so wishes you add here are not sent. Share it with friends instead.';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = name.value.trim(), t = text.value.trim();
    if (!n || !t) { err.textContent = 'Add your name and a wish, then pin it.'; return; }
    if (!ctx.topic) { err.textContent = 'This link has no organiser attached, so the wish can’t be delivered.'; return; }
    ctx.rawNotify('wish', `${n} pinned a wish for ${ctx.who}`, t, { emoji: 'pushpin', key: 'w' + Date.now(), name: n, color: String(color) });
    ctx.audio.sfx('success');
    ctx.fx.confetti({ count: 120 });
    const again = h('button', { class: 'sz-btn', type: 'button' }, 'Add another wish');
    again.addEventListener('click', () => collect(root, ctx));
    form.replaceChildren(h('h2', { style: { margin: 0 } }, 'Pinned!'), h('p', {}, `${ctx.from} will add your wish to the wall for ${who}.`), again);
  });
}

import { h, rand } from '../core/ui.js';

export const css = `
.jr{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:40px 18px 140px;background:radial-gradient(100% 60% at 50% 30%,#FFF1E6 0%,#FFD9DF 60%,#FFC1CC 100%);color:#4A1030;text-align:center}
.jr h1{font-family:var(--display);font-size:clamp(2rem,8vw,3rem);color:#D6336C;margin:0;line-height:1.08;max-width:14ch}
.jr-sub{margin:10px 0 0;opacity:.8}
.jr-jar{position:relative;margin-top:22px;width:min(66vw,250px);cursor:pointer;border:0;background:none;padding:0}
.jr-jar svg{width:100%;height:auto;display:block;filter:drop-shadow(0 16px 20px rgba(150,40,80,.22))}
.jr-jar.wobble{animation:jrWobble .55s ease}
@keyframes jrWobble{25%{transform:rotate(-6deg)}50%{transform:rotate(5deg)}75%{transform:rotate(-3deg)}}
.jr-count{margin:16px 0 0;font-weight:700}
.jr-note{position:fixed;left:50%;top:50%;z-index:40;width:min(86vw,340px);min-height:170px;margin:-95px 0 0 calc(min(86vw,340px)/-2);background:var(--c,#FFF3A3);color:#3A1A10;border-radius:4px;padding:26px 22px 18px;box-shadow:0 20px 50px rgba(90,20,50,.3);transform-origin:50% 0;animation:jrFly .8s cubic-bezier(.2,.9,.3,1.1) both}
@keyframes jrFly{0%{transform:translate(0,180px) scale(.15) rotate(30deg);opacity:0}55%{transform:translate(0,-20px) scale(.5) rotate(-6deg);opacity:1}100%{transform:none}}
.jr-note p{font-family:var(--hand);font-size:1.7rem;line-height:1.2;margin:0}
.jr-note small{display:block;margin-top:12px;font-weight:600;opacity:.6}
.jr-note .sz-btn{margin-top:14px;min-height:42px;font-size:.95rem}
.jr-shade{position:fixed;inset:0;z-index:39;background:rgba(60,10,30,.35)}
`;

const NOTE_COLORS = ['#FFF3A3', '#FFD1DC', '#C9F2D7', '#CFE3FF', '#E9D5FF', '#FFE0C2'];

function jarSvg() {
  let notes = '';
  for (let i = 0; i < 22; i++) {
    const x = rand(58, 182), y = rand(140, 300), r = rand(-50, 50);
    notes += `<rect x="${x}" y="${y}" width="${rand(22, 30)}" height="${rand(12, 17)}" rx="2" fill="${NOTE_COLORS[i % NOTE_COLORS.length]}" stroke="rgba(0,0,0,.08)" transform="rotate(${r} ${x} ${y})"/>`;
  }
  return `<svg viewBox="0 0 240 330" aria-hidden="true">
    <defs><clipPath id="jrClip"><path d="M60 92h120c0 22 30 30 30 70v120c0 24-16 38-40 38H70c-24 0-40-14-40-38V162c0-40 30-48 30-70z"/></clipPath>
      <linearGradient id="jrGlass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient></defs>
    <g clip-path="url(#jrClip)">${notes}</g>
    <path d="M60 92h120c0 22 30 30 30 70v120c0 24-16 38-40 38H70c-24 0-40-14-40-38V162c0-40 30-48 30-70z" fill="url(#jrGlass)" stroke="rgba(255,255,255,.9)" stroke-width="4"/>
    <path d="M52 140c-6 20-6 120 0 150" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6" fill="none"/>
    <rect x="52" y="56" width="136" height="38" rx="9" fill="#C98A4B"/><rect x="52" y="70" width="136" height="10" fill="#E8174F"/>
    <path d="M150 75c18-22 34-8 22 2-10 8-22 0-22-2zm0 0c-4 20 10 30 16 22" fill="#E8174F"/>
    <rect x="70" y="210" width="100" height="56" rx="6" fill="#FFF8EE" stroke="#E7C9A9" stroke-width="2" transform="rotate(-4 120 238)"/>
    <text x="120" y="243" text-anchor="middle" font-family="Caveat, cursive" font-size="26" fill="#D6336C" transform="rotate(-4 120 238)">open me</text>
  </svg>`;
}

export function mount(root, d, ctx) {
  const reasons = d.reasons.length ? d.reasons : ['You.'];
  const n = reasons.length;
  const daily = d.mode === 'daily';
  const daysIn = Math.floor((Date.now() - ctx.created) / 864e5);
  const available = daily && !ctx.preview ? Math.min(n, daysIn + 1) : n;
  let idx = 0;

  const count = h('p', { class: 'jr-count' });
  const setCount = () => {
    count.textContent = idx >= available
      ? (daily && available < n ? 'That’s today’s note. A new one unlocks tomorrow.' : `You’ve read all ${n}. Shake it again from the start?`)
      : `${available - idx} ${available - idx === 1 ? 'note' : 'notes'} waiting`;
  };
  setCount();
  const jar = h('button', { class: 'jr-jar', type: 'button', 'aria-label': 'Pull a note from the jar', svg: jarSvg() });

  root.replaceChildren(h('section', { class: 'jr' },
    h('h1', {}, `${n} reasons I love you`),
    h('p', { class: 'jr-sub' }, daily ? `From ${ctx.from}. One new reason every day.` : `From ${ctx.from}. Tap the jar.`),
    jar, count,
  ));

  let open = null;
  jar.addEventListener('click', () => {
    if (open) return;
    jar.classList.remove('wobble');
    void jar.offsetWidth;
    jar.classList.add('wobble');
    if (idx >= available) {
      if (daily && available < n) { ctx.toast('Come back tomorrow for the next one'); return; }
      idx = 0;
    }
    const i = idx++;
    ctx.audio.sfx('paper');
    const next = h('button', { class: 'sz-btn primary', type: 'button' }, idx < available ? 'Fold it, pull another' : 'Fold it');
    const shade = h('div', { class: 'jr-shade' });
    const note = h('div', { class: 'jr-note', role: 'dialog', 'aria-label': `Reason ${i + 1}`, style: { '--c': NOTE_COLORS[i % NOTE_COLORS.length] } },
      h('p', {}, reasons[i]), h('small', {}, `Reason ${i + 1} of ${n}`), next);
    open = note;
    document.body.append(shade, note);
    next.focus();
    const close = () => {
      note.remove(); shade.remove(); open = null; setCount();
      if (idx >= available && !daily) {
        ctx.fx.hearts({ count: 50 });
        ctx.act(`${ctx.who} read all ${n} reasons in your jar 🫙`, { emoji: 'heart', key: 'all' });
        ctx.finale({ delay: 800 });
      }
    };
    next.addEventListener('click', close);
    shade.addEventListener('click', close);
    if (i === 0) ctx.act(`${ctx.who} pulled the first note from your jar 🫙`, { emoji: 'love_letter', key: 'first' });
    if (daily) ctx.finale({ delay: 2500 });
    setCount();
  });
}

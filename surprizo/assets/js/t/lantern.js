import { h, rand, reduceMotion } from '../core/ui.js';

export const css = `
.ln{position:relative;min-height:100dvh;overflow:hidden;color:#FFF1E0;background:linear-gradient(180deg,#0B0E2C 0%,#2B1B4A 38%,#7A3B4A 60%,#E8794A 72%,#1B1530 72.2%,#120E24 100%)}
.ln-water{position:absolute;left:0;right:0;top:72%;bottom:0;background:repeating-linear-gradient(180deg,transparent 0 10px,rgba(255,180,120,.07) 10px 11px);animation:lnRipple 6s linear infinite}
@keyframes lnRipple{to{background-position:0 22px}}
.ln-sky{position:absolute;inset:0;pointer-events:none}
.ln-l{position:absolute;bottom:26%;width:var(--w);height:calc(var(--w) * 1.25);animation:lnRise var(--t) linear forwards;animation-delay:var(--dl);opacity:0}
.ln-l i{position:absolute;inset:0;clip-path:polygon(12% 0,88% 0,100% 100%,0 100%);border-radius:3px;background:linear-gradient(180deg,#FFB561,#FF7A2F 70%,#D9480F);box-shadow:0 0 30px 8px rgba(255,150,60,.55)}
.ln-l b{position:absolute;left:30%;right:30%;bottom:-6%;height:22%;border-radius:50%;background:radial-gradient(circle,#FFF6C4,#FFB347 60%,transparent 70%);animation:lnFlick .18s infinite alternate}
.ln-l::after{content:"";position:absolute;left:-60%;right:-60%;top:-40%;bottom:-40%;border-radius:50%;background:radial-gradient(circle,rgba(255,170,80,.35),transparent 65%)}
.ln-l.me i{background:linear-gradient(180deg,#FFF3BF,#FFD43B 70%,#F59F00);box-shadow:0 0 40px 12px rgba(255,212,59,.6)}
@keyframes lnFlick{to{transform:scale(1.15);opacity:.85}}
@keyframes lnRise{0%{opacity:0;transform:translate(0,0) scale(1)}8%{opacity:1}50%{transform:translate(var(--sx),-42vh) scale(.7)}100%{opacity:0;transform:translate(calc(var(--sx) * -0.6),-92vh) scale(.35)}}
.ln-text{position:relative;z-index:2;text-align:center;padding:52px 22px 0}
.ln-text h1{font-family:var(--display);font-size:clamp(1.8rem,7.5vw,2.8rem);margin:0;line-height:1.08;color:#FFD8A8}
.ln-wish{font-family:var(--serif);font-style:italic;font-size:clamp(1.25rem,5vw,1.6rem);line-height:1.45;max-width:26ch;margin:18px auto 6px;opacity:0;transition:opacity 1.6s 2.2s;text-shadow:0 2px 16px rgba(0,0,0,.4)}
.ln.lit .ln-wish{opacity:1}
.ln-from{font-family:var(--hand);font-size:1.5rem;color:#FFD8A8;margin:0;opacity:0;transition:opacity 1.2s 3s}
.ln.lit .ln-from{opacity:1}
.ln-reply{position:absolute;z-index:3;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92vw,400px);padding:14px;border-radius:18px;background:rgba(18,14,36,.72);border:1px solid rgba(255,216,168,.3);backdrop-filter:blur(6px);opacity:0;transition:opacity 1s 5s;display:grid;gap:10px}
.ln.lit .ln-reply{opacity:1}
.ln-reply label{font-weight:700;font-size:.95rem}
.ln-reply textarea{font:inherit;font-size:1.05rem;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,216,168,.4);background:rgba(255,255,255,.08);color:#fff;min-height:70px;resize:none}
.ln-reply textarea:focus{outline:2px solid #FFB627}
.ln-reply .sz-btn{background:#FFB627;color:#2A1033;min-height:46px}
`;

export function mount(root, d, ctx) {
  const n = Math.min(30, Math.max(5, Number(d.count) || 14));
  const sky = h('div', { class: 'ln-sky', 'aria-hidden': 'true' });
  const sec = h('section', { class: 'ln' },
    h('div', { class: 'ln-water', 'aria-hidden': 'true' }),
    sky,
    h('div', { class: 'ln-text' },
      h('h1', {}, `${ctx.from} lit ${n} lanterns for ${ctx.toRaw || 'you'}`),
      h('p', { class: 'ln-wish' }, d.wish || ''),
      h('p', { class: 'ln-from' }, `— ${ctx.from}`),
    ),
  );
  root.replaceChildren(sec);

  const release = (me = false, delay = 0) => {
    const w = me ? 54 : rand(22, 46);
    const l = h('div', { class: 'ln-l' + (me ? ' me' : ''), style: {
      left: me ? `calc(50% - ${w / 2}px)` : rand(4, 90) + '%',
      '--w': w + 'px', '--t': rand(16, 24) + 's', '--dl': delay + 's', '--sx': rand(-60, 60) + 'px',
    } }, h('i'), h('b'));
    sky.append(l);
    l.addEventListener('animationend', () => l.remove());
  };
  const few = reduceMotion() ? 3 : n;
  for (let i = 0; i < few; i++) release(false, i * 0.9 + rand(0, 0.6));
  if (!reduceMotion()) setInterval(() => release(false, 0), 2600);
  requestAnimationFrame(() => sec.classList.add('lit'));
  ctx.audio.sfx('chime');

  if (d.reply !== 'no') {
    const ta = h('textarea', { id: 'lnWish', maxlength: '200', placeholder: 'Your wish for them' });
    const go = h('button', { class: 'sz-btn', type: 'submit' }, '🏮 Release my lantern');
    const form = h('form', { class: 'ln-reply' }, h('label', { for: 'lnWish' }, `Send a wish back to ${ctx.from}`), ta, go);
    sec.append(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const wish = ta.value.trim();
      if (!wish) { ta.focus(); ctx.toast('Write a wish first'); return; }
      release(true, 0);
      ctx.audio.sfx('whoosh');
      ctx.fx.sparkle(innerWidth / 2, innerHeight * 0.7, { count: 30 });
      ctx.act(`${ctx.who} released a lantern for you 🏮`, { emoji: 'izakaya_lantern', key: 'reply', message: `“${wish.slice(0, 200)}”` });
      form.replaceChildren(h('p', { style: { margin: 0, textAlign: 'center' } }, `Your lantern is on its way to ${ctx.from}.`));
      ctx.finale({ delay: 2500 });
    });
  } else {
    ctx.finale({ delay: 9000 });
  }
}

import { h, typewriter } from '../core/ui.js';

export const css = `
.pr{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:40px 20px 150px;text-align:center;color:#FFE9D6;background:radial-gradient(60% 42% at 50% 36%,#7B1E3A 0%,#3B0A1A 60%,#1A0309 100%)}
.pr-hint{margin:0;font-weight:600;opacity:.75}
.pr-box{position:relative;width:200px;height:200px;border:0;background:none;padding:0;cursor:pointer;perspective:700px}
.pr-base{position:absolute;left:10px;right:10px;bottom:10px;height:104px;border-radius:14px;background:linear-gradient(180deg,#9B1B3F,#5E0B22);box-shadow:inset 0 -10px 18px rgba(0,0,0,.35),0 18px 30px rgba(0,0,0,.45)}
.pr-slot{position:absolute;left:34px;right:34px;top:14px;height:28px;border-radius:14px;background:linear-gradient(#2A0410,#5E0B22);box-shadow:inset 0 4px 8px rgba(0,0,0,.6)}
.pr-lid{position:absolute;left:10px;right:10px;bottom:112px;height:62px;transform-origin:50% 100%;transform-style:preserve-3d;transition:transform 1s cubic-bezier(.3,1.25,.4,1)}
.pr-lid i{position:absolute;inset:0;border-radius:14px 14px 8px 8px;backface-visibility:hidden}
.pr-lid .o{background:linear-gradient(180deg,#B32350,#7B1E3A);box-shadow:inset 0 6px 10px rgba(255,255,255,.15)}
.pr-lid .in{background:linear-gradient(180deg,#FFF1E6,#E8C8B4);transform:rotateX(180deg)}
.pr.open .pr-lid{transform:rotateX(-118deg)}
.pr-ring{position:absolute;left:50%;bottom:92px;width:96px;margin-left:-48px;transform:translateY(40px) scale(.5);opacity:0;transition:all 1.1s cubic-bezier(.2,1.3,.4,1) .35s;filter:drop-shadow(0 0 14px rgba(255,236,200,.7))}
.pr.open .pr-ring{transform:none;opacity:1}
.pr-glint{transform-box:fill-box;transform-origin:center;animation:prGlint 1.8s ease-in-out infinite}
.pr-glint:nth-of-type(2){animation-delay:.6s}.pr-glint:nth-of-type(3){animation-delay:1.2s}
@keyframes prGlint{0%,100%{transform:scale(0);opacity:0}50%{transform:scale(1);opacity:1}}
.pr-speech{font-family:var(--serif);font-style:italic;font-size:clamp(1.15rem,4.6vw,1.45rem);line-height:1.5;max-width:30ch;margin:0;min-height:1em;white-space:pre-line}
.pr-q{font-family:var(--display);font-size:clamp(2.1rem,9vw,3.4rem);margin:0;color:#FFD8A8;line-height:1.05;opacity:0;transform:scale(.9);transition:all .8s cubic-bezier(.3,1.4,.5,1)}
.pr-q.in{opacity:1;transform:none}
.pr-btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;opacity:0;transition:opacity .6s .3s}
.pr-btns.in{opacity:1}
.pr-btns .sz-btn{background:#FFD8A8;color:#3B0A1A}
.pr-btns .ghost{background:transparent;color:#FFD8A8}
`;

const RING = `<svg class="pr-ring" viewBox="0 0 100 110" aria-hidden="true">
  <defs><linearGradient id="prGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E9B949"/><stop offset="1" stop-color="#A8741A"/></linearGradient>
  <linearGradient id="prGem" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#D8F3FF"/><stop offset="1" stop-color="#9AD3EE"/></linearGradient></defs>
  <ellipse cx="50" cy="74" rx="32" ry="30" fill="none" stroke="url(#prGold)" stroke-width="9"/>
  <path d="M50 46L36 32L42 22H58L64 32Z" fill="url(#prGem)" stroke="#fff" stroke-width="1.2"/>
  <path d="M36 32H64M42 22L50 32L58 22M50 32V46" stroke="#B8E6FA" stroke-width="1" fill="none"/>
  <path class="pr-glint" d="M70 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>
  <path class="pr-glint" d="M28 14l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/>
  <path class="pr-glint" d="M56 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff"/>
</svg>`;

export function mount(root, d, ctx) {
  const box = h('button', { class: 'pr-box', type: 'button', 'aria-label': 'Open the ring box' },
    h('span', { svg: RING }),
    h('span', { class: 'pr-base' }, h('span', { class: 'pr-slot' })),
    h('span', { class: 'pr-lid' }, h('i', { class: 'o' }), h('i', { class: 'in' })),
  );
  const hint = h('p', { class: 'pr-hint' }, 'Tap the box');
  const speech = h('p', { class: 'pr-speech' });
  const q = h('h1', { class: 'pr-q' }, d.question || 'Will you marry me?');
  const yes = h('button', { class: 'sz-btn', type: 'button' }, d.yes || 'Yes');
  const yes2 = h('button', { class: 'sz-btn ghost', type: 'button' }, 'Obviously yes');
  const btns = h('div', { class: 'pr-btns' }, yes, yes2);
  const sec = h('section', { class: 'pr' }, box, hint, speech, q, btns);
  root.replaceChildren(sec);

  let opened = false;
  box.addEventListener('click', async () => {
    if (opened) return;
    opened = true;
    sec.classList.add('open');
    hint.remove();
    ctx.audio.sfx('chime');
    setTimeout(() => {
      const r = box.getBoundingClientRect();
      ctx.fx.sparkle(r.left + r.width / 2, r.top + r.height * 0.35, { count: 30 });
    }, 1100);
    ctx.act(`${ctx.who} opened the ring box 💍`, { emoji: 'ring', key: 'box' });
    await ctx.sleep(1600);
    await typewriter(speech, d.speech || '', { speed: 42 }).promise;
    await ctx.sleep(500);
    q.classList.add('in');
    btns.classList.add('in');
    btns.setAttribute('aria-live', 'polite');
  });

  const said = () => {
    if (sec.classList.contains('done')) return;
    sec.classList.add('done');
    btns.remove();
    q.textContent = 'Forever starts now';
    speech.textContent = `${ctx.toRaw || 'You'} said yes.`;
    ctx.audio.sfx('success');
    ctx.fx.fireworks(8, { colors: ['#FFD8A8', '#fff', '#FFB627', '#FF8FB1'] });
    ctx.fx.ambient('petals', { rate: 3 });
    ctx.act(`${ctx.who} said YES 💍`, { emoji: 'ring', key: 'yes', message: 'Congratulations. Go call them.' });
    ctx.finale({ delay: 4000 });
  };
  yes.addEventListener('click', said);
  yes2.addEventListener('click', said);
}

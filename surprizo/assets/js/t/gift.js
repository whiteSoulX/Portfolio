import { h } from '../core/ui.js';

export const css = `
.gf{position:relative;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px 18px 150px;text-align:center;color:#fff;overflow:hidden;background:radial-gradient(circle,rgba(255,255,255,.12) 1.5px,transparent 2px) 0 0/22px 22px,radial-gradient(80% 60% at 50% 45%,var(--bg1),var(--bg2))}
.gf h1{font-family:var(--display);font-size:clamp(1.9rem,8vw,2.8rem);margin:0 0 8px;line-height:1.06}
.gf-hint{margin:0 0 26px;opacity:.85;font-weight:600;min-height:1.5em}
.gf-stage{position:relative;width:240px;height:260px}
.gf-rays{position:absolute;left:50%;top:40%;width:620px;height:620px;margin:-310px 0 0 -310px;border-radius:50%;background:repeating-conic-gradient(rgba(255,236,170,.35) 0 8deg,transparent 8deg 20deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 65%);mask:radial-gradient(circle,#000 20%,transparent 65%);opacity:0;transform:scale(.4);transition:all 1s}
.gf.open .gf-rays{opacity:1;transform:scale(1);animation:gfSpin 16s linear infinite}
@keyframes gfSpin{to{rotate:360deg}}
.gf-box{position:absolute;left:20px;right:20px;bottom:0;height:150px;border:0;padding:0;cursor:pointer;background:none}
.gf-body{position:absolute;inset:0;border-radius:8px;background:var(--box);box-shadow:inset 0 -14px 0 rgba(0,0,0,.15),0 18px 30px rgba(0,0,0,.35)}
.gf-body::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:30px;margin-left:-15px;background:var(--rib)}
.gf-lid{position:absolute;left:-10px;right:-10px;top:-44px;height:48px;border-radius:8px;background:var(--box);filter:brightness(1.1);box-shadow:0 6px 0 rgba(0,0,0,.15);transition:transform .9s cubic-bezier(.3,1.2,.4,1),opacity .9s}
.gf-lid::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:30px;margin-left:-15px;background:var(--rib)}
.gf-bow{position:absolute;left:50%;top:-34px;width:120px;margin-left:-60px;height:46px;z-index:2}
.gf-bow i{position:absolute;top:4px;width:54px;height:36px;border:9px solid var(--rib);border-radius:50% 50% 50% 50%/60% 60% 40% 40%}
.gf-bow i:first-child{left:4px;transform:rotate(-18deg)}.gf-bow i:nth-child(2){right:4px;transform:rotate(18deg)}
.gf-bow b{position:absolute;left:50%;top:18px;width:22px;height:22px;margin-left:-11px;border-radius:6px;background:var(--rib)}
.gf-box.shake{animation:gfShake .5s}
@keyframes gfShake{20%{transform:rotate(-7deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-4deg)}80%{transform:rotate(2deg)}}
.gf.open .gf-lid{transform:translate(70px,-260px) rotate(38deg);opacity:0}
.gf-card{position:absolute;left:50%;bottom:40px;width:min(80vw,290px);margin-left:calc(min(80vw,290px)/-2);background:#FFFDF8;color:#2A1033;border-radius:10px;padding:16px 16px 14px;box-shadow:0 16px 34px rgba(0,0,0,.35);transform:translateY(60px) scale(.4);opacity:0;transition:all 1.1s cubic-bezier(.2,1.3,.4,1) .45s;z-index:3;pointer-events:none}
.gf.open .gf-card{transform:translateY(-128px);opacity:1;pointer-events:auto}
.gf-card img{width:100%;border-radius:6px;display:block;margin-bottom:10px;max-height:220px;object-fit:cover}
.gf-card p{font-family:var(--hand);font-size:1.55rem;line-height:1.2;margin:0;white-space:pre-line}
.gf-card small{display:block;text-align:right;font-family:var(--hand);font-size:1.3rem;color:var(--box);margin-top:8px}
`;

const WRAPS = {
  red: ['#C92A2A', '#FFC94A', '#7A0D0D', '#3B0505'],
  green: ['#2B8A3E', '#FFD43B', '#0F4B22', '#06240F'],
  blue: ['#1C5DB8', '#E9ECEF', '#0C2D63', '#06152F'],
  pink: ['#F06595', '#FFFFFF', '#A61E4D', '#4A0A24'],
};

export function mount(root, d, ctx) {
  const [box, rib, bg1, bg2] = WRAPS[d.wrap] || WRAPS.red;
  const hint = h('p', { class: 'gf-hint' }, 'Tap the box');
  const card = h('div', { class: 'gf-card' },
    d.photo ? h('img', { src: d.photo, alt: '' }) : null,
    h('p', {}, d.inside || '🎁'),
    h('small', {}, `— ${ctx.from}`),
  );
  const btn = h('button', { class: 'gf-box', type: 'button', 'aria-label': 'Shake the gift box' },
    h('span', { class: 'gf-body' }),
    h('span', { class: 'gf-lid' }, h('span', { class: 'gf-bow' }, h('i'), h('i'), h('b'))),
  );
  const sec = h('section', { class: 'gf', style: { '--box': box, '--rib': rib, '--bg1': bg1, '--bg2': bg2 } },
    h('h1', {}, ctx.toRaw ? `${ctx.toRaw}, this is for you` : 'This is for you'),
    hint,
    h('div', { class: 'gf-stage' }, h('div', { class: 'gf-rays', 'aria-hidden': 'true' }), btn, card),
  );
  root.replaceChildren(sec);

  let taps = 0;
  const lines = ['Hmm, something rattles…', 'One more shake!'];
  btn.addEventListener('click', () => {
    if (sec.classList.contains('open')) return;
    taps++;
    if (taps < 3) {
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
      ctx.audio.sfx('pop');
      hint.textContent = lines[taps - 1];
      return;
    }
    sec.classList.add('open');
    hint.textContent = '';
    ctx.audio.sfx('boom');
    ctx.audio.sfx('success');
    const r = btn.getBoundingClientRect();
    ctx.fx.confetti({ x: r.left + r.width / 2, y: r.top, count: 200, power: 1.1 });
    ctx.act(`${ctx.who} unwrapped your gift 🎁`, { emoji: 'gift', key: 'open' });
    ctx.finale({ delay: 3000 });
  });
}

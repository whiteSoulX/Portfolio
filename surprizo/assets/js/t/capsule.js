import { h, typewriter, fmtDate } from '../core/ui.js';

export const css = `
.cp{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:44px 18px 150px;text-align:center;color:#D3F9EE;background:radial-gradient(80% 50% at 50% 45%,#0B4D4F 0%,#04191C 70%,#020C0E 100%)}
.cp h1{font-family:var(--display);font-size:clamp(1.8rem,7.5vw,2.8rem);margin:0;line-height:1.08;color:#96F2D7;max-width:16ch}
.cp-sub{margin:8px 0 0;opacity:.75}
.cp-count{display:flex;gap:8px;justify-content:center;margin:20px 0 4px}
.cp-count div{min-width:66px;padding:10px 6px;border-radius:12px;background:rgba(150,242,215,.07);border:1px solid rgba(150,242,215,.22)}
.cp-count b{display:block;font-family:var(--display);font-weight:400;font-size:2rem;line-height:1.05;color:#fff;font-variant-numeric:tabular-nums}
.cp-count span{font-size:.75rem;opacity:.7}
.cp-art{position:relative;width:min(88vw,340px);margin-top:26px;border:0;background:none;padding:0;cursor:pointer}
.cp-art svg{width:100%;height:auto;display:block;overflow:visible}
.cp-l,.cp-r{transition:transform 1.2s cubic-bezier(.5,0,.2,1) .5s}
.cp.open .cp-l{transform:translateX(-46px) rotate(-8deg)}
.cp.open .cp-r{transform:translateX(46px) rotate(8deg)}
.cp-shackle{transition:transform .4s cubic-bezier(.3,1.6,.5,1)}
.cp.open .cp-shackle{transform:translateY(-12px)}
.cp.open .cp-lock{transition:opacity .5s .5s;opacity:0}
.cp-beam{opacity:0;transition:opacity 1.2s .9s}
.cp.open .cp-beam{opacity:1}
.cp-art.shake{animation:cpShake .45s}
@keyframes cpShake{20%,60%{transform:rotate(-3deg)}40%,80%{transform:rotate(3deg)}}
.cp-hint{margin:22px auto 0;max-width:30ch;font-style:italic;opacity:.85}
.cp-msg{width:min(92vw,460px);margin:22px auto 0;background:#F3FFFB;color:#08313A;border-radius:10px;padding:22px 20px;text-align:left;box-shadow:0 0 60px rgba(150,242,215,.35);animation:cpRise 1s cubic-bezier(.2,.9,.3,1.1) both}
@keyframes cpRise{from{opacity:0;transform:translateY(40px) scale(.9)}}
.cp-msg p{font-family:var(--serif);font-size:1.2rem;line-height:1.6;margin:0;white-space:pre-line;min-height:2em}
.cp-msg small{display:block;text-align:right;font-family:var(--hand);font-size:1.5rem;color:#087F5B;margin-top:10px}
.cp-preview{margin-top:16px}
`;

const ART = `<svg viewBox="0 0 340 170" aria-hidden="true">
  <defs><linearGradient id="cpMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6FCF5"/><stop offset=".45" stop-color="#8FB8B0"/><stop offset="1" stop-color="#3D615C"/></linearGradient>
  <radialGradient id="cpBeam"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".4" stop-color="#96F2D7" stop-opacity=".5"/><stop offset="1" stop-color="#96F2D7" stop-opacity="0"/></radialGradient></defs>
  <ellipse class="cp-beam" cx="170" cy="85" rx="120" ry="90" fill="url(#cpBeam)"/>
  <g class="cp-l"><path d="M170 30H90a55 55 0 0 0 0 110h80z" fill="url(#cpMetal)" stroke="#1E3A36" stroke-width="3"/>${[60, 90, 120].map((x) => `<circle cx="${x}" cy="${x === 90 ? 44 : 52}" r="4" fill="#3D615C"/>`).join('')}<path d="M70 120h80" stroke="#1E3A36" stroke-width="2" opacity=".4"/></g>
  <g class="cp-r"><path d="M170 30h80a55 55 0 0 1 0 110h-80z" fill="url(#cpMetal)" stroke="#1E3A36" stroke-width="3"/>${[220, 250, 280].map((x) => `<circle cx="${x}" cy="${x === 250 ? 44 : 52}" r="4" fill="#3D615C"/>`).join('')}<path d="M190 120h80" stroke="#1E3A36" stroke-width="2" opacity=".4"/></g>
  <g class="cp-lock"><path class="cp-shackle" d="M156 84V68a14 14 0 0 1 28 0v16" fill="none" stroke="#C9A227" stroke-width="7"/>
  <rect x="146" y="82" width="48" height="40" rx="7" fill="#F2C94C" stroke="#9C7A12" stroke-width="2.5"/><circle cx="170" cy="98" r="5" fill="#6B520C"/><rect x="168" y="100" width="4" height="12" rx="2" fill="#6B520C"/></g>
</svg>`;

export function mount(root, d, ctx) {
  const unlock = d.unlock ? new Date(d.unlock).getTime() : Date.now();
  const cells = ['days', 'hours', 'min', 'sec'].map((l) => [h('b', {}, '0'), l]);
  const art = h('button', { class: 'cp-art', type: 'button', 'aria-label': 'The sealed time capsule', svg: ART });
  const count = h('div', { class: 'cp-count', role: 'timer' }, cells.map(([b, l]) => h('div', {}, b, h('span', {}, l))));
  const title = h('h1', {}, `A time capsule from ${ctx.from}`);
  const sub = h('p', { class: 'cp-sub' }, `Sealed on ${fmtDate(new Date(ctx.created).toISOString().slice(0, 10))}. Opens ${fmtDate(new Date(unlock).toISOString(), { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}.`);
  const hint = d.hint ? h('p', { class: 'cp-hint' }, `“${d.hint}”`) : null;
  const sec = h('section', { class: 'cp' }, title, sub, count, art, hint);
  root.replaceChildren(sec);

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    clearInterval(timer);
    count.remove();
    sec.classList.add('open');
    ctx.audio.sfx('click');
    setTimeout(() => ctx.audio.sfx('chime'), 700);
    title.textContent = ctx.toRaw ? `${ctx.toRaw}, it’s time` : 'It’s time';
    setTimeout(() => {
      const p = h('p');
      const box = h('div', { class: 'cp-msg' }, p, h('small', {}, `— ${ctx.from}`));
      hint?.remove();
      sec.append(box);
      typewriter(p, d.message || '', { speed: 36 }).promise.then(() => ctx.finale({ delay: 1500 }));
      ctx.fx.sparkle(innerWidth / 2, art.getBoundingClientRect().top + 80, { count: 40, colors: ['#96F2D7', '#fff', '#FFE8A3'] });
    }, 1800);
    if (!ctx.preview) ctx.act(`${ctx.who} opened your time capsule ⏳`, { emoji: 'hourglass', key: 'open' });
  };

  const tick = () => {
    const left = unlock - Date.now();
    if (left <= 0) return open();
    const s = Math.floor(left / 1000);
    const vals = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
    cells.forEach(([b], i) => { b.textContent = String(vals[i]).padStart(i ? 2 : 1, '0'); });
  };
  const timer = setInterval(tick, 1000);
  tick();

  art.addEventListener('click', () => {
    if (opened) return;
    art.classList.remove('shake');
    void art.offsetWidth;
    art.classList.add('shake');
    ctx.audio.sfx('click');
    const days = Math.ceil((unlock - Date.now()) / 864e5);
    ctx.toast(days > 1 ? `Still sealed — ${days} days to go` : 'Still sealed — almost there');
    ctx.act(`${ctx.who} tried to open your time capsule early 👀`, { emoji: 'eyes', key: 'early' });
  });

  if (ctx.preview && !opened) {
    const b = h('button', { class: 'sz-btn ghost cp-preview', type: 'button', style: { color: '#96F2D7' } }, 'Preview the opening');
    b.addEventListener('click', () => { b.remove(); open(); });
    sec.append(b);
  }
}

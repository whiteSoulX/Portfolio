import { h, typewriter } from '../core/ui.js';

export const css = `
.bq{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:28px 18px 140px;background:radial-gradient(110% 70% at 50% 20%,#FFF6F8 0%,#FFE1EA 60%,#F9C9D8 100%);color:#4A1030;overflow:hidden}
.bq-title{font-family:var(--display);color:#C2255C;font-size:clamp(1.8rem,7.5vw,2.8rem);margin:6px 0 0;text-align:center;line-height:1.1}
.bq-svg{width:min(88vw,400px);height:auto;margin-top:-6px;cursor:pointer;overflow:visible}
.bq-stem{fill:none;stroke:#3F8F4F;stroke-width:4;stroke-linecap:round;stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:bqDraw 1.1s ease-out forwards;animation-delay:var(--dl)}
.bq-leaf{fill:#4FA35F;transform-box:fill-box;transform-origin:0% 50%;transform:scale(0);animation:bqPop .5s cubic-bezier(.3,1.6,.5,1) forwards;animation-delay:var(--dl)}
.bq-head{transform-box:fill-box;transform-origin:center;transform:scale(0) rotate(-40deg);animation:bqBloom .9s cubic-bezier(.3,1.5,.5,1) forwards;animation-delay:var(--dl)}
.bq-head:hover{filter:brightness(1.06)}
.bq-wrap,.bq-bow{opacity:0;animation:bqFade .6s ease forwards;animation-delay:var(--dl)}
@keyframes bqDraw{to{stroke-dashoffset:0}}
@keyframes bqPop{to{transform:scale(1)}}
@keyframes bqBloom{to{transform:scale(1) rotate(0)}}
@keyframes bqFade{to{opacity:1}}
.bq-card{position:relative;margin-top:-28px;width:min(84vw,330px);background:#FFFDF9;border-radius:6px;padding:22px 22px 18px;box-shadow:0 14px 30px rgba(120,20,60,.18);transform:rotate(-2deg) translateY(30px);opacity:0;transition:all .8s cubic-bezier(.2,.8,.2,1)}
.bq-card.in{transform:rotate(-2deg);opacity:1}
.bq-card::before{content:"";position:absolute;top:-9px;left:50%;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#C2255C;box-shadow:0 2px 0 rgba(0,0,0,.15)}
.bq-note{font-family:var(--hand);font-size:1.65rem;line-height:1.25;margin:0;min-height:2.5em;white-space:pre-line}
.bq-sign{font-family:var(--hand);font-size:1.4rem;text-align:right;margin:8px 0 0;color:#C2255C}
.bq-tip{margin:18px 0 0;font-size:.9rem;opacity:.7}
`;

const WRAPS = {
  blush: ['#F4B6C8', '#E596AE', '#E8174F'],
  kraft: ['#CFA273', '#AF8152', '#B3123F'],
  lilac: ['#C9B8F2', '#A891E0', '#7048E8'],
  navy: ['#2C3E7A', '#1D2A5A', '#FFB627'],
};

function flower(type, r) {
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * 360, i)).join('');
  switch (type) {
    case 'rose':
      return `<circle r="${r}" fill="#C9184A"/><circle r="${r * 0.78}" fill="#DE2A5C"/>
        <path d="M${-r * 0.55} ${r * 0.1}a${r * 0.55} ${r * 0.55} 0 1 1 ${r * 0.9} ${r * 0.35}" stroke="#8F0C33" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M${-r * 0.3} 0a${r * 0.3} ${r * 0.3} 0 1 1 ${r * 0.45} ${r * 0.2}" stroke="#8F0C33" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle r="${r * 0.12}" fill="#8F0C33"/>`;
    case 'tulip':
      return `<path d="M${-r * 0.75} ${-r * 0.35}Q${-r * 0.85} ${r * 0.85} 0 ${r * 0.9}Q${r * 0.85} ${r * 0.85} ${r * 0.75} ${-r * 0.35}L${r * 0.38} ${r * 0.05}L0 ${-r * 0.6}L${-r * 0.38} ${r * 0.05}Z" fill="#FF5C8A"/>
        <path d="M${-r * 0.3} ${r * 0.05}L0 ${-r * 0.55}L${r * 0.3} ${r * 0.05}Q0 ${r * 0.5} ${-r * 0.3} ${r * 0.05}Z" fill="#E8174F" opacity=".7"/>`;
    case 'sunflower':
      return ring(16, (a) => `<ellipse rx="${r * 0.22}" ry="${r * 0.55}" cy="${-r * 0.6}" fill="${Math.round(a) % 45 ? '#FFC21A' : '#F5A700'}" transform="rotate(${a})"/>`) +
        `<circle r="${r * 0.46}" fill="#6B3A12"/>` + ring(10, (a) => `<circle r="${r * 0.05}" cy="${-r * 0.24}" fill="#3E1F08" transform="rotate(${a})"/>`);
    case 'daisy':
      return ring(13, (a) => `<ellipse rx="${r * 0.17}" ry="${r * 0.56}" cy="${-r * 0.52}" fill="#fff" stroke="#F1D7E0" transform="rotate(${a})"/>`) +
        `<circle r="${r * 0.3}" fill="#FFC21A"/><circle r="${r * 0.3}" fill="url(#bqDot)"/>`;
    case 'lily':
      return ring(6, (a) => `<path d="M0 0Q${r * 0.32} ${-r * 0.5} 0 ${-r * 1.05}Q${-r * 0.32} ${-r * 0.5} 0 0Z" fill="#F9A8D4" stroke="#E879B9" transform="rotate(${a})"/><path d="M0 0L0 ${-r * 0.7}" stroke="#DB2777" stroke-width="1.5" opacity=".6" transform="rotate(${a})"/>`) +
        ring(5, (a) => `<line y2="${-r * 0.45}" stroke="#7A3A12" stroke-width="2" transform="rotate(${a + 20})"/><circle r="${r * 0.07}" cy="${-r * 0.47}" fill="#B45309" transform="rotate(${a + 20})"/>`);
    default: // blossom
      return ring(5, (a) => `<circle r="${r * 0.42}" cy="${-r * 0.48}" fill="#FFC4DA" stroke="#F49AC1" transform="rotate(${a})"/>`) +
        `<circle r="${r * 0.22}" fill="#E8174F"/>` + ring(6, (a) => `<circle r="${r * 0.05}" cy="${-r * 0.3}" fill="#FFB627" transform="rotate(${a})"/>`);
  }
}

const HEADS = [[150, 92, 36], [98, 124, 31], [204, 120, 31], [62, 172, 27], [240, 168, 27], [126, 168, 30], [180, 162, 30]];

export function mount(root, d, ctx) {
  const types = d.flowers.length ? d.flowers : ['rose'];
  const [front, back, ribbon] = WRAPS[d.wrap] || WRAPS.blush;
  const base = [150, 300];
  let stems = '', heads = '';
  HEADS.forEach(([x, y, r], i) => {
    const cxp = (x + base[0]) / 2 + (x < 150 ? -14 : x > 150 ? 14 : 0);
    const path = `M${base[0]} ${base[1]}Q${cxp} ${(y + base[1]) / 2 + 10} ${x} ${y}`;
    const len = Math.hypot(x - base[0], y - base[1]) * 1.15;
    const dl = 0.5 + i * 0.12;
    stems += `<path class="bq-stem" d="${path}" style="--len:${len};--dl:${dl}s"/>`;
    if (i % 2) stems += `<ellipse class="bq-leaf" cx="${(x + base[0]) / 2 + (x < 150 ? 4 : 0)}" cy="${(y + base[1]) / 2 + 6}" rx="16" ry="6" transform="rotate(${x < 150 ? -30 : 210} ${(x + base[0]) / 2} ${(y + base[1]) / 2 + 6})" style="--dl:${dl + 0.6}s"/>`;
    heads += `<g transform="translate(${x} ${y})"><g class="bq-head" style="--dl:${1.3 + i * 0.16}s">${flower(types[i % types.length], r)}</g></g>`;
  });
  const svg = `<svg class="bq-svg" viewBox="0 0 300 380" role="img" aria-label="A bouquet of flowers">
    <defs><radialGradient id="bqDot"><stop offset="0" stop-color="#F59F00" stop-opacity="0"/><stop offset="1" stop-color="#E67700" stop-opacity=".5"/></radialGradient></defs>
    <path class="bq-wrap" style="--dl:.1s" d="M38 176L262 176L172 368L128 368Z" fill="${back}"/>
    ${stems}${heads}
    <path class="bq-wrap" style="--dl:.3s" d="M66 238Q150 218 234 238L164 372L136 372Z" fill="${front}"/>
    <path class="bq-wrap" style="--dl:.3s" d="M66 238Q150 218 234 238" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none"/>
    <g class="bq-bow" style="--dl:2.4s" fill="${ribbon}">
      <ellipse cx="128" cy="300" rx="24" ry="12" transform="rotate(-20 128 300)"/><ellipse cx="172" cy="300" rx="24" ry="12" transform="rotate(20 172 300)"/>
      <path d="M146 304L128 346L138 344L150 310ZM154 304L172 346L162 344L150 310Z"/><circle cx="150" cy="302" r="9"/>
    </g></svg>`;

  const note = h('p', { class: 'bq-note' });
  const card = h('div', { class: 'bq-card' }, note, h('p', { class: 'bq-sign' }, `— ${ctx.from}`));
  const art = h('div', { svg, style: { lineHeight: 0 } });
  root.replaceChildren(h('section', { class: 'bq' },
    h('h1', { class: 'bq-title' }, ctx.toRaw ? `For ${ctx.toRaw}` : 'For you'),
    art, card,
    h('p', { class: 'bq-tip' }, 'Tap a flower'),
  ));

  const stopPetals = ctx.fx.ambient('petals', { rate: 0.8 });
  setTimeout(() => {
    card.classList.add('in');
    ctx.audio.sfx('chime');
    typewriter(note, d.note || '', { speed: 40 }).promise.then(() => {
      ctx.finale({ delay: 2500 });
      setTimeout(stopPetals, 20000);
    });
  }, 3000);

  art.addEventListener('click', (e) => {
    const g = e.target.closest('.bq-head');
    if (!g) return;
    ctx.fx.sparkle(e.clientX, e.clientY, { colors: ['#FFE08A', '#fff', '#FF85B3'] });
    ctx.audio.sfx('chime');
    ctx.act(`${ctx.who} is smelling your flowers 🌸`, { emoji: 'cherry_blossom', key: 'smell' });
  });
}

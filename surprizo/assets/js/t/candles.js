import { h, typewriter } from '../core/ui.js';

export const css = `
.cd{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:0 18px 150px;text-align:center;color:#FFE8CC;background:radial-gradient(70% 45% at 50% 55%,#4A2412 0%,#2B1408 60%,#160A04 100%);transition:background 1.4s}
.cd.lit{background:radial-gradient(90% 60% at 50% 50%,#FFD8A8 0%,#FFA94D 55%,#E8590C 100%);color:#3B1A06}
.cd-bunting{width:100%;max-width:640px;height:auto;display:block}
.cd h1{font-family:var(--display);font-size:clamp(1.9rem,8vw,3rem);margin:4px 0 0;line-height:1.06;color:#FFC078;min-height:1.1em;transition:color 1s}
.cd.lit h1{color:#7A1E00}
.cd-cake{width:min(76vw,300px);height:auto;margin-top:8px;overflow:visible}
.cd-flame{transform-box:fill-box;transform-origin:50% 100%;animation:cdFlicker .14s ease-in-out infinite alternate;cursor:pointer;transition:opacity .25s}
.cd-flame:nth-child(2n){animation-duration:.18s}
.cd-flame.out{opacity:0;pointer-events:none}
@keyframes cdFlicker{from{transform:scale(1,1) skewX(-2deg)}to{transform:scale(.94,1.08) skewX(3deg)}}
.cd-glow{transition:opacity .3s}
.cd-smoke{opacity:0;transform-box:fill-box;transform-origin:center}
.cd-smoke.go{animation:cdSmoke 1.6s ease-out forwards}
@keyframes cdSmoke{0%{opacity:.7;transform:translateY(0) scale(.6)}100%{opacity:0;transform:translateY(-40px) scale(1.8)}}
.cd-ctrl{display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:14px}
.cd-meter{width:200px;height:8px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden;display:none}
.cd-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#FFD43B,#FF6B6B);transition:width .08s}
.cd-meter.on{display:block}
.cd-or{margin:0;opacity:.75;font-size:.95rem}
.cd-wish{font-size:1.2rem;line-height:1.6;max-width:30ch;margin:12px auto 0;white-space:pre-line;min-height:2em}
.cd-from{font-family:var(--hand);font-size:1.6rem;margin:6px 0 0}
`;

const BUNTING = (() => {
  const cols = ['#E8174F', '#FFB627', '#2E7D5B', '#7B5CFF', '#FF85B3'];
  let t = '<svg class="cd-bunting" viewBox="0 0 360 70" aria-hidden="true"><path d="M0 8Q180 46 360 8" stroke="#E9C46A" stroke-width="2" fill="none"/>';
  for (let i = 0; i < 12; i++) {
    const x = 8 + i * 29.5, y = 8 + Math.sin((i / 11) * Math.PI) * 18.5;
    t += `<path d="M${x} ${y}L${x + 22} ${y + 1}L${x + 11} ${y + 26}Z" fill="${cols[i % cols.length]}"/>`;
  }
  return t + '</svg>';
})();

export function mount(root, d, ctx) {
  const age = Number(d.age) || 0;
  const n = age > 0 && age < 5 ? age : 5;
  let candles = '', flames = '', smokes = '';
  for (let i = 0; i < n; i++) {
    const x = 150 + (i - (n - 1) / 2) * 30;
    const col = ['#FF85B3', '#74C0FC', '#FFD43B', '#8CE99A', '#B197FC'][i % 5];
    candles += `<rect x="${x - 5}" y="70" width="10" height="44" rx="3" fill="${col}"/><path d="M${x - 5} 78l10-6M${x - 5} 92l10-6M${x - 5} 106l10-6" stroke="#fff" stroke-width="2.5" opacity=".7"/><line x1="${x}" y1="70" x2="${x}" y2="63" stroke="#3B1A06" stroke-width="2"/>`;
    flames += `<g class="cd-flame" data-i="${i}"><circle class="cd-glow" cx="${x}" cy="52" r="16" fill="url(#cdGlow)"/><path d="M${x} 34C${x + 9} 46 ${x + 8} 60 ${x} 64C${x - 8} 60 ${x - 9} 46 ${x} 34Z" fill="url(#cdFire)"/><path d="M${x} 46C${x + 4} 52 ${x + 3} 60 ${x} 62C${x - 3} 60 ${x - 4} 52 ${x} 46Z" fill="#fff" opacity=".85"/></g>`;
    smokes += `<circle class="cd-smoke" data-i="${i}" cx="${x}" cy="56" r="7" fill="#ccc"/>`;
  }
  const cake = `<svg class="cd-cake" viewBox="0 0 300 300" aria-label="A birthday cake with ${n} candles">
    <defs><radialGradient id="cdGlow"><stop offset="0" stop-color="#FFE066" stop-opacity=".9"/><stop offset="1" stop-color="#FF922B" stop-opacity="0"/></radialGradient>
    <linearGradient id="cdFire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3BF"/><stop offset=".5" stop-color="#FFC9C9" stop-opacity=".9"/><stop offset="1" stop-color="#FF922B"/></linearGradient></defs>
    <ellipse cx="150" cy="282" rx="138" ry="14" fill="#E9ECEF" opacity=".9"/>
    <rect x="30" y="190" width="240" height="88" rx="12" fill="#F783AC"/>
    <path d="M30 202h240v-6c0-6-6-10-12-10H42c-6 0-12 4-12 10z" fill="#FFF0F6"/>
    <path d="M30 200q12 22 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="#FFF0F6"/>
    <rect x="62" y="112" width="176" height="82" rx="10" fill="#FFD8A8"/>
    <path d="M62 124q11 20 22 0t22 0 22 0 22 0 22 0 22 0 22 0 22 0" fill="#7A3E12"/><rect x="62" y="112" width="176" height="14" rx="7" fill="#7A3E12"/>
    ${[50, 80, 120, 170, 210, 240, 100, 150, 195].map((x, i) => `<rect x="${x}" y="${230 + (i % 3) * 14}" width="9" height="3.5" rx="2" fill="${['#FFD43B', '#74C0FC', '#fff', '#8CE99A'][i % 4]}" transform="rotate(${i * 37} ${x} ${230 + (i % 3) * 14})"/>`).join('')}
    ${age ? `<text x="150" y="168" text-anchor="middle" font-family="Shrikhand, serif" font-size="38" fill="#E8590C">${age}</text>` : ''}
    ${candles}${smokes}${flames}</svg>`;

  const art = h('div', { svg: cake, style: { lineHeight: 0 } });
  const title = h('h1', {}, 'Make a wish…');
  const mic = h('button', { class: 'sz-btn primary', type: 'button', style: { '--tint': '#E8590C' } }, '🎤 Blow into your mic');
  const meterFill = h('i');
  const meter = h('div', { class: 'cd-meter', 'aria-hidden': 'true' }, meterFill);
  const or = h('p', { class: 'cd-or' }, 'or tap the flames');
  const ctrl = h('div', { class: 'cd-ctrl' }, mic, meter, or);
  const sec = h('section', { class: 'cd' }, h('div', { svg: BUNTING, style: { width: '100%', display: 'flex', justifyContent: 'center' } }), title, art, ctrl);
  root.replaceChildren(sec);

  const flameEls = [...art.querySelectorAll('.cd-flame')];
  let lit = flameEls.length, method = 'tap', stream = null, actx = null, raf = 0;
  const blowOut = (el) => {
    if (el.classList.contains('out')) return;
    el.classList.add('out');
    art.querySelector(`.cd-smoke[data-i="${el.dataset.i}"]`)?.classList.add('go');
    ctx.audio.sfx('blow');
    if (--lit === 0) celebrate();
  };
  flameEls.forEach((f) => f.addEventListener('click', () => blowOut(f)));

  mic.addEventListener('click', async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      ctx.toast('No mic access — tap the flames instead');
      mic.remove();
      return;
    }
    method = 'mic';
    mic.textContent = 'Now blow!';
    mic.disabled = true;
    meter.classList.add('on');
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const an = actx.createAnalyser();
    an.fftSize = 1024;
    actx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);
    let strong = 0, lastOut = 0;
    const loop = (t) => {
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      meterFill.style.width = Math.min(100, rms * 400) + '%';
      strong = rms > 0.12 ? strong + 1 : Math.max(0, strong - 1);
      if (strong > 6 && t - lastOut > 140) {
        lastOut = t;
        const next = flameEls.find((f) => !f.classList.contains('out'));
        if (next) blowOut(next);
      }
      if (lit > 0) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });

  const celebrate = () => {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    actx?.close();
    ctrl.remove();
    setTimeout(() => {
      sec.classList.add('lit');
      title.textContent = ctx.toRaw ? `Happy birthday, ${ctx.toRaw}!` : 'Happy birthday!';
      ctx.audio.sfx('success');
      ctx.fx.confetti({ count: 200 });
      ctx.fx.fireworks(5);
      const wish = h('p', { class: 'cd-wish' });
      sec.append(wish, h('p', { class: 'cd-from' }, `— ${ctx.from}`));
      typewriter(wish, d.wish || '', { speed: 34 });
      ctx.act(`${ctx.who} blew out the candles 🎂`, { emoji: 'birthday', key: 'blown', message: method === 'mic' ? 'Blew into the mic like a pro.' : 'Tapped every flame out.' });
      ctx.finale({ delay: 3500 });
    }, 700);
  };
}

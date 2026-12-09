import { h, typewriter } from '../core/ui.js';

export const css = `
.ap{position:relative;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:36px 20px 150px;text-align:center;color:#1F2A44;background:linear-gradient(180deg,#5D6D8A 0%,#8A9BB8 60%,#B7C3D8 100%);overflow:hidden;transition:background 1.2s}
.ap::before{content:"";position:absolute;inset:-50% 0 0;background:repeating-linear-gradient(105deg,transparent 0 22px,rgba(255,255,255,.22) 22px 23px,transparent 23px 46px);animation:apRain .5s linear infinite;pointer-events:none;transition:opacity 1s}
@keyframes apRain{to{transform:translate(-8px,46px)}}
.ap.sunny{background:linear-gradient(180deg,#FFD8A8 0%,#FFE3E3 60%,#FFE9EC 100%)}
.ap.sunny::before{opacity:0}
.ap-cat{width:min(56vw,230px);height:auto;position:relative;z-index:1}
.ap-tear{animation:apTear 1.6s ease-in infinite}.ap-tear.b{animation-delay:.8s}
@keyframes apTear{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(34px);opacity:0}}
.ap-happy{display:none}.ap.sunny .ap-happy{display:inline}.ap.sunny .ap-sad{display:none}
.ap-card{position:relative;z-index:1;background:rgba(255,255,255,.92);border-radius:18px;padding:18px 20px;max-width:30rem;box-shadow:0 10px 30px rgba(20,30,60,.2)}
.ap-card h1{font-family:var(--display);color:#3B5BDB;font-size:clamp(1.8rem,7vw,2.6rem);margin:0 0 8px;line-height:1.05}
.ap-card p{margin:0;font-size:1.1rem;line-height:1.6;white-space:pre-line}
.ap-row{position:relative;z-index:1;display:flex;gap:14px;align-items:center;justify-content:center;min-height:90px;flex-wrap:wrap}
.ap-yes{background:#3B5BDB;color:#fff;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.ap-no{background:#fff;color:#1F2A44;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.ap-sig{font-family:var(--hand);font-size:1.5rem;margin:10px 0 0;color:#3B5BDB}
`;

const CAT = `<svg class="ap-cat" viewBox="0 0 220 220" aria-hidden="true">
  <path d="M44 66L52 14L92 50ZM176 66L168 14L128 50Z" fill="#B9B2C9"/><path d="M54 52L58 26L80 46ZM166 52L162 26L140 46Z" fill="#F6B8C8"/>
  <ellipse cx="110" cy="96" rx="76" ry="64" fill="#CFC8DD"/>
  <ellipse cx="110" cy="190" rx="70" ry="36" fill="#CFC8DD"/>
  <rect x="58" y="150" width="104" height="52" rx="8" fill="#fff" stroke="#9AA3BF" stroke-width="3" transform="rotate(-3 110 176)"/>
  <text x="110" y="184" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="30" fill="#3B5BDB" transform="rotate(-3 110 176)">sorry</text>
  <ellipse cx="72" cy="154" rx="15" ry="11" fill="#CFC8DD"/><ellipse cx="148" cy="152" rx="15" ry="11" fill="#CFC8DD"/>
  <g class="ap-sad">
    <ellipse cx="82" cy="92" rx="15" ry="18" fill="#2B2340"/><ellipse cx="138" cy="92" rx="15" ry="18" fill="#2B2340"/>
    <circle cx="87" cy="85" r="6" fill="#fff"/><circle cx="143" cy="85" r="6" fill="#fff"/><circle cx="78" cy="98" r="3" fill="#fff"/><circle cx="134" cy="98" r="3" fill="#fff"/>
    <path d="M68 70q12-8 24-2M152 70q-12-8-24-2" stroke="#7D7594" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M100 122q10-8 20 0" stroke="#2B2340" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path class="ap-tear" d="M72 110q-5 8 0 12q5-4 0-12z" fill="#74C0FC"/><path class="ap-tear b" d="M148 110q-5 8 0 12q5-4 0-12z" fill="#74C0FC"/>
  </g>
  <g class="ap-happy">
    <path d="M68 96q14-18 28 0M124 96q14-18 28 0" stroke="#2B2340" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M96 118q14 16 28 0" stroke="#2B2340" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="66" cy="114" rx="11" ry="6" fill="#FFA8C5"/><ellipse cx="154" cy="114" rx="11" ry="6" fill="#FFA8C5"/>
  </g>
  <path d="M110 110l-6 6h12z" fill="#F6B8C8"/>
  <path d="M40 112h30M40 122h28M180 112h-30M180 122h-28" stroke="#8F88A6" stroke-width="2" stroke-linecap="round"/>
</svg>`;

export function mount(root, d, ctx) {
  const pleas = d.pleas.length ? d.pleas : ['No'];
  const yes = h('button', { class: 'sz-btn ap-yes', type: 'button' }, d.yes || 'I forgive you');
  const no = h('button', { class: 'sz-btn ap-no', type: 'button' }, pleas[0]);
  const msg = h('p', {}, d.apology || 'I am sorry.');
  const title = h('h1', {}, ctx.toRaw ? `${ctx.toRaw}, I'm sorry` : "I'm sorry");
  const row = h('div', { class: 'ap-row' }, yes, no);
  const sec = h('section', { class: 'ap' },
    h('div', { svg: CAT, style: { lineHeight: 0 } }),
    h('div', { class: 'ap-card' }, title, msg, h('p', { class: 'ap-sig' }, `— ${ctx.from}`)),
    row,
  );
  root.replaceChildren(sec);

  let tries = 0;
  no.addEventListener('click', () => {
    tries++;
    ctx.audio.sfx('fail');
    const s = Math.max(0.3, 1 - tries * 0.16);
    no.style.transform = `scale(${s})`;
    yes.style.transform = `scale(${Math.min(1.7, 1 + tries * 0.14)})`;
    if (tries >= pleas.length || s <= 0.3) {
      no.remove();
      return;
    }
    no.textContent = pleas[tries];
  });

  yes.addEventListener('click', () => {
    if (sec.classList.contains('sunny')) return;
    sec.classList.add('sunny');
    row.remove();
    title.textContent = 'Forgiven!';
    typewriter(msg, d.after || '🥹', { speed: 34 });
    ctx.audio.sfx('success');
    ctx.fx.hearts({ count: 60 });
    ctx.fx.ambient('hearts', { rate: 1.5 });
    ctx.act(`${ctx.who} forgave you 🥹`, {
      emoji: 'relieved', key: 'yes',
      message: tries ? `After pressing No ${tries} ${tries === 1 ? 'time' : 'times'}.` : 'Right away. Lucky you.',
    });
    ctx.finale({ delay: 3500 });
  });
}

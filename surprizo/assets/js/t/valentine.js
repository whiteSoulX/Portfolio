import { h, rand, typewriter } from '../core/ui.js';

export const css = `
.vl{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:40px 20px 130px;text-align:center;color:#5A0B26;background:radial-gradient(120% 80% at 50% 0%,#FFE6EE 0%,#FFC4D6 55%,#FF98B6 100%);position:relative;overflow:hidden}
.vl-heart{width:min(44vw,180px);height:auto;filter:drop-shadow(0 14px 18px rgba(190,16,64,.35));animation:vlBeat 1.15s ease-in-out infinite}
.vl.won .vl-heart{animation:vlJump .7s cubic-bezier(.3,1.6,.5,1) 3}
@keyframes vlBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.09)}28%{transform:scale(.97)}42%{transform:scale(1.05)}}
@keyframes vlJump{50%{transform:translateY(-26px) scale(1.06)}}
.vl-eye{transform-box:fill-box;transform-origin:center;animation:vlBlink 4.2s infinite}
@keyframes vlBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.vl-happy{display:none}.vl.won .vl-happy{display:inline}.vl.won .vl-sad{display:none}
.vl-q{font-family:var(--display);font-size:clamp(2.1rem,9vw,3.6rem);line-height:1.06;margin:0;max-width:13ch;color:#B3123F;text-wrap:balance}
.vl-row{display:flex;gap:16px;align-items:center;justify-content:center;min-height:120px}
.vl-yes{background:#E8174F;color:#fff;font-size:1.2rem;padding:.75em 1.9em;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.vl-no{background:#fff;color:#B3123F;white-space:nowrap;transition:left .3s cubic-bezier(.3,1.35,.5,1),top .3s cubic-bezier(.3,1.35,.5,1)}
.vl-no.loose{position:fixed;z-index:30;margin:0}
.vl-ph{display:inline-block}
.vl-after{font-size:1.2rem;line-height:1.6;max-width:30ch;margin:0;min-height:3em;white-space:pre-line}
.vl-note{font-weight:600;opacity:.75;margin:0;font-size:.95rem}
.vl-from{margin:0;font-family:var(--hand);font-size:1.6rem;color:#B3123F}
`;

const HEART = `
<svg class="vl-heart" viewBox="0 0 200 180" aria-hidden="true">
  <defs><radialGradient id="vlg" cx="35%" cy="28%" r="78%"><stop offset="0" stop-color="#FF6E9A"/><stop offset="1" stop-color="#D0103F"/></radialGradient></defs>
  <path d="M100 172C40 126 8 92 8 55 8 25 32 6 58 6c20 0 34 12 42 26 8-14 22-26 42-26 26 0 50 19 50 49 0 37-32 71-92 117z" fill="url(#vlg)"/>
  <ellipse cx="58" cy="38" rx="17" ry="9" fill="#fff" opacity=".35" transform="rotate(-28 58 38)"/>
  <g class="vl-sad">
    <ellipse class="vl-eye" cx="74" cy="80" rx="8.5" ry="11.5" fill="#35061A"/><ellipse class="vl-eye" cx="126" cy="80" rx="8.5" ry="11.5" fill="#35061A"/>
    <circle cx="77" cy="75" r="3.2" fill="#fff"/><circle cx="129" cy="75" r="3.2" fill="#fff"/>
    <path d="M90 104q10 7 20 0" stroke="#35061A" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>
  <g class="vl-happy">
    <path d="M64 84q10-14 20 0M116 84q10-14 20 0" stroke="#35061A" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M84 100q16 22 32 0z" fill="#35061A"/><path d="M92 108q8 6 16 0" fill="#FF7AA0"/>
  </g>
  <ellipse cx="58" cy="100" rx="12" ry="6.5" fill="#FF9BB8" opacity=".85"/><ellipse cx="142" cy="100" rx="12" ry="6.5" fill="#FF9BB8" opacity=".85"/>
</svg>`;

export function mount(root, d, ctx) {
  const pleas = d.pleas.length ? d.pleas : ['No'];
  const stopAmbient = ctx.fx.ambient('hearts', { rate: 1.1 });
  const q = h('h1', { class: 'vl-q' }, d.question || 'Will you be my Valentine?');
  const yes = h('button', { class: 'sz-btn vl-yes', type: 'button' }, d.yes || 'Yes!');
  const no = h('button', { class: 'sz-btn vl-no', type: 'button' }, pleas[0]);
  const ph = h('span', { class: 'vl-ph', 'aria-hidden': 'true' });
  const row = h('div', { class: 'vl-row' }, yes, no);
  const asking = h('p', { class: 'vl-note' }, ctx.toRaw ? `${ctx.toRaw}, ${ctx.from} is asking.` : `${ctx.from} is asking.`);
  const wrap = h('section', { class: 'vl' },
    h('div', { svg: HEART, style: { lineHeight: 0 } }),
    q,
    asking,
    row,
  );
  root.replaceChildren(wrap);

  let tries = 0;
  const overlaps = (x, y, w, hh, r) => x < r.right + 12 && x + w > r.left - 12 && y < r.bottom + 12 && y + hh > r.top - 12;
  const dodge = (e) => {
    if (e) e.preventDefault();
    tries++;
    if (!no.classList.contains('loose')) {
      const r = no.getBoundingClientRect();
      ph.style.width = r.width + 'px';
      ph.style.height = r.height + 'px';
      row.insertBefore(ph, no);
      no.style.left = r.left + 'px';
      no.style.top = r.top + 'px';
      no.classList.add('loose');
      document.body.append(no);
      no.getBoundingClientRect();
    }
    no.textContent = pleas[Math.min(tries, pleas.length - 1)];
    const w = no.offsetWidth;
    const hh = no.offsetHeight;
    const yr = yes.getBoundingClientRect();
    let x, y, n = 0;
    do {
      x = rand(12, innerWidth - w - 12);
      y = rand(60, innerHeight - hh - 90);
      n++;
    } while (n < 30 && overlaps(x, y, w, hh, yr));
    no.style.left = x + 'px';
    no.style.top = y + 'px';
    yes.style.transform = `scale(${Math.min(1 + tries * 0.11, 1.8)})`;
    ctx.audio.sfx('pop');
  };
  no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(e); });
  no.addEventListener('pointerdown', dodge);
  no.addEventListener('click', dodge);

  yes.addEventListener('click', () => {
    if (wrap.classList.contains('won')) return;
    wrap.classList.add('won');
    no.remove();
    ph.remove();
    asking.remove();
    yes.remove();
    stopAmbient();
    ctx.audio.sfx('success');
    ctx.fx.fireworks(6);
    ctx.fx.hearts({ count: 70, power: 1.2 });
    ctx.fx.ambient('hearts', { rate: 3 });
    q.textContent = ctx.toRaw ? `Yay, ${ctx.toRaw}!` : 'Yay!';
    const after = h('p', { class: 'vl-after' });
    row.replaceWith(after,
      h('p', { class: 'vl-from' }, `— ${ctx.from}`),
      tries ? h('p', { class: 'vl-note' }, `You tried to press No ${tries} ${tries === 1 ? 'time' : 'times'}. Nice try.`) : null,
    );
    typewriter(after, d.after || '💖', { speed: 34 });
    ctx.act(`${ctx.who} said YES 💖`, {
      emoji: 'heart',
      key: 'yes',
      message: tries ? `After trying to press No ${tries} ${tries === 1 ? 'time' : 'times'}.` : 'Without even trying the No button.',
    });
    ctx.finale({ delay: 4000 });
  });
}

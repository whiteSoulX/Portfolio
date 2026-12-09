import { h, countUp } from '../core/ui.js';

export const css = `
.qz{min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:28px 16px 140px;color:#2A1033;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.35) 0 2px,transparent 3px) 0 0/26px 26px,linear-gradient(160deg,#FFC94A,#FFA41B)}
.qz-card{width:min(94vw,460px);background:#FFFDF7;border-radius:22px;padding:26px 22px;box-shadow:0 6px 0 #C77700,0 24px 40px rgba(120,60,0,.25)}
.qz-card h1{font-family:var(--display);font-size:clamp(1.8rem,7.5vw,2.5rem);color:#E8590C;margin:0 0 10px;line-height:1.08}
.qz-card p{margin:0 0 18px;line-height:1.55}
.qz-prog{display:flex;gap:6px;margin-bottom:16px}
.qz-prog i{flex:1;height:7px;border-radius:7px;background:#FFE3B3}
.qz-prog i.done{background:#E8590C}.qz-prog i.ok{background:#2E7D5B}.qz-prog i.bad{background:#E03131}
.qz-n{font-size:.9rem;font-weight:700;color:#C77700;margin:0 0 6px}
.qz-q{font-size:1.4rem;font-weight:700;line-height:1.3;margin:0 0 18px}
.qz-opts{display:grid;gap:10px}
.qz-opt{appearance:none;border:2px solid #FFD8A8;background:#fff;border-radius:14px;padding:14px 16px;text-align:left;font-size:1.05rem;font-weight:600;color:#2A1033;cursor:pointer;min-height:52px;transition:transform .15s,background .2s,border-color .2s}
.qz-opt:hover{border-color:#FFA41B}
.qz-opt.ok{background:#D3F9D8;border-color:#2E7D5B;animation:qzPop .4s}
.qz-opt.bad{background:#FFE3E3;border-color:#E03131;animation:qzShake .4s}
@keyframes qzPop{50%{transform:scale(1.04)}}
@keyframes qzShake{25%,75%{transform:translateX(-6px)}50%{transform:translateX(6px)}}
.qz-ring{display:block;margin:4px auto 10px;width:160px;height:160px}
.qz-score{font-family:var(--display);font-size:3rem;fill:#2A1033}
.qz-result{text-align:center}
.qz-result p{font-size:1.15rem}
`;

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function mount(root, d, ctx) {
  const qs = d.questions.filter((q) => q.q && q.a);
  const card = h('div', { class: 'qz-card' });
  root.replaceChildren(h('section', { class: 'qz' }, card));
  let score = 0;
  const marks = [];

  const intro = () => {
    const go = h('button', { class: 'sz-btn primary', type: 'button', style: { '--tint': '#E8590C' } }, 'Start the quiz');
    card.replaceChildren(
      h('h1', {}, `How well do you know ${ctx.from}?`),
      h('p', {}, `${qs.length} questions. No googling — ${ctx.from} will see your score.`),
      go,
    );
    go.addEventListener('click', () => ask(0));
    go.focus();
  };

  const ask = (i) => {
    if (i >= qs.length) return result();
    const q = qs[i];
    const opts = shuffle([q.a, q.b, q.c, q.d].filter(Boolean));
    const prog = h('div', { class: 'qz-prog', 'aria-hidden': 'true' }, qs.map((_, k) => h('i', { class: k < i ? marks[k] : k === i ? 'done' : '' })));
    const list = h('div', { class: 'qz-opts' });
    let locked = false;
    for (const o of opts) {
      const b = h('button', { class: 'qz-opt', type: 'button' }, o);
      b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const right = o === q.a;
        if (right) {
          score++;
          marks[i] = 'ok';
          b.classList.add('ok');
          ctx.audio.sfx('pop');
          const r = b.getBoundingClientRect();
          ctx.fx.confetti({ x: r.left + r.width / 2, y: r.top, count: 30, power: 0.5 });
        } else {
          marks[i] = 'bad';
          b.classList.add('bad');
          ctx.audio.sfx('fail');
          [...list.children].find((x) => x.textContent === q.a)?.classList.add('ok');
        }
        setTimeout(() => ask(i + 1), 1200);
      });
      list.append(b);
    }
    card.replaceChildren(prog, h('p', { class: 'qz-n' }, `Question ${i + 1} of ${qs.length}`), h('h2', { class: 'qz-q' }, q.q), list);
    list.firstChild?.focus({ preventScroll: true });
  };

  const result = () => {
    const pct = qs.length ? score / qs.length : 0;
    const C = 2 * Math.PI * 64;
    const ring = h('div', {
      svg: `<svg class="qz-ring" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="64" fill="none" stroke="#FFE3B3" stroke-width="14"/>
        <circle id="qzArc" cx="80" cy="80" r="64" fill="none" stroke="${pct >= 0.6 ? '#2E7D5B' : '#E8590C'}" stroke-width="14" stroke-linecap="round" transform="rotate(-90 80 80)" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)"/>
        <text x="80" y="92" text-anchor="middle" class="qz-score" id="qzNum">0</text></svg>`,
    });
    card.replaceChildren(h('div', { class: 'qz-result' },
      ring,
      h('h1', {}, `${score} out of ${qs.length}`),
      h('p', {}, pct >= 0.6 ? d.high : d.low),
    ));
    requestAnimationFrame(() => {
      ring.querySelector('#qzArc').style.strokeDashoffset = C * (1 - pct);
      const num = ring.querySelector('#qzNum');
      countUp(num, score, { ms: 1500 });
    });
    if (pct >= 0.6) { ctx.fx.confetti({ count: 160 }); ctx.audio.sfx('success'); } else ctx.audio.sfx('chime');
    ctx.act(`${ctx.who} scored ${score}/${qs.length} on your quiz 🧠`, {
      emoji: pct >= 0.6 ? 'trophy' : 'thinking', key: 'score',
      message: pct === 1 ? 'A perfect score. They know you.' : `They missed ${qs.length - score}.`,
    });
    ctx.finale({ delay: 2200 });
  };

  if (!qs.length) {
    card.replaceChildren(h('h1', {}, 'No questions yet'), h('p', {}, 'This quiz was sent without any questions.'));
    return;
  }
  intro();
}

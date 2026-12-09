import { h, typewriter, clamp } from '../core/ui.js';

export const css = `
.lt{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:34px 14px 150px;background:radial-gradient(70% 50% at 50% 20%,#5B3A5E 0%,#2E1B33 70%,#1A0F1E 100%)}
.lt-paper{position:relative;width:min(94vw,560px);min-height:70dvh;padding:44px 26px 40px 52px;border-radius:3px;box-shadow:0 30px 60px rgba(0,0,0,.45);transform-origin:50% 0;animation:ltUnfold 1.3s cubic-bezier(.3,1.1,.4,1) both;cursor:pointer;color:var(--ink)}
@keyframes ltUnfold{0%{transform:perspective(900px) rotateX(-88deg) scaleY(.3);opacity:0}60%{opacity:1}100%{transform:none}}
.lt-paper.lined{background:linear-gradient(90deg,transparent 38px,rgba(232,23,79,.35) 38px 40px,transparent 40px),repeating-linear-gradient(#FFFDF7 0 33px,#B7CBE8 33px 34px);background-color:#FFFDF7}
.lt-paper.kraft{background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.12) 1px,transparent 2px) 0 0/7px 7px,repeating-linear-gradient(#D7B98F 0 33px,rgba(120,80,40,.18) 33px 34px);background-color:#D7B98F}
.lt-paper.rose{background:repeating-linear-gradient(#FFF0F3 0 33px,rgba(232,23,79,.14) 33px 34px);background-color:#FFF0F3}
.lt-paper.rose::after{content:"🌸";position:absolute;top:10px;right:14px;font-size:30px;opacity:.8}
.lt-paper::before{content:"";position:absolute;left:0;right:0;top:33%;height:2px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.06),transparent)}
.lt-body{font-family:var(--hand);font-size:1.6rem;line-height:34px;margin:0;white-space:pre-wrap;word-break:break-word}
.lt-body .sz-caret{width:auto;height:auto;background:none;animation:none;margin-left:1px}
.lt-body .sz-caret::after{content:"✒️";font-size:1.2rem;display:inline-block;transform:translateY(-6px) rotate(-10deg)}
.lt-sign{font-family:var(--hand);font-weight:700;font-size:2.2rem;line-height:34px;margin:34px 0 0;text-align:right;opacity:0;transition:opacity 1s}
.lt-sign.in{opacity:1}
.lt-doodle{display:block;margin-left:auto;width:70px;height:auto}
.lt-doodle path{stroke-dasharray:200;stroke-dashoffset:200}
.lt-sign.in + .lt-doodle path{animation:ltDraw 1.4s .6s ease forwards}
@keyframes ltDraw{to{stroke-dashoffset:0}}
.lt-skip{margin:14px 0 0;color:rgba(255,255,255,.6);font-size:.85rem}
`;

const INKS = { blue: '#1F3A93', black: '#1F1F1F', red: '#B3123F' };

export function mount(root, d, ctx) {
  const body = h('p', { class: 'lt-body' });
  const sign = h('p', { class: 'lt-sign' }, ctx.from);
  const doodle = h('span', { svg: `<svg class="lt-doodle" viewBox="0 0 70 50" aria-hidden="true"><path d="M35 44C10 28 6 14 16 8s19 4 19 10c0-6 9-16 19-10s6 20-19 36" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>` });
  const skip = h('p', { class: 'lt-skip' }, 'Tap the letter to finish writing');
  const paper = h('article', { class: `lt-paper ${d.paper || 'lined'}`, style: { '--ink': INKS[d.ink] || INKS.blue } }, body, sign, doodle);
  root.replaceChildren(h('section', { class: 'lt' }, paper, skip));
  ctx.audio.sfx('paper');

  const text = d.body || '';
  const speed = clamp(Math.round(16000 / Math.max(1, text.length)), 16, 48);
  let scratchTimer = 0;
  setTimeout(() => {
    const tw = typewriter(body, text, { speed });
    scratchTimer = setInterval(() => ctx.audio.sfx('scratch'), 140);
    paper.addEventListener('click', tw.skip);
    tw.promise.then(() => {
      clearInterval(scratchTimer);
      skip.remove();
      sign.classList.add('in');
      ctx.act(`${ctx.who} finished reading your letter ✍️`, { emoji: 'writing_hand', key: 'read' });
      ctx.finale({ delay: 2500 });
    });
  }, 1300);
}

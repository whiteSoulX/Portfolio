import { h, countUp } from '../core/ui.js';

export const css = `
.rc{position:fixed;inset:0;overflow:hidden;color:#fff;background:var(--bg,#1971C2);transition:background .6s;user-select:none;-webkit-user-select:none}
.rc-bars{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;right:64px;display:flex;gap:4px;z-index:5}
.rc-bars i{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.35);overflow:hidden}
.rc-bars i b{display:block;height:100%;width:0;background:#fff}
.rc-bars i.done b{width:100%}
.rc-bars i.now b{animation:rcFill var(--dur,5s) linear forwards}
.rc.hold .rc-bars i.now b{animation-play-state:paused}
@keyframes rcFill{to{width:100%}}
.rc-blob{position:absolute;border-radius:50%;opacity:.35;transition:all 1.2s cubic-bezier(.2,.8,.2,1)}
.rc-slide{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:70px 26px 120px;text-align:center}
.rc-slide>*{animation:rcIn .7s cubic-bezier(.2,.9,.3,1.1) both}
.rc-slide>:nth-child(2){animation-delay:.15s}.rc-slide>:nth-child(3){animation-delay:.3s}.rc-slide>:nth-child(4){animation-delay:.45s}
@keyframes rcIn{from{opacity:0;transform:translateY(30px) scale(.96)}}
.rc-big{font-family:var(--display);font-size:clamp(4.5rem,24vw,9rem);line-height:.95;margin:0;font-variant-numeric:tabular-nums}
.rc-mid{font-family:var(--display);font-size:clamp(2rem,9vw,3.4rem);line-height:1.05;margin:0}
.rc-txt{font-size:clamp(1.15rem,4.8vw,1.5rem);line-height:1.4;margin:0;max-width:24ch;font-weight:600}
.rc-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}
.rc-list li{font-size:1.25rem;font-weight:700;background:rgba(255,255,255,.16);padding:10px 18px;border-radius:14px;animation:rcIn .6s cubic-bezier(.2,.9,.3,1.1) both}
.rc-photo{width:min(72vw,300px);background:#fff;padding:10px 10px 40px;border-radius:4px;transform:rotate(-4deg);box-shadow:0 20px 40px rgba(0,0,0,.35)}
.rc-photo img{width:100%;display:block;aspect-ratio:1;object-fit:cover}
.rc-tap{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom));left:0;right:0;text-align:center;font-size:.85rem;opacity:.65;margin:0}
`;

const BGS = ['#1971C2', '#E8174F', '#E8590C', '#2E7D5B', '#7048E8', '#C2255C', '#0C8599'];

export function mount(root, d, ctx) {
  const year = d.year || new Date().getFullYear();
  const slides = [];
  slides.push(() => [h('p', { class: 'rc-txt' }, `${ctx.from} presents`), h('p', { class: 'rc-big', 'data-count': year, 'data-raw': '1' }, year), h('p', { class: 'rc-mid' }, `with ${ctx.toRaw || 'you'}`)]);
  for (const s of d.stats.filter((x) => x.value || x.label)) {
    slides.push(() => [h('p', { class: 'rc-big', 'data-count': s.value }, s.value), h('p', { class: 'rc-txt' }, s.label)]);
  }
  if (d.moments.length) slides.push(() => [h('p', { class: 'rc-mid' }, 'Highlights'), h('ul', { class: 'rc-list' }, d.moments.map((m, i) => h('li', { style: { animationDelay: 0.3 + i * 0.25 + 's' } }, m)))]);
  if (d.photo) slides.push(() => [h('figure', { class: 'rc-photo', style: { margin: 0 } }, h('img', { src: d.photo, alt: 'Photo of the year' })), h('p', { class: 'rc-txt' }, `${year}, in one picture`)]);
  slides.push(() => [h('p', { class: 'rc-mid' }, d.closing || 'Here’s to the next one.'), h('p', { class: 'rc-txt', style: { fontFamily: 'var(--hand)', fontSize: '1.8rem' } }, `— ${ctx.from}`)]);

  const bars = h('div', { class: 'rc-bars', 'aria-hidden': 'true' }, slides.map(() => h('i', {}, h('b'))));
  const blobs = [h('span', { class: 'rc-blob' }), h('span', { class: 'rc-blob' })];
  const stageEl = h('div');
  const sec = h('section', { class: 'rc', role: 'region', 'aria-label': `${year} recap` }, ...blobs, stageEl, bars, h('p', { class: 'rc-tap' }, 'Tap right for next, left to go back. Hold to pause.'));
  root.replaceChildren(sec);

  let i = -1, finished = false;
  const show = (k) => {
    if (k < 0) k = 0;
    if (k >= slides.length) {
      if (!finished) {
        finished = true;
        ctx.fx.confetti({ count: 200 });
        ctx.audio.sfx('success');
        ctx.act(`${ctx.who} watched your whole ${year} recap 🎞️`, { emoji: 'film_strip', key: 'end' });
        ctx.finale({ delay: 600 });
      }
      return;
    }
    i = k;
    sec.style.setProperty('--bg', BGS[i % BGS.length]);
    [...bars.children].forEach((b, n) => { b.className = n < i ? 'done' : n === i ? 'now' : ''; });
    const bar = bars.children[i].firstChild;
    bar.style.animation = 'none';
    void bar.offsetWidth;
    bar.style.animation = '';
    blobs.forEach((b, n) => {
      const s = 220 + ((i * 70 + n * 130) % 200);
      Object.assign(b.style, { width: s + 'px', height: s + 'px', left: ((i * 37 + n * 55) % 80) + '%', top: ((i * 23 + n * 61) % 80) + '%', background: n ? '#fff' : '#000', transform: 'translate(-50%,-50%)' });
    });
    const slide = h('div', { class: 'rc-slide', 'aria-live': 'polite' }, slides[i]());
    stageEl.replaceChildren(slide);
    slide.querySelectorAll('[data-count]').forEach((el) => {
      const raw = el.dataset.count;
      const num = parseFloat(String(raw).replace(/[^\d.]/g, ''));
      if (!Number.isFinite(num)) return;
      const prefix = String(raw).match(/^[^\d]*/)[0];
      const suffix = String(raw).match(/[^\d.]*$/)[0];
      countUp(el, num, { ms: 1300, format: (n) => prefix + (el.dataset.raw ? Math.round(n) : Math.round(n).toLocaleString()) + suffix });
    });
    ctx.audio.sfx('whoosh');
  };
  bars.addEventListener('animationend', () => show(i + 1));

  let downAt = 0;
  sec.addEventListener('pointerdown', () => { downAt = Date.now(); sec.classList.add('hold'); });
  sec.addEventListener('pointerup', (e) => {
    sec.classList.remove('hold');
    if (Date.now() - downAt > 400) return;
    if (finished && e.target.closest('.finale-bar')) return;
    show(e.clientX < innerWidth / 3 ? i - 1 : i + 1);
  });
  sec.addEventListener('pointercancel', () => sec.classList.remove('hold'));
  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
  });
  show(0);
}

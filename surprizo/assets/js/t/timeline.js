import { h, fmtDate } from '../core/ui.js';

export const css = `
.tl{min-height:100dvh;background:radial-gradient(90% 50% at 50% 0%,#5A1233 0%,#2A0A1C 60%,#1A0612 100%);color:#FFE3EC;padding:48px 20px 160px}
.tl-cover{display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;margin-bottom:46px}
.tl-photo{width:190px;height:172px;object-fit:cover;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 180'%3E%3Cpath d='M100 172C40 126 8 92 8 55 8 25 32 6 58 6c20 0 34 12 42 26 8-14 22-26 42-26 26 0 50 19 50 49 0 37-32 71-92 117z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 180'%3E%3Cpath d='M100 172C40 126 8 92 8 55 8 25 32 6 58 6c20 0 34 12 42 26 8-14 22-26 42-26 26 0 50 19 50 49 0 37-32 71-92 117z'/%3E%3C/svg%3E") center/contain no-repeat}
.tl-heart{font-size:110px;line-height:1;filter:drop-shadow(0 10px 30px rgba(232,23,79,.6))}
.tl-names{font-family:var(--display);font-size:clamp(2rem,8.5vw,3.2rem);margin:0;color:#FF8FB1;line-height:1.08}
.tl-since{margin:0;opacity:.75}
.tl-count{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(92vw,420px);margin-top:6px}
.tl-count div{background:rgba(255,255,255,.06);border:1px solid rgba(255,143,177,.25);border-radius:12px;padding:10px 4px}
.tl-count b{display:block;font-family:var(--display);font-weight:400;font-size:1.9rem;color:#fff;line-height:1.1}
.tl-count span{font-size:.8rem;opacity:.75}
.tl-clock{font-variant-numeric:tabular-nums;font-size:1.05rem;opacity:.85;margin:0}
.tl-list{position:relative;max-width:560px;margin:0 auto;padding-left:36px}
.tl-line{position:absolute;left:11px;top:0;bottom:0;width:3px;background:rgba(255,143,177,.18);border-radius:3px}
.tl-line i{position:absolute;left:0;top:0;width:100%;height:var(--p,0%);background:linear-gradient(#FF8FB1,#E8174F);border-radius:3px}
.tl-item{position:relative;margin:0 0 34px;opacity:0;transform:translateY(24px);transition:all .8s cubic-bezier(.2,.8,.2,1)}
.tl-item.in{opacity:1;transform:none}
.tl-item::before{content:"♥";position:absolute;left:-36px;top:2px;width:26px;height:26px;border-radius:50%;background:#2A0A1C;border:2px solid #FF8FB1;color:#FF8FB1;display:grid;place-items:center;font-size:13px}
.tl-date{font-family:var(--hand);font-size:1.45rem;color:#FFB627;margin:0}
.tl-item h3{margin:2px 0 6px;font-size:1.3rem;color:#fff}
.tl-item p{margin:0;line-height:1.6;opacity:.88}
.tl-end{text-align:center;max-width:460px;margin:30px auto 0}
.tl-end p{font-family:var(--serif);font-style:italic;font-size:1.6rem;line-height:1.35;margin:0 0 10px}
.tl-end small{font-family:var(--hand);font-size:1.5rem;color:#FF8FB1}
`;

function diff(from, to) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) { m--; d += new Date(to.getFullYear(), to.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  return { y: Math.max(0, y), m: Math.max(0, m), d: Math.max(0, d) };
}

export function mount(root, d, ctx) {
  const since = d.since ? new Date(d.since + 'T00:00:00') : new Date(ctx.created);
  const cY = h('b'), cM = h('b'), cD = h('b');
  const clock = h('p', { class: 'tl-clock' });
  const tick = () => {
    const now = new Date();
    const r = diff(since, now);
    cY.textContent = r.y; cM.textContent = r.m; cD.textContent = r.d;
    const days = Math.floor((now - since) / 864e5);
    clock.textContent = `${days.toLocaleString()} days, ${now.getHours()}h ${now.getMinutes()}m ${now.getSeconds()}s — and counting`;
  };
  tick();
  setInterval(tick, 1000);

  const line = h('i');
  const list = h('div', { class: 'tl-list' }, h('div', { class: 'tl-line' }, line));
  const events = d.events.filter((e) => e.title || e.text).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  for (const e of events) {
    list.append(h('article', { class: 'tl-item' },
      e.date ? h('p', { class: 'tl-date' }, fmtDate(e.date)) : null,
      h('h3', {}, e.title),
      e.text ? h('p', {}, e.text) : null,
    ));
  }
  const end = h('div', { class: 'tl-end' }, h('p', {}, d.closing || ''), h('small', {}, `— ${ctx.from}`));

  root.replaceChildren(h('section', { class: 'tl' },
    h('header', { class: 'tl-cover' },
      d.photo ? h('img', { class: 'tl-photo', src: d.photo, alt: 'The two of us' }) : h('div', { class: 'tl-heart', 'aria-hidden': 'true' }, '❤️'),
      h('h1', { class: 'tl-names' }, `${ctx.from} & ${ctx.toRaw || 'you'}`),
      h('p', { class: 'tl-since' }, `Together since ${fmtDate(d.since) || 'forever'}`),
      h('div', { class: 'tl-count' },
        h('div', {}, cY, h('span', {}, 'years')),
        h('div', {}, cM, h('span', {}, 'months')),
        h('div', {}, cD, h('span', {}, 'days')),
      ),
      clock,
    ),
    list, end,
  ));

  const onScroll = () => {
    const r = list.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    line.style.setProperty('--p', (p * 100).toFixed(1) + '%');
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('in');
      io.unobserve(en.target);
      if (en.target === end) {
        ctx.fx.hearts({ y: innerHeight * 0.8, count: 50 });
        ctx.audio.sfx('chime');
        ctx.act(`${ctx.who} read your whole love story 📖`, { emoji: 'book', key: 'end' });
        ctx.finale({ delay: 1500 });
      }
    }
  }, { threshold: 0.35 });
  list.querySelectorAll('.tl-item').forEach((el) => io.observe(el));
  io.observe(end);
}

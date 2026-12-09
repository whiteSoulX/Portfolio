import { h, clamp } from '../core/ui.js';

export const css = `
.ds{min-height:100dvh;padding:44px 18px 150px;color:#E7EEFF;text-align:center;background:radial-gradient(rgba(255,255,255,.08) 1px,transparent 1.5px) 0 0/18px 18px,linear-gradient(180deg,#0B1736 0%,#132A5E 70%,#1D3B7A 100%)}
.ds h1{font-family:var(--display);font-size:clamp(1.9rem,8vw,3rem);margin:0 auto;max-width:15ch;line-height:1.08;color:#FFD8A8}
.ds-count{display:flex;justify-content:center;gap:10px;margin:22px 0 6px}
.ds-count div{min-width:70px;padding:10px 8px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,216,168,.25)}
.ds-count b{display:block;font-family:var(--display);font-weight:400;font-size:2.1rem;line-height:1.05;font-variant-numeric:tabular-nums;color:#fff}
.ds-count span{font-size:.78rem;opacity:.7}
.ds-map{width:min(94vw,520px);margin:14px auto 0;display:block;overflow:visible}
.ds-cities{display:flex;justify-content:space-between;width:min(94vw,520px);margin:-6px auto 0;gap:12px}
.ds-city{text-align:left}.ds-city:last-child{text-align:right}
.ds-city b{display:block;font-size:1.15rem}
.ds-city span{font-variant-numeric:tabular-nums;opacity:.8;font-size:.95rem}
.ds-note{font-family:var(--serif);font-style:italic;font-size:1.35rem;line-height:1.45;max-width:30ch;margin:30px auto 8px}
.ds-from{font-family:var(--hand);font-size:1.5rem;color:#FFD8A8;margin:0}
.ds-pin{animation:dsPulse 2s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes dsPulse{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}
`;

export function mount(root, d, ctx) {
  const meet = d.meet ? new Date(d.meet).getTime() : Date.now() + 30 * 864e5;
  const start = Math.min(ctx.created, meet - 60000);
  const cells = ['days', 'hours', 'min', 'sec'].map((l) => [h('b', {}, '0'), l]);
  const timeA = h('span'), timeB = h('span');
  const title = h('h1', {}, `Until ${ctx.from} and ${ctx.toRaw || 'you'} share a sky`);

  const svgNS = 'http://www.w3.org/2000/svg';
  const map = document.createElementNS(svgNS, 'svg');
  map.setAttribute('viewBox', '0 0 340 170');
  map.setAttribute('class', 'ds-map');
  map.setAttribute('aria-hidden', 'true');
  map.innerHTML = `
    <path id="dsArc" d="M40 140Q170 -30 300 140" fill="none" stroke="rgba(255,216,168,.55)" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>
    <path id="dsDone" d="M40 140Q170 -30 300 140" fill="none" stroke="#FFB627" stroke-width="3" stroke-linecap="round"/>
    <circle class="ds-pin" cx="40" cy="140" r="9" fill="#FF8FB1"/><circle cx="40" cy="140" r="6" fill="#FF8FB1"/>
    <circle class="ds-pin" cx="300" cy="140" r="9" fill="#7FD1AE"/><circle cx="300" cy="140" r="6" fill="#7FD1AE"/>
    <g id="dsPlane"><path d="M-14 0L14 0M4 0L-6 -11M4 0L-6 11M-12 0L-16 -6M-12 0L-16 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="15" cy="0" r="3" fill="#fff"/></g>`;
  root.replaceChildren(h('section', { class: 'ds' },
    title,
    h('div', { class: 'ds-count', role: 'timer' }, cells.map(([b, l]) => h('div', {}, b, h('span', {}, l)))),
    map,
    h('div', { class: 'ds-cities' },
      h('div', { class: 'ds-city' }, h('b', {}, d.cityA || 'Here'), timeA),
      h('div', { class: 'ds-city' }, h('b', {}, d.cityB || 'There'), timeB),
    ),
    d.note ? h('p', { class: 'ds-note' }, d.note) : null,
    h('p', { class: 'ds-from' }, `— ${ctx.from}`),
  ));

  const arc = map.querySelector('#dsArc');
  const done = map.querySelector('#dsDone');
  const plane = map.querySelector('#dsPlane');
  const L = arc.getTotalLength();
  done.style.strokeDasharray = `${L} ${L}`;
  const target = clamp((Date.now() - start) / (meet - start), 0.03, 1);
  const place = (p) => {
    const pt = arc.getPointAtLength(p * L);
    const pt2 = arc.getPointAtLength(Math.min(L, p * L + 1));
    const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
    plane.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${p >= 1 ? 0 : ang})`);
    done.style.strokeDashoffset = L - p * L;
  };
  const t0 = performance.now();
  const fly = (t) => {
    const k = clamp((t - t0) / 2600, 0, 1);
    place(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(fly);
  };
  requestAnimationFrame(fly);

  const fmt = (tz) => {
    try {
      return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', weekday: 'short', timeZone: tz }).format(new Date());
    } catch { return ''; }
  };
  const hourIn = (tz) => {
    try { return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: tz }).format(new Date())); } catch { return 12; }
  };
  let celebrated = false;
  const tick = () => {
    const left = Math.max(0, meet - Date.now());
    const s = Math.floor(left / 1000);
    const vals = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
    cells.forEach(([b], i) => { b.textContent = String(vals[i]).padStart(i ? 2 : 1, '0'); });
    const moon = (tz) => { const hr = hourIn(tz); return hr >= 6 && hr < 18 ? '☀️' : '🌙'; };
    timeA.textContent = `${moon(d.tzA)} ${fmt(d.tzA)}`;
    timeB.textContent = `${moon(d.tzB)} ${fmt(d.tzB)}`;
    if (!left && !celebrated) {
      celebrated = true;
      title.textContent = 'Same city. Same sky. Finally.';
      ctx.fx.fireworks(7);
      ctx.audio.sfx('success');
    }
  };
  tick();
  setInterval(tick, 1000);
  map.addEventListener('click', (e) => ctx.fx.sparkle(e.clientX, e.clientY));
  ctx.finale({ delay: 5000 });
}

import { h } from '../core/ui.js';

export const css = `
.sc{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:34px 18px 150px;color:#fff;background:repeating-conic-gradient(from 0deg at 50% 40%,#3A0F2E 0 10deg,#2A0A22 10deg 20deg)}
.sc-ticket{position:relative;width:min(90vw,370px);background:#FFF8EE;color:#2A1033;border-radius:18px;padding:22px 20px 20px;text-align:center;box-shadow:0 24px 50px rgba(0,0,0,.45)}
.sc-ticket::before,.sc-ticket::after{content:"";position:absolute;top:96px;width:26px;height:26px;border-radius:50%;background:#2A0A22}
.sc-ticket::before{left:-13px}.sc-ticket::after{right:-13px}
.sc-ticket h1{font-family:var(--display);font-size:clamp(1.7rem,7vw,2.3rem);color:#E67700;margin:0;line-height:1.08}
.sc-ticket .from{margin:6px 0 0;opacity:.7;font-weight:600}
.sc-cut{border-top:2px dashed #E9CFAE;margin:22px -20px 18px}
.sc-area{position:relative;user-select:none;-webkit-user-select:none;height:190px;border-radius:14px;overflow:hidden;background:#FFF1D6;display:grid;place-items:center;padding:16px}
.sc-secret{font-family:var(--hand);font-size:clamp(1.6rem,6.5vw,2.1rem);line-height:1.15;margin:0;color:#B3123F;white-space:pre-line}
.sc-area canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;transition:opacity .8s}
.sc-area.clear canvas{opacity:0;pointer-events:none}
.sc-tip{margin:14px 0 0;font-size:.9rem;opacity:.7}
`;

const FOILS = { gold: ['#F7D774', '#C9952B', '#FFF1B8'], silver: ['#E9ECEF', '#9AA3AD', '#ffffff'], rose: ['#F6C1B8', '#C27A6E', '#FFE3DC'] };

export function mount(root, d, ctx) {
  const cv = h('canvas', { 'aria-label': 'Scratch to reveal the hidden message' });
  const area = h('div', { class: 'sc-area' }, h('p', { class: 'sc-secret' }, d.secret || '♥'), cv);
  const tip = h('p', { class: 'sc-tip' }, 'Scratch with your finger');
  root.replaceChildren(h('section', { class: 'sc' },
    h('div', { class: 'sc-ticket' },
      h('h1', {}, d.headline || "You've got a surprise"),
      h('p', { class: 'from' }, `From ${ctx.from}${ctx.toRaw ? ` to ${ctx.toRaw}` : ''}`),
      h('div', { class: 'sc-cut' }),
      area, tip,
    ),
  ));

  const [c1, c2, c3] = FOILS[d.foil] || FOILS.gold;
  const c = cv.getContext('2d', { willReadFrequently: true });
  let W, H;
  const paint = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = area.clientWidth; H = area.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c1); g.addColorStop(0.5, c3); g.addColorStop(1, c2);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`;
      c.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    c.fillStyle = 'rgba(60,30,0,.55)';
    c.font = '700 22px "Hind Siliguri", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Scratch here', W / 2, H / 2 - 6);
    c.font = '28px system-ui';
    c.fillText('✦', W / 2, H / 2 + 26);
  };
  paint();

  let down = false, last = null, moves = 0, done = false;
  const scratchAt = (x, y) => {
    c.globalCompositeOperation = 'destination-out';
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 42;
    c.beginPath();
    if (last) { c.moveTo(last[0], last[1]); c.lineTo(x, y); } else { c.arc(x, y, 21, 0, 6.283); c.fill(); }
    c.stroke();
    last = [x, y];
    if (++moves % 10 === 0) { ctx.audio.sfx('scratch'); check(); }
  };
  const check = () => {
    const dpr = cv.width / W;
    const img = c.getImageData(0, 0, cv.width, cv.height).data;
    let clear = 0, total = 0;
    const stepPx = Math.round(12 * dpr);
    for (let y = 0; y < cv.height; y += stepPx) for (let x = 0; x < cv.width; x += stepPx) { total++; if (img[(y * cv.width + x) * 4 + 3] < 40) clear++; }
    if (!done && clear / total > 0.5) reveal();
  };
  const reveal = () => {
    done = true;
    area.classList.add('clear');
    tip.textContent = 'Revealed!';
    const r = area.getBoundingClientRect();
    ctx.fx.confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 150 });
    ctx.audio.sfx('success');
    ctx.act(`${ctx.who} scratched your card 🎟️`, { emoji: 'tickets', key: 'reveal', message: 'Your hidden message is revealed.' });
    ctx.finale({ delay: 2200 });
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { if (done) return; down = true; last = null; cv.setPointerCapture(e.pointerId); scratchAt(...pos(e)); });
  cv.addEventListener('pointermove', (e) => { if (down && !done) scratchAt(...pos(e)); });
  const up = () => { down = false; last = null; if (!done) check(); };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') reveal(); });
  cv.tabIndex = 0;
}

import { h, seeded, fmtDate, reduceMotion } from '../core/ui.js';

export const css = `
.st{position:relative;min-height:100dvh;overflow:hidden;background:radial-gradient(120% 80% at 50% 100%,#2B1B5A 0%,#120A2E 45%,#05040F 100%);color:#F3EEFF}
.st canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}
.st-text{position:absolute;left:0;right:0;bottom:0;padding:0 22px calc(130px + env(safe-area-inset-bottom));text-align:center;pointer-events:none}
.st-text>*{opacity:0;transform:translateY(16px);transition:all 1.2s cubic-bezier(.2,.8,.2,1)}
.st.show .st-text>*{opacity:1;transform:none}
.st.show .st-text>:nth-child(2){transition-delay:.4s}.st.show .st-text>:nth-child(3){transition-delay:.9s}.st.show .st-text>:nth-child(4){transition-delay:1.4s}
.st-place{font-family:var(--display);font-size:clamp(1.6rem,6.5vw,2.4rem);margin:0;color:#E5DBFF;line-height:1.1}
.st-date{margin:6px 0 14px;opacity:.75;letter-spacing:.02em}
.st-note{font-family:var(--serif);font-style:italic;font-size:clamp(1.15rem,4.6vw,1.5rem);line-height:1.45;max-width:30ch;margin:0 auto 8px}
.st-from{font-family:var(--hand);font-size:1.5rem;color:#B197FC;margin:0}
.st-tip{position:absolute;top:calc(16px + env(safe-area-inset-top));left:0;right:0;text-align:center;font-size:.85rem;opacity:.55;margin:0;pointer-events:none}
`;

export function mount(root, d, ctx) {
  const rnd = seeded(`${d.date}|${d.place}`);
  const cv = h('canvas', { 'aria-label': 'A starry sky forming a heart' });
  const text = h('div', { class: 'st-text' },
    h('p', { class: 'st-place' }, `The sky over ${d.place || 'us'}`),
    h('p', { class: 'st-date' }, fmtDate(d.date) || ''),
    d.note ? h('p', { class: 'st-note' }, d.note) : h('span'),
    h('p', { class: 'st-from' }, `— ${ctx.from}`),
  );
  const sec = h('section', { class: 'st' }, cv, h('p', { class: 'st-tip' }, 'Tap the sky to send a shooting star'), text);
  root.replaceChildren(sec);
  const c = cv.getContext('2d');
  let W, H, dpr;
  const stars = Array.from({ length: 260 }, () => ({ x: rnd(), y: rnd(), r: rnd() * 1.4 + 0.3, p: rnd() * 6.28, s: rnd() * 1.5 + 0.5 }));
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = sec.clientWidth; H = sec.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);

  const N = 18;
  const heart = Array.from({ length: N }, (_, i) => {
    const t = (i / N) * Math.PI * 2;
    return { x: 16 * Math.sin(t) ** 3, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) };
  });
  const initials = `${(ctx.fromRaw || '♥')[0]} + ${(ctx.toRaw || '♥')[0]}`.toUpperCase();
  const shooting = [];
  const t0 = performance.now();
  const still = reduceMotion();
  let shown = false;

  const frame = (now) => {
    const t = (now - t0) / 1000;
    c.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t * s.s + s.p));
      c.globalAlpha = a;
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(s.x * W, s.y * H * 0.92, s.r, 0, 6.283); c.fill();
    }
    // heart constellation
    const scale = Math.min(W, H) / 46;
    const cx = W / 2, cy = H * 0.3;
    const prog = still ? 1 : Math.min(1, Math.max(0, (t - 1.2) / 3.2));
    const pts = heart.map((p) => [cx + p.x * scale, cy + p.y * scale]);
    c.globalAlpha = 0.75;
    c.strokeStyle = '#B197FC';
    c.lineWidth = 1.2;
    c.beginPath();
    const segs = prog * N;
    for (let i = 0; i < Math.floor(segs); i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % N];
      c.moveTo(x1, y1); c.lineTo(x2, y2);
    }
    const fi = Math.floor(segs);
    if (fi < N) {
      const [x1, y1] = pts[fi], [x2, y2] = pts[(fi + 1) % N], f = segs - fi;
      c.moveTo(x1, y1); c.lineTo(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f);
    }
    c.stroke();
    pts.forEach(([x, y], i) => {
      if (i > segs + 1) return;
      c.globalAlpha = 1;
      const g = c.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, '#fff'); g.addColorStop(0.3, 'rgba(229,219,255,.9)'); g.addColorStop(1, 'rgba(177,151,252,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, 9, 0, 6.283); c.fill();
    });
    if (prog >= 1) {
      const k = Math.min(1, (t - 4.6) / 1.2);
      c.globalAlpha = still ? 1 : Math.max(0, k);
      c.fillStyle = '#F3EEFF';
      c.shadowColor = '#B197FC'; c.shadowBlur = 18;
      c.font = `italic 600 ${Math.round(scale * 4.2)}px "Playfair Display", Georgia, serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(initials, cx, cy - scale * 1.2);
      c.shadowBlur = 0;
      if (!shown && (k > 0.3 || still)) { shown = true; sec.classList.add('show'); ctx.finale({ delay: 3500 }); }
    }
    // shooting stars
    if (!still && Math.random() < 0.004) shooting.push({ x: Math.random() * W, y: Math.random() * H * 0.4, vx: 520, vy: 220, life: 1 });
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.x += s.vx / 60; s.y += s.vy / 60; s.life -= 1 / 60;
      if (s.life <= 0) { shooting.splice(i, 1); continue; }
      const g = c.createLinearGradient(s.x, s.y, s.x - s.vx * 0.18, s.y - s.vy * 0.18);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = s.life;
      c.strokeStyle = g; c.lineWidth = 2;
      c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.18, s.y - s.vy * 0.18); c.stroke();
    }
    c.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect();
    shooting.push({ x: e.clientX - r.left, y: e.clientY - r.top, vx: 560, vy: 240, life: 1.1 });
    ctx.audio.sfx('chime');
    ctx.act(`${ctx.who} made a wish on a shooting star 🌠`, { emoji: 'star2', key: 'wish' });
  });
}

// One full-screen canvas for celebration effects: confetti, hearts,
// fireworks, petals and sparkles. The loop sleeps when nothing is moving.
import { rand, pick, reduceMotion } from './ui.js';

let cv, cx, W = 0, H = 0, raf = 0;
const parts = [];
const emitters = new Set();
let palette = ['#E8174F', '#FFB627', '#FF7AA8', '#2E7D5B', '#ffffff', '#7B5CFF'];

export function setPalette(colors) {
  if (colors?.length) palette = colors;
}

function ensure() {
  if (cv) return;
  cv = document.createElement('canvas');
  cv.className = 'fx-canvas';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  cx = cv.getContext('2d');
  resize();
  addEventListener('resize', resize);
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * dpr;
  cv.height = H * dpr;
  cv.style.width = W + 'px';
  cv.style.height = H + 'px';
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function heartPath(c, x, y, s) {
  c.beginPath();
  c.moveTo(x, y + s * 0.3);
  c.bezierCurveTo(x, y, x - s * 0.5, y - s * 0.05, x - s * 0.5, y + s * 0.3);
  c.bezierCurveTo(x - s * 0.5, y + s * 0.6, x - s * 0.1, y + s * 0.75, x, y + s * 0.95);
  c.bezierCurveTo(x + s * 0.1, y + s * 0.75, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
  c.bezierCurveTo(x + s * 0.5, y - s * 0.05, x, y, x, y + s * 0.3);
  c.closePath();
}

function start() {
  ensure();
  if (!raf) raf = requestAnimationFrame(loop);
}

let last = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - (last || t)) / 1000);
  last = t;
  cx.clearRect(0, 0, W, H);
  for (const e of emitters) e(dt);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0 || p.y > H + 60 || p.y < -120) {
      if (p.onDie) p.onDie(p);
      parts.splice(i, 1);
      continue;
    }
    p.vx += (p.ax || 0) * dt;
    p.vy += (p.g ?? 0) * dt;
    p.vx *= p.drag ?? 1;
    p.vy *= p.drag ?? 1;
    p.x += p.vx * dt + (p.sway ? Math.sin(t / 600 + p.phase) * p.sway * dt : 0);
    p.y += p.vy * dt;
    p.rot += (p.vr || 0) * dt;
    draw(p);
  }
  if (parts.length || emitters.size) raf = requestAnimationFrame(loop);
  else {
    raf = 0;
    last = 0;
    cx.clearRect(0, 0, W, H);
  }
}

function draw(p) {
  const fade = p.fade ? Math.min(1, p.life / p.fade) : 1;
  cx.save();
  cx.globalAlpha = fade * (p.alpha ?? 1);
  cx.translate(p.x, p.y);
  cx.rotate(p.rot || 0);
  cx.fillStyle = p.color;
  switch (p.kind) {
    case 'rect': {
      const flip = Math.abs(Math.cos(p.rot * 2.3));
      cx.fillRect(-p.size / 2, (-p.size / 3) * flip, p.size, (p.size / 1.5) * flip);
      break;
    }
    case 'heart':
      heartPath(cx, 0, -p.size / 2, p.size);
      cx.fill();
      break;
    case 'petal':
      cx.beginPath();
      cx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
      cx.fill();
      break;
    case 'spark':
      cx.globalCompositeOperation = 'lighter';
      cx.beginPath();
      cx.arc(0, 0, p.size, 0, Math.PI * 2);
      cx.fill();
      break;
    case 'emoji':
      cx.font = `${p.size}px system-ui, "Apple Color Emoji", "Segoe UI Emoji"`;
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(p.text, 0, 0);
      break;
    default:
      cx.beginPath();
      cx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      cx.fill();
  }
  cx.restore();
}

const scale = () => (reduceMotion() ? 0.15 : 1);

export function confetti({ x = innerWidth / 2, y = innerHeight * 0.45, count = 140, spread = 1, power = 1, colors } = {}) {
  start();
  const n = Math.round(count * scale());
  for (let i = 0; i < n; i++) {
    const a = rand(-Math.PI, 0) * spread + (spread < 1 ? -Math.PI / 2 * (1 - spread) : 0);
    const v = rand(300, 900) * power;
    parts.push({
      kind: Math.random() < 0.75 ? 'rect' : 'dot', x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, drag: 0.985,
      size: rand(6, 11), color: pick(colors || palette), rot: rand(0, 6), vr: rand(-8, 8),
      life: rand(2.2, 3.6), fade: 0.8, sway: 40, phase: rand(0, 6),
    });
  }
}

export function hearts({ x = innerWidth / 2, y = innerHeight * 0.55, count = 40, colors, power = 1 } = {}) {
  start();
  const n = Math.round(count * scale());
  for (let i = 0; i < n; i++) {
    const a = rand(-Math.PI * 0.9, -Math.PI * 0.1);
    const v = rand(200, 620) * power;
    parts.push({
      kind: 'heart', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 520, drag: 0.98,
      size: rand(12, 26), color: pick(colors || ['#E8174F', '#FF4D8D', '#FF85B3', '#ffffff']),
      rot: rand(-0.4, 0.4), vr: rand(-1, 1), life: rand(2, 3.2), fade: 0.9,
    });
  }
}

export function sparkle(x, y, { count = 14, colors = ['#FFE08A', '#ffffff', '#FFB627'] } = {}) {
  start();
  for (let i = 0; i < count * scale() + 2; i++) {
    const a = rand(0, Math.PI * 2);
    const v = rand(60, 220);
    parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, drag: 0.94, size: rand(1.5, 3.5), color: pick(colors), life: rand(0.5, 1), fade: 0.5 });
  }
}

export function fireworks(count = 5, { colors } = {}) {
  start();
  const n = reduceMotion() ? 1 : count;
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      const color = pick(colors || palette);
      const x = rand(W * 0.15, W * 0.85);
      parts.push({
        kind: 'spark', x, y: H + 10, vx: rand(-40, 40), vy: -rand(H * 0.9, H * 1.25), g: 700, drag: 0.995,
        size: 2.5, color, life: rand(0.9, 1.2),
        onDie: (p) => burst(p.x, p.y, color),
      });
    }, i * 380);
  }
}

function burst(x, y, color) {
  const n = Math.round(70 * scale()) + 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const v = rand(120, 330);
    parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, drag: 0.965, size: rand(1.6, 2.8), color: Math.random() < 0.2 ? '#fff' : color, life: rand(1, 1.6), fade: 0.9 });
  }
}

// Ambient effects run until the returned stop() is called.
export function ambient(kind, { rate = 2, colors, emoji = '❤' } = {}) {
  if (reduceMotion()) return () => {};
  start();
  let acc = 0;
  const em = (dt) => {
    acc += dt * rate;
    while (acc > 1) {
      acc--;
      if (kind === 'petals') {
        parts.push({ kind: 'petal', x: rand(-20, W + 20), y: -20, vx: rand(-20, 30), vy: rand(40, 90), g: 6, size: rand(5, 9), color: pick(colors || ['#E8174F', '#FF5C8A', '#C2255C']), rot: rand(0, 6), vr: rand(-2, 2), life: 14, sway: 60, phase: rand(0, 6), alpha: 0.85 });
      } else if (kind === 'hearts') {
        parts.push({ kind: 'heart', x: rand(0, W), y: H + 20, vx: 0, vy: -rand(35, 80), g: 0, size: rand(10, 22), color: pick(colors || ['#FF85B3', '#FFB3CF', '#E8174F']), rot: rand(-0.3, 0.3), life: 18, sway: 30, phase: rand(0, 6), alpha: rand(0.35, 0.7) });
      } else if (kind === 'snowglow') {
        parts.push({ kind: 'spark', x: rand(0, W), y: rand(0, H), vx: rand(-8, 8), vy: rand(-12, -4), g: 0, size: rand(0.8, 2), color: pick(colors || ['#FFE8A3', '#fff']), life: rand(2, 4), fade: 1.5, alpha: 0.8 });
      } else if (kind === 'emoji') {
        parts.push({ kind: 'emoji', text: emoji, x: rand(0, W), y: H + 20, vx: 0, vy: -rand(40, 80), g: 0, size: rand(16, 26), rot: rand(-0.3, 0.3), life: 18, sway: 25, phase: rand(0, 6), alpha: 0.8 });
      }
    }
  };
  emitters.add(em);
  return () => emitters.delete(em);
}

export function clearFx() {
  parts.length = 0;
  emitters.clear();
}

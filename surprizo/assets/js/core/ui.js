// Small DOM helpers shared by every page. User text is always inserted as
// text nodes — never as HTML — because share links are untrusted input.

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  setProps(el, props);
  append(el, kids);
  return el;
}

const SVGNS = 'http://www.w3.org/2000/svg';
export function s(tag, props, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') setStyle(el, v);
    else el.setAttribute(k, v);
  }
  append(el, kids);
  return el;
}

function setProps(el, props) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') setStyle(el, v);
    else if (k === 'text') el.textContent = v;
    else if (k === 'svg') el.innerHTML = v; // static, trusted markup only
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
}

function setStyle(el, styles) {
  for (const [k, v] of Object.entries(styles)) {
    if (k.startsWith('--')) el.style.setProperty(k, v);
    else el.style[k] = v;
  }
}

function append(el, kids) {
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export function rid(n = 10) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return [...bytes].map((b) => B62[b % 62]).join('');
}

// Deterministic PRNG so the same date/place always draws the same sky.
export function seeded(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function fmtDate(value, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '';
  const d = new Date(value.length === 10 ? value + 'T00:00:00' : value);
  if (isNaN(d)) return '';
  return d.toLocaleDateString(undefined, opts);
}

export function plural(n, one, many = one + 's') {
  return `${n} ${n === 1 ? one : many}`;
}

export function ago(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} d ago`;
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export function toast(msg, ms = 2200) {
  let el = document.querySelector('.sz-toast');
  if (!el) {
    el = h('div', { class: 'sz-toast', role: 'status', 'aria-live': 'polite' });
    document.body.append(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), ms);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

// Types text into an element character by character. Resolves when done.
// Calling skip() finishes immediately.
export function typewriter(el, text, { speed = 32, caret = true } = {}) {
  el.textContent = '';
  const node = document.createTextNode('');
  el.append(node);
  const c = caret ? h('span', { class: 'sz-caret', 'aria-hidden': 'true' }) : null;
  if (c) el.append(c);
  let i = 0;
  let done = false;
  let resolve;
  const p = new Promise((r) => (resolve = r));
  const finish = () => {
    if (done) return;
    done = true;
    node.data = text;
    c?.remove();
    resolve();
  };
  if (reduceMotion()) {
    finish();
    return { promise: p, skip: finish };
  }
  const chars = [...text];
  const step = () => {
    if (done) return;
    if (i >= chars.length) return finish();
    node.data += chars[i];
    const ch = chars[i++];
    const pause = /[.!?।]/.test(ch) ? speed * 9 : /[,;:]/.test(ch) ? speed * 4 : ch === '\n' ? speed * 6 : speed;
    setTimeout(step, pause);
  };
  setTimeout(step, 200);
  return { promise: p, skip: finish };
}

export function countUp(el, to, { ms = 1400, format = (n) => Math.round(n).toLocaleString() } = {}) {
  if (reduceMotion()) {
    el.textContent = format(to);
    return;
  }
  const t0 = performance.now();
  const tick = (t) => {
    const p = clamp((t - t0) / ms, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = format(to * e);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

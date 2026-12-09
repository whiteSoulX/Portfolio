// The builder: a form generated from the template's fields, a live preview,
// and the share sheet with the finished link.
import { h, $, rid, toast, copyText } from './core/ui.js';
import { byId, defaultsFor, MUSIC, CATEGORIES } from './core/catalog.js';
import { encode } from './core/codec.js';
import { compressPhoto } from './core/photo.js';
import { getTopic, saveMoment } from './core/store.js';

const params = new URLSearchParams(location.search);
const t = byId[params.get('t')];
if (!t) {
  location.replace('./#gallery');
  throw new Error('unknown template');
}
document.title = `Make “${t.name}” — Surprizo`;

const ME = 'srz.me';
let me = '';
try { me = localStorage.getItem(ME) || ''; } catch { /* private mode */ }
const state = { to: '', from: me, mu: t.music, alerts: true, d: defaultsFor(t) };
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const viewUrl = () => new URL('view.html', location.href).href;
let uid = 0;
const nid = () => `f${++uid}`;

// ───────── Form fields ─────────
function counter(el, max) {
  if (!max) return null;
  const c = h('span', { class: 'count', 'aria-hidden': 'true' });
  const upd = () => { c.textContent = `${[...el.value].length}/${max}`; };
  el.addEventListener('input', upd);
  upd();
  return c;
}

function field(f, obj, onChange) {
  const id = nid();
  const label = (extra) => h('label', { for: id }, f.label, extra);
  const wrap = (...kids) => h('div', { class: 'field', 'data-k': f.k }, ...kids);
  const set = (v) => { obj[f.k] = v; onChange(); };

  switch (f.type) {
    case 'text':
    case 'number':
    case 'date':
    case 'datetime': {
      const type = f.type === 'datetime' ? 'datetime-local' : f.type;
      const el = h('input', { id, type, maxlength: f.max ? String(f.max) : null, min: f.min != null ? String(f.min) : null, max: f.type === 'number' && f.max != null ? String(f.max) : null, inputmode: f.type === 'number' ? 'numeric' : null });
      el.value = obj[f.k] ?? '';
      el.addEventListener('input', () => set(f.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value));
      return wrap(label(f.type === 'text' ? counter(el, f.max) : null), el);
    }
    case 'textarea': {
      const el = h('textarea', { id, maxlength: f.max ? String(f.max) : null, rows: '4' });
      el.value = obj[f.k] ?? '';
      el.addEventListener('input', () => set(el.value));
      return wrap(label(counter(el, f.max)), el);
    }
    case 'select': {
      const el = h('select', { id }, f.options.map((o) => h('option', { value: o.v }, o.l)));
      el.value = obj[f.k];
      el.addEventListener('change', () => set(el.value));
      return wrap(label(), el);
    }
    case 'chips': {
      const box = h('div', { class: 'chips', role: 'group', 'aria-labelledby': id });
      const sync = () => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(obj[f.k].includes(b.dataset.v))));
      for (const o of f.options) {
        const b = h('button', { type: 'button', 'data-v': o.v }, o.l);
        b.addEventListener('click', () => {
          const cur = obj[f.k];
          if (cur.includes(o.v)) {
            if (cur.length <= (f.min || 0)) return toast(`Keep at least ${f.min}`);
            obj[f.k] = cur.filter((x) => x !== o.v);
          } else {
            if (f.max && cur.length >= f.max) return toast(`Pick up to ${f.max}`);
            obj[f.k] = [...cur, o.v];
          }
          sync();
          onChange();
        });
        box.append(b);
      }
      sync();
      return wrap(h('span', { class: 'lbl', id }, f.label), box);
    }
    case 'list': {
      const list = h('div');
      const add = h('button', { class: 'add-btn', type: 'button' }, `+ Add ${f.item.toLowerCase()}`);
      const render = () => {
        list.replaceChildren(...obj[f.k].map((v, i) => {
          const el = h('input', { type: 'text', maxlength: '300', 'aria-label': `${f.item} ${i + 1}` });
          el.value = v;
          el.addEventListener('input', () => { obj[f.k][i] = el.value; onChange(); });
          const rm = h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Remove ${f.item.toLowerCase()} ${i + 1}` }, '✕');
          rm.addEventListener('click', () => {
            if (obj[f.k].length <= (f.min || 1)) return toast(`Keep at least ${f.min || 1}`);
            obj[f.k].splice(i, 1);
            render();
            onChange();
          });
          return h('div', { class: 'list-item' }, el, rm);
        }));
        add.disabled = f.max && obj[f.k].length >= f.max;
      };
      add.addEventListener('click', () => {
        obj[f.k].push('');
        render();
        list.lastElementChild?.querySelector('input')?.focus();
      });
      render();
      return wrap(h('span', { class: 'lbl' }, f.label), list, add);
    }
    case 'rows': {
      const list = h('div');
      const add = h('button', { class: 'add-btn', type: 'button' }, `+ Add ${f.item.toLowerCase()}`);
      const blank = () => Object.fromEntries(f.fields.map((sf) => [sf.k, '']));
      const render = () => {
        list.replaceChildren(...obj[f.k].map((row, i) => {
          const rm = h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Remove ${f.item.toLowerCase()} ${i + 1}` }, '✕');
          rm.addEventListener('click', () => {
            if (obj[f.k].length <= (f.min || 1)) return toast(`Keep at least ${f.min || 1}`);
            obj[f.k].splice(i, 1);
            render();
            onChange();
          });
          return h('div', { class: 'row-card' },
            h('div', { class: 'row-head' }, h('span', {}, `${f.item} ${i + 1}`), rm),
            f.fields.filter((sf) => sf.type !== 'hidden').map((sf) => field(sf, row, onChange)),
          );
        }));
        add.disabled = f.max && obj[f.k].length >= f.max;
      };
      add.addEventListener('click', () => {
        obj[f.k].push(blank());
        render();
        list.lastElementChild?.querySelector('input,textarea')?.focus();
      });
      render();
      return wrap(h('span', { class: 'lbl' }, f.label), list, add);
    }
    case 'photo': {
      const input = h('input', { id, type: 'file', accept: 'image/*', class: 'sr' });
      const pickBtn = h('label', { for: id, class: 'btn soft small', style: { cursor: 'pointer' } }, 'Choose photo');
      const info = h('span', { class: 'hint', 'aria-live': 'polite' });
      const thumb = h('img', { alt: '', hidden: true });
      const rm = h('button', { class: 'btn ghost small', type: 'button', hidden: true }, 'Remove');
      const show = () => {
        const p = obj[f.k];
        thumb.hidden = !p;
        rm.hidden = !p;
        if (p) { thumb.src = p.url; info.textContent = `Shrunk to ${(p.size / 1024).toFixed(1)} KB so it fits in the link.`; pickBtn.textContent = 'Change photo'; }
        else { info.textContent = 'Optional. It is shrunk to fit inside the link.'; pickBtn.textContent = 'Choose photo'; }
      };
      input.addEventListener('change', async () => {
        const file = input.files?.[0];
        if (!file) return;
        info.textContent = 'Shrinking your photo…';
        try {
          obj[f.k] = await compressPhoto(file);
          onChange();
        } catch (e) {
          toast(e.message);
        }
        input.value = '';
        show();
      });
      rm.addEventListener('click', () => { obj[f.k] = null; show(); onChange(); });
      show();
      return wrap(h('span', { class: 'lbl' }, f.label), h('div', { class: 'photo-pick' }, thumb, pickBtn, rm, input), info);
    }
    default:
      return null;
  }
}

// ───────── Page ─────────
const cat = CATEGORIES.find((c) => c.id === t.cat);
const onChange = () => schedulePreview();
const nameTo = h('input', { id: 'toName', type: 'text', maxlength: '40', placeholder: 'e.g. Nusrat', autocomplete: 'off' });
const nameFrom = h('input', { id: 'fromName', type: 'text', maxlength: '40', placeholder: 'e.g. Rafi', autocomplete: 'nickname' });
nameFrom.value = state.from;
nameTo.addEventListener('input', () => { state.to = nameTo.value; onChange(); });
nameFrom.addEventListener('input', () => { state.from = nameFrom.value; onChange(); });

const music = h('select', { id: 'music' }, MUSIC.map((m) => h('option', { value: m.v }, m.l)));
music.value = state.mu;
music.addEventListener('change', () => { state.mu = music.value; });

const alerts = h('input', { type: 'checkbox', id: 'alerts' });
alerts.checked = true;
alerts.addEventListener('change', () => { state.alerts = alerts.checked; });

const createBtn = h('button', { class: 'btn', type: 'button' }, 'Create link');
const fullBtn = h('button', { class: 'btn ghost', type: 'button' }, 'Open full preview');

$('#builder').append(
  h('div', { class: 'mk-title' },
    h('div', { class: 'stamp-art', style: { '--tint': t.tint } }, h('span', { 'aria-hidden': 'true' }, t.emoji)),
    h('div', {}, h('h1', {}, t.name)),
  ),
  h('p', { class: 'mk-blurb' }, `${t.blurb} `, h('span', { style: { opacity: '.7' } }, `(${cat.name})`)),
  h('section', { class: 'card', 'data-sec': 'names' },
    h('h2', {}, 'Who is it for?'),
    h('div', { class: 'two' },
      h('div', { class: 'field', 'data-k': 'to' }, h('label', { for: 'toName' }, 'Their name'), nameTo),
      h('div', { class: 'field', 'data-k': 'from' }, h('label', { for: 'fromName' }, 'Your name'), nameFrom),
    ),
  ),
  h('section', { class: 'card', 'data-sec': 'fields' },
    h('h2', {}, 'Make it yours'),
    h('p', {}, t.id === 'wishwall'
      ? 'Start with a few wishes. After you create the link you also get a second link that lets friends add theirs.'
      : 'Everything is filled in with an example. Change any of it.'),
    t.fields.filter((f) => f.type !== 'hidden').map((f) => field(f, state.d, onChange)),
  ),
  h('section', { class: 'card' },
    h('h2', {}, 'Finishing touches'),
    h('div', { class: 'field' }, h('label', { for: 'music' }, 'Background music'), music, h('p', { class: 'hint' }, 'Starts when they open the envelope. They can mute it.')),
    h('div', { class: 'field' },
      h('label', { class: 'toggle', for: 'alerts' }, alerts,
        h('span', {}, h('b', {}, 'Tell me when they open it'), 'Alerts appear in My surprises and, if you like, on your phone through the free ntfy app.')),
    ),
  ),
  h('div', { class: 'mk-actions desk' }, createBtn, fullBtn),
);

// ───────── Payload ─────────
function prepared() {
  const d = structuredClone(Object.fromEntries(Object.entries(state.d).map(([k, v]) => [k, v && v.bytes ? null : v])));
  for (const f of t.fields) {
    const v = state.d[f.k];
    if (f.type === 'photo') d[f.k] = v ? { bytes: v.bytes, mime: v.mime } : null;
    if (f.type === 'datetime' && v) { const dt = new Date(v); d[f.k] = isNaN(dt) ? v : dt.toISOString(); }
    if (f.type === 'list') d[f.k] = (v || []).map((x) => x.trim()).filter(Boolean);
    if (f.type === 'rows') d[f.k] = (v || []).filter((row) => Object.values(row).some((x) => String(x ?? '').trim()));
  }
  return d;
}

function payload(extra = {}) {
  return { v: 1, t: t.id, id: 'preview', c: Date.now(), to: state.to.trim(), from: state.from.trim(), mu: state.mu, d: prepared(), ...extra };
}

// ───────── Preview ─────────
const frame = $('#previewFrame');
let pv = 0, pvTimer = 0;
async function renderPreview() {
  const enc = await encode(payload());
  frame.src = `view.html?preview=1&r=${++pv}#${enc}`;
}
function schedulePreview() {
  clearTimeout(pvTimer);
  pvTimer = setTimeout(() => { if (getComputedStyle($('.mk-preview')).display !== 'none') renderPreview(); }, 450);
}
renderPreview();

async function openFull(inSheet) {
  const enc = await encode(payload());
  const url = `view.html?demo=1&r=${++pv}#${enc}`;
  if (!inSheet) return window.open(url, '_blank', 'noopener');
  const back = h('button', { class: 'btn small soft', type: 'button' }, '← Back to editing');
  const sheet = h('div', { class: 'preview-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Preview' },
    h('iframe', { src: url, title: 'Preview of your surprise', allow: 'microphone' }),
    h('div', { class: 'bar' }, back, h('span', { style: { fontSize: '.9rem', opacity: '.8' } }, 'Preview — no alerts are sent')),
  );
  back.addEventListener('click', () => sheet.remove());
  document.body.append(sheet);
  back.focus();
}
fullBtn.addEventListener('click', () => openFull(false));
$('#mPreview').addEventListener('click', () => openFull(true));

// ───────── Validation ─────────
function validate() {
  document.querySelectorAll('.err').forEach((el) => el.classList.remove('err'));
  document.querySelectorAll('.err-msg').forEach((el) => el.remove());
  const errs = [];
  const flag = (k, msg) => {
    const el = document.querySelector(`[data-k="${k}"]`);
    if (el) { el.classList.add('err'); el.append(h('p', { class: 'err-msg' }, msg)); }
    errs.push(el);
  };
  if (!state.to.trim()) flag('to', 'Add their name — it goes on the envelope.');
  if (!state.from.trim()) flag('from', 'Add your name so they know who it’s from.');
  const d = prepared();
  for (const f of t.fields) {
    if (f.type === 'list' && d[f.k].length < (f.min || 1)) flag(f.k, `Add at least ${f.min || 1}.`);
    if (f.type === 'rows' && d[f.k].length < (f.min || 1)) flag(f.k, `Add at least ${f.min || 1} ${f.item.toLowerCase()}.`);
    if (f.type === 'chips' && d[f.k].length < (f.min || 0)) flag(f.k, `Pick at least ${f.min}.`);
  }
  if (t.id === 'quiz' && !d.questions.some((q) => q.q && q.a && q.b)) flag('questions', 'Each question needs the question, the right answer and at least one wrong answer.');
  if (t.id === 'distance' && !d.meet) flag('meet', 'Pick the day you meet.');
  if (t.id === 'capsule' && !d.unlock) flag('unlock', 'Pick when it opens.');
  if (errs.length) {
    errs[0]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    errs[0]?.querySelector('input,textarea,select,button')?.focus({ preventScroll: true });
    toast('A couple of things need filling in');
    return false;
  }
  return true;
}

// ───────── Create + share ─────────
async function create() {
  if (!validate()) return;
  createBtn.disabled = true;
  const id = rid(10);
  const created = Date.now();
  const topic = state.alerts || t.id === 'wishwall' ? getTopic() : undefined;
  const p = payload({ id, c: created, n: state.alerts ? topic : undefined });
  const link = `${viewUrl()}#${await encode(p)}`;
  let collect = null;
  if (t.id === 'wishwall') {
    collect = `${viewUrl()}#${await encode({ v: 1, t: 'wishwall', id, k: 'collect', c: created, to: p.to, from: p.from, n: topic, d: { occasion: state.d.occasion } })}`;
  }
  saveMoment({
    id, t: t.id, to: p.to, from: p.from, created, link, collect, alerts: !!p.n,
    payload: t.id === 'wishwall' ? { ...p, n: topic } : undefined,
  });
  try { localStorage.setItem(ME, p.from); } catch { /* ignore */ }
  createBtn.disabled = false;
  showShare(link, collect, p);
}
createBtn.addEventListener('click', create);
$('#mCreate').addEventListener('click', create);

function linkBox(link, label) {
  const input = h('input', { type: 'text', readonly: true, 'aria-label': label });
  input.value = link;
  input.addEventListener('focus', () => input.select());
  const copy = h('button', { class: 'btn small', type: 'button' }, 'Copy link');
  copy.addEventListener('click', async () => {
    if (await copyText(link)) { copy.textContent = 'Copied'; toast('Link copied'); setTimeout(() => { copy.textContent = 'Copy link'; }, 1800); }
  });
  return h('div', { class: 'linkbox' }, input, copy);
}

function showShare(link, collect, p) {
  const msg = `${p.to}, I made something for you 💌`;
  const share = h('div', { class: 'share-row' });
  if (navigator.share) {
    const b = h('button', { class: 'btn soft small', type: 'button' }, 'Share…');
    b.addEventListener('click', () => navigator.share({ title: 'A surprise for you', text: msg, url: link }).catch(() => {}));
    share.append(b);
  }
  share.append(h('a', { class: 'btn soft small', href: `https://wa.me/?text=${encodeURIComponent(`${msg}\n${link}`)}`, target: '_blank', rel: 'noopener' }, 'WhatsApp'));
  if (isMobile) share.append(h('a', { class: 'btn soft small', href: `fb-messenger://share/?link=${encodeURIComponent(link)}` }, 'Messenger'));
  share.append(h('a', { class: 'btn ghost small', href: link, target: '_blank', rel: 'noopener' }, 'Open it yourself'));

  let qrBox = null;
  if (link.length <= 2300 && window.qrcode) {
    try {
      const qr = window.qrcode(0, 'L');
      qr.addData(link);
      qr.make();
      qrBox = h('div', { class: 'qr' }, h('img', { src: qr.createDataURL(4, 2), alt: 'QR code for the link' }), h('p', {}, 'Or let them scan this QR code with their phone camera.'));
    } catch { /* too long for a QR code */ }
  }
  const long = link.length > 18000
    ? h('div', { class: 'note' }, h('b', {}, 'This link is long because of the photo'), 'WhatsApp handles it fine. Messenger may cut very long links — for Messenger, try without the photo.')
    : null;
  const topic = p.n;
  const alertsNote = topic
    ? h('div', { class: 'note' },
      h('b', {}, 'How you’ll know they opened it'),
      'Keep ', h('a', { href: 'moments.html' }, 'My surprises'), ' open in a tab for live alerts. For alerts on your phone, install the free ',
      h('a', { href: 'https://docs.ntfy.sh/subscribe/phone/', target: '_blank', rel: 'noopener' }, 'ntfy app'),
      ' and subscribe to your private topic: ', h('code', {}, topic), '. Keep this topic to yourself.')
    : h('div', { class: 'note' }, h('b', {}, 'Alerts are off for this surprise'), 'You won’t be told when it’s opened.');
  const collectBox = collect
    ? h('div', { class: 'note', style: { background: '#E6FCF5' } },
      h('b', {}, 'Collect wishes from friends'),
      'Share this second link in your group chat. Their wishes arrive in My surprises, where you add them to the wall and get an updated link.',
      linkBox(collect, 'Link for friends to add wishes'))
    : null;

  const close = h('a', { class: 'btn', href: 'moments.html' }, 'Go to My surprises');
  const again = h('a', { class: 'btn ghost', href: './#gallery' }, 'Make another');
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'doneTitle' },
    h('div', { class: 'sheet-in' },
      h('h2', { id: 'doneTitle' }, 'Your surprise is ready'),
      h('p', { style: { margin: 0, color: 'var(--ink-2)' } }, `Send this link to ${p.to}. It opens with a sealed envelope addressed to them.`),
      linkBox(link, 'Your surprise link'),
      share, qrBox, long, alertsNote, collectBox,
      h('div', { class: 'mk-actions', style: { marginTop: '18px' } }, close, again),
    ),
  );
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { sheet.remove(); document.removeEventListener('keydown', esc); } });
  document.body.append(sheet);
  sheet.querySelector('.linkbox .btn').focus();
}

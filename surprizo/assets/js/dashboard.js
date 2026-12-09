// My surprises: everything this browser has sent, with a live feed of
// opens and reactions streamed from the creator's ntfy topic.
import { h, $, ago, toast, copyText, fmtDate } from './core/ui.js';
import { byId } from './core/catalog.js';
import { encode } from './core/codec.js';
import { getTopic, listMoments, removeMoment, saveMoment, listEvents, addEvents, lastRead, markRead } from './core/store.js';
import { subscribe } from './core/notify.js';

const topic = getTopic();
const readBefore = lastRead();
const focusId = new URLSearchParams(location.search).get('m');
let quiet = true; // the first burst is the cached backlog — don't ping for it
setTimeout(() => { quiet = false; }, 5000);

const ICON = { open: '👀', act: '✨', wish: '📌' };
let pending = 0;
const scheduleRender = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(render); };

renderSide();
render();
markRead();
subscribe(topic, onEvent, onStatus);

function onEvent(ev) {
  const fresh = addEvents([ev]);
  if (!fresh.length) return;
  scheduleRender();
  if (!quiet) alertUser(ev);
  markRead();
}

function alertUser(ev) {
  toast(ev.title, 3500);
  try {
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
      new Notification(ev.title, { body: ev.message, icon: 'assets/img/icon.svg', tag: ev.id });
    }
  } catch { /* some browsers only allow notifications from a service worker */ }
  if (document.hidden) {
    unseen++;
    document.title = `(${unseen}) My surprises — Surprizo`;
  }
}
let unseen = 0;
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { unseen = 0; document.title = 'My surprises — Surprizo'; }
});

function onStatus(s) {
  const el = $('#status');
  el.className = `status ${s}`;
  el.lastElementChild.textContent = s === 'live' ? 'Live — new alerts show up here' : s === 'offline' ? 'Offline — retrying' : 'Connecting…';
}

function render() {
  const moments = listMoments();
  const events = listEvents();
  const byMoment = new Map();
  for (const e of events) {
    if (!byMoment.has(e.mid)) byMoment.set(e.mid, []);
    byMoment.get(e.mid).push(e);
  }
  const names = new Map(moments.map((m) => [m.id, m]));

  // Feed
  const feed = $('#feed');
  const shown = events.filter((e) => names.has(e.mid)).slice(0, 25);
  $('#feedCard').hidden = !shown.length;
  feed.replaceChildren(...shown.map((e) => {
    const m = names.get(e.mid);
    const tpl = byId[m.t];
    return h('li', { class: e.time > readBefore ? 'new' : '' },
      h('span', { class: 'ic', 'aria-hidden': 'true' }, e.kind === 'open' ? ICON.open : e.kind === 'wish' ? ICON.wish : tpl?.emoji || ICON.act),
      h('div', {},
        h('b', {}, e.title),
        h('span', {}, e.kind === 'wish' ? `“${e.message}” — ${ago(e.time)}` : `${e.message} — ${ago(e.time)}`),
      ),
    );
  }));

  // Moments
  const list = $('#moments');
  if (!moments.length) {
    list.replaceChildren(h('div', { class: 'empty' },
      h('h2', { style: { fontFamily: 'var(--display)', fontWeight: 400, fontSize: '2rem', margin: 0 } }, 'Nothing sent yet'),
      h('p', {}, 'Make your first surprise and it shows up here — with every open and every reaction.'),
      h('a', { class: 'btn', href: './#gallery' }, 'Choose a surprise'),
    ));
    return;
  }
  list.replaceChildren(...moments.map((m) => momentCard(m, byMoment.get(m.id) || [])));
  if (focusId) {
    const el = list.querySelector(`[data-id="${CSS.escape(focusId)}"]`);
    if (el && !el.dataset.focused) {
      el.dataset.focused = '1';
      el.style.boxShadow = 'inset 0 0 0 3px var(--marigold)';
      el.scrollIntoView({ block: 'center' });
    }
  }
}

function momentCard(m, evs) {
  const tpl = byId[m.t] || { name: 'Surprise', emoji: '🎁', tint: '#E8174F' };
  const opens = evs.filter((e) => e.kind === 'open').length;
  const acts = evs.filter((e) => e.kind === 'act');
  const lastAct = acts[0];
  const last = evs[0];
  const stats = h('div', { class: 'stats' },
    !m.alerts ? h('span', { class: 'pill wait' }, 'Alerts off')
      : opens ? h('span', { class: 'pill good' }, `Opened ${opens} ${opens === 1 ? 'time' : 'times'}`)
        : h('span', { class: 'pill wait' }, 'Not opened yet'),
    acts.length ? h('span', { class: 'pill' }, `${acts.length} ${acts.length === 1 ? 'reaction' : 'reactions'}`) : null,
    last ? h('span', { class: 'pill' }, `Last activity ${ago(last.time)}`) : null,
  );

  const copy = h('button', { class: 'btn small', type: 'button' }, 'Copy link');
  copy.addEventListener('click', async () => { if (await copyText(m.link)) toast('Link copied'); });
  const open = h('a', { class: 'btn ghost small', href: m.link, target: '_blank', rel: 'noopener' }, 'Open');
  const del = h('button', { class: 'btn ghost small', type: 'button' }, 'Delete');
  del.addEventListener('click', () => {
    if (!confirm(`Delete “${tpl.name}” for ${m.to} from this list? The link you sent keeps working, but you won’t see its alerts here anymore.`)) return;
    removeMoment(m.id);
    render();
    toast('Deleted from your list');
  });

  const card = h('article', { class: 'moment', 'data-id': m.id },
    h('div', { class: 'stamp-art', style: { '--tint': tpl.tint } }, h('span', { 'aria-hidden': 'true' }, tpl.emoji)),
    h('div', {},
      h('h3', {}, `For ${m.to || 'someone'}`),
      h('p', { class: 'meta' }, `${tpl.name}, made ${fmtDate(new Date(m.created).toISOString().slice(0, 10), { day: 'numeric', month: 'short' })}`),
      stats,
      lastAct ? h('p', { class: 'meta', style: { marginTop: '-2px' } }, `Latest: ${lastAct.title}`) : null,
      h('div', { class: 'acts' }, copy, open, del),
    ),
  );
  if (m.t === 'wishwall') card.append(wishesBox(m, evs.filter((e) => e.kind === 'wish')));
  return card;
}

function wishesBox(m, wishes) {
  const added = new Set(m.added || []);
  const fresh = wishes.filter((w) => !added.has(w.id));
  const copyCollect = h('button', { class: 'btn soft small', type: 'button' }, 'Copy link for friends');
  copyCollect.addEventListener('click', async () => { if (m.collect && await copyText(m.collect)) toast('Link for friends copied'); });
  const box = h('div', { class: 'wishes-box' },
    h('b', {}, fresh.length ? `${fresh.length} new ${fresh.length === 1 ? 'wish' : 'wishes'} from friends` : 'No new wishes from friends yet'),
  );
  if (fresh.length) {
    const checks = fresh.map((w) => {
      const cb = h('input', { type: 'checkbox', checked: true });
      return [w, cb, h('li', {}, h('label', {}, cb, h('span', {}, h('b', {}, w.name || 'A friend'), ` — ${w.message}`)))];
    });
    const addBtn = h('button', { class: 'btn small', type: 'button' }, 'Add to the wall');
    addBtn.addEventListener('click', async () => {
      const chosen = checks.filter(([, cb]) => cb.checked).map(([w]) => w);
      if (!chosen.length) return toast('Tick at least one wish');
      if (!m.payload) return toast('This wall was made on another device');
      const p = structuredClone(m.payload);
      p.d.wishes = [...(p.d.wishes || []), ...chosen.map((w) => ({ name: w.name.slice(0, 30), text: w.message.slice(0, 220), color: w.color || '' }))].slice(0, 40);
      const shared = { ...p, n: m.alerts ? p.n : undefined };
      m.payload = p;
      m.link = `${new URL('view.html', location.href).href}#${await encode(shared)}`;
      m.added = [...added, ...chosen.map((w) => w.id)];
      saveMoment(m);
      await copyText(m.link);
      toast('Wall updated — the new link is copied. Send that one.');
      render();
    });
    box.append(h('ul', {}, checks.map(([, , li]) => li)), addBtn, ' ');
  }
  box.append(copyCollect);
  return box;
}

function renderSide() {
  const copyTopic = h('button', { class: 'btn soft small', type: 'button' }, 'Copy');
  copyTopic.addEventListener('click', async () => { if (await copyText(topic)) toast('Topic copied'); });
  const notifBtn = h('button', { class: 'btn small', type: 'button' }, 'Turn on browser alerts');
  const canNotify = 'Notification' in window;
  const updNotif = () => {
    if (!canNotify) { notifBtn.hidden = true; return; }
    if (Notification.permission === 'granted') { notifBtn.textContent = 'Browser alerts are on'; notifBtn.disabled = true; }
    if (Notification.permission === 'denied') { notifBtn.textContent = 'Browser alerts are blocked'; notifBtn.disabled = true; }
  };
  notifBtn.addEventListener('click', async () => { await Notification.requestPermission(); updNotif(); });
  updNotif();

  $('#side').append(
    h('section', { class: 'card' },
      h('h2', {}, 'Alerts on your phone'),
      h('ol', {},
        h('li', {}, 'Install the free ', h('a', { href: 'https://docs.ntfy.sh/subscribe/phone/', target: '_blank', rel: 'noopener' }, 'ntfy app'), ' (Android or iPhone).'),
        h('li', {}, 'Tap +, keep the server as ntfy.sh and subscribe to this topic:'),
      ),
      h('div', { class: 'topic-row' }, h('code', {}, topic), copyTopic),
      h('p', { class: 'hint', style: { margin: '6px 0 0', fontSize: '.88rem', color: 'var(--ink-2)' } }, 'This topic is your private alert channel. Don’t share it.'),
    ),
    h('section', { class: 'card' },
      h('h2', {}, 'Alerts in this browser'),
      h('p', {}, 'While this page is open, new opens and reactions pop up here. Turn on browser alerts to see them when the tab is in the background.'),
      notifBtn,
    ),
    h('section', { class: 'card' },
      h('h2', {}, 'Good to know'),
      h('p', { style: { margin: '0 0 8px' } }, 'The alert server keeps alerts for 12 hours. Open this page or the ntfy app at least once in that time so none are missed.'),
      h('p', { style: { margin: 0 } }, 'This list lives in this browser only. Clearing your browser data removes it, but the links you sent keep working.'),
    ),
  );
}

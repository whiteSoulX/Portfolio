// Open alerts travel through ntfy.sh — a free, open-source push service.
// Each creator has one random topic. The viewer publishes to it; the
// creator's dashboard (or the ntfy phone app) listens on it.
// Event metadata rides in the notification's click URL so the phone
// notification itself stays clean and readable.

export const NTFY = 'https://ntfy.sh';

export function dashboardUrl() {
  return new URL('moments.html', location.href.split('#')[0]).href.split('?')[0];
}

export async function publish(topic, { title, message, tags = [], meta = {}, priority = 4 }) {
  const click = dashboardUrl() + '?' + new URLSearchParams(meta).toString();
  const body = JSON.stringify({ topic, title, message, tags, click, priority });
  try {
    // A plain-text body keeps this a "simple" CORS request (no preflight).
    await fetch(NTFY, { method: 'POST', body, keepalive: true });
    return true;
  } catch {
    try {
      const q = new URLSearchParams({ title, message, tags: tags.join(','), click });
      await fetch(`${NTFY}/${encodeURIComponent(topic)}/publish?${q}`, { mode: 'no-cors', keepalive: true });
      return true;
    } catch {
      return false;
    }
  }
}

// Turns a raw ntfy message into a Surprizo event, or null if it isn't one.
export function toEvent(m) {
  if (!m || m.event !== 'message' || !m.click) return null;
  let u;
  try {
    u = new URL(m.click);
  } catch {
    return null;
  }
  const mid = u.searchParams.get('m');
  const kind = u.searchParams.get('e');
  if (!mid || !kind) return null;
  return {
    id: m.id,
    time: (m.time || Date.now() / 1000) * 1000,
    mid,
    kind,
    title: m.title || '',
    message: m.message || '',
    name: u.searchParams.get('n') || '',
    color: u.searchParams.get('c') || '',
  };
}

// Streams events (cached ones first — ntfy.sh keeps them for 12 hours).
export function subscribe(topic, onEvent, onStatus = () => {}) {
  let es;
  let closed = false;
  const open = () => {
    es = new EventSource(`${NTFY}/${encodeURIComponent(topic)}/sse?since=all`);
    es.onopen = () => onStatus('live');
    es.onerror = () => onStatus(es.readyState === 2 ? 'offline' : 'connecting');
    es.onmessage = (e) => {
      try {
        const ev = toEvent(JSON.parse(e.data));
        if (ev) onEvent(ev);
      } catch {
        /* ignore malformed frames */
      }
    };
  };
  open();
  return () => {
    closed = true;
    es?.close();
  };
}

// The viewer side: a small, rate-limited sender bound to one surprise.
export function makeNotifier(payload, templateName) {
  const topic = payload.n;
  let sent = 0;
  const once = new Set();
  return function notify(kind, title, message = '', { emoji = 'sparkles', key, name, color } = {}) {
    if (!topic || sent >= 12) return;
    const dedupe = key ?? `${kind}:${title}`;
    if (once.has(dedupe)) return;
    once.add(dedupe);
    sent++;
    const meta = { m: payload.id, e: kind };
    if (name) meta.n = name;
    if (color) meta.c = color;
    publish(topic, {
      title,
      message: message || templateName,
      tags: [emoji],
      meta,
    });
  };
}

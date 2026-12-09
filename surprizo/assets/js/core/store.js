// Everything a creator owns lives in this browser's localStorage:
// their alert topic, the surprises they made and the activity received.
import { rid } from './ui.js';

const K = { topic: 'srz.topic', moments: 'srz.moments', events: 'srz.events', read: 'srz.read' };

function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const TOPIC_RE = /^[A-Za-z0-9_-]{12,64}$/;

export function getTopic() {
  let t = read(K.topic, null);
  if (!t || !TOPIC_RE.test(t)) {
    t = 'srz_' + rid(22);
    write(K.topic, t);
  }
  return t;
}

export function setTopic(t) {
  if (!TOPIC_RE.test(t)) return false;
  return write(K.topic, t);
}

export function listMoments() {
  return read(K.moments, []).sort((a, b) => b.created - a.created);
}

export function getMoment(id) {
  return listMoments().find((m) => m.id === id) || null;
}

export function saveMoment(m) {
  const all = read(K.moments, []).filter((x) => x.id !== m.id);
  all.push(m);
  return write(K.moments, all);
}

export function removeMoment(id) {
  write(K.moments, read(K.moments, []).filter((x) => x.id !== id));
  write(K.events, read(K.events, []).filter((e) => e.mid !== id));
}

export function isMine(id) {
  return read(K.moments, []).some((m) => m.id === id);
}

export function listEvents() {
  return read(K.events, []).sort((a, b) => b.time - a.time);
}

// Returns only the events that were new.
export function addEvents(list) {
  const all = read(K.events, []);
  const seen = new Set(all.map((e) => e.id));
  const fresh = list.filter((e) => e.id && !seen.has(e.id));
  if (!fresh.length) return [];
  const next = [...all, ...fresh].sort((a, b) => b.time - a.time).slice(0, 600);
  write(K.events, next);
  return fresh;
}

export function lastRead() {
  return read(K.read, 0);
}

export function markRead() {
  write(K.read, Date.now());
}

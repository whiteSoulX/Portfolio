// Tiny Web Audio synth: original background loops and sound effects, so
// there are no audio files to download and nothing copyrighted.

let ac, master, musicGain, timer = 0, playing = null, nextT = 0, step = 0;
let muted = false;

export function unlock() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = 0.55;
      master.connect(ac.destination);
      musicGain = ac.createGain();
      musicGain.gain.value = 0.5;
      musicGain.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
  } catch {
    /* audio unsupported */
  }
}

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

function note(midi, t, dur, { type = 'sine', vol = 0.2, attack = 0.008, out = master, harmonics = [] } = {}) {
  if (!ac) return;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  const oscs = [[1, 1], ...harmonics];
  for (const [mult, amp] of oscs) {
    const o = ac.createOscillator();
    const og = ac.createGain();
    o.type = type;
    o.frequency.value = hz(midi) * mult;
    og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

// Chord-arpeggio loops written for this app. [midi | null, beats]
const arp = (root, third, fifth, top) => [root, third, fifth, top, fifth, third];
const SONGS = {
  musicbox: {
    bpm: 150, beat: 0.5,
    voice: { type: 'sine', vol: 0.16, harmonics: [[2, 0.25], [3, 0.08]] }, decay: 1.6,
    notes: [
      ...arp(72, 76, 79, 84), ...arp(69, 72, 76, 81), ...arp(65, 69, 72, 77), ...arp(67, 71, 74, 79),
      72, 76, 79, 88, 86, 84, 69, 72, 76, 84, 83, 81, 65, 69, 72, 81, 79, 77, 67, 71, 74, 83, 86, 79,
    ],
  },
  piano: {
    bpm: 72, beat: 1,
    voice: { type: 'triangle', vol: 0.12, harmonics: [[2, 0.18]] }, decay: 2.4,
    bass: true,
    notes: [
      [48, 64, 67], 72, 71, 67, [45, 64, 69], 72, 76, 74, [41, 65, 69], 72, 69, 65, [43, 62, 67], 71, 74, null,
    ],
  },
  party: {
    bpm: 132, beat: 0.5,
    voice: { type: 'square', vol: 0.05, harmonics: [] }, decay: 0.35,
    notes: [72, 76, 79, 76, 81, 79, 76, 72, 74, 77, 81, 77, 79, 77, 74, 71, 72, 76, 79, 84, 81, 79, 76, 79, 77, 74, 71, 74, 72, null, 72, null],
  },
};

function schedule() {
  if (!playing || !ac) return;
  const song = SONGS[playing];
  const spb = 60 / song.bpm;
  while (nextT < ac.currentTime + 0.25) {
    const n = song.notes[step % song.notes.length];
    if (n != null) {
      const list = Array.isArray(n) ? n : [n];
      list.forEach((m, i) => note(m, nextT, song.decay * (i === 0 && song.bass && Array.isArray(n) ? 1.6 : 1), { ...song.voice, vol: song.voice.vol * (i === 0 && Array.isArray(n) ? 0.8 : 1), out: musicGain }));
    }
    nextT += spb * song.beat * (song.bpm > 100 ? 1 : 1);
    step++;
  }
}

export function playMusic(name) {
  if (!SONGS[name]) return;
  unlock();
  if (!ac) return;
  stopMusic();
  playing = name;
  step = 0;
  nextT = ac.currentTime + 0.1;
  musicGain.gain.cancelScheduledValues(ac.currentTime);
  musicGain.gain.setValueAtTime(0.0001, ac.currentTime);
  musicGain.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.5, ac.currentTime + 1.5);
  timer = setInterval(schedule, 90);
  schedule();
}

export function stopMusic() {
  clearInterval(timer);
  playing = null;
}

export function isMuted() {
  return muted;
}

export function setMuted(m) {
  muted = m;
  if (ac && master) master.gain.setTargetAtTime(m ? 0 : 0.55, ac.currentTime, 0.05);
}

function noise(t, dur, { vol = 0.2, freq = 1200, q = 0.8, type = 'bandpass' } = {}) {
  if (!ac) return;
  const len = Math.ceil(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export function sfx(name) {
  unlock();
  if (!ac || muted) return;
  const t = ac.currentTime + 0.01;
  switch (name) {
    case 'pop': note(84, t, 0.12, { type: 'sine', vol: 0.25 }); note(96, t + 0.02, 0.08, { vol: 0.1 }); break;
    case 'tick': note(96, t, 0.04, { type: 'square', vol: 0.03 }); break;
    case 'chime': [84, 88, 91, 96].forEach((m, i) => note(m, t + i * 0.07, 1.2, { vol: 0.12, harmonics: [[2.01, 0.2]] })); break;
    case 'success': [72, 76, 79, 84, 88].forEach((m, i) => note(m, t + i * 0.09, 0.6, { type: 'triangle', vol: 0.14 })); break;
    case 'fail': note(62, t, 0.18, { type: 'triangle', vol: 0.15 }); note(57, t + 0.15, 0.3, { type: 'triangle', vol: 0.15 }); break;
    case 'whoosh': noise(t, 0.6, { vol: 0.25, freq: 900, q: 0.6 }); break;
    case 'scratch': noise(t, 0.05, { vol: 0.05, freq: 3500, q: 2 }); break;
    case 'blow': noise(t, 0.5, { vol: 0.3, freq: 500, q: 0.5, type: 'lowpass' }); break;
    case 'click': note(60, t, 0.05, { type: 'square', vol: 0.06 }); noise(t, 0.04, { vol: 0.15, freq: 2500 }); break;
    case 'boom': noise(t, 0.9, { vol: 0.35, freq: 180, q: 0.4, type: 'lowpass' }); break;
    case 'paper': noise(t, 0.35, { vol: 0.12, freq: 2200, q: 0.7 }); break;
    default: break;
  }
}

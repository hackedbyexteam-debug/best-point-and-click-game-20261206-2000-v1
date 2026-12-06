// audio.js — every sound is synthesized with WebAudio: no audio files, no
// network, nothing to load. A click, a footstep, a creaking door, the lamp's
// chime, and the sea itself, all from oscillators and filtered noise.

let context = null;
let master = null;
let muted = false;
let wavesStarted = false;

/** Create the audio context on the first user gesture (browsers demand it). */
export function ensureAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    context = new AC();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
  } catch {
    context = null;
  }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!context || !master || muted) return;
  const t0 = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!context || !master || muted) return;
  const t0 = context.currentTime + delay;
  const len = Math.max(1, Math.floor(context.sampleRate * dur));
  const buffer = context.createBuffer(1, len, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = context.createBufferSource();
  src.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = context.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

/** A soft interface click. */
export function playClick() {
  tone(660, 0.07, 'triangle', 0.16);
  tone(990, 0.05, 'sine', 0.08, null, 0.02);
}

/** A footstep: a short low thud. */
export function playStep() {
  noiseBurst(0.09, 0.12, 420);
}

/** The shed door: a low sawtooth creak sliding down. */
export function playCreak() {
  tone(140, 0.55, 'sawtooth', 0.07, 70);
  noiseBurst(0.4, 0.05, 300, 0.05);
}

/** The lamp lighting: a rising chime, then a warm hum. */
export function playLampChime() {
  tone(523, 0.5, 'sine', 0.2);
  tone(659, 0.5, 'sine', 0.18, null, 0.08);
  tone(784, 0.9, 'sine', 0.2, null, 0.16);
  tone(1046, 1.2, 'sine', 0.12, null, 0.24);
}

/** A page turning in the logbook. */
export function playPage() {
  noiseBurst(0.18, 0.1, 1800);
  noiseBurst(0.12, 0.06, 2400, 0.1);
}

/** A metallic clink — the key, the oil can, the drawer. */
export function playClink() {
  tone(1244, 0.12, 'square', 0.06);
  tone(1866, 0.18, 'sine', 0.1, null, 0.03);
}

/** The gull's cry: two descending squawks. */
export function playSquawk() {
  tone(1180, 0.14, 'sawtooth', 0.07, 820);
  tone(1180, 0.14, 'sawtooth', 0.07, 780, 0.18);
}

/** The ship answering far out at sea: two soft bell tones. */
export function playShipBell() {
  tone(880, 0.7, 'sine', 0.14);
  tone(880, 0.7, 'sine', 0.14, null, 0.5);
}

/** The sea itself: slow filtered-noise swells, looped by the game. */
export function startWaves() {
  if (!context || !master || wavesStarted) return;
  wavesStarted = true;
  const len = context.sampleRate * 4;
  const buffer = context.createBuffer(1, len, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const swell = 0.5 + 0.5 * Math.sin((i / len) * Math.PI * 2);
    data[i] = (Math.random() * 2 - 1) * 0.35 * swell;
  }
  const src = context.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = context.createGain();
  gain.gain.value = 0.05;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

// Synthesized TV and cabin sounds (WebAudio, nothing to download). Silent until
// the visitor turns sound on; every call is a no-op before that.

let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let hum: AudioBufferSourceNode | undefined;
let tone: OscillatorNode | undefined;
let enabled = false;

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
  }
  return { ctx, out: master! };
}

function noiseBuffer(seconds: number, brown = false) {
  const { ctx } = audio();
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = brown ? (last + 0.02 * white) / 1.02 : white;
    d[i] = brown ? last * 3.5 : white;
  }
  return buf;
}

function env(gain: GainNode, t: number, peak: number, attack: number, decay: number) {
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

export function setSound(on: boolean) {
  enabled = on;
  if (on) {
    const { ctx, out } = audio();
    void ctx.resume();
    if (!hum) {
      // Cabin bed: brown noise through a low-pass, very quiet.
      hum = ctx.createBufferSource();
      hum.buffer = noiseBuffer(4, true);
      hum.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 260;
      const g = ctx.createGain();
      g.gain.value = 0.035;
      hum.connect(lp).connect(g).connect(out);
      hum.start();
    }
  } else {
    hum?.stop();
    hum = undefined;
    testTone(false);
  }
}

export function hiss(seconds = 0.24) {
  if (!enabled) return;
  const { ctx, out } = audio();
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(seconds);
  const g = ctx.createGain();
  env(g, ctx.currentTime, 0.22, 0.005, seconds);
  src.connect(g).connect(out);
  src.start();
}

export function click() {
  if (!enabled) return;
  const { ctx, out } = audio();
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(0.03);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400;
  const g = ctx.createGain();
  env(g, ctx.currentTime, 0.5, 0.001, 0.03);
  src.connect(bp).connect(g).connect(out);
  src.start();
}

/** Two-tone seatbelt chime. */
export function chime() {
  if (!enabled) return;
  const { ctx, out } = audio();
  [
    [880, 0],
    [660, 0.32],
  ].forEach(([f, at]) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f!;
    const g = ctx.createGain();
    env(g, ctx.currentTime + at!, 0.18, 0.01, 1.1);
    o.connect(g).connect(out);
    o.start(ctx.currentTime + at!);
    o.stop(ctx.currentTime + at! + 1.2);
  });
}

/** Degauss-style thump on power. */
export function thump() {
  if (!enabled) return;
  const { ctx, out } = audio();
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(120, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.35);
  const g = ctx.createGain();
  env(g, ctx.currentTime, 0.35, 0.01, 0.4);
  o.connect(g).connect(out);
  o.start();
  o.stop(ctx.currentTime + 0.45);
}

/** The test card's 1 kHz line-up tone. */
export function testTone(on: boolean) {
  if (!on || !enabled) {
    tone?.stop();
    tone = undefined;
    return;
  }
  if (tone) return;
  const { ctx, out } = audio();
  tone = ctx.createOscillator();
  tone.frequency.value = 1000;
  const g = ctx.createGain();
  g.gain.value = 0.04;
  tone.connect(g).connect(out);
  tone.start();
}

/** Short "ding" for the paired phone. */
export function ding(force = false) {
  if (!enabled && !force) return;
  const { ctx, out } = audio();
  void ctx.resume();
  const o = ctx.createOscillator();
  o.frequency.value = 1320;
  const g = ctx.createGain();
  env(g, ctx.currentTime, 0.12, 0.005, 0.5);
  o.connect(g).connect(out);
  o.start();
  o.stop(ctx.currentTime + 0.6);
}

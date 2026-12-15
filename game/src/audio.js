// Tiny WebAudio synth: no audio files, everything is oscillators + noise.
// Sounds: found chime (rises with the streak), wrong thud, hint sparkle,
// level-complete arpeggio, soft UI tick. M toggles mute.

export class HarborAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensureContext() {
    if (this.ctx || typeof window === "undefined") return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, at, dur, type = "sine", gain = 0.18) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env); env.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  noiseBurst(at, dur, gain = 0.12) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    const env = this.ctx.createGain(); env.gain.value = gain;
    src.connect(filter); filter.connect(env); env.connect(this.master);
    src.start(t0);
  }

  playFound(streak) {
    this.ensureContext();
    const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
    this.tone(base, 0, 0.28, "triangle", 0.22);
    this.tone(base * 1.5, 0.07, 0.34, "sine", 0.18);
    this.tone(base * 2, 0.14, 0.4, "sine", 0.1);
  }

  playWrong() {
    this.ensureContext();
    this.tone(130, 0, 0.22, "sawtooth", 0.08);
    this.tone(98, 0.05, 0.28, "triangle", 0.14);
    this.noiseBurst(0, 0.12, 0.06);
  }

  playHint() {
    this.ensureContext();
    [880, 1174.66, 1567.98].forEach((f, i) => this.tone(f, i * 0.09, 0.3, "sine", 0.1));
  }

  playTick() { this.ensureContext(); this.tone(660, 0, 0.06, "square", 0.03); }

  playLevelComplete(stars) {
    this.ensureContext();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.slice(0, 3 + stars).forEach((f, i) => this.tone(f, i * 0.13, 0.55, "triangle", 0.16));
    this.noiseBurst(0.5, 0.35, 0.03);
  }

  playTimeUp() {
    this.ensureContext();
    [392, 329.63, 261.63].forEach((f, i) => this.tone(f, i * 0.2, 0.45, "triangle", 0.14));
  }
}

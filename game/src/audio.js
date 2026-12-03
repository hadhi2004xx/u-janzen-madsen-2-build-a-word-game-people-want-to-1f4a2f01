// audio.js — procedural WebAudio effects. No audio files, no network.
// Every sound is a tiny oscillator envelope; mute toggles the master gain.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.22;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.22;
  }

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // One short tone. type: oscillator type, f0->f1 glide, dur seconds.
  tone(f0, f1, dur, type, vol, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f0), t0);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  key() { this.tone(740, 740, 0.05, 'square', 0.12); }
  backspace() { this.tone(320, 260, 0.06, 'square', 0.1); }
  // Short rising jingle when a round starts.
  start() {
    [262, 392, 523].forEach((f, i) => this.tone(f, f, 0.1, 'triangle', 0.24, i * 0.07));
  }
  // Word cleared: rising arpeggio, pitch climbs with combo.
  clear(combo) {
    const base = 420 + Math.min(combo, 5) * 60;
    this.tone(base, base, 0.09, 'triangle', 0.3);
    this.tone(base * 1.25, base * 1.25, 0.09, 'triangle', 0.3, 0.07);
    this.tone(base * 1.5, base * 1.5, 0.14, 'triangle', 0.3, 0.14);
  }
  invalid() { this.tone(180, 110, 0.18, 'sawtooth', 0.2); }
  levelUp() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', 0.28, i * 0.08));
  }
  lifeLost() { this.tone(220, 55, 0.4, 'sawtooth', 0.32); }
  hint() { this.tone(880, 1320, 0.12, 'sine', 0.2); }
  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.94, 0.22, 'triangle', 0.26, i * 0.16));
  }
  click() { this.tone(520, 520, 0.04, 'sine', 0.14); }
}

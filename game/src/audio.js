// Starfall Salvage — all sound is synthesized with WebAudio, no audio files.
// A catch blip climbs in pitch with the combo; mines boom; waves get a fanfare.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  noise(seconds, volume, lowpass) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  // Higher combo, higher chime: the reward sound itself tells you the streak.
  catchShard(combo) {
    const base = 520 * Math.pow(1.059, Math.min(combo, 24));
    this.tone(base, 0.12, 'sine', 0.5);
    this.tone(base * 1.5, 0.18, 'sine', 0.25);
  }

  catchCore() {
    this.tone(392, 0.1, 'triangle', 0.5);
    this.tone(587, 0.1, 'triangle', 0.5);
    this.tone(784, 0.22, 'triangle', 0.5);
  }

  graze() {
    this.tone(1200, 0.08, 'sine', 0.3, 1800);
  }

  explosion() {
    this.noise(0.5, 0.9, 900);
    this.tone(120, 0.45, 'sawtooth', 0.5, 40);
  }

  powerUp() {
    this.tone(660, 0.09, 'square', 0.25);
    this.tone(880, 0.09, 'square', 0.25);
    this.tone(1320, 0.16, 'square', 0.25);
  }

  waveStart(wave) {
    const root = 330 + wave * 12;
    this.tone(root, 0.12, 'triangle', 0.4);
    setTimeout(() => this.tone(root * 1.25, 0.12, 'triangle', 0.4), 110);
    setTimeout(() => this.tone(root * 1.5, 0.22, 'triangle', 0.4), 220);
  }

  gameOver() {
    this.tone(392, 0.25, 'triangle', 0.45);
    setTimeout(() => this.tone(311, 0.25, 'triangle', 0.45), 240);
    setTimeout(() => this.tone(233, 0.5, 'triangle', 0.45), 480);
  }
}

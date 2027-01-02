// Procedural Web Audio soundscape matching Lift No. 04 industrial horror aesthetic

export class B1Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.uvGain = null;
    this.started = false;
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      this.master.connect(this.ctx.destination);

      // Subterranean sodium lamp & ventilation hum
      const hum1 = this.ctx.createOscillator();
      hum1.type = 'sawtooth';
      hum1.frequency.value = 58;
      const humFilter = this.ctx.createBiquadFilter();
      humFilter.type = 'lowpass';
      humFilter.frequency.value = 130;
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.055;
      hum1.connect(humFilter);
      humFilter.connect(humGain);
      humGain.connect(this.master);
      hum1.start();

      // UV electrical whine (controlled dynamically)
      const uvOsc = this.ctx.createOscillator();
      uvOsc.type = 'sine';
      uvOsc.frequency.value = 410;
      this.uvGain = this.ctx.createGain();
      this.uvGain.gain.value = 0;
      uvOsc.connect(this.uvGain);
      this.uvGain.connect(this.master);
      uvOsc.start();

      this.started = true;
    } catch {
      // Web Audio blocked
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.6, this.ctx.currentTime, 0.05);
    }
  }

  setUVHum(on) {
    if (!this.uvGain || !this.ctx) return;
    this.uvGain.gain.setTargetAtTime(on ? 0.045 : 0, this.ctx.currentTime, 0.06);
  }

  playClick(freq = 680) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.05);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  playFootstep(sprint = false) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.07, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = sprint ? 320 : 240;
    const g = this.ctx.createGain();
    g.gain.value = sprint ? 0.14 : 0.095;
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  playAdvanceChime() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + idx * 0.11);
      g.gain.setValueAtTime(0.14, t + idx * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.11 + 0.36);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + idx * 0.11);
      osc.stop(t + idx * 0.11 + 0.38);
    });
  }

  playResetSting() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [138.6, 146.8, 92.5].forEach((f) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + 0.65);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 680;
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  playGlassKnock() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [0, 0.16, 0.32].forEach((off) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(195, t + off);
      osc.frequency.exponentialRampToValueAtTime(75, t + off + 0.08);
      g.gain.setValueAtTime(0.18, t + off);
      g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.09);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + off);
      osc.stop(t + off + 0.1);
    });
  }

  playEscapeFanfare() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + idx * 0.12);
      g.gain.setValueAtTime(0.14, t + idx * 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.12 + 0.65);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + idx * 0.12);
      osc.stop(t + idx * 0.12 + 0.7);
    });
  }
}

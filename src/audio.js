/**
 * Procedural Horror Web Audio API Synthesizer
 * Zero external MP3 dependencies — generates rich, atmospheric horror SFX live.
 */
export class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.volume = 0.72;
    this.initialized = false;

    // Persistent ambient oscillators/gains
    this.ambientGain = null;
    this.rumbleGain = null;
    this.uvHumGain = null;
    this.stressDroneGain = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);

    // Pre-generate 2 seconds of white noise for doors, static, footsteps, sparks
    const sampleRate = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Persistent eerie cabin fluorescent hum (60Hz + 120Hz)
    const humOsc1 = this.ctx.createOscillator();
    const humOsc2 = this.ctx.createOscillator();
    humOsc1.type = 'sine';
    humOsc1.frequency.value = 58;
    humOsc2.type = 'triangle';
    humOsc2.frequency.value = 116;

    const humFilter = this.ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 190;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.045;
    this.humOsc1 = humOsc1;
    this.humOsc2 = humOsc2;

    humOsc1.connect(humFilter);
    humOsc2.connect(humFilter);
    humFilter.connect(this.ambientGain);
    this.ambientGain.connect(this.master);
    humOsc1.start();
    humOsc2.start();

    // Persistent elevator descent rumble (filtered noise + sub drone)
    const rumbleNoise = this.ctx.createBufferSource();
    rumbleNoise.buffer = this.noiseBuffer;
    rumbleNoise.loop = true;

    const rumbleFilter = this.ctx.createBiquadFilter();
    rumbleFilter.type = 'bandpass';
    rumbleFilter.frequency.value = 72;
    rumbleFilter.Q.value = 1.6;

    this.rumbleGain = this.ctx.createGain();
    this.rumbleGain.gain.value = 0.0;

    rumbleNoise.connect(rumbleFilter);
    rumbleFilter.connect(this.rumbleGain);
    this.rumbleGain.connect(this.master);
    rumbleNoise.start();

    // Persistent UV lamp electric whine
    const uvOsc = this.ctx.createOscillator();
    uvOsc.type = 'sawtooth';
    uvOsc.frequency.value = 385;
    const uvFilter = this.ctx.createBiquadFilter();
    uvFilter.type = 'bandpass';
    uvFilter.frequency.value = 820;
    uvFilter.Q.value = 3.5;

    this.uvHumGain = this.ctx.createGain();
    this.uvHumGain.gain.value = 0.0;

    uvOsc.connect(uvFilter);
    uvFilter.connect(this.uvHumGain);
    this.uvHumGain.connect(this.master);
    uvOsc.start();

    // Dynamic low horror tension drone (swells as danger approaches!)
    const droneOsc = this.ctx.createOscillator();
    droneOsc.type = 'sawtooth';
    droneOsc.frequency.value = 46;
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 130;
    this.stressDroneGain = this.ctx.createGain();
    this.stressDroneGain.gain.value = 0.0;
    droneOsc.connect(droneFilter);
    droneFilter.connect(this.stressDroneGain);
    this.stressDroneGain.connect(this.master);
    droneOsc.start();

    this.initialized = true;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setMuted(mute) {
    this.muted = Boolean(mute);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setStressDrone(intensity) {
    if (!this.initialized || !this.stressDroneGain) return;
    const val = Math.max(0, Math.min(1, intensity)) * 0.14;
    this.stressDroneGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.15);
  }

  setAmbientPower(powerOn) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(powerOn ? 0.045 : 0.008, now, 0.15);
  }

  setDescentRumble(active) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    this.rumbleGain.gain.setTargetAtTime(active ? 0.24 : 0.0, now, 0.22);
  }

  setUVHum(active) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    this.uvHumGain.gain.setTargetAtTime(active ? 0.055 : 0.0, now, 0.06);
  }

  playButtonClick(pitch = 680) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, now + 0.055);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playElevatorDing(cursed = false) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const baseFreq = cursed ? 745 : 880; // subtly detuned chime on anomaly floors sometimes
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(cursed ? baseFreq * 1.41 : baseFreq * 1.5, now);
    if (cursed) {
      osc1.frequency.linearRampToValueAtTime(baseFreq - 38, now + 1.1);
    }

    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    osc1.connect(g);
    osc2.connect(g);
    g.connect(this.master);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.3);
    osc2.stop(now + 1.3);
  }

  playSafeChime() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = now + i * 0.14;
      g.gain.setValueAtTime(0.16, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.75);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.8);
    });
  }

  playDoorSlide(opening = true) {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(opening ? 320 : 480, now);
    filter.frequency.linearRampToValueAtTime(opening ? 580 : 220, now + 0.55);
    filter.Q.value = 2.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.002, now + 0.65);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.68);
  }

  playDoorSlam() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Heavy metallic thud
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);

    // Metallic clank burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1100;
    const gn = this.ctx.createGain();
    gn.gain.setValueAtTime(0.18, now);
    gn.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(f);
    f.connect(gn);
    gn.connect(this.master);
    src.start(now);
    src.stop(now + 0.16);
  }

  playDoorJamScreech() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.linearRampToValueAtTime(410, now + 0.22);
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playPowerOutage() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Heavy breaker CLUNK + descending power-down pitch
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.7);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  playPowerRestore() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.45);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  playFootstep(style = 'normal', distanceRatio = 0.5) {
    if (!this.initialized || !this.noiseBuffer || style === 'silent') return;
    const now = this.ctx.currentTime;
    const vol = Math.max(0.03, Math.min(0.32, (1 - distanceRatio * 0.72) * 0.28));

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    if (style === 'heavy') {
      filter.frequency.value = 180;
      filter.Q.value = 1.1;
    } else if (style === 'desync') {
      // Wet squelchy double-tap sound for Echo Mimic!
      filter.frequency.value = 640 + Math.random() * 260;
      filter.Q.value = 3.2;
    } else if (style === 'sprint') {
      filter.frequency.value = 540;
      filter.Q.value = 1.5;
    } else {
      filter.frequency.value = 380 + Math.random() * 90;
      filter.Q.value = 1.8;
    }

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (style === 'heavy' ? 0.16 : 0.095));

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.18);

    // Extra off-beat wet click for desynced mimic footsteps
    if (style === 'desync' && Math.random() > 0.35) {
      const t2 = now + 0.11;
      const src2 = this.ctx.createBufferSource();
      src2.buffer = this.noiseBuffer;
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(vol * 0.7, t2);
      g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.07);
      src2.connect(filter);
      filter.connect(g2);
      g2.connect(this.master);
      src2.start(t2);
      src2.stop(t2 + 0.08);
    }
  }

  playIntercomVoice(glitched = false) {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Radio squelch click
    const sq = this.ctx.createBufferSource();
    sq.buffer = this.noiseBuffer;
    const sqFilter = this.ctx.createBiquadFilter();
    sqFilter.type = 'bandpass';
    sqFilter.frequency.value = 2100;
    const sqGain = this.ctx.createGain();
    sqGain.gain.setValueAtTime(0.14, now);
    sqGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    sq.connect(sqFilter);
    sqFilter.connect(sqGain);
    sqGain.connect(this.master);
    sq.start(now);
    sq.stop(now + 0.1);

    // Synthesized muffled radio syllables (distinctly natural vs creepy glitched!)
    const syllables = glitched ? 7 : 5;
    for (let i = 0; i < syllables; i++) {
      const t0 = now + 0.12 + i * (glitched ? 0.11 : 0.12);
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = glitched ? 'sawtooth' : 'triangle';
      const base = glitched
        ? (i % 2 === 0 ? 115 : 310 + Math.random() * 140)
        : 175 + Math.sin(i * 1.3) * 35;

      osc.frequency.setValueAtTime(base, t0);
      if (glitched) {
        osc.frequency.linearRampToValueAtTime(base * (Math.random() > 0.5 ? 0.5 : 1.7), t0 + 0.09);
      } else {
        osc.frequency.linearRampToValueAtTime(base + 18, t0 + 0.08);
      }

      filter.type = 'bandpass';
      filter.frequency.value = glitched ? 900 : 1250;
      filter.Q.value = glitched ? 4.5 : 2.2;

      g.gain.setValueAtTime(0.09, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.1);
    }
  }

  playEnrageScreech() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1450, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.65);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  playHeartbeat(intensity = 0.5) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [0, 0.2].forEach((offset, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 66 : 54, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);
      g.gain.setValueAtTime(0.22 * intensity, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.19);
    });
  }

  playJumpscare() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Dissonant screeching chord
    const freqs = [233, 247, 512, 987, 1340];
    freqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.78, now + 0.9);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.98);
    });

    // Sub impact + distorted roar noise
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    const gn = this.ctx.createGain();
    gn.gain.setValueAtTime(0.42, now);
    gn.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    src.connect(filter);
    filter.connect(gn);
    gn.connect(this.master);
    src.start(now);
    src.stop(now + 0.9);
  }

  playPaperFlip() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.linearRampToValueAtTime(1400, now + 0.08);
    filter.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.1);
  }

  playBioScan(abnormal = false) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    if (!abnormal) {
      // Two clean rhythmic medical ECG beeps
      [0, 0.24].forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 1046;
        g.gain.setValueAtTime(0.12, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
    } else {
      // Chilling long flatline alarm + low warning buzz!
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.linearRampToValueAtTime(590, now + 0.72);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1400;
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.8);
    }
  }

  playVerdictStamp(admit = true) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (admit) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(780, now + 0.08);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    } else {
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.18);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    }
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playDistantCreak() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.9);
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 4.0;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  playPhoneRing(answered = false) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Authentic dual-tone landline ring burst (440Hz + 480Hz)
    const rings = answered ? [0, 0.36] : [0, 0.42];
    rings.forEach((offset) => {
      [440, 480].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.08, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.28);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.3);
      });
    });

    // Receiver pickup click if resident answered!
    if (answered) {
      const clickT = now + 0.72;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, clickT);
      osc.frequency.exponentialRampToValueAtTime(90, clickT + 0.05);
      g.gain.setValueAtTime(0.18, clickT);
      g.gain.exponentialRampToValueAtTime(0.001, clickT + 0.06);
      osc.connect(g);
      g.connect(this.master);
      osc.start(clickT);
      osc.stop(clickT + 0.07);
    }
  }

  playDoorBang() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Two terrifying heavy metallic slams against the shut elevator steel doors!
    [0, 0.24].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(118, now + offset);
      osc.frequency.exponentialRampToValueAtTime(26, now + offset + 0.22);
      g.gain.setValueAtTime(0.46, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.25);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.26);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 620;
      const gn = this.ctx.createGain();
      gn.gain.setValueAtTime(0.24, now + offset);
      gn.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      src.connect(f);
      f.connect(gn);
      gn.connect(this.master);
      src.start(now + offset);
      src.stop(now + offset + 0.16);
    });
  }

  playEMPShock() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Electric high-voltage capacitor discharge boom + arc crackle!
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.42);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.5);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const gn = this.ctx.createGain();
    gn.gain.setValueAtTime(0.28, now);
    gn.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    src.connect(f);
    f.connect(gn);
    gn.connect(this.master);
    src.start(now);
    src.stop(now + 0.38);
  }

  playCableSnapAlarm() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Metallic whip snap + urgent twin siren pulse!
    [0, 0.25, 0.5].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now + offset);
      osc.frequency.setValueAtTime(620, now + offset + 0.11);
      g.gain.setValueAtTime(0.16, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.23);
    });
  }

  playPeekerTeleport() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.18);
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playStaticBreath() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 780;
    f.Q.value = 5.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.75);
  }

  playMusicBox() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Chilling detuned child music-box lullaby motif for ENT-16 Shadow Puppet!
    const notes = [1046.5, 987.7, 783.99, 659.25, 622.25];
    notes.forEach((freq, i) => {
      const t0 = now + i * 0.28;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.linearRampToValueAtTime(freq * 0.985, t0 + 0.55);
      g.gain.setValueAtTime(0.11, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.62);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.65);
    });
  }

  playCctvSwitch() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playGuardSave() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Stun-flare blast + crisp tactical rescue chime!
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.35);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playVentPurge() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Loud pressurized Hospital Bio-Purge Fan blast!
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.95);
    filter.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.38, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.002, now + 1.05);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 1.1);

    // Turbine spin-down chime
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.85);
    og.gain.setValueAtTime(0.11, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(og);
    og.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.92);
  }

  playToxicCough() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Tense low suffocation / alarm pulse when O2 is low
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.28);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  playThermalToggle(active = true) {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Crisp electronic FLIR thermal optics boot/shutdown chirp
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(active ? 540 : 1080, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 1320 : 420, now + 0.14);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playSteamBurst() {
    if (!this.initialized || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // High-pressure superheated Reactor B3 pipe steam burst!
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(1850, now);
    f.frequency.linearRampToValueAtTime(920, now + 0.9);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.002, now + 1.05);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 1.1);
  }

  setMapAmbience(mapId = 'tower') {
    if (!this.initialized || !this.humOsc1 || !this.humOsc2) return;
    const now = this.ctx.currentTime;
    if (mapId === 'hospital') {
      // Sterile cold hospital fluorescence + air-filter pitch
      this.humOsc1.frequency.setTargetAtTime(104, now, 0.25);
      this.humOsc2.frequency.setTargetAtTime(208, now, 0.25);
    } else if (mapId === 'reactor') {
      // Deep heavy subterranean reactor core turbine sub-hum
      this.humOsc1.frequency.setTargetAtTime(42, now, 0.25);
      this.humOsc2.frequency.setTargetAtTime(84, now, 0.25);
    } else {
      this.humOsc1.frequency.setTargetAtTime(58, now, 0.25);
      this.humOsc2.frequency.setTargetAtTime(116, now, 0.25);
    }
  }

  playCapacitorBoost() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.42);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playObjectiveComplete() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t0 = now + i * 0.11;
      g.gain.setValueAtTime(0.15, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  playBossSiren() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    // Deep industrial lockdown klaxon horn for Floor 10 Apex Breach!
    [0, 0.48].forEach((off) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now + off);
      osc.frequency.linearRampToValueAtTime(125, now + off + 0.42);
      g.gain.setValueAtTime(0.22, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.44);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + off);
      osc.stop(now + off + 0.46);
    });
  }
}

// ==================== PROCEDURAL ANIME AUDIO ENGINE (Web Audio API) ====================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.enabled = true;
    this.volume = 0.8;
    this.sfxVolume = 0.8;
    this.bgmVolume = 0.7;
    this.bgmInterval = null;
    this.bgmStep = 0;
    this.bgmMode = 'title';
    this.masterCompressor = null;
    this.reverbConvolver = null;
    this.reverbSendGain = null;
    this._noiseCache = new Map();
  }

  // Procedural Stereo Japanese Temple Courtyard Impulse Response (instant 3D spatial depth for slashes, parries & steps!)
  createTempleReverbImpulse(duration = 0.88, decay = 2.9) {
    if (!this.ctx) return null;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(512, Math.floor(sampleRate * duration));
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    // Crisp early stone-wall reflections (ms) + warm diffuse stereo tail
    const earlyTaps = [
      { ms: 16, amp: 0.42, pan: -0.55 },
      { ms: 29, amp: 0.34, pan: 0.62 },
      { ms: 47, amp: 0.26, pan: -0.35 },
      { ms: 68, amp: 0.19, pan: 0.40 }
    ];
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const raw = (Math.random() * 2 - 1) * env;
        // One-pole warm damping so high frequencies decay naturally off stone walls
        lp = lp * 0.58 + raw * 0.42;
        data[i] = lp * 0.55;
      }
      for (const tap of earlyTaps) {
        const idx = Math.floor((tap.ms / 1000) * sampleRate);
        if (idx > 0 && idx < length) {
          const chScale = ch === 0 ? (1 - Math.max(0, tap.pan) * 0.5) : (1 - Math.max(0, -tap.pan) * 0.5);
          data[idx] += tap.amp * chScale;
        }
      }
    }
    return impulse;
  }

  _applyGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxGain) {
      this.sfxGain.gain.setValueAtTime(this.enabled ? this.sfxVolume : 0, now);
    }
    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(this.enabled ? this.bgmVolume : 0, now);
    }
  }

  _syncEnabledFromVolumes() {
    if (this.sfxVolume <= 0.01 && this.bgmVolume <= 0.01) {
      this.enabled = false;
      this.stopBGM();
    } else if (!this.enabled) {
      this.enabled = true;
      this.init();
      if (this.bgmVolume > 0.01) this.startBGM();
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    this.volume = this.sfxVolume;
    this._syncEnabledFromVolumes();
    this._applyGains();
  }

  setBgmVolume(val) {
    this.bgmVolume = Math.max(0, Math.min(1, val));
    this._syncEnabledFromVolumes();
    if (this.bgmVolume <= 0.01) {
      this.stopBGM();
    } else if (this.enabled && !this.bgmInterval && this.ctx) {
      this.startBGM();
    }
    this._applyGains();
  }

  setVolume(val) {
    const v = Math.max(0, Math.min(1, val));
    this.volume = v;
    this.sfxVolume = v;
    this.bgmVolume = v;
    this._syncEnabledFromVolumes();
    this._applyGains();
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterCompressor = this.ctx.createDynamicsCompressor ? this.ctx.createDynamicsCompressor() : null;
        if (this.masterCompressor) {
          this.masterCompressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
          this.masterCompressor.knee.setValueAtTime(18, this.ctx.currentTime);
          this.masterCompressor.ratio.setValueAtTime(6, this.ctx.currentTime);
          this.masterCompressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
          this.masterCompressor.release.setValueAtTime(0.14, this.ctx.currentTime);
          this.masterCompressor.connect(this.ctx.destination);
        }
        const outNode = this.masterCompressor || this.ctx.destination;
        this.sfxGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.sfxGain.connect(outNode);
        this.bgmGain.connect(outNode);

        // Parallel Stereo Temple Courtyard Convolution Reverb Send (warm 3D acoustic space on SFX!)
        try {
          if (typeof this.ctx.createConvolver === 'function') {
            const ir = this.createTempleReverbImpulse(0.88, 2.9);
            if (ir) {
              this.reverbConvolver = this.ctx.createConvolver();
              this.reverbConvolver.buffer = ir;
              const revFilter = this.ctx.createBiquadFilter();
              revFilter.type = 'lowpass';
              revFilter.frequency.setValueAtTime(3400, this.ctx.currentTime);
              this.reverbSendGain = this.ctx.createGain();
              this.reverbSendGain.gain.setValueAtTime(0.24, this.ctx.currentTime);
              this.sfxGain.connect(revFilter);
              revFilter.connect(this.reverbConvolver);
              this.reverbConvolver.connect(this.reverbSendGain);
              this.reverbSendGain.connect(outNode);
            }
          }
        } catch (e) {}

        this._applyGains();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopBGM();
    } else {
      this.init();
      if (this.bgmVolume > 0.01) this.startBGM();
    }
    this._applyGains();
    return this.enabled;
  }

  // Helper: cached noise buffer for slashes, explosions, smoke poofs (zero GC spikes)
  createNoiseBuffer(duration = 0.2) {
    if (!this.ctx) return null;
    const key = Math.max(0.08, Math.round(duration * 20) / 20);
    if (this._noiseCache.has(key)) return this._noiseCache.get(key);
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.max(128, Math.floor(sampleRate * key));
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseCache.set(key, buffer);
    return buffer;
  }

  playSlash(pitch = 1.0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(0.14);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 * pitch, now);
    filter.frequency.exponentialRampToValueAtTime(320 * pitch, now + 0.13);
    filter.Q.value = 2.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain || this.ctx.destination);
    noise.start(now);
  }

  playHit(heavy = false, crit = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Low punch thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    const startFreq = crit ? 280 : (heavy ? 180 : 140);
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + (heavy ? 0.18 : 0.11));

    gain.gain.setValueAtTime(heavy ? 0.35 : 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.18 : 0.11));

    osc.connect(gain);
    gain.connect(this.sfxGain || this.ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.19 : 0.12));

    if (crit) {
      // High metallic anime crit ring
      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(1760, now);
      ring.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      rg.gain.setValueAtTime(0.15, now);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      ring.connect(rg);
      rg.connect(this.sfxGain || this.ctx.destination);
      ring.start(now);
      ring.stop(now + 0.16);
    }
  }

  // Naruto Substitution Jutsu (Thế Thân) iconic "PON!" drum + smoke puff
  playSubstitution() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Iconic Japanese Tsuzumi drum "PON!"
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(390, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.22);

    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain || this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);

    // Smoke puff noise
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(0.2);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.sfxGain || this.ctx.destination);
    noise.start(now);
  }

  playLightning() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Chidori chirp / electric crackle
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(1600 + Math.random() * 900, t);
      osc.frequency.exponentialRampToValueAtTime(600 + Math.random() * 400, t + 0.08);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    }
  }

  playFire() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(0.38);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.36);
    filter.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.34, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.37);
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain || this.ctx.destination);
    noise.start(now);
  }

  playIce() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [1320, 1760, 2240];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.035;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  playChakraOrb() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880, now + 0.07); // A5
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain || this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playUltimateCutin() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Dramatic Japanese Taiko + Rising Synth Chord
    const chord = [146.83, 220.0, 293.66, 440.0, 659.25];
    chord.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.98, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.15);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);

      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.86);
    });
  }

  playUpgradePick(isGlitch = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = isGlitch ? [330, 440, 622.25, 880, 1174.66] : [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = isGlitch ? 'sawtooth' : 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  // Wuthering Waves Signature Sound: Golden Ring PARRY / COUNTERATTACK CLANG!
  playParryClang() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // High metallic resonant clang harmonics
    const freqs = [1046.5, 1567.98, 2489.02, 3322.44];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.45);
      g.gain.setValueAtTime(0.22 / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    });

    // Sub-bass impact shockwave
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.32);
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
    sub.connect(sg);
    sg.connect(this.sfxGain || this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.34);
  }

  // Wuthering Waves Signature Sound: Extreme Evasion (Perfect Dodge Bullet Time)
  playPerfectDodge() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Time-warp pitch drop
    const warp = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    warp.type = 'sine';
    warp.frequency.setValueAtTime(520, now);
    warp.frequency.exponentialRampToValueAtTime(75, now + 0.38);
    wg.gain.setValueAtTime(0.32, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.39);
    warp.connect(wg);
    wg.connect(this.sfxGain || this.ctx.destination);
    warp.start(now);
    warp.stop(now + 0.4);

    // Crystalline chime
    [1318.5, 1975.5].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.05;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.33);
    });
  }

  // Wuthering Waves Signature Sound: Concerto Intro Skill Swap (1 / 2 / 3)
  playIntroSwap(fullConcerto = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = fullConcerto ? [523.25, 659.25, 783.99, 1046.5] : [440, 659.25];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  setBgmMode(mode) {
    const valid = ['title', 'battle', 'boss', 'enrage'];
    const targetMode = valid.includes(mode) ? mode : 'battle';
    if (this.bgmMode === targetMode) return;
    this.bgmMode = targetMode;
    if (this.bgmInterval) {
      this.stopBGM();
      this.startBGM();
    }
  }

  startBGM() {
    if (!this.enabled || this.bgmVolume <= 0.01 || this.bgmInterval) return;
    this.init();
    if (!this.ctx) return;

    const tracks = {
      title: {
        intervalMs: 260,
        scale: [146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0],
        pattern: [0, 2, 4, 5, 4, 2, 3, 1, 0, 4, 6, 5, 4, 3, 2, 0],
        wave: 'sine',
        gain: 0.032,
        taikoEvery: 8,
        taikoGain: 0.045
      },
      battle: {
        intervalMs: 185,
        scale: [146.83, 155.56, 196.0, 220.0, 261.63, 293.66, 311.13, 392.0],
        pattern: [0, 3, 2, 3, 4, 3, 1, 0, 5, 4, 3, 2, 6, 5, 3, 0],
        wave: 'triangle',
        gain: 0.045,
        taikoEvery: 4,
        taikoGain: 0.08
      },
      boss: {
        intervalMs: 145,
        scale: [130.81, 138.59, 174.61, 196.0, 207.65, 261.63, 277.18, 349.23],
        pattern: [0, 0, 3, 4, 0, 2, 5, 4, 1, 1, 4, 6, 5, 4, 3, 1],
        wave: 'sawtooth',
        gain: 0.036,
        taikoEvery: 2,
        taikoGain: 0.095
      },
      enrage: {
        intervalMs: 120,
        scale: [130.81, 146.83, 155.56, 196.0, 207.65, 261.63, 293.66, 311.13],
        pattern: [0, 4, 3, 5, 1, 6, 4, 7, 0, 5, 4, 6, 2, 7, 5, 3],
        wave: 'sawtooth',
        gain: 0.042,
        taikoEvery: 2,
        taikoGain: 0.11
      }
    };
    const cfg = tracks[this.bgmMode] || tracks.battle;
    this.bgmStep = 0;

    this.bgmInterval = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const noteIdx = cfg.pattern[this.bgmStep % cfg.pattern.length];
      const freq = cfg.scale[noteIdx];

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = cfg.wave;
      osc.frequency.setValueAtTime(freq, now);

      g.gain.setValueAtTime(cfg.gain, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      if (cfg.wave === 'sawtooth') {
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(this.bgmMode === 'enrage' ? 1350 : 1050, now);
        osc.connect(lpf);
        lpf.connect(g);
      } else {
        osc.connect(g);
      }
      g.connect(this.bgmGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);

      // Taiko bass beat
      if (this.bgmStep % cfg.taikoEvery === 0) {
        const drum = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        drum.type = 'sine';
        drum.frequency.setValueAtTime(this.bgmMode === 'enrage' ? 110 : 95, now);
        drum.frequency.exponentialRampToValueAtTime(38, now + 0.12);
        dg.gain.setValueAtTime(cfg.taikoGain, now);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        drum.connect(dg);
        dg.connect(this.bgmGain || this.ctx.destination);
        drum.start(now);
        drum.stop(now + 0.14);
      }

      this.bgmStep++;
    }, cfg.intervalMs);
  }

  playLootPickup(rarity = 'blue') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const scales = {
      blue: [587.33, 880],
      purple: [659.25, 880, 1174.66],
      gold: [587.33, 880, 1174.66, 1567.98],
      red: [440, 587.33, 880, 1174.66, 1760]
    };
    const notes = scales[rarity] || scales.blue;
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = rarity === 'red' ? 'triangle' : 'sine';
      const t = now + idx * (rarity === 'red' ? 0.055 : 0.045);
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(rarity === 'red' ? 0.2 : 0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (rarity === 'red' ? 0.34 : 0.2));
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + (rarity === 'red' ? 0.35 : 0.21));
    });
  }

  playChapterClear() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const fanfare = [392.0, 523.25, 587.33, 783.99, 1046.5];
    fanfare.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === fanfare.length - 1 ? 'triangle' : 'sine';
      const t = now + idx * 0.085;
      const dur = idx === fanfare.length - 1 ? 0.55 : 0.24;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.sfxGain || this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }

  playHeavyImpact() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.26);
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    sub.connect(sg);
    sg.connect(this.sfxGain || this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.29);

    const ring = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(1320, now);
    ring.frequency.exponentialRampToValueAtTime(660, now + 0.22);
    rg.gain.setValueAtTime(0.14, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    ring.connect(rg);
    rg.connect(this.sfxGain || this.ctx.destination);
    ring.start(now);
    ring.stop(now + 0.24);
  }

  playPunch(heavy = false, isFinisher = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;

    // Punch air snap (short bandpass noise burst)
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = this.createNoiseBuffer(0.12);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(heavy ? 680 : 1050, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + 0.09);
    bp.Q.value = 1.6;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    nSrc.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    nSrc.start(now);
    nSrc.stop(now + 0.11);

    // Martial-arts fist thud (low-mid pitch drop)
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = isFinisher ? 'triangle' : 'sine';
    body.frequency.setValueAtTime(isFinisher ? 220 : (heavy ? 185 : 160), now);
    body.frequency.exponentialRampToValueAtTime(isFinisher ? 38 : 48, now + (heavy ? 0.18 : 0.11));
    bg.gain.setValueAtTime(isFinisher ? 0.42 : (heavy ? 0.34 : 0.24), now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.19 : 0.12));
    body.connect(bg);
    bg.connect(dest);
    body.start(now);
    body.stop(now + (heavy ? 0.20 : 0.13));
  }

  playWeaponEquip() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;

    // Metallic blade draw shimmer + heroic rising harmonic
    const notes = [523.25, 783.99, 1046.5, 1567.98];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.22);
      g.gain.setValueAtTime(0.16 / (1 + i * 0.18), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  playFootstep(isSprint = false) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;
    const jitter = 0.88 + Math.random() * 0.24;

    // Subtle temple-stone heel/toe tap (bandpass noise + muted low thump)
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = this.createNoiseBuffer(0.08);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime((isSprint ? 520 : 380) * jitter, now);
    bp.Q.value = 1.8;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(isSprint ? 0.085 : 0.052, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    nSrc.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    nSrc.start(now);
    nSrc.stop(now + 0.055);

    const tap = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime((isSprint ? 125 : 102) * jitter, now);
    tap.frequency.exponentialRampToValueAtTime(48, now + 0.045);
    tg.gain.setValueAtTime(isSprint ? 0.09 : 0.055, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    tap.connect(tg);
    tg.connect(dest);
    tap.start(now);
    tap.stop(now + 0.052);
  }

  playDash() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;

    // Aerodynamic shinobi wind-rush whoosh
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = this.createNoiseBuffer(0.2);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1950, now);
    bp.frequency.exponentialRampToValueAtTime(380, now + 0.18);
    bp.Q.value = 1.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.02, now);
    ng.gain.linearRampToValueAtTime(0.26, now + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    nSrc.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    nSrc.start(now);
    nSrc.stop(now + 0.195);

    // Quick air-displacement impulse
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(175, now);
    sub.frequency.exponentialRampToValueAtTime(58, now + 0.12);
    sg.gain.setValueAtTime(0.18, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
    sub.connect(sg);
    sg.connect(dest);
    sub.start(now);
    sub.stop(now + 0.13);
  }

  playWeaponSwing(weaponStyle = 'katana', comboStep = 1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;
    const pitch = 0.92 + comboStep * 0.09;

    if (weaponStyle === 'greatsword' || weaponStyle === 'scythe') {
      // Heavy resonant cleave (lower bandpass + iron sub-whoosh)
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.createNoiseBuffer(0.2);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(720 * pitch, now);
      bp.frequency.exponentialRampToValueAtTime(170, now + 0.19);
      bp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.30, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.195);
      nSrc.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      nSrc.start(now);
      nSrc.stop(now + 0.2);

      const hum = this.ctx.createOscillator();
      const hg = this.ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(128 * pitch, now);
      hum.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      hg.gain.setValueAtTime(0.14, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.165);
      hum.connect(hg);
      hg.connect(dest);
      hum.start(now);
      hum.stop(now + 0.17);
      return;
    }

    if (weaponStyle === 'twin_daggers') {
      // Razor-fast high whisper slice
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.createNoiseBuffer(0.1);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2450 * pitch, now);
      bp.frequency.exponentialRampToValueAtTime(780, now + 0.085);
      bp.Q.value = 3.0;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.20, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      nSrc.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      nSrc.start(now);
      nSrc.stop(now + 0.095);
      return;
    }

    if (weaponStyle === 'chakram' || weaponStyle === 'spirit_spear') {
      // Whistling air pierce + metallic harmonic hum
      this.playSlash(weaponStyle === 'spirit_spear' ? pitch * 1.18 : pitch * 1.05);
      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = 'sine';
      ring.frequency.setValueAtTime((weaponStyle === 'chakram' ? 1280 : 940) * pitch, now);
      ring.frequency.exponentialRampToValueAtTime((weaponStyle === 'chakram' ? 880 : 420), now + 0.12);
      rg.gain.setValueAtTime(0.09, now);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
      ring.connect(rg);
      rg.connect(dest);
      ring.start(now);
      ring.stop(now + 0.13);
      return;
    }

    // Default Katana / Thunder Blade: crisp steel slash + metallic shimmer on combo finishers!
    this.playSlash(pitch);
    if (comboStep >= 4 || weaponStyle === 'thunder_blade') {
      const shimmer = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      shimmer.type = 'triangle';
      shimmer.frequency.setValueAtTime(1620 * pitch, now);
      shimmer.frequency.exponentialRampToValueAtTime(740, now + 0.11);
      sg.gain.setValueAtTime(weaponStyle === 'thunder_blade' ? 0.085 : 0.06, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
      shimmer.connect(sg);
      sg.connect(dest);
      shimmer.start(now);
      shimmer.stop(now + 0.12);
    }
  }

  playTelegraphGlint() {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1780, now);
    osc.frequency.exponentialRampToValueAtTime(2520, now + 0.075);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playCommChime(isBoss = false) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;
    const freqs = isBoss ? [220, 165] : [660, 880];
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = isBoss ? 'sawtooth' : 'sine';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(isBoss ? 0.08 : 0.065, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  playDefeatChime() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dest = this.sfxGain || this.ctx.destination;
    [392.0, 349.23, 293.66, 220.0].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.14;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

window.SFX = new SoundEngine();

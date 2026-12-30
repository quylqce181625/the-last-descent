// ==================== GAME TELEMETRY, REAL-TIME PERFORMANCE MONITOR & BALANCE DIAGNOSTICS ====================

class GameTelemetryManager {
  constructor() {
    this.storageKey = 'shinobi_wuwa_telemetry_v1';
    this.overlayVisible = false;
    this.activeTab = 'perf';
    this.frameMsBuf = [];
    this.maxFrameBuf = 90;
    this.fpsHistory = [];
    this.maxFpsHistory = 120;
    this.sessionSpikes = 0;
    this.sessionWorstMs = 0;
    this.sessionPeakVfx = 0;
    this.sessionPeakEnemies = 0;
    this.lastLagLogAt = 0;
    this.hudAccumMs = 0;
    this.lastFps = 60;
    this.lastAvgMs = 16.7;
    this.lastOnePctLow = 60;
    this.lastEntityStats = { enemies: 0, clones: 0, projectiles: 0, vfx: 0, particles: 0, zones: 0 };
    this.errorHooksInstalled = false;

    this.data = this.createEmptyData();
    this.load();
    this.data.sessions = (this.data.sessions || 0) + 1;
    this.save();
  }

  createEmptyData() {
    return {
      version: '1.9.0',
      sessions: 0,
      modes: {},
      characters: {},
      gearSets: {},
      weapons: {},
      stances: {},
      controls: {
        bufferSaves: 0,
        autoLocks: 0,
        parries: 0,
        dodges: 0,
        forteBursts: 0,
        swaps: 0,
        liveTweaks: 0,
        medManual: 0,
        medAuto: 0,
        paidExfils: 0,
        freeExfils: 0,
        airdropsOpened: 0
      },
      deathCauses: {},
      perfSummary: {
        totalSpikes: 0,
        worstFrameMs: 0,
        peakParticles: 0,
        peakEnemies: 0,
        fpsSamples: 0,
        fpsSum: 0
      },
      errors: [],
      events: [],
      notes: []
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      const base = this.createEmptyData();
      this.data = {
        ...base,
        ...parsed,
        controls: { ...base.controls, ...(parsed.controls || {}) },
        perfSummary: { ...base.perfSummary, ...(parsed.perfSummary || {}) },
        modes: (parsed.modes && typeof parsed.modes === 'object') ? parsed.modes : {},
        characters: (parsed.characters && typeof parsed.characters === 'object') ? parsed.characters : {},
        gearSets: (parsed.gearSets && typeof parsed.gearSets === 'object') ? parsed.gearSets : {},
        weapons: (parsed.weapons && typeof parsed.weapons === 'object') ? parsed.weapons : {},
        stances: (parsed.stances && typeof parsed.stances === 'object') ? parsed.stances : {},
        deathCauses: (parsed.deathCauses && typeof parsed.deathCauses === 'object') ? parsed.deathCauses : {},
        errors: Array.isArray(parsed.errors) ? parsed.errors.slice(0, 40) : [],
        events: Array.isArray(parsed.events) ? parsed.events.slice(0, 80) : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes.slice(0, 40) : []
      };
    } catch (e) {}
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (e) {}
  }

  resetAll() {
    this.data = this.createEmptyData();
    this.data.sessions = 1;
    this.sessionSpikes = 0;
    this.sessionWorstMs = 0;
    this.sessionPeakVfx = 0;
    this.sessionPeakEnemies = 0;
    this.fpsHistory = [];
    this.frameMsBuf = [];
    this.save();
  }

  nowLabel() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  }

  installGlobalErrorHooks(getContextFn) {
    if (this.errorHooksInstalled || typeof window === 'undefined' || !window.addEventListener) return;
    this.errorHooksInstalled = true;
    window.addEventListener('error', (ev) => {
      const ctx = typeof getContextFn === 'function' ? getContextFn() : '';
      this.recordError(ev.message || 'Uncaught Error', `${ev.filename || ''}:${ev.lineno || 0}`, ctx);
    });
    window.addEventListener('unhandledrejection', (ev) => {
      const ctx = typeof getContextFn === 'function' ? getContextFn() : '';
      const reason = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Unhandled Promise Rejection';
      this.recordError(reason, 'Promise', ctx);
    });
  }

  recordError(msg, src = '', context = '') {
    this.data.errors.unshift({
      time: this.nowLabel(),
      msg: String(msg).slice(0, 180),
      src: String(src).slice(0, 80),
      context: String(context).slice(0, 120)
    });
    this.data.errors = this.data.errors.slice(0, 40);
    this.logEvent('ERROR', `${String(msg).slice(0, 90)} (${src})`);
    this.save();
  }

  logEvent(type, detail = '') {
    this.data.events.unshift({
      time: this.nowLabel(),
      type: String(type || 'INFO'),
      detail: String(detail || '').slice(0, 160)
    });
    this.data.events = this.data.events.slice(0, 80);
  }

  addNote(text, game = null) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    const ctx = this.captureContextSummary(game);
    this.data.notes.unshift({
      time: this.nowLabel(),
      text: clean.slice(0, 260),
      context: ctx
    });
    this.data.notes = this.data.notes.slice(0, 40);
    this.logEvent('NOTE', clean.slice(0, 120));
    this.save();
    return true;
  }

  captureContextSummary(game) {
    if (!game) return 'Start Screen';
    if (!game.running) {
      return `Chuẩn bị • Mode=${game.mode} • Set=${game.equippedGearSet || 'set_ronin'} • Stance=${game.activeStance || 'balanced'}`;
    }
    const loc = (game.mode === 'campaign' || game.mode === 'operations')
      ? `Chương ${game.opsSector || 1}`
      : (game.mode === 'endless' ? `Tầng ${game.endlessFloor}` : `Vòng ${(game.duelRound || 0) + 1}`);
    const dps = Math.round((game.totalDamageDealt || 0) / Math.max(1, game.runElapsedTime || 1));
    return `${game.mode} (${loc}) • Char=${game.player ? game.player.charId : '?'} • Set=${game.equippedGearSet} • Stance=${game.activeStance} • DPS=${dps} • FPS=${Math.round(this.lastFps)}`;
  }

  recordControl(key, amount = 1) {
    if (!this.data.controls) this.data.controls = this.createEmptyData().controls;
    this.data.controls[key] = (this.data.controls[key] || 0) + amount;
  }

  recordDeathCause(killerName, mode, detail = '') {
    const name = String(killerName || 'Kẻ Địch Không Rõ').trim();
    if (!this.data.deathCauses[name]) {
      this.data.deathCauses[name] = { count: 0, modes: {}, lastContext: '' };
    }
    const dc = this.data.deathCauses[name];
    dc.count += 1;
    dc.modes[mode || 'unknown'] = (dc.modes[mode || 'unknown'] || 0) + 1;
    dc.lastContext = detail || `${mode || '?'} @ ${this.nowLabel()}`;
    this.logEvent('DEATH', `Gục bởi ${name} (${detail})`);
    this.save();
  }

  recordRunEnd(game, victory, dps, combatRank) {
    if (!game || game.mode === 'training') return;
    const mode = game.mode || 'campaign';
    if (!this.data.modes[mode]) {
      this.data.modes[mode] = { runs: 0, wins: 0, totalTimeSec: 0, totalDps: 0, totalDmgTaken: 0, totalDeaths: 0, totalSector: 0 };
    }
    const m = this.data.modes[mode];
    m.runs += 1;
    if (victory) m.wins += 1;
    m.totalTimeSec += Math.round(game.runElapsedTime || 0);
    m.totalDps += Math.round(dps || 0);
    m.totalDmgTaken += Math.round(game.damageTaken || 0);
    if (!victory) m.totalDeaths += 1;
    if (mode === 'campaign' || mode === 'operations') m.totalSector += (game.opsSector || 1);

    // Per-character usage & win rate
    const squad = Array.isArray(game.squadOrder) ? game.squadOrder : [];
    for (const cid of squad) {
      if (!this.data.characters[cid]) {
        this.data.characters[cid] = { picks: 0, wins: 0, totalDps: 0, kills: 0 };
      }
      const c = this.data.characters[cid];
      c.picks += 1;
      if (victory) c.wins += 1;
      c.totalDps += Math.round(dps || 0);
      c.kills += Math.round((game.totalKills || 0) / Math.max(1, squad.length));
    }

    const bumpBucket = (bucket, id) => {
      if (!id) return;
      if (!bucket[id]) bucket[id] = { runs: 0, wins: 0, totalDps: 0 };
      bucket[id].runs += 1;
      if (victory) bucket[id].wins += 1;
      bucket[id].totalDps += Math.round(dps || 0);
    };
    bumpBucket(this.data.gearSets, game.equippedGearSet || 'set_ronin');
    bumpBucket(this.data.weapons, game.equippedWeapon || 'wpn_katana_default');
    bumpBucket(this.data.stances, game.activeStance || 'balanced');

    this.recordControl('parries', game.parryCount || 0);
    this.recordControl('dodges', game.perfectDodgeCount || 0);
    this.recordControl('forteBursts', game.forteBurstCount || 0);
    this.logEvent(
      victory ? 'RUN_WIN' : 'RUN_LOSS',
      `${mode} | Rank ${combatRank} | DPS ${Math.round(dps || 0)} | Set ${game.equippedGearSet} | ${Math.round(game.runElapsedTime || 0)}s`
    );
    this.save();
  }

  sampleFrame(deltaMs, game) {
    const clampedMs = Math.max(1, Math.min(250, Number(deltaMs) || 16.7));
    this.frameMsBuf.push(clampedMs);
    if (this.frameMsBuf.length > this.maxFrameBuf) this.frameMsBuf.shift();

    if (clampedMs > this.sessionWorstMs) this.sessionWorstMs = clampedMs;
    if (clampedMs > (this.data.perfSummary.worstFrameMs || 0)) {
      this.data.perfSummary.worstFrameMs = Number(clampedMs.toFixed(1));
    }

    const vfx = (typeof window !== 'undefined' && window.VFX) ? window.VFX : null;
    const particles = vfx ? (vfx.particles.length || 0) : 0;
    const zones = vfx ? (vfx.groundZones.length || 0) : 0;
    const vfxTotal = vfx
      ? particles + zones + (vfx.slashArcs.length || 0) + (vfx.floatingTexts.length || 0) + (vfx.afterimages.length || 0) + (vfx.shockwaves.length || 0) + (vfx.lootOrbs.length || 0)
      : 0;
    const enemies = (game && game.enemies) ? game.enemies.filter(e => !e.dead).length : 0;
    const clones = (game && game.clones) ? game.clones.length : 0;
    const projectiles = (game && game.projectiles) ? game.projectiles.length : 0;

    this.lastEntityStats = { enemies, clones, projectiles, vfx: vfxTotal, particles, zones };
    if (vfxTotal > this.sessionPeakVfx) this.sessionPeakVfx = vfxTotal;
    if (enemies > this.sessionPeakEnemies) this.sessionPeakEnemies = enemies;
    if (vfxTotal > (this.data.perfSummary.peakParticles || 0)) this.data.perfSummary.peakParticles = vfxTotal;
    if (enemies > (this.data.perfSummary.peakEnemies || 0)) this.data.perfSummary.peakEnemies = enemies;

    if (clampedMs > 25) {
      this.sessionSpikes += 1;
      this.data.perfSummary.totalSpikes = (this.data.perfSummary.totalSpikes || 0) + 1;
      const now = Date.now();
      if (clampedMs > 45 && game && game.running && now - this.lastLagLogAt > 4000) {
        this.lastLagLogAt = now;
        this.logEvent('LAG_SPIKE', `${clampedMs.toFixed(1)}ms • Enemies=${enemies}, VFX=${vfxTotal}, Proj=${projectiles}`);
      }
    }

    this.hudAccumMs += clampedMs;
    if (this.hudAccumMs >= 165) {
      this.hudAccumMs = 0;
      const sum = this.frameMsBuf.reduce((a, b) => a + b, 0);
      this.lastAvgMs = sum / Math.max(1, this.frameMsBuf.length);
      this.lastFps = Math.min(144, 1000 / Math.max(1, this.lastAvgMs));

      const sorted = [...this.frameMsBuf].sort((a, b) => b - a);
      const topIdx = Math.max(0, Math.floor(sorted.length * 0.05));
      const p95Ms = sorted[topIdx] || this.lastAvgMs;
      this.lastOnePctLow = Math.min(144, 1000 / Math.max(1, p95Ms));

      this.fpsHistory.push(Math.round(this.lastFps));
      if (this.fpsHistory.length > this.maxFpsHistory) this.fpsHistory.shift();

      if (game && game.running && !game.paused) {
        this.data.perfSummary.fpsSamples = (this.data.perfSummary.fpsSamples || 0) + 1;
        this.data.perfSummary.fpsSum = (this.data.perfSummary.fpsSum || 0) + Math.round(this.lastFps);
      }

      if (this.overlayVisible) {
        this.renderLiveOverlay(game);
      }
    }
  }

  toggleOverlay(forceState = null, game = null) {
    this.overlayVisible = forceState !== null ? !!forceState : !this.overlayVisible;
    const el = document.getElementById('perf-monitor-hud');
    if (el) el.classList.toggle('hidden', !this.overlayVisible);
    if (this.overlayVisible) this.renderLiveOverlay(game);
    return this.overlayVisible;
  }

  drawSparkline(canvasId, width, height) {
    const cv = document.getElementById(canvasId);
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, 0, width, height);

    // 60 FPS reference line
    const y60 = height - Math.min(1, 60 / 70) * (height - 4) - 2;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y60);
    ctx.lineTo(width, y60);
    ctx.stroke();

    const pts = this.fpsHistory;
    if (pts.length < 2) return;
    const step = width / Math.max(1, this.maxFpsHistory - 1);
    const startX = width - (pts.length - 1) * step;

    ctx.lineWidth = 1.8;
    ctx.beginPath();
    pts.forEach((fps, i) => {
      const x = startX + i * step;
      const y = height - Math.min(1, fps / 70) * (height - 4) - 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = this.lastFps >= 52 ? '#34d399' : (this.lastFps >= 38 ? '#fbbf24' : '#f43f5e');
    ctx.stroke();
  }

  renderLiveOverlay(game) {
    const fpsEl = document.getElementById('perf-fps-val');
    const entEl = document.getElementById('perf-entity-val');
    const cbtEl = document.getElementById('perf-combat-val');
    const errEl = document.getElementById('perf-err-badge');
    if (fpsEl) {
      const fpsNum = Math.round(this.lastFps);
      const lowNum = Math.round(this.lastOnePctLow);
      const col = fpsNum >= 52 ? '#4ade80' : (fpsNum >= 38 ? '#fbbf24' : '#fb7185');
      fpsEl.innerHTML = `<b style="color:${col};">${fpsNum} FPS</b> <span style="color:#94a3b8;">(${this.lastAvgMs.toFixed(1)}ms • 1%Low ${lowNum} • Spike ${this.sessionSpikes})</span>`;
    }
    if (entEl) {
      const s = this.lastEntityStats;
      entEl.textContent = `Quái ${s.enemies} • Phân Thân ${s.clones} • Đạn ${s.projectiles} • VFX ${s.vfx} (Hạt ${s.particles})`;
    }
    if (cbtEl) {
      const dps = game && game.running ? Math.round((game.totalDamageDealt || 0) / Math.max(1, game.runElapsedTime || 1)) : 0;
      const engTag = (game && game.is3DActive && game.is3DActive()) ? `3D:${(game.settings && game.settings.camera3dMode) || 'action'}` : '2.5D';
      const bufTag = game && game.bufferedInput ? `⚡Buf:${game.bufferedInput.type}` : `Buf:${this.data.controls.bufferSaves || 0}`;
      const setId = game ? (game.equippedGearSet || 'set_ronin').replace('set_', '') : '-';
      cbtEl.textContent = `[${engTag}] DPS ${dps} • Set:${setId} • ${bufTag}`;
    }
    if (errEl) {
      const errs = (this.data.errors || []).length;
      errEl.textContent = errs > 0 ? `🐞 ${errs} Lỗi` : '✓ 0 Lỗi';
      errEl.classList.toggle('has-err', errs > 0);
    }
    this.drawSparkline('perf-sparkline-canvas', 190, 26);
  }

  generateInsights() {
    const insights = [];
    const d = this.data;

    if ((d.errors || []).length > 0) {
      insights.push({
        severity: 'critical',
        title: `Phát hiện ${d.errors.length} lỗi Runtime JS`,
        detail: `Lỗi gần nhất: "${d.errors[0].msg}" (${d.errors[0].src}). Nên mở tab Nhật Ký Lỗi và gửi báo cáo để vá ngay.`
      });
    }

    const avgFps = d.perfSummary.fpsSamples > 0 ? Math.round(d.perfSummary.fpsSum / d.perfSummary.fpsSamples) : Math.round(this.lastFps);
    if ((d.perfSummary.totalSpikes || 0) >= 8 || avgFps < 45) {
      insights.push({
        severity: 'warn',
        title: `Hiệu năng có dấu hiệu giật khung hình (${d.perfSummary.totalSpikes} spikes, Avg ${avgFps} FPS)`,
        detail: `Đỉnh VFX ghi nhận ${d.perfSummary.peakParticles} đối tượng cùng lúc. Gợi ý: giới hạn trần particle pool hoặc bật HUD Tối Giản.`
      });
    }

    for (const [mode, st] of Object.entries(d.modes || {})) {
      if (st.runs >= 3) {
        const wr = Math.round((st.wins / st.runs) * 100);
        if (wr < 35) {
          insights.push({
            severity: 'warn',
            title: `Chế độ "${mode}" đang quá khó (Tỉ lệ thắng ${wr}% / ${st.runs} trận)`,
            detail: `Nên giảm nhẹ sát thương Boss/quái hoặc tăng tỉ lệ rơi vật phẩm hồi phục trong chế độ ${mode}.`
          });
        } else if (wr > 90 && st.runs >= 4) {
          insights.push({
            severity: 'tip',
            title: `Chế độ "${mode}" đang khá dễ (Tỉ lệ thắng ${wr}% / ${st.runs} trận)`,
            detail: `Gợi ý bật thêm Biến Số Dị Biến (Chaos) hoặc tăng độ khó AI / tốc độ Boss ở chế độ này.`
          });
        }
      }
    }

    // Top killer spike detection
    const killers = Object.entries(d.deathCauses || {}).sort((a, b) => b[1].count - a[1].count);
    if (killers.length > 0 && killers[0][1].count >= 2) {
      insights.push({
        severity: 'warn',
        title: `Điểm nghẽn độ khó: "${killers[0][0]}" đã hạ bạn ${killers[0][1].count} lần`,
        detail: `Lần cuối: ${killers[0][1].lastContext}. Kiểm tra thời gian báo hiệu Vòng Vàng / Vòng Đỏ của mục tiêu này.`
      });
    }

    // Gear Set / Character comparison
    const sets = Object.entries(d.gearSets || {}).filter(([, v]) => v.runs >= 2);
    if (sets.length >= 2) {
      sets.sort((a, b) => (b[1].totalDps / b[1].runs) - (a[1].totalDps / a[1].runs));
      const top = sets[0];
      const bot = sets[sets.length - 1];
      const topDps = Math.round(top[1].totalDps / top[1].runs);
      const botDps = Math.round(bot[1].totalDps / bot[1].runs);
      if (topDps > botDps * 1.35) {
        insights.push({
          severity: 'tip',
          title: `Chênh lệch DPS Bộ Trang Bị: ${top[0]} (${topDps}) vs ${bot[0]} (${botDps})`,
          detail: `Bộ ${bot[0]} đang có DPS trung bình thấp hơn >35%. Cân nhắc buff nhẹ chỉ số hoặc nội tại bộ này.`
        });
      }
    }

    if ((d.controls.bufferSaves || 0) >= 5) {
      insights.push({
        severity: 'good',
        title: `Bộ Đệm Lệnh (Input Buffer 1.8) đã cứu ${d.controls.bufferSaves} pha ra chiêu`,
        detail: `Cơ chế đệm lệnh đang giúp combo và né mượt hơn rõ rệt khi nhấn nút sát khung hồi chiêu.`
      });
    }

    if (insights.length === 0) {
      insights.push({
        severity: 'good',
        title: 'Hệ thống ổn định — Đang thu thập thêm dữ liệu cân bằng',
        detail: 'Chơi 2–3 trận (hoặc ghi chú trực tiếp ở tab Nhật Ký) rồi sao chép Báo Cáo Chẩn Đoán để tối ưu bản cập nhật kế tiếp!'
      });
    }
    return insights;
  }

  buildReportObject(game = null) {
    const d = this.data;
    const avgFps = d.perfSummary.fpsSamples > 0 ? Math.round(d.perfSummary.fpsSum / d.perfSummary.fpsSamples) : Math.round(this.lastFps);
    return {
      generatedAt: new Date().toISOString(),
      gameVersion: d.version || '1.8.0',
      viewport: (typeof window !== 'undefined') ? `${window.innerWidth}x${window.innerHeight}` : 'unknown',
      sessions: d.sessions,
      liveContext: this.captureContextSummary(game),
      performance: {
        currentFps: Math.round(this.lastFps),
        onePctLowFps: Math.round(this.lastOnePctLow),
        avgFpsAllTime: avgFps,
        totalSpikesOver25ms: d.perfSummary.totalSpikes || 0,
        worstFrameMs: d.perfSummary.worstFrameMs || 0,
        peakVfxObjects: d.perfSummary.peakParticles || 0,
        peakActiveEnemies: d.perfSummary.peakEnemies || 0
      },
      autoInsights: this.generateInsights(),
      balance: {
        modes: d.modes,
        characters: d.characters,
        gearSets: d.gearSets,
        weapons: d.weapons,
        stances: d.stances,
        deathCauses: d.deathCauses
      },
      controls: d.controls,
      recentErrors: (d.errors || []).slice(0, 15),
      testerNotes: (d.notes || []).slice(0, 20),
      recentEvents: (d.events || []).slice(0, 25)
    };
  }

  buildReportMarkdown(game = null) {
    const r = this.buildReportObject(game);
    const lines = [
      `# 📊 SHINOBI WUTHERING — BÁO CÁO THEO DÕI & CHẨN ĐOÁN (v${r.gameVersion})`,
      `- Thời gian: ${r.generatedAt} | Màn hình: ${r.viewport} | Phiên chơi: ${r.sessions}`,
      `- Hiệu năng: Avg ${r.performance.avgFpsAllTime} FPS | 1% Low ${r.performance.onePctLowFps} FPS | Spikes(>25ms): ${r.performance.totalSpikesOver25ms} | Đỉnh VFX: ${r.performance.peakVfxObjects}`,
      `- Điều khiển: BufferSaves=${r.controls.bufferSaves}, Parry=${r.controls.parries}, PerfectDodge=${r.controls.dodges}, Forte=${r.controls.forteBursts}, LiveTweaks=${r.controls.liveTweaks}, MedAuto=${r.controls.medAuto}/Manual=${r.controls.medManual}`,
      '',
      '## 🧠 Đề Xuất Cải Thiện Tự Động',
      ...r.autoInsights.map(ins => `- [${ins.severity.toUpperCase()}] **${ins.title}**: ${ins.detail}`),
      '',
      '## ⚖️ Tỉ Lệ Thắng Theo Chế Độ',
      ...(Object.keys(r.balance.modes).length
        ? Object.entries(r.balance.modes).map(([k, v]) => `- ${k}: ${v.wins}/${v.runs} (${Math.round((v.wins / Math.max(1, v.runs)) * 100)}%) • Avg DPS ${Math.round(v.totalDps / Math.max(1, v.runs))} • Avg Time ${Math.round(v.totalTimeSec / Math.max(1, v.runs))}s`)
        : ['- Chưa có dữ liệu trận đấu.']),
      '',
      '## 💀 Nguyên Nhân Tử Trận Hàng Đầu',
      ...(Object.keys(r.balance.deathCauses).length
        ? Object.entries(r.balance.deathCauses).sort((a, b) => b[1].count - a[1].count).slice(0, 5).map(([k, v]) => `- ${k}: ${v.count} lần (${v.lastContext})`)
        : ['- Chưa ghi nhận tử trận.']),
      '',
      '## 📝 Ghi Chú Tester & Lỗi Runtime',
      ...(r.testerNotes.length ? r.testerNotes.map(n => `- [NOTE ${n.time}] ${n.text} (${n.context})`) : ['- Chưa có ghi chú tester.']),
      ...(r.recentErrors.length ? r.recentErrors.map(e => `- [ERR ${e.time}] ${e.msg} @ ${e.src} (${e.context})`) : ['- 0 lỗi Runtime JS.'])
    ];
    return lines.join('\n');
  }

  renderDashboard(game) {
    const d = this.data;
    const avgFps = d.perfSummary.fpsSamples > 0 ? Math.round(d.perfSummary.fpsSum / d.perfSummary.fpsSamples) : Math.round(this.lastFps);

    // 1. Performance & Live Session Tab
    const kpiGrid = document.getElementById('telemetry-kpi-grid');
    if (kpiGrid) {
      const errCnt = (d.errors || []).length;
      kpiGrid.innerHTML = `
        <div class="stat-box"><div class="stat-label">FPS Hiện Tại / TB</div><div class="stat-val" style="color:${this.lastFps >= 52 ? '#4ade80' : '#fbbf24'};">${Math.round(this.lastFps)} / ${avgFps} FPS</div></div>
        <div class="stat-box"><div class="stat-label">1% Low / Tụt Khung</div><div class="stat-val">${Math.round(this.lastOnePctLow)} FPS • ${d.perfSummary.totalSpikes || 0} Spikes</div></div>
        <div class="stat-box"><div class="stat-label">Đỉnh VFX / Quái</div><div class="stat-val">${d.perfSummary.peakParticles || 0} VFX • ${d.perfSummary.peakEnemies || 0} Quái</div></div>
        <div class="stat-box"><div class="stat-label">Đệm Lệnh / Đổi Sống</div><div class="stat-val">⚡ ${d.controls.bufferSaves || 0} • 🛠️ ${d.controls.liveTweaks || 0}</div></div>
        <div class="stat-box"><div class="stat-label">Lỗi Runtime JS</div><div class="stat-val" style="color:${errCnt > 0 ? '#fb7185' : '#34d399'};">${errCnt} Lỗi</div></div>
        <div class="stat-box"><div class="stat-label">Tiêm Cấp Tốc (Tự/Tay)</div><div class="stat-val">💉 ${d.controls.medAuto || 0} / ${d.controls.medManual || 0}</div></div>
      `;
    }
    this.drawSparkline('telemetry-fps-canvas', 520, 68);

    const insBox = document.getElementById('telemetry-insights-list');
    if (insBox) {
      const icons = { critical: '🚨', warn: '⚠️', tip: '💡', good: '✅' };
      insBox.innerHTML = this.generateInsights().map((ins) => `
        <div class="telemetry-insight sev-${ins.severity}">
          <div style="font-weight:900;">${icons[ins.severity] || '💡'} ${ins.title}</div>
          <div style="font-size:11.5px; color:#cbd5e1; margin-top:2px;">${ins.detail}</div>
        </div>
      `).join('');
    }

    // 2. Balance Analytics Tab
    const renderBarTable = (entries, emptyText, labelFn) => {
      if (!entries.length) return `<div class="synergy-detail-item">${emptyText}</div>`;
      return entries.map(([id, st]) => {
        const runs = st.runs || st.picks || 0;
        const wr = runs > 0 ? Math.round((st.wins / runs) * 100) : 0;
        const avgDps = runs > 0 ? Math.round((st.totalDps || 0) / runs) : 0;
        const col = wr >= 65 ? '#34d399' : (wr >= 40 ? '#fbbf24' : '#f43f5e');
        return `
          <div class="telemetry-bar-row">
            <div class="telemetry-bar-head">
              <span><b>${labelFn(id)}</b> (${runs} trận)</span>
              <span>Thắng <b style="color:${col};">${wr}%</b> • Avg DPS <b>${avgDps.toLocaleString()}</b></span>
            </div>
            <div class="telemetry-bar-track"><div class="telemetry-bar-fill" style="width:${wr}%; background:${col};"></div></div>
          </div>
        `;
      }).join('');
    };

    const modeNames = { campaign: '🏯 Chiến Dịch', operations: '🚁 Delta Ops', duel: '⚔️ Quyết Đấu', endless: '🌀 Tháp Vô Tận', bossrush: '💀 Hologram' };
    const modeTbl = document.getElementById('telemetry-mode-table');
    if (modeTbl) {
      modeTbl.innerHTML = renderBarTable(Object.entries(d.modes || {}), 'Chưa hoàn thành trận đấu nào để tính cân bằng chế độ.', id => modeNames[id] || id);
    }

    const charTbl = document.getElementById('telemetry-char-table');
    if (charTbl) {
      const chars = (window.GAME_DATA && window.GAME_DATA.characters) || {};
      charTbl.innerHTML = renderBarTable(
        Object.entries(d.characters || {}).sort((a, b) => (b[1].picks || 0) - (a[1].picks || 0)),
        'Chưa có thống kê sử dụng nhân vật.',
        id => chars[id] ? `${chars[id].avatar} ${chars[id].name}` : id
      );
    }

    const gearTbl = document.getElementById('telemetry-gear-table');
    if (gearTbl) {
      const sets = (window.GAME_DATA && window.GAME_DATA.gearSets) || [];
      const stances = (window.GAME_DATA && window.GAME_DATA.tacticalStances) || [];
      const setEntries = Object.entries(d.gearSets || {});
      const stanceEntries = Object.entries(d.stances || {});
      gearTbl.innerHTML =
        renderBarTable(setEntries, 'Chưa có thống kê Bộ Trang Bị.', id => {
          const g = sets.find(x => x.id === id);
          return g ? `${g.icon} ${g.name}` : id;
        }) +
        (stanceEntries.length
          ? `<div style="margin-top:8px;">${renderBarTable(stanceEntries, '', id => {
              const s = stances.find(x => x.id === id);
              return s ? `${s.icon} Chiến Thuật ${s.name}` : id;
            })}</div>`
          : '');
    }

    const deathTbl = document.getElementById('telemetry-death-table');
    if (deathTbl) {
      const killers = Object.entries(d.deathCauses || {}).sort((a, b) => b[1].count - a[1].count);
      deathTbl.innerHTML = killers.length
        ? killers.slice(0, 8).map(([name, info]) => `
            <div class="telemetry-log-row err">
              <span><b>💀 ${name}</b> — hạ người chơi <b>${info.count} lần</b></span>
              <span style="color:#94a3b8; font-size:11px;">${info.lastContext}</span>
            </div>
          `).join('')
        : '<div class="synergy-detail-item">Chưa ghi nhận tử trận nào!</div>';
    }

    // 3. Events, Errors & Tester Notes Tab
    const notesBox = document.getElementById('telemetry-notes-list');
    if (notesBox) {
      const notes = d.notes || [];
      notesBox.innerHTML = notes.length
        ? notes.map(n => `
            <div class="telemetry-log-row note">
              <div><b>📝 [${n.time}]</b> ${n.text}</div>
              <div style="font-size:10.5px; color:#94a3b8;">${n.context}</div>
            </div>
          `).join('')
        : '<div class="synergy-detail-item">Chưa có ghi chú. Hãy nhập nhận xét về cân bằng/lỗi khi chơi thử để tự động gắn thông số FPS, Build & Màn chơi!</div>';
    }

    const errBox = document.getElementById('telemetry-errors-list');
    if (errBox) {
      const errs = d.errors || [];
      errBox.innerHTML = errs.length
        ? errs.map(e => `
            <div class="telemetry-log-row err">
              <div><b>🚨 [${e.time}]</b> ${e.msg}</div>
              <div style="font-size:10.5px; color:#fca5a5;">${e.src} • ${e.context}</div>
            </div>
          `).join('')
        : '<div class="synergy-detail-item" style="color:#4ade80;">✓ Không có lỗi Runtime JS nào được ghi nhận!</div>';
    }

    const evtBox = document.getElementById('telemetry-events-list');
    if (evtBox) {
      const evts = d.events || [];
      evtBox.innerHTML = evts.length
        ? evts.slice(0, 30).map(ev => `
            <div class="telemetry-log-row">
              <span><b style="color:#38bdf8;">[${ev.time}] ${ev.type}</b> — ${ev.detail}</span>
            </div>
          `).join('')
        : '<div class="synergy-detail-item">Chưa có sự kiện nào.</div>';
    }
  }
}

window.Telemetry = new GameTelemetryManager();

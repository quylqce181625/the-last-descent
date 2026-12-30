// ==================== MAIN GAME CONTROLLER: WUTHERING WAVES CONTROLS, PARRY, FORTE & INTRO/OUTRO SWAP ====================

class ShinobiGame {
  constructor() {
    window.Game = this;
    this.canvas = document.getElementById('game-canvas');
    this.canvas3d = document.getElementById('game-canvas-3d');
    this.renderer2d = new window.ArenaRenderer(this.canvas);
    this.renderer3d = (window.ArenaRenderer3D && this.canvas3d)
      ? new window.ArenaRenderer3D(this.canvas3d, this.canvas)
      : null;
    this.renderer = this.renderer2d;
    window.VFX.initAmbient(window.innerWidth, window.innerHeight);

    this.arenaWidth = 1750;
    this.groundMinY = Math.round(window.innerHeight * 0.52);
    this.groundMaxY = Math.round(window.innerHeight * 0.88);
    window.addEventListener('resize', () => {
      this.groundMinY = Math.round(window.innerHeight * 0.52);
      this.groundMaxY = Math.round(window.innerHeight * 0.88);
    });

    // Solo 1-Character Mode (1 Nhân Vật Độc Tôn — chọn từ 6 nhân vật)
    this.squadOrder = ['kaito'];
    this.activeSlotIdx = 0;
    this.selectedCharId = 'kaito';
    this.swapCooldown = 0;

    this.mode = 'campaign'; // Main: 'campaign' (Unified 7-Chapter Campaign + Delta Ops Extraction) | Side: 'endless' | 'duel' | 'bossrush' | 'training'
    this.selectedCampaignChapter = 1;
    this.sideModesOpen = false;
    this.opsBossSpawned = false;
    this.running = false;
    this.paused = false;
    this.bgTheme = 'konoha';

    // Entities & Mid-Run Shrine Event (1.1)
    this.player = null;
    this.enemies = [];
    this.clones = [];
    this.projectiles = [];
    this.damageIndicators = [];
    this.activeTargetEnemy = null;
    this.lockedTarget = null;
    this.glitchShrine = null;
    this.fieldWeapons = [];
    this.runElapsedTime = 0;

    // Stage / Wave / Duel / Endless Progression
    this.stageIdx = 0;
    this.waveIdx = 0;
    this.duelRound = 0;
    this.endlessFloor = 0;
    this.roundTimer = 99;
    this.rerollsLeft = 3;
    this.currentDraftCards = [];
    this.bestRecords = { maxCombo: 0, maxFloor: 0 };

    // Meta-Progression Save (Tinh Thể Dư Âm, Thiên Phú Vĩnh Viễn, Vũ Khí & Trang Bị Echo)
    this.metaSave = {
      crystals: 120, // Tặng 120 Tinh Thể khởi đầu để người chơi trải nghiệm nâng cấp ngay!
      talents: { hp: 0, atk: 0, forte: 0, crit: 0 },
      unlockedEchoes: ['echo_samurai'],
      equippedEcho: 'echo_samurai',
      unlockedWeapons: ['wpn_katana_default'],
      weaponLevels: {},
      equippedWeapon: 'none',
      unlockedGearSets: ['set_ronin'],
      equippedGearSet: 'set_ronin',
      activeStance: 'balanced',
      activePresetIdx: 0,
      loadoutPresets: [null, null, null],
      v1GiftClaimed: false,
      v11GiftClaimed: false,
      v12GiftClaimed: false,
      v13GiftClaimed: false,
      v14GiftClaimed: false,
      v15GiftClaimed: false,
      v16GiftClaimed: false,
      v17GiftClaimed: false,
      v18GiftClaimed: false,
      v19GiftClaimed: false,
      rankPoints: 0,
      peakRankPoints: 0,
      exfilStreak: 0,
      rankedEnabled: true,
      claimedRankRewards: [],
      opsStash: [],
      careerStats: {
        totalRuns: 0,
        victories: 0,
        totalKills: 0,
        totalDamage: 0,
        totalParries: 0,
        totalReactions: 0,
        totalCrystals: 0,
        bestDps: 0
      },
      matchHistory: [],
      blackSite: {
        safeBox: 0,
        lootScanner: 0,
        exfilBeacon: 0,
        medBay: 0
      },
      redRelicsCollected: {},
      opsStats: {
        raids: 0,
        exfils: 0,
        totalLootValue: 0,
        deepestSector: 0
      },
      campaignUnlockedChapter: 1,
      campaignClearedChapters: [],
      hologramRecords: {},
      achievements: [],
      tutorialDone: false
    };
    this.chaosMods = {
      brutal: false,
      blitz: false,
      hardcoreHeal: false,
      glitchSurge: false
    };
    this.eclipseReviveUsed = false;
    this.runCrystalsEarned = 0;
    this.opsSector = 1;
    this.opsBag = [];
    this.opsCrates = [];
    this.opsContract = null;
    this.opsExtraction = null;
    this.opsAdvanceGate = null;
    this.opsExfilSuccess = false;
    this.opsSettled = false;
    this.opsLastSettlement = null;
    this.opsLoadout = { armor_vest: false, ap_rounds: false, keycard_red: false, med_stim: false, gear_insurance: false };
    this.activeOpsLoadout = { armor_vest: false, ap_rounds: false, keycard_red: false, med_stim: false, gear_insurance: false };
    this.opsLoadoutPaidCost = 0;
    this.opsMedCharges = 0;
    this.opsAirdropTimer = 0;
    this.opsAirdropSpawned = false;
    this.opsPaidExfil = null;
    this.activeBounty = null;
    this.bountyStreak = 0;
    this.lastRankDelta = null;
    this.lastOpsKeptUids = [];
    this.equippedEcho = 'echo_samurai';
    this.equippedWeapon = 'none';
    this.equippedGearSet = 'set_ronin';
    this.activeStance = 'balanced';
    this.appliedEquipDelta = null;
    this.bufferedInput = null;
    this.introSwapCount = 0;
    this.selectedHologramTier = 1;
    this.hologramBossId = null;
    this.hologramTier = 1;
    this.bossRushDraftsLeft = 0;
    this.bossRushDraftEnabled = true;

    // Settings (Persisted in localStorage)
    this.settings = {
      volume: 80,
      sfxVolume: 80,
      bgmVolume: 70,
      screenShake: true,
      shakePower: 1.0,
      hudScale: 'md',
      graphicsQuality: 'ultra',
      renderMode: '3d',
      camera3dMode: 'tps',
      tpsDefaultMigrated: true,
      heavyHoldSec: 0.25,
      autoLockOn: true,
      attackAssist: true,
      inputBuffer: true,
      showDamageText: true,
      hideJoystick: false,
      compactHud: false,
      showPerfOverlay: false,
      keybinds: {
        skill1: 'KeyQ',
        skill2: 'KeyE',
        ult: 'KeyR',
        dodge: 'ShiftLeft',
        shrine: 'KeyG',
        lockon: 'KeyX',
        medkit: 'KeyH'
      }
    };
    this.rebindingAction = null;
    this.gamepadPrevBtns = {};
    this.workshopTab = 'gear';
    this.buildTab = 'build';
    this.achFilter = 'all';
    this.chaosPanelOpen = false;
    this.openedBuildFromUpgrade = false;

    // Combat Feel: Hitstop, Bullet Time (Perfect Dodge / Parry), Screen Shake, Combo
    this.hitstopTimer = 0;
    this.bulletTimeTimer = 0;
    this.timeScale = 1.0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.maxComboReached = 0;
    this.totalKills = 0;
    this.totalDamageDealt = 0;
    this.parryCount = 0;
    this.perfectDodgeCount = 0;
    this.finisherCount = 0;
    this.reactionCount = 0;
    this.forteBurstCount = 0;
    this.damageTaken = 0;
    this.overtimeTriggered = false;
    this.cloneSpawnTimer = 0;

    // Input State (Wuthering Waves Mouse + Keyboard + Virtual Joystick)
    this.keys = {};
    this.joyVec = { x: 0, y: 0 };
    this.joyActive = false;
    this.lmbDown = false;
    this.lmbHoldTime = 0;
    this.lmbHeavyTriggered = false;

    this.initUI();
    this.initInputs();
    if (window.Telemetry) {
      window.Telemetry.installGlobalErrorHooks(() => window.Telemetry.captureContextSummary(this));
    }

    this.lastFrameTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  renderCharSelectGrid() {
    const grid = document.getElementById('char-select-grid');
    if (!grid) return;
    if (!Array.isArray(this.squadOrder) || this.squadOrder.length === 0) {
      this.squadOrder = [this.selectedCharId || 'kaito'];
    } else if (this.squadOrder.length > 1) {
      this.squadOrder = [this.squadOrder[0]];
    }
    this.selectedCharId = this.squadOrder[0] || 'kaito';

    grid.innerHTML = '';
    Object.values(window.GAME_DATA.characters).forEach((ch) => {
      const isSelected = this.selectedCharId === ch.id;
      const card = document.createElement('div');
      card.className = `char-card ${isSelected ? 'selected' : ''}`;
      card.dataset.id = ch.id;
      const badgeHTML = isSelected
        ? '<div class="char-slot-badge lead">★ ĐANG CHỌN</div>'
        : '';
      card.innerHTML = `
        ${badgeHTML}
        <div class="char-card-top">
          <div class="char-icon-box" style="background: radial-gradient(circle, ${ch.primaryColor}44, #0f172a); border-color: ${ch.primaryColor}">
            ${ch.avatar}
          </div>
          <div class="char-title-group">
            <h3>${ch.name}</h3>
            <span>${ch.title}</span>
          </div>
        </div>
        <p class="char-desc">${ch.desc}</p>
        <div class="char-stats-mini">
          <span class="char-stat-tag">💚 ${ch.stats.maxHp}</span>
          <span class="char-stat-tag">⚔️ ${ch.stats.atk}</span>
          <span class="char-stat-tag">💥 ${Math.round(ch.stats.critChance * 100)}%</span>
        </div>
        <div class="char-skills-mini">
          <div><b>Nội Tại Đánh Thường:</b> ${ch.basicPassive ? `${ch.basicPassive.icon} ${ch.basicPassive.name}` : '---'}</div>
          <div><b>Kỹ Năng 1 (Q):</b> ${ch.skills.skill1.icon} ${ch.skills.skill1.name}</div>
        </div>
      `;
      card.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.squadOrder = [ch.id];
        this.selectedCharId = ch.id;
        this.activeSlotIdx = 0;
        this.renderCharSelectGrid();
      });
      grid.appendChild(card);
    });

    const summaryEl = document.getElementById('squad-select-summary');
    if (summaryEl) {
      const ch = window.GAME_DATA.characters[this.selectedCharId];
      const wpnId = this.metaSave && this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
      const wpn = wpnId !== 'none' ? (window.GAME_DATA.weapons || []).find(w => w.id === wpnId) : null;
      summaryEl.textContent = `${ch ? `${ch.avatar} ${ch.name}` : ''} • ${wpn ? `${wpn.icon} ${wpn.name}` : '👊 Tay Không (Đánh Bằng Tay)'}`;
    }
    this.renderSquadDock();
    this.renderPrepOverview();
  }

  renderSquadDock() {
    const dock = document.getElementById('squad-dock');
    if (!dock) return;
    dock.innerHTML = '';

    const ch = window.GAME_DATA.characters[this.selectedCharId] || window.GAME_DATA.characters.kaito;
    const fighterSlot = document.createElement('div');
    fighterSlot.className = 'squad-dock-slot lead';
    fighterSlot.innerHTML = `
      <div class="squad-dock-left">
        <span style="font-size:20px;">${ch.avatar}</span>
        <div>
          <div>★ ${ch.name} <span style="color:#94a3b8; font-weight:600; font-size:11px;">(${ch.title})</span></div>
          <div style="font-size:10px; color:#7dd3fc;">KN1 (Q): ${ch.skills.skill1.icon} ${ch.skills.skill1.name} • Nội tại: ${ch.basicPassive ? ch.basicPassive.name : '---'}</div>
        </div>
      </div>
    `;
    dock.appendChild(fighterSlot);

    const wpnId = this.metaSave && this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
    const wpn = wpnId !== 'none' ? (window.GAME_DATA.weapons || []).find(w => w.id === wpnId) : null;
    const wpnSlot = document.createElement('div');
    wpnSlot.className = `squad-dock-slot ${wpn ? 'armed-slot' : 'unarmed-slot'}`;
    if (wpn) {
      const sk2 = wpn.skills && wpn.skills.skill2;
      const sk3 = wpn.skills && wpn.skills.skill3;
      wpnSlot.innerHTML = `
        <div class="squad-dock-left">
          <span style="font-size:20px;">${wpn.icon}</span>
          <div>
            <div>${wpn.name} <span style="color:#fde047; font-size:10px;">(${wpn.rarity})</span></div>
            <div style="font-size:10px; color:#fed7aa;">KN2(E): ${sk2 ? sk2.shortName : '---'} • KN3(R): ${sk3 ? sk3.shortName : '---'}</div>
          </div>
        </div>
        <div class="squad-dock-actions">
          <button type="button" class="dock-mini-btn" id="btn-dock-unequip-wpn" title="Gỡ vũ khí để đánh bằng tay không">👊 Gỡ → Tay Không</button>
        </div>
      `;
      const unBtn = wpnSlot.querySelector('#btn-dock-unequip-wpn');
      if (unBtn) {
        unBtn.addEventListener('click', () => {
          this.metaSave.equippedWeapon = 'none';
          this.equippedWeapon = 'none';
          this.saveMetaProgression();
          window.SFX.playChakraOrb();
          this.renderCharSelectGrid();
        });
      }
    } else {
      const unlockedList = (this.metaSave && this.metaSave.unlockedWeapons) || ['wpn_katana_default'];
      const quickWpnId = unlockedList[0] || 'wpn_katana_default';
      const quickWpn = (window.GAME_DATA.weapons || []).find(w => w.id === quickWpnId);
      wpnSlot.innerHTML = `
        <div class="squad-dock-left">
          <span style="font-size:20px;">👊</span>
          <div>
            <div style="color:#fdba74;">TAY KHÔNG (Đánh Bằng Tay)</div>
            <div style="font-size:10px; color:#cbd5e1;">Đấm võ thuật + KN1 (Q) • Khóa KN2 (E) & KN3 (R)</div>
          </div>
        </div>
        <div class="squad-dock-actions">
          <button type="button" class="dock-mini-btn" id="btn-dock-quick-equip" title="Trang bị nhanh vũ khí đã mở khóa">🗡️ Trang Bị ${quickWpn ? quickWpn.name : 'Vũ Khí'}</button>
        </div>
      `;
      const eqBtn = wpnSlot.querySelector('#btn-dock-quick-equip');
      if (eqBtn) {
        eqBtn.addEventListener('click', () => {
          this.metaSave.equippedWeapon = quickWpnId;
          this.equippedWeapon = quickWpnId;
          this.saveMetaProgression();
          window.SFX.playChakraOrb();
          this.renderCharSelectGrid();
        });
      }
    }
    dock.appendChild(wpnSlot);
  }

  isCampaignOps() {
    return this.mode === 'campaign' || this.mode === 'operations';
  }

  getUnlockedCampaignChapter() {
    const unlocked = Math.max(
      1,
      Number((this.metaSave && this.metaSave.campaignUnlockedChapter) || 1),
      Number((this.metaSave && this.metaSave.opsStats && this.metaSave.opsStats.deepestSector) || 1)
    );
    return Math.min(7, unlocked);
  }

  markCampaignChapterCleared(chapterNum) {
    if (!this.metaSave || !chapterNum || chapterNum < 1) return;
    if (!Array.isArray(this.metaSave.campaignClearedChapters)) this.metaSave.campaignClearedChapters = [];
    const ch = Math.min(7, chapterNum);
    let newlyCleared = false;
    if (!this.metaSave.campaignClearedChapters.includes(ch)) {
      this.metaSave.campaignClearedChapters.push(ch);
      this.metaSave.campaignClearedChapters.sort((a, b) => a - b);
      newlyCleared = true;
    }
    const nextUnlock = Math.min(7, Math.max(this.getUnlockedCampaignChapter(), ch + 1));
    const unlockedNew = nextUnlock > (this.metaSave.campaignUnlockedChapter || 1);
    this.metaSave.campaignUnlockedChapter = nextUnlock;
    if (ch >= 7) this.unlockAchievement('campaign_clear');
    this.saveMetaProgression();
    if (unlockedNew) {
      const nextSec = this.getOpsSectorConfig(nextUnlock);
      if (window.SFX && window.SFX.playChapterClear) window.SFX.playChapterClear();
      this.showToast('🗺️', 'MỞ KHÓA CHƯƠNG MỚI!', `${nextSec.name}`, 'Bạn có thể Rút Quân ngay hoặc bước qua Cổng Trái [G] để tiến thẳng sang Chương mới!');
    } else if (newlyCleared && ch === 7) {
      if (window.SFX && window.SFX.playChapterClear) window.SFX.playChapterClear();
      this.showToast('👑', 'CHINH PHỤC TOÀN BỘ CHIẾN DỊCH!', 'Đã vượt qua cả 7 Chương!', 'Rút Quân [G] để bảo toàn Cổ Vật Đỏ hoặc tiến sang Vùng Cực Hạn 8+!');
    }
  }

  selectGameMode(nextMode, opts = {}) {
    const normalized = nextMode === 'operations' ? 'campaign' : (nextMode || 'campaign');
    this.mode = normalized;
    const hub = document.getElementById('campaign-main-hub');
    const retBtn = document.getElementById('btn-return-campaign');
    const sideBox = document.getElementById('side-modes-box');
    const sideSummary = document.getElementById('side-modes-summary');
    const startLabel = document.getElementById('btn-start-game-label');

    const isMain = this.mode === 'campaign';
    if (hub) hub.classList.toggle('active-mode', isMain);
    if (retBtn) retBtn.classList.toggle('hidden', isMain);

    document.querySelectorAll('.side-mode-card[data-mode]').forEach((card) => {
      card.classList.toggle('selected', card.dataset.mode === this.mode);
    });

    const sideNames = {
      endless: '🌀 Tháp Nghịch Cảnh (Vô Tận)',
      duel: '⚔️ Quyết Đấu Trường 1v1',
      training: '🥋 Phòng Tập Dojo (Sandbox)'
    };
    if (sideBox) sideBox.classList.toggle('has-active-side', !isMain && !!sideNames[this.mode]);
    if (sideSummary) {
      sideSummary.textContent = (!isMain && sideNames[this.mode])
        ? `Đang chọn: ${sideNames[this.mode]}`
        : 'Tháp Vô Tận • Quyết Đấu 1v1 • Đột Kích Boss • Phòng Tập Dojo';
    }
    if (startLabel) {
      if (isMain) {
        const sec = this.getOpsSectorConfig(this.selectedCampaignChapter || 1);
        startLabel.textContent = `🚁 TRIỂN KHAI CHIẾN DỊCH — CHƯƠNG ${sec.roman || sec.sector}: ${(sec.shortName || '').toUpperCase()}`;
      } else if (this.mode === 'endless') {
        startLabel.textContent = '🌀 LEO THÁP NGHỊCH CẢNH NGAY';
      } else if (this.mode === 'duel') {
        startLabel.textContent = '⚔️ VÀO QUYẾT ĐẤU TRƯỜNG 1V1';
      } else if (this.mode === 'training') {
        startLabel.textContent = '🥋 VÀO PHÒNG TẬP DOJO';
      } else {
        startLabel.textContent = '⚡ XUẤT CHIẾN NGAY';
      }
    }

    if (!opts.skipChapterRender) this.renderCampaignChapters();
    this.syncOpsLoadoutUI();
    this.renderPrepOverview();
  }

  renderCampaignChapters() {
    const grid = document.getElementById('campaign-chapter-grid');
    if (!grid || !window.GAME_DATA) return;
    const chapters = (window.GAME_DATA.opsSectors || []).slice(0, 7);
    const unlockedMax = this.getUnlockedCampaignChapter();
    const clearedSet = new Set(Array.isArray(this.metaSave && this.metaSave.campaignClearedChapters) ? this.metaSave.campaignClearedChapters : []);

    if (!this.selectedCampaignChapter || this.selectedCampaignChapter < 1 || this.selectedCampaignChapter > unlockedMax) {
      this.selectedCampaignChapter = unlockedMax;
    }

    const progEl = document.getElementById('campaign-progress-pill');
    if (progEl) {
      progEl.textContent = `🗺️ Đã mở: ${unlockedMax}/${chapters.length} Chương • Chinh phục: ${clearedSet.size}/${chapters.length}`;
    }

    grid.innerHTML = '';
    chapters.forEach((sec) => {
      const locked = sec.sector > unlockedMax;
      const cleared = clearedSet.has(sec.sector);
      const selected = this.mode === 'campaign' && this.selectedCampaignChapter === sec.sector;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `chapter-card ${selected ? 'selected' : ''} ${cleared ? 'cleared' : ''} ${locked ? 'locked' : ''}`;
      card.innerHTML = `
        <div class="chapter-top-row">
          <span class="chapter-num-tag">CHƯƠNG ${sec.roman || sec.sector}</span>
          <span class="chapter-threat-pill" style="color:${sec.badgeColor};">${sec.threatLabel || 'KHU VỰC'}</span>
        </div>
        <div class="chapter-name">${sec.shortName || sec.name}</div>
        <div class="chapter-boss-row">${sec.bossIcon || '👹'} ${sec.bossName || 'Boss Chương'}</div>
        <div class="chapter-loot-row">
          <span>💎 x${sec.lootMult.toFixed(1)}</span>
          <span style="color:#fda4af;">Đỏ ${Math.round(sec.redChance * 100)}%</span>
        </div>
        <div class="chapter-status-tag">${locked ? `🔒 Vượt Chương ${sec.sector - 1}` : (selected ? '📍 ĐANG CHỌN' : (cleared ? '✅ Đã chinh phục' : '⚡ Sẵn sàng'))}</div>
      `;
      card.addEventListener('click', () => {
        if (locked) {
          window.SFX.playGuard();
          this.showToast('🔒', 'CHƯƠNG CHƯA MỞ KHÓA', `Cần hoàn thành Chương ${sec.sector - 1}`, `Hãy đánh bại Boss Chương ${sec.sector - 1} trong Chế Độ Chiến Dịch để mở khóa ${sec.name}!`, 'tip');
          return;
        }
        window.SFX.playChakraOrb();
        this.selectedCampaignChapter = sec.sector;
        this.selectGameMode('campaign', { skipChapterRender: true });
        this.renderCampaignChapters();
      });
      grid.appendChild(card);
    });
  }

  // ==================== UI INITIALIZATION ====================
  initUI() {
    this.renderCharSelectGrid();

    // Side Modes Collapsible Drawer Toggle
    const sideToggle = document.getElementById('btn-toggle-side-modes');
    if (sideToggle) {
      sideToggle.addEventListener('click', () => {
        this.sideModesOpen = !this.sideModesOpen;
        const box = document.getElementById('side-modes-box');
        const arrow = document.getElementById('side-modes-arrow');
        if (box) box.classList.toggle('collapsed', !this.sideModesOpen);
        if (arrow) arrow.textContent = this.sideModesOpen ? 'Thu gọn ▴' : 'Mở rộng ▾';
        window.SFX.playChakraOrb();
      });
    }

    const retCampBtn = document.getElementById('btn-return-campaign');
    if (retCampBtn) {
      retCampBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.selectGameMode('campaign');
      });
    }

    // Side Mode Cards (Tháp Vô Tận, 1v1, Dojo)
    document.querySelectorAll('.side-mode-card[data-mode]').forEach((mc) => {
      mc.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.selectGameMode(mc.dataset.mode);
      });
    });

    // Chợ Đen Tiếp Tế Chiến Dịch
    document.querySelectorAll('.loadout-chip[data-loadout]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-loadout');
        if (!key || !(key in this.opsLoadout)) return;
        this.opsLoadout[key] = !this.opsLoadout[key];
        this.syncOpsLoadoutUI();
        window.SFX.playChakraOrb();
      });
    });

    document.getElementById('btn-start-game').addEventListener('click', () => {
      if (this.isCampaignOps()) {
        const items = (window.GAME_DATA && window.GAME_DATA.opsLoadoutItems) || [];
        const totalCost = items.reduce((s, it) => s + (this.opsLoadout[it.id] ? it.cost : 0), 0);
        if (totalCost > this.metaSave.crystals) {
          this.showToast('⚠️', 'CHỢ ĐEN TIẾP TẾ CHIẾN DỊCH', 'Không Đủ Tinh Thể 💎!', `Cần ${totalCost} 💎 để mua trang bị tiếp tế đã chọn.`, 'tip');
          return;
        }
        if (totalCost > 0) {
          this.metaSave.crystals -= totalCost;
          this.saveMetaProgression();
        }
        this.opsLoadoutPaidCost = totalCost;
        this.activeOpsLoadout = { ...this.opsLoadout };
      } else {
        this.opsLoadoutPaidCost = 0;
        this.activeOpsLoadout = { armor_vest: false, ap_rounds: false, keycard_red: false, med_stim: false, gear_insurance: false };
      }
      window.SFX.init();
      window.SFX.startBGM();
      this.startNewRun();
    });

    document.getElementById('btn-reroll-upgrades').addEventListener('click', () => {
      if (this.rerollsLeft > 0) {
        this.rerollsLeft--;
        window.SFX.playChakraOrb();
        this.populateUpgradeCards();
      }
    });

    document.getElementById('btn-view-build').addEventListener('click', () => this.openBuildModal('build'));
    const liveTweakBtn = document.getElementById('btn-live-tweak');
    if (liveTweakBtn) liveTweakBtn.addEventListener('click', () => this.openBuildModal('live'));
    const cam3dBtn = document.getElementById('btn-cam3d-cycle');
    if (cam3dBtn) cam3dBtn.addEventListener('click', () => this.cycle3DCameraMode());
    document.getElementById('btn-pause-menu').addEventListener('click', () => this.openBuildModal('build'));
    document.getElementById('btn-close-build').addEventListener('click', () => this.closeBuildModal());
    document.getElementById('btn-resume-game').addEventListener('click', () => this.closeBuildModal());
    document.getElementById('btn-return-title').addEventListener('click', () => {
      this.closeBuildModal();
      this.returnToTitle();
    });

    // Update 1.6 UX: Start-Screen Settings, Chaos Drawer Toggle, Upgrade Build Peek, Result Workshop & Tabs
    const titleSettingsBtn = document.getElementById('btn-open-settings-title');
    if (titleSettingsBtn) {
      titleSettingsBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.openBuildModal('settings');
      });
    }
    const toggleChaosBtn = document.getElementById('btn-toggle-chaos');
    if (toggleChaosBtn) {
      toggleChaosBtn.addEventListener('click', () => {
        this.chaosPanelOpen = !this.chaosPanelOpen;
        const bar = document.getElementById('chaos-mods-bar');
        if (bar) bar.classList.toggle('collapsed', !this.chaosPanelOpen);
        this.syncChaosUI();
        window.SFX.playChakraOrb();
      });
    }
    const peekBuildBtn = document.getElementById('btn-peek-build');
    if (peekBuildBtn) {
      peekBuildBtn.addEventListener('click', () => {
        this.openedBuildFromUpgrade = true;
        this.openBuildModal('build');
      });
    }
    const resultWsBtn = document.getElementById('btn-result-workshop');
    if (resultWsBtn) {
      resultWsBtn.addEventListener('click', () => {
        document.getElementById('result-modal').classList.add('hidden');
        this.returnToTitle();
        this.openWorkshopModal();
      });
    }
    document.querySelectorAll('#workshop-tabs [data-ws-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.switchWorkshopTab(btn.getAttribute('data-ws-tab'));
        window.SFX.playChakraOrb();
      });
    });
    document.querySelectorAll('#build-tabs [data-build-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.switchBuildTab(btn.getAttribute('data-build-tab'));
        window.SFX.playChakraOrb();
      });
    });
    document.querySelectorAll('#ach-filter-bar [data-ach-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.achFilter = btn.getAttribute('data-ach-filter') || 'all';
        document.querySelectorAll('#ach-filter-bar [data-ach-filter]').forEach(b => b.classList.toggle('active', b === btn));
        this.renderWorkshop();
      });
    });
    const promptBanner = document.getElementById('wuwa-action-prompt');
    if (promptBanner) {
      promptBanner.addEventListener('click', () => {
        if (this.running && !this.paused && promptBanner.classList.contains('clickable')) {
          this.handleInteractKey();
        }
      });
    }

    document.getElementById('btn-toggle-audio').addEventListener('click', (e) => {
      const on = window.SFX.toggle();
      e.currentTarget.textContent = on ? 'Âm Thanh' : 'Đã Tắt';
      e.currentTarget.classList.toggle('muted-state', !on);
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      document.getElementById('result-modal').classList.add('hidden');
      this.activeOpsLoadout = { armor_vest: false, ap_rounds: false, keycard_red: false, med_stim: false, gear_insurance: false };
      this.opsLoadoutPaidCost = 0;
      this.startNewRun();
    });
    document.getElementById('btn-change-char').addEventListener('click', () => {
      document.getElementById('result-modal').classList.add('hidden');
      this.returnToTitle();
    });

    // Update 1.7: Competitive Rank, Black Site Stash & Med-Stim UI Bindings
    const startRankBtn = document.getElementById('start-rank-badge');
    if (startRankBtn) {
      startRankBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.workshopTab = 'rank';
        this.openWorkshopModal();
      });
    }
    const toggleRankedBtn = document.getElementById('btn-toggle-ranked');
    if (toggleRankedBtn) {
      toggleRankedBtn.addEventListener('click', () => {
        this.metaSave.rankedEnabled = !this.metaSave.rankedEnabled;
        this.saveMetaProgression();
        this.renderStartLoadoutSummary();
        window.SFX.playChakraOrb();
        this.showToast(
          this.metaSave.rankedEnabled ? '🏆' : '🏳️',
          'CHẾ ĐỘ XẾP HẠNG (RANK)',
          this.metaSave.rankedEnabled ? 'Đã BẬT Tính Điểm Rank!' : 'Đã TẮT Tính Điểm Rank (Chơi Giải Trí)',
          this.metaSave.rankedEnabled ? 'Chiến thắng nhận +RP leo bậc Binh Nhất → Đỉnh Cao Delta.' : 'Trận đấu sẽ không cộng/trừ điểm RP.',
          'tip'
        );
      });
    }
    const opsMedBtn = document.getElementById('btn-ops-medkit');
    if (opsMedBtn) {
      opsMedBtn.addEventListener('click', () => {
        this.useOpsMedkit();
      });
    }
    const sellStashNormalBtn = document.getElementById('btn-sell-stash-normal');
    if (sellStashNormalBtn) {
      sellStashNormalBtn.addEventListener('click', () => {
        this.sellStashItems(true);
      });
    }
    const sellStashAllBtn = document.getElementById('btn-sell-stash-all');
    if (sellStashAllBtn) {
      sellStashAllBtn.addEventListener('click', () => {
        this.sellStashItems(false);
      });
    }
    const sellLastLootBtn = document.getElementById('btn-sell-last-loot');
    if (sellLastLootBtn) {
      sellLastLootBtn.addEventListener('click', () => {
        if (!Array.isArray(this.lastOpsKeptUids) || this.lastOpsKeptUids.length === 0) return;
        const uidSet = new Set(this.lastOpsKeptUids);
        const stash = this.metaSave.opsStash || [];
        let soldVal = 0;
        let soldCnt = 0;
        const remaining = [];
        for (const it of stash) {
          if (uidSet.has(it.uid)) {
            soldVal += it.value || 0;
            soldCnt++;
          } else {
            remaining.push(it);
          }
        }
        if (soldCnt > 0) {
          this.metaSave.opsStash = remaining;
          this.addCrystals(soldVal);
          this.saveMetaProgression();
          window.SFX.playUpgradePick(true);
          this.showToast('💰', 'BÁN NHANH CHIẾN LỢI PHẨM', `Đã bán ${soldCnt} món!`, `Thu về +${soldVal.toLocaleString()} 💎 Tinh Thể Dư Âm!`);
        }
        this.lastOpsKeptUids = [];
        sellLastLootBtn.disabled = true;
        sellLastLootBtn.textContent = `✓ Đã Bán (+${soldVal.toLocaleString()} 💎)`;
      });
    }

    // Workshop Modal Buttons
    const openWsBtn = document.getElementById('btn-open-workshop');
    if (openWsBtn) {
      openWsBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.openWorkshopModal();
      });
    }
    const closeWsBtn = document.getElementById('btn-close-workshop');
    if (closeWsBtn) {
      closeWsBtn.addEventListener('click', () => {
        document.getElementById('workshop-modal').classList.add('hidden');
      });
    }

    // Tactical Hologram Boss Rush Modal (1.2)
    const openBrBtn = document.getElementById('btn-open-bossrush');
    if (openBrBtn) {
      openBrBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.openBossRushModal();
      });
    }
    const closeBrBtn = document.getElementById('btn-close-bossrush');
    if (closeBrBtn) {
      closeBrBtn.addEventListener('click', () => {
        document.getElementById('bossrush-modal').classList.add('hidden');
      });
    }
    const brDraftChk = document.getElementById('bossrush-enable-draft');
    if (brDraftChk) {
      brDraftChk.addEventListener('change', (e) => {
        this.bossRushDraftEnabled = e.target.checked;
      });
    }

    // Chaos Modifiers (1.4)
    document.querySelectorAll('.chaos-chip[data-chaos]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-chaos');
        if (!key || !(key in this.chaosMods)) return;
        this.chaosMods[key] = !this.chaosMods[key];
        this.syncChaosUI();
        window.SFX.playChakraOrb();
      });
    });
    this.syncChaosUI();

    // Match History & Career Stats Modal (1.4)
    const openHistBtn = document.getElementById('btn-open-history');
    if (openHistBtn) {
      openHistBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.openHistoryModal();
      });
    }
    const closeHistBtn = document.getElementById('btn-close-history');
    if (closeHistBtn) {
      closeHistBtn.addEventListener('click', () => {
        document.getElementById('history-modal').classList.add('hidden');
      });
    }
    const resumeRunBtn = document.getElementById('btn-resume-run');
    if (resumeRunBtn) {
      resumeRunBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.resumeSavedRun();
      });
    }
    const resetKbBtn = document.getElementById('btn-reset-keybinds');
    if (resetKbBtn) {
      resetKbBtn.addEventListener('click', () => {
        this.settings.keybinds = {
          skill1: 'KeyQ',
          skill2: 'KeyE',
          ult: 'KeyR',
          dodge: 'ShiftLeft',
          shrine: 'KeyG',
          lockon: 'KeyX',
          medkit: 'KeyH'
        };
        this.rebindingAction = null;
        this.saveSettings();
        this.renderKeybindsUI();
        this.updateKeybindBadges();
      });
    }

    // Update 1.8: Pre-Match Quick Selectors, Presets & Live In-Match Equipment Swappers
    const prepGearSel = document.getElementById('prep-select-gearset');
    if (prepGearSel) {
      prepGearSel.addEventListener('change', (e) => {
        const val = e.target.value;
        if ((this.metaSave.unlockedGearSets || ['set_ronin']).includes(val)) {
          this.metaSave.equippedGearSet = val;
          this.equippedGearSet = val;
          this.saveMetaProgression();
          window.SFX.playChakraOrb();
          this.renderStartLoadoutSummary();
          this.renderPrepOverview();
        }
      });
    }
    const prepWpnSel = document.getElementById('prep-select-weapon');
    if (prepWpnSel) {
      prepWpnSel.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'none' || (this.metaSave.unlockedWeapons || ['wpn_katana_default']).includes(val)) {
          this.metaSave.equippedWeapon = val;
          this.equippedWeapon = val;
          this.saveMetaProgression();
          window.SFX.playChakraOrb();
          this.renderCharSelectGrid();
          this.renderStartLoadoutSummary();
          this.renderPrepOverview();
        }
      });
    }
    const prepEchoSel = document.getElementById('prep-select-echo');
    if (prepEchoSel) {
      prepEchoSel.addEventListener('change', (e) => {
        const val = e.target.value;
        if ((this.metaSave.unlockedEchoes || ['echo_samurai']).includes(val)) {
          this.metaSave.equippedEcho = val;
          this.equippedEcho = val;
          this.saveMetaProgression();
          window.SFX.playChakraOrb();
          this.renderStartLoadoutSummary();
          this.renderPrepOverview();
        }
      });
    }
    const prepStanceSel = document.getElementById('prep-select-stance');
    if (prepStanceSel) {
      prepStanceSel.addEventListener('change', (e) => {
        this.metaSave.activeStance = e.target.value || 'balanced';
        this.activeStance = this.metaSave.activeStance;
        this.saveMetaProgression();
        window.SFX.playChakraOrb();
        this.renderPrepOverview();
      });
    }
    const prepOpenGearBtn = document.getElementById('btn-prep-open-gear');
    if (prepOpenGearBtn) {
      prepOpenGearBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.workshopTab = 'gear';
        this.openWorkshopModal();
      });
    }
    document.querySelectorAll('#prep-preset-bar [data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-preset'));
        this.loadLoadoutPreset(idx);
      });
    });
    const savePresetBtn = document.getElementById('btn-save-preset');
    if (savePresetBtn) {
      savePresetBtn.addEventListener('click', () => {
        this.saveLoadoutPreset(this.metaSave.activePresetIdx || 0);
      });
    }
    const renamePresetBtn = document.getElementById('btn-rename-preset');
    if (renamePresetBtn) {
      renamePresetBtn.addEventListener('click', () => {
        const idx = this.metaSave.activePresetIdx || 0;
        this.ensureDefaultPresets();
        const curName = (this.metaSave.loadoutPresets[idx] && this.metaSave.loadoutPresets[idx].name) || `Bộ ${idx + 1}`;
        const nextName = typeof window.prompt === 'function' ? window.prompt('Đặt tên cho Bộ Trang Bị Lưu Nhanh:', curName) : null;
        if (nextName && nextName.trim()) {
          this.renameLoadoutPreset(idx, nextName.trim().slice(0, 18));
        }
      });
    }

    const liveGearSel = document.getElementById('live-select-gearset');
    if (liveGearSel) liveGearSel.addEventListener('change', (e) => this.liveSwapEquipment('gearSet', e.target.value));
    const liveWpnSel = document.getElementById('live-select-weapon');
    if (liveWpnSel) liveWpnSel.addEventListener('change', (e) => this.liveSwapEquipment('weapon', e.target.value));
    const liveEchoSel = document.getElementById('live-select-echo');
    if (liveEchoSel) liveEchoSel.addEventListener('change', (e) => this.liveSwapEquipment('echo', e.target.value));

    const hudScaleSel = document.getElementById('setting-hud-scale');
    if (hudScaleSel) {
      hudScaleSel.addEventListener('change', (e) => {
        this.settings.hudScale = e.target.value || 'md';
        this.saveSettings();
        this.syncSettingsUI();
      });
    }
    const gfxQualSel = document.getElementById('setting-gfx-quality');
    if (gfxQualSel) {
      gfxQualSel.addEventListener('change', (e) => {
        this.settings.graphicsQuality = e.target.value === 'balanced' ? 'balanced' : 'ultra';
        this.saveSettings();
        this.syncSettingsUI();
        this.renderLiveTweakPanel();
      });
    }
    const renderModeSel = document.getElementById('setting-render-mode');
    if (renderModeSel) {
      renderModeSel.addEventListener('change', (e) => {
        this.settings.renderMode = e.target.value === '2.5d' ? '2.5d' : '3d';
        this.saveSettings();
        this.syncSettingsUI();
        this.renderLiveTweakPanel();
        window.SFX.playChakraOrb();
      });
    }
    const cam3dSel = document.getElementById('setting-cam3d-mode');
    if (cam3dSel) {
      cam3dSel.addEventListener('change', (e) => {
        const v = e.target.value;
        this.settings.camera3dMode = ['tps', 'action', 'tactical', 'wide'].includes(v) ? v : 'tps';
        this.settings.tpsDefaultMigrated = true;
        this.saveSettings();
        this.syncRenderModeCanvas();
        window.SFX.playChakraOrb();
      });
    }
    const shakePowSel = document.getElementById('setting-shake-power');
    if (shakePowSel) {
      shakePowSel.addEventListener('change', (e) => {
        const v = Number(e.target.value);
        this.settings.shakePower = Number.isFinite(v) ? v : 1.0;
        this.settings.screenShake = this.settings.shakePower > 0;
        this.saveSettings();
        this.syncSettingsUI();
      });
    }
    const heavyHoldSel = document.getElementById('setting-heavy-hold');
    if (heavyHoldSel) {
      heavyHoldSel.addEventListener('change', (e) => {
        const v = Number(e.target.value);
        this.settings.heavyHoldSec = Number.isFinite(v) ? v : 0.25;
        this.saveSettings();
      });
    }
    const autoLockChk = document.getElementById('setting-auto-lock');
    if (autoLockChk) {
      autoLockChk.addEventListener('change', (e) => {
        this.settings.autoLockOn = e.target.checked;
        this.saveSettings();
        this.renderLiveTweakPanel();
      });
    }
    const assistChk = document.getElementById('setting-attack-assist');
    if (assistChk) {
      assistChk.addEventListener('change', (e) => {
        this.settings.attackAssist = e.target.checked;
        this.saveSettings();
        this.renderLiveTweakPanel();
      });
    }
    const bufferChk = document.getElementById('setting-input-buffer');
    if (bufferChk) {
      bufferChk.addEventListener('change', (e) => {
        this.settings.inputBuffer = e.target.checked;
        this.saveSettings();
        this.renderLiveTweakPanel();
      });
    }
    const perfOverlayChk = document.getElementById('setting-perf-overlay');
    if (perfOverlayChk) {
      perfOverlayChk.addEventListener('change', (e) => {
        this.togglePerfOverlay(e.target.checked);
      });
    }

    // Telemetry, FPS Monitor & Diagnostics Modal Bindings (F3 / F4)
    ['btn-open-telemetry', 'btn-hud-telemetry', 'btn-perf-open-dashboard'].forEach((bid) => {
      const b = document.getElementById(bid);
      if (b) {
        b.addEventListener('click', () => {
          window.SFX.playChakraOrb();
          this.openTelemetryModal('perf');
        });
      }
    });
    const closeTelBtn = document.getElementById('btn-close-telemetry');
    if (closeTelBtn) closeTelBtn.addEventListener('click', () => this.closeTelemetryModal());
    const hidePerfBtn = document.getElementById('btn-perf-hide');
    if (hidePerfBtn) hidePerfBtn.addEventListener('click', () => this.togglePerfOverlay(false));
    const togglePerfModalBtn = document.getElementById('btn-toggle-perf-hud');
    if (togglePerfModalBtn) {
      togglePerfModalBtn.addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.togglePerfOverlay();
      });
    }
    document.querySelectorAll('#telemetry-tabs [data-tel-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.switchTelemetryTab(btn.getAttribute('data-tel-tab'));
        window.SFX.playChakraOrb();
      });
    });
    const addNoteFn = () => {
      const inp = document.getElementById('telemetry-note-input');
      if (!inp || !window.Telemetry) return;
      if (window.Telemetry.addNote(inp.value, this)) {
        inp.value = '';
        window.SFX.playUpgradePick(false);
        window.Telemetry.renderDashboard(this);
        this.showToast('📝', 'NHẬT KÝ TESTER', 'Đã Lưu Ghi Chú Kèm Thông Số Trận!', 'Ghi chú đã được đính kèm Màn chơi, Bộ Trang Bị, DPS & FPS.', 'tip');
      }
    };
    const addNoteBtn = document.getElementById('btn-add-telemetry-note');
    if (addNoteBtn) addNoteBtn.addEventListener('click', addNoteFn);
    const noteInp = document.getElementById('telemetry-note-input');
    if (noteInp) {
      noteInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          addNoteFn();
        }
      });
    }
    const copyReportBtn = document.getElementById('btn-copy-telemetry-report');
    if (copyReportBtn) {
      copyReportBtn.addEventListener('click', async () => {
        if (!window.Telemetry) return;
        const report = window.Telemetry.buildReportMarkdown(this);
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(report);
            window.SFX.playUpgradePick(true);
            this.showToast('📋', 'BÁO CÁO CHẨN ĐOÁN', 'Đã Sao Chép Báo Cáo!', 'Bạn có thể dán báo cáo vào khung chat để phân tích cân bằng & sửa lỗi nhanh.', 'tip');
          } else {
            window.prompt('Sao chép Báo Cáo Chẩn Đoán:', report);
          }
        } catch (err) {
          window.prompt('Sao chép Báo Cáo Chẩn Đoán:', report);
        }
      });
    }
    const dlReportBtn = document.getElementById('btn-download-telemetry');
    if (dlReportBtn) {
      dlReportBtn.addEventListener('click', () => {
        if (!window.Telemetry || typeof Blob === 'undefined' || typeof URL === 'undefined') return;
        const json = JSON.stringify(window.Telemetry.buildReportObject(this), null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shinobi-wuthering-telemetry-${Date.now()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        window.SFX.playUpgradePick(false);
        this.showToast('📥', 'XUẤT FILE TELEMETRY', 'Đã Tải File Báo Cáo (.JSON)!', 'Chứa đầy đủ dữ liệu FPS, cân bằng, nguyên nhân tử trận và ghi chú tester.', 'tip');
      });
    }
    const resetTelBtn = document.getElementById('btn-reset-telemetry');
    if (resetTelBtn) {
      resetTelBtn.addEventListener('click', () => {
        if (!window.Telemetry) return;
        window.Telemetry.resetAll();
        window.Telemetry.renderDashboard(this);
        window.SFX.playChakraOrb();
        this.showToast('🧹', 'THEO DÕI GAME', 'Đã Đặt Lại Dữ Liệu Theo Dõi!', 'Bắt đầu phiên thu thập số liệu sạch mới.', 'tip');
      });
    }

    // Settings Listeners (SFX + BGM + Screen Shake + Damage Text + UX 1.6 Display toggles)
    const volSlider = document.getElementById('setting-volume');
    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        this.settings.sfxVolume = Number(e.target.value);
        this.settings.volume = this.settings.sfxVolume;
        window.SFX.setSfxVolume(this.settings.sfxVolume / 100);
        const lbl = document.getElementById('sfx-vol-val');
        if (lbl) lbl.textContent = `${this.settings.sfxVolume}%`;
        this.saveSettings();
      });
    }
    const bgmSlider = document.getElementById('setting-bgm-volume');
    if (bgmSlider) {
      bgmSlider.addEventListener('input', (e) => {
        this.settings.bgmVolume = Number(e.target.value);
        window.SFX.setBgmVolume(this.settings.bgmVolume / 100);
        const lbl = document.getElementById('bgm-vol-val');
        if (lbl) lbl.textContent = `${this.settings.bgmVolume}%`;
        this.saveSettings();
      });
    }
    const shakeChk = document.getElementById('setting-screenshake');
    if (shakeChk) {
      shakeChk.addEventListener('change', (e) => {
        this.settings.screenShake = e.target.checked;
        this.saveSettings();
      });
    }
    const dmgChk = document.getElementById('setting-dmgtext');
    if (dmgChk) {
      dmgChk.addEventListener('change', (e) => {
        this.settings.showDamageText = e.target.checked;
        this.saveSettings();
      });
    }
    const hideJoyChk = document.getElementById('setting-hide-joystick');
    if (hideJoyChk) {
      hideJoyChk.addEventListener('change', (e) => {
        this.settings.hideJoystick = e.target.checked;
        document.body.classList.toggle('hide-joystick', !!this.settings.hideJoystick);
        this.saveSettings();
      });
    }
    const compactHudChk = document.getElementById('setting-compact-hud');
    if (compactHudChk) {
      compactHudChk.addEventListener('change', (e) => {
        this.settings.compactHud = e.target.checked;
        document.body.classList.toggle('compact-hud', !!this.settings.compactHud);
        this.saveSettings();
      });
    }

    // Gamepad connect indicator
    window.addEventListener('gamepadconnected', (e) => {
      const gpBadge = document.getElementById('gamepad-status-badge');
      if (gpBadge) gpBadge.textContent = `🎮 Đã kết nối Tay Cầm: ${e.gamepad.id.slice(0, 24)}`;
    });

    // Update 1.0 Release Gift Button (+300 Crystals)
    const giftBtn = document.getElementById('btn-claim-v1-gift');
    if (giftBtn) {
      giftBtn.addEventListener('click', () => {
        if (this.metaSave.v1GiftClaimed) return;
        this.metaSave.v1GiftClaimed = true;
        this.metaSave.crystals += 300;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🎁', 'UPDATE 1.0 OFFICIAL RELEASE', 'Quà Mừng Phiên Bản 1.0', 'Đã nhận +300 💎 Tinh Thể Dư Âm! Hãy mở khóa Vũ Khí & Echo mới.');
        this.renderWorkshop();
      });
    }

    // Update 1.1 Release Gift Button (+350 Crystals)
    const giftV11Btn = document.getElementById('btn-claim-v11-gift');
    if (giftV11Btn) {
      giftV11Btn.addEventListener('click', () => {
        if (this.metaSave.v11GiftClaimed) return;
        this.metaSave.v11GiftClaimed = true;
        this.metaSave.crystals += 350;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🌙', 'UPDATE 1.1: THỨC TỈNH HƯ KHÔNG', 'Quà Mừng Update 1.1', 'Đã nhận +350 💎 Tinh Thể Dư Âm! Khám phá Hoshino Yami & Chương V ngay.');
        this.renderWorkshop();
      });
    }

    // Update 1.2 Release Gift Button (+400 Crystals)
    const giftV12Btn = document.getElementById('btn-claim-v12-gift');
    if (giftV12Btn) {
      giftV12Btn.disabled = !!this.metaSave.v12GiftClaimed;
      giftV12Btn.addEventListener('click', () => {
        if (this.metaSave.v12GiftClaimed) return;
        this.metaSave.v12GiftClaimed = true;
        this.metaSave.crystals += 400;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('⚡', 'UPDATE 1.2: TACTICAL OVERDRIVE', 'Quà Mừng Update 1.2', 'Đã nhận +400 💎 Tinh Thể Dư Âm! Thử sức Đột Kích Boss Hologram I-V ngay.');
        this.renderWorkshop();
      });
    }

    // Update 1.3 Release Gift Button (+450 Crystals)
    const giftV13Btn = document.getElementById('btn-claim-v13-gift');
    if (giftV13Btn) {
      giftV13Btn.addEventListener('click', () => {
        if (this.metaSave.v13GiftClaimed) return;
        this.metaSave.v13GiftClaimed = true;
        this.metaSave.crystals += 450;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🎼', 'UPDATE 1.3: RESONANCE SYMPHONY', 'Quà Mừng Update 1.3', 'Đã nhận +450 💎 Tinh Thể Dư Âm! Khám phá Forte Độc Quyền & Đội 3 Người ngay.');
        this.renderWorkshop();
      });
    }

    // Update 1.4 Release Gift Button (+500 Crystals)
    const giftV14Btn = document.getElementById('btn-claim-v14-gift');
    if (giftV14Btn) {
      giftV14Btn.addEventListener('click', () => {
        if (this.metaSave.v14GiftClaimed) return;
        this.metaSave.v14GiftClaimed = true;
        this.metaSave.crystals += 500;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🌑', 'UPDATE 1.4: SHATTERED HORIZON', 'Quà Update 1.4', 'Đã nhận +500 💎 Tinh Thể Dư Âm! Chiêu mộ Aoi Raika & chinh phục Chương VI ngay.');
        this.renderWorkshop();
      });
    }

    // Update 1.5 Release Gift Button (+600 Crystals)
    const giftV15Btn = document.getElementById('btn-claim-v15-gift');
    if (giftV15Btn) {
      giftV15Btn.addEventListener('click', () => {
        if (this.metaSave.v15GiftClaimed) return;
        this.metaSave.v15GiftClaimed = true;
        this.metaSave.crystals += 600;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('⚔️', 'UPDATE 1.5: CRIMSON EXTRACTION', 'Quà Update 1.5', 'Đã nhận +600 💎 Tinh Thể Dư Âm! Chiêu mộ Kurogane Akane & chinh phục Huyết Ngục ngay.');
        this.renderWorkshop();
      });
    }

    // Update 1.6 Release Gift Button (+700 Crystals) & Claim-All Smart Button
    const giftV16Btn = document.getElementById('btn-claim-v16-gift');
    if (giftV16Btn) {
      giftV16Btn.addEventListener('click', () => {
        if (this.metaSave.v16GiftClaimed) return;
        this.metaSave.v16GiftClaimed = true;
        this.metaSave.crystals += 700;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('✨', 'UPDATE 1.6: AETHER INTERFACE', 'Quà Update 1.6', 'Đã nhận +700 💎 Tinh Thể Dư Âm! Trải nghiệm giao diện Aether UI 1.6 ngay.');
        this.renderWorkshop();
      });
    }
    const giftV17Btn = document.getElementById('btn-claim-v17-gift');
    if (giftV17Btn) {
      giftV17Btn.addEventListener('click', () => {
        if (this.metaSave.v17GiftClaimed) return;
        this.metaSave.v17GiftClaimed = true;
        this.metaSave.crystals += 800;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🏆', 'UPDATE 1.7: PINNACLE RANK & BLACK OPS', 'Quà Update 1.7', 'Đã nhận +800 💎 Tinh Thể Dư Âm! Leo Rank Đỉnh Cao Delta & khám phá Kho Đồ Stash ngay.');
        this.renderWorkshop();
      });
    }
    const giftV18Btn = document.getElementById('btn-claim-v18-gift');
    if (giftV18Btn) {
      giftV18Btn.addEventListener('click', () => {
        if (this.metaSave.v18GiftClaimed) return;
        this.metaSave.v18GiftClaimed = true;
        this.metaSave.crystals += 900;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🎖️', 'UPDATE 1.8: TACTICAL COMMAND & LOADOUTS', 'Quà Update 1.8', 'Đã nhận +900 💎 Tinh Thể Dư Âm! Mở khóa ngay 5 Bộ Trang Bị Chiến Đấu mới.');
        this.renderWorkshop();
      });
    }
    const giftV19Btn = document.getElementById('btn-claim-v19-gift');
    if (giftV19Btn) {
      giftV19Btn.addEventListener('click', () => {
        if (this.metaSave.v19GiftClaimed) return;
        this.metaSave.v19GiftClaimed = true;
        this.metaSave.crystals += 1000;
        this.saveMetaProgression();
        window.SFX.playUpgradePick(true);
        this.showToast('🌐', 'UPDATE 1.9: TRUE 3D REALM', 'Quà Mừng Nâng Cấp 3D!', 'Đã nhận +1000 💎 Tinh Thể Dư Âm! Trải nghiệm thế giới 3D WebGL & Camera 3D ngay.');
        this.renderWorkshop();
      });
    }
    const claimAllBtn = document.getElementById('btn-claim-all-gifts');
    if (claimAllBtn) {
      claimAllBtn.addEventListener('click', () => {
        this.claimAllUnclaimedGifts();
      });
    }

    // Export / Import Save Data (Backup JSON Base64)
    const exportBtn = document.getElementById('btn-export-save');
    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        try {
          const payload = JSON.stringify({ metaSave: this.metaSave, bestRecords: this.bestRecords });
          const encoded = btoa(unescape(encodeURIComponent(payload)));
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(encoded);
            this.showToast('📤', 'SAO LƯU DỮ LIỆU', 'Đã Sao Chép Mã Save!', 'Hãy cất giữ mã save trong bộ nhớ đệm để khôi phục bất kỳ lúc nào.', 'tip');
          } else {
            window.prompt('Sao chép mã Save của bạn:', encoded);
          }
        } catch (err) {
          this.showToast('⚠️', 'LỖI SAO LƯU', 'Không thể xuất dữ liệu', String(err), 'tip');
        }
      });
    }
    const importBtn = document.getElementById('btn-import-save');
    if (importBtn) {
      importBtn.addEventListener('click', () => {
        const raw = window.prompt('Dán mã Save đã sao lưu vào đây:');
        if (!raw || !raw.trim()) return;
        try {
          const decoded = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
          if (!decoded || !decoded.metaSave || typeof decoded.metaSave.crystals !== 'number') {
            throw new Error('Mã Save không hợp lệ.');
          }
          const m = decoded.metaSave;
          this.metaSave = {
            crystals: Math.max(0, Math.round(m.crystals)),
            talents: { hp: 0, atk: 0, forte: 0, crit: 0, ...(m.talents || {}) },
            unlockedEchoes: Array.isArray(m.unlockedEchoes) ? m.unlockedEchoes : ['echo_samurai'],
            equippedEcho: m.equippedEcho || 'echo_samurai',
            unlockedWeapons: Array.isArray(m.unlockedWeapons) ? m.unlockedWeapons : ['wpn_katana_default'],
            equippedWeapon: m.equippedWeapon !== undefined ? m.equippedWeapon : 'none',
            unlockedGearSets: Array.isArray(m.unlockedGearSets) && m.unlockedGearSets.length ? m.unlockedGearSets : ['set_ronin'],
            equippedGearSet: m.equippedGearSet || 'set_ronin',
            activeStance: m.activeStance || 'balanced',
            activePresetIdx: Math.max(0, Math.min(2, Number(m.activePresetIdx) || 0)),
            loadoutPresets: Array.isArray(m.loadoutPresets) ? m.loadoutPresets.slice(0, 3) : [null, null, null],
            v1GiftClaimed: !!m.v1GiftClaimed,
            v11GiftClaimed: !!m.v11GiftClaimed,
            v12GiftClaimed: !!m.v12GiftClaimed,
            v13GiftClaimed: !!m.v13GiftClaimed,
            v14GiftClaimed: !!m.v14GiftClaimed,
            v15GiftClaimed: !!m.v15GiftClaimed,
            v16GiftClaimed: !!m.v16GiftClaimed,
            v17GiftClaimed: !!m.v17GiftClaimed,
            v18GiftClaimed: !!m.v18GiftClaimed,
            v19GiftClaimed: !!m.v19GiftClaimed,
            rankPoints: Math.max(0, Math.round(Number(m.rankPoints) || 0)),
            peakRankPoints: Math.max(0, Math.round(Number(m.peakRankPoints) || 0)),
            exfilStreak: Math.max(0, Math.round(Number(m.exfilStreak) || 0)),
            rankedEnabled: m.rankedEnabled !== undefined ? !!m.rankedEnabled : true,
            claimedRankRewards: Array.isArray(m.claimedRankRewards) ? m.claimedRankRewards : [],
            opsStash: Array.isArray(m.opsStash) ? m.opsStash.slice(0, 60) : [],
            careerStats: {
              totalRuns: 0, victories: 0, totalKills: 0, totalDamage: 0,
              totalParries: 0, totalReactions: 0, totalCrystals: 0, bestDps: 0,
              ...(m.careerStats || {})
            },
            matchHistory: Array.isArray(m.matchHistory) ? m.matchHistory.slice(0, 10) : [],
            blackSite: { safeBox: 0, lootScanner: 0, exfilBeacon: 0, medBay: 0, ...(m.blackSite || {}) },
            redRelicsCollected: (m.redRelicsCollected && typeof m.redRelicsCollected === 'object') ? m.redRelicsCollected : {},
            opsStats: { raids: 0, exfils: 0, totalLootValue: 0, deepestSector: 0, ...(m.opsStats || {}) },
            campaignUnlockedChapter: Math.max(1, Math.min(7, Number(m.campaignUnlockedChapter) || Number(m.opsStats && m.opsStats.deepestSector) || 1)),
            campaignClearedChapters: Array.isArray(m.campaignClearedChapters) ? m.campaignClearedChapters.filter(n => n >= 1 && n <= 7) : [],
            hologramRecords: (m.hologramRecords && typeof m.hologramRecords === 'object') ? m.hologramRecords : {},
            achievements: Array.isArray(m.achievements) ? m.achievements : [],
            tutorialDone: !!m.tutorialDone
          };
          if (decoded.bestRecords && typeof decoded.bestRecords === 'object') {
            this.bestRecords.maxCombo = Number(decoded.bestRecords.maxCombo) || 0;
            this.bestRecords.maxFloor = Number(decoded.bestRecords.maxFloor) || 0;
            try { localStorage.setItem('shinobi_wuwa_best', JSON.stringify(this.bestRecords)); } catch (e) {}
            this.renderBestRecordBadge();
          }
          this.saveMetaProgression();
          this.renderWorkshop();
          window.SFX.playUpgradePick(true);
          this.showToast('📥', 'KHÔI PHỤC THÀNH CÔNG', 'Đã Nạp Dữ Liệu Save!', `Số dư hiện tại: 💎 ${this.metaSave.crystals}`);
        } catch (err) {
          this.showToast('❌', 'KHÔI PHỤC THẤT BẠI', 'Mã Save không hợp lệ', 'Vui lòng kiểm tra lại chuỗi mã Save vừa dán.', 'tip');
        }
      });
    }

    // Sandbox Dojo 1.1 Toolbar Actions
    const dojoParry = document.getElementById('btn-dojo-parry');
    if (dojoParry) {
      dojoParry.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running) return;
        this.spawnMob('elite_samurai', 1.0, 0);
        const m = this.enemies[this.enemies.length - 1];
        if (m) {
          m.x = Math.max(80, Math.min(this.arenaWidth - 80, this.player.x + this.player.dir * 220));
          m.y = this.player.y;
          m.parryMaxDuration = 1.4;
          m.parryWindowTimer = 1.4;
          m.aiParryStrikePending = true;
          m.state = 'attack';
          m.stateTimer = 1.4;
          window.SFX.playChakraOrb();
          window.VFX.spawnDamageText(m.x, m.y, 90, '⭕ TẬP ĐÀN ĐAO: ĐÁNH NGAY!', 'crit');
        }
      });
    }
    const dojoBoss = document.getElementById('btn-dojo-boss');
    if (dojoBoss) {
      dojoBoss.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running) return;
        const bossList = ['zabuza_boss', 'orochi_boss', 'pain_boss', 'madara_boss', 'astral_empress', 'eclipse_overlord', 'crimson_valkyrie'];
        const bType = bossList[Math.floor(Math.random() * bossList.length)];
        this.spawnBoss(bType, 0.85);
        const boss = this.enemies[0];
        if (boss) boss.bossSkillTimer = 1.0;
      });
    }
    const dojoEclipse = document.getElementById('btn-dojo-eclipse');
    if (dojoEclipse) {
      dojoEclipse.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running) return;
        this.bgTheme = 'eclipse';
        this.spawnBoss('eclipse_overlord', 0.9);
        const boss = this.enemies[0];
        if (boss) boss.bossSkillTimer = 1.0;
      });
    }
    const dojoValkyrie = document.getElementById('btn-dojo-valkyrie');
    if (dojoValkyrie) {
      dojoValkyrie.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running) return;
        this.bgTheme = 'crimson_citadel';
        this.spawnBoss('crimson_valkyrie', 0.9);
        const boss = this.enemies[0];
        if (boss) boss.bossSkillTimer = 1.0;
      });
    }
    const dojoGlitch = document.getElementById('btn-dojo-glitch');
    if (dojoGlitch) {
      dojoGlitch.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running || !this.player) return;
        const glitches = window.GAME_DATA.upgrades.filter(u => u.rarity === 'glitch');
        const unowned = glitches.filter(g => !this.player.collectedUpgrades.some(c => c.id === g.id));
        const pool = unowned.length > 0 ? unowned : glitches;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) {
          this.selectUpgradeCard(pick, true);
          this.showToast(pick.icon, 'DOJO GLITCH 1.1', pick.name, pick.desc);
        }
      });
    }
    const dojoShrine = document.getElementById('btn-dojo-shrine');
    if (dojoShrine) {
      dojoShrine.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running) return;
        this.spawnGlitchShrine(true);
      });
    }
    const dojoFull = document.getElementById('btn-dojo-full');
    const dojoWeapon = document.getElementById('btn-dojo-weapon');
    if (dojoWeapon) {
      dojoWeapon.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running || !this.player) return;
        const dropX = Math.max(90, Math.min(this.arenaWidth - 90, this.player.x + this.player.dir * 135));
        this.spawnFieldWeapon(dropX, this.player.y);
      });
    }
    const hudWeaponPill = document.getElementById('hud-weapon-pill');
    if (hudWeaponPill) {
      hudWeaponPill.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.running) this.openBuildModal('live');
      });
    }
    const hudEchoPill = document.getElementById('hud-echo-pill');
    if (hudEchoPill) {
      hudEchoPill.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.running) this.openBuildModal('live');
      });
    }
    if (dojoFull) {
      dojoFull.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running || !this.player) return;
        this.player.hp = this.player.maxHp;
        this.player.chakraOrbs = 4;
        this.player.cooldowns.skill1 = 0;
        this.player.cooldowns.skill2 = 0;
        this.player.addForteAndConcerto(100, 100);
        window.SFX.playUpgradePick(false);
        window.VFX.spawnDamageText(this.player.x, this.player.y, 75, '⚡ ĐẦY 100% FORTE, CỘNG HƯỞNG & NĂNG LƯỢNG!', 'glitch');
      });
    }
    const dojoClear = document.getElementById('btn-dojo-clear');
    if (dojoClear) {
      dojoClear.addEventListener('click', () => {
        if (this.mode !== 'training' || !this.running) return;
        this.enemies = [];
        this.projectiles = [];
        this.lockedTarget = null;
        this.activeTargetEnemy = null;
      });
    }

    // Auto-Pause when window loses focus mid-combat
    window.addEventListener('blur', () => {
      if (!this.running || this.paused || !this.player || this.player.dead) return;
      const upHidden = document.getElementById('upgrade-modal').classList.contains('hidden');
      const bdHidden = document.getElementById('build-modal').classList.contains('hidden');
      const rsHidden = document.getElementById('result-modal').classList.contains('hidden');
      const wsHidden = document.getElementById('workshop-modal').classList.contains('hidden');
      if (upHidden && bdHidden && rsHidden && wsHidden) {
        this.openBuildModal();
      }
    });

    this.loadBestRecords();
  }

  loadBestRecords() {
    try {
      const saved = JSON.parse(localStorage.getItem('shinobi_wuwa_best') || '{}');
      this.bestRecords.maxCombo = saved.maxCombo || 0;
      this.bestRecords.maxFloor = saved.maxFloor || 0;
    } catch (e) {
      this.bestRecords = { maxCombo: 0, maxFloor: 0 };
    }
    try {
      const meta = JSON.parse(localStorage.getItem('shinobi_wuwa_meta_v2') || 'null');
      if (meta && typeof meta.crystals === 'number') {
        this.metaSave = {
          crystals: meta.crystals,
          talents: { hp: 0, atk: 0, forte: 0, crit: 0, ...(meta.talents || {}) },
          unlockedEchoes: Array.isArray(meta.unlockedEchoes) ? meta.unlockedEchoes : ['echo_samurai'],
          equippedEcho: meta.equippedEcho || 'echo_samurai',
          unlockedWeapons: Array.isArray(meta.unlockedWeapons) ? meta.unlockedWeapons : ['wpn_katana_default'],
          weaponLevels: (meta.weaponLevels && typeof meta.weaponLevels === 'object') ? { ...meta.weaponLevels } : {},
          equippedWeapon: meta.equippedWeapon !== undefined ? meta.equippedWeapon : 'none',
          unlockedGearSets: Array.isArray(meta.unlockedGearSets) && meta.unlockedGearSets.length ? meta.unlockedGearSets : ['set_ronin'],
          equippedGearSet: meta.equippedGearSet || 'set_ronin',
          activeStance: meta.activeStance || 'balanced',
          activePresetIdx: Math.max(0, Math.min(2, Number(meta.activePresetIdx) || 0)),
          loadoutPresets: Array.isArray(meta.loadoutPresets) ? meta.loadoutPresets.slice(0, 3) : [null, null, null],
          v1GiftClaimed: !!meta.v1GiftClaimed,
          v11GiftClaimed: !!meta.v11GiftClaimed,
          v12GiftClaimed: !!meta.v12GiftClaimed,
          v13GiftClaimed: !!meta.v13GiftClaimed,
          v14GiftClaimed: !!meta.v14GiftClaimed,
          v15GiftClaimed: !!meta.v15GiftClaimed,
          v16GiftClaimed: !!meta.v16GiftClaimed,
          v17GiftClaimed: !!meta.v17GiftClaimed,
          v18GiftClaimed: !!meta.v18GiftClaimed,
          v19GiftClaimed: !!meta.v19GiftClaimed,
          rankPoints: Math.max(0, Math.round(Number(meta.rankPoints) || 0)),
          peakRankPoints: Math.max(0, Math.round(Number(meta.peakRankPoints) || 0)),
          exfilStreak: Math.max(0, Math.round(Number(meta.exfilStreak) || 0)),
          rankedEnabled: meta.rankedEnabled !== undefined ? !!meta.rankedEnabled : true,
          claimedRankRewards: Array.isArray(meta.claimedRankRewards) ? meta.claimedRankRewards : [],
          opsStash: Array.isArray(meta.opsStash) ? meta.opsStash.slice(0, 60) : [],
          careerStats: {
            totalRuns: 0, victories: 0, totalKills: 0, totalDamage: 0,
            totalParries: 0, totalReactions: 0, totalCrystals: 0, bestDps: 0,
            ...(meta.careerStats || {})
          },
          matchHistory: Array.isArray(meta.matchHistory) ? meta.matchHistory.slice(0, 10) : [],
          blackSite: { safeBox: 0, lootScanner: 0, exfilBeacon: 0, medBay: 0, ...(meta.blackSite || {}) },
          redRelicsCollected: (meta.redRelicsCollected && typeof meta.redRelicsCollected === 'object') ? meta.redRelicsCollected : {},
          opsStats: { raids: 0, exfils: 0, totalLootValue: 0, deepestSector: 0, ...(meta.opsStats || {}) },
          campaignUnlockedChapter: Math.max(1, Math.min(7, Number(meta.campaignUnlockedChapter) || Number(meta.opsStats && meta.opsStats.deepestSector) || 1)),
          campaignClearedChapters: Array.isArray(meta.campaignClearedChapters) ? meta.campaignClearedChapters.filter(n => n >= 1 && n <= 7) : [],
          hologramRecords: (meta.hologramRecords && typeof meta.hologramRecords === 'object') ? meta.hologramRecords : {},
          achievements: Array.isArray(meta.achievements) ? meta.achievements : [],
          tutorialDone: !!meta.tutorialDone
        };
      }
    } catch (e) {}
    this.loadSettings();
    this.ensureDefaultPresets();
    this.equippedEcho = this.metaSave.equippedEcho;
    this.equippedWeapon = this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
    this.equippedGearSet = this.metaSave.equippedGearSet || 'set_ronin';
    this.activeStance = this.metaSave.activeStance || 'balanced';
    this.selectedCampaignChapter = this.getUnlockedCampaignChapter();
    this.renderBestRecordBadge();
    this.syncCrystalDisplays();
    this.syncResumeButton();
    this.renderStartLoadoutSummary();
    this.selectGameMode(this.mode || 'campaign');
    this.renderCharSelectGrid();
  }

  loadSettings() {
    const defaultKb = {
      skill1: 'KeyQ',
      skill2: 'KeyE',
      ult: 'KeyR',
      dodge: 'ShiftLeft',
      shrine: 'KeyG',
      lockon: 'KeyX',
      medkit: 'KeyH'
    };
    try {
      const s = JSON.parse(localStorage.getItem('shinobi_wuwa_settings_v1') || 'null');
      if (s && typeof s === 'object') {
        const rawKb = (s.keybinds && typeof s.keybinds === 'object') ? { ...s.keybinds } : {};
        // Auto-migrate legacy pre-weapon-skills saves where skill1 was KeyE and skill2 didn't exist
        if (!rawKb.skill2 && rawKb.skill1 === 'KeyE') {
          rawKb.skill1 = 'KeyQ';
          rawKb.skill2 = 'KeyE';
        }
        this.settings = {
          volume: typeof s.volume === 'number' ? s.volume : 80,
          sfxVolume: typeof s.sfxVolume === 'number' ? s.sfxVolume : (typeof s.volume === 'number' ? s.volume : 80),
          bgmVolume: typeof s.bgmVolume === 'number' ? s.bgmVolume : 70,
          screenShake: s.screenShake !== undefined ? !!s.screenShake : true,
          shakePower: typeof s.shakePower === 'number' ? s.shakePower : (s.screenShake === false ? 0 : 1.0),
          hudScale: ['sm', 'md', 'lg'].includes(s.hudScale) ? s.hudScale : 'md',
          graphicsQuality: s.graphicsQuality === 'balanced' ? 'balanced' : 'ultra',
          renderMode: s.renderMode === '2.5d' ? '2.5d' : '3d',
          camera3dMode: (!s.tpsDefaultMigrated)
            ? 'tps'
            : (['tps', 'action', 'tactical', 'wide'].includes(s.camera3dMode) ? s.camera3dMode : 'tps'),
          tpsDefaultMigrated: true,
          heavyHoldSec: typeof s.heavyHoldSec === 'number' ? s.heavyHoldSec : 0.25,
          autoLockOn: s.autoLockOn !== undefined ? !!s.autoLockOn : true,
          attackAssist: s.attackAssist !== undefined ? !!s.attackAssist : true,
          inputBuffer: s.inputBuffer !== undefined ? !!s.inputBuffer : true,
          showDamageText: s.showDamageText !== undefined ? !!s.showDamageText : true,
          hideJoystick: !!s.hideJoystick,
          compactHud: !!s.compactHud,
          showPerfOverlay: !!s.showPerfOverlay,
          keybinds: { ...defaultKb, ...rawKb }
        };
      }
    } catch (e) {}
    window.SFX.setSfxVolume(this.settings.sfxVolume / 100);
    window.SFX.setBgmVolume(this.settings.bgmVolume / 100);
    this.syncSettingsUI();
    this.updateKeybindBadges();
  }

  saveSettings() {
    try {
      localStorage.setItem('shinobi_wuwa_settings_v1', JSON.stringify(this.settings));
    } catch (e) {}
  }

  syncSettingsUI() {
    const volSlider = document.getElementById('setting-volume');
    if (volSlider) volSlider.value = this.settings.sfxVolume;
    const sfxLbl = document.getElementById('sfx-vol-val');
    if (sfxLbl) sfxLbl.textContent = `${this.settings.sfxVolume}%`;
    const bgmSlider = document.getElementById('setting-bgm-volume');
    if (bgmSlider) bgmSlider.value = this.settings.bgmVolume;
    const bgmLbl = document.getElementById('bgm-vol-val');
    if (bgmLbl) bgmLbl.textContent = `${this.settings.bgmVolume}%`;
    const shakeChk = document.getElementById('setting-screenshake');
    if (shakeChk) shakeChk.checked = !!this.settings.screenShake;
    const shakePowSel = document.getElementById('setting-shake-power');
    if (shakePowSel) shakePowSel.value = String(this.settings.screenShake ? (this.settings.shakePower ?? 1) : 0);
    const hudScaleSel = document.getElementById('setting-hud-scale');
    if (hudScaleSel) hudScaleSel.value = this.settings.hudScale || 'md';
    const gfxQualSel = document.getElementById('setting-gfx-quality');
    if (gfxQualSel) gfxQualSel.value = this.settings.graphicsQuality || 'ultra';
    const renderModeSel = document.getElementById('setting-render-mode');
    if (renderModeSel) renderModeSel.value = this.settings.renderMode || '3d';
    const cam3dSel = document.getElementById('setting-cam3d-mode');
    if (cam3dSel) cam3dSel.value = this.settings.camera3dMode || 'tps';
    this.syncRenderModeCanvas();
    const heavyHoldSel = document.getElementById('setting-heavy-hold');
    if (heavyHoldSel) heavyHoldSel.value = String(this.settings.heavyHoldSec || 0.25);
    const dmgChk = document.getElementById('setting-dmgtext');
    if (dmgChk) dmgChk.checked = !!this.settings.showDamageText;
    const hideJoyChk = document.getElementById('setting-hide-joystick');
    if (hideJoyChk) hideJoyChk.checked = !!this.settings.hideJoystick;
    const compactChk = document.getElementById('setting-compact-hud');
    if (compactChk) compactChk.checked = !!this.settings.compactHud;
    const autoLockChk = document.getElementById('setting-auto-lock');
    if (autoLockChk) autoLockChk.checked = this.settings.autoLockOn !== false;
    const assistChk = document.getElementById('setting-attack-assist');
    if (assistChk) assistChk.checked = this.settings.attackAssist !== false;
    const bufferChk = document.getElementById('setting-input-buffer');
    if (bufferChk) bufferChk.checked = this.settings.inputBuffer !== false;
    const perfChk = document.getElementById('setting-perf-overlay');
    if (perfChk) perfChk.checked = !!this.settings.showPerfOverlay;
    if (window.Telemetry) {
      window.Telemetry.toggleOverlay(!!this.settings.showPerfOverlay, this);
    }
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      document.body.classList.toggle('hide-joystick', !!this.settings.hideJoystick);
      document.body.classList.toggle('compact-hud', !!this.settings.compactHud);
      document.body.classList.toggle('hud-scale-sm', this.settings.hudScale === 'sm');
      document.body.classList.toggle('hud-scale-lg', this.settings.hudScale === 'lg');
    }
    this.renderKeybindsUI();
  }

  formatKeyCode(code) {
    if (!code) return '?';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
    return code;
  }

  renderKeybindsUI() {
    const grid = document.getElementById('keybinds-grid');
    if (!grid) return;
    const labels = [
      ['skill1', '⚡ Kỹ Năng 1 (Nhân Vật)'],
      ['skill2', '🗡️ Kỹ Năng 2 (Vũ Khí)'],
      ['ult', '🐉 Kỹ Năng 3 / Tuyệt Kỹ Vũ Khí'],
      ['dodge', '💨 Lướt Né / Thế Thân'],
      ['shrine', '🌀/📦 Tương Tác (Hòm / Rút Quân / Cổng)'],
      ['lockon', '🎯 Khóa Mục Tiêu'],
      ['medkit', '💉 Tiêm Cấp Tốc']
    ];
    const kb = this.settings.keybinds || {};
    grid.innerHTML = '';
    labels.forEach(([act, label]) => {
      const row = document.createElement('div');
      row.className = 'keybind-item';
      const isListening = this.rebindingAction === act;
      row.innerHTML = `
        <span>${label}</span>
        <button class="keybind-btn ${isListening ? 'listening' : ''}">${isListening ? 'Nhấn phím...' : this.formatKeyCode(kb[act])}</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        this.rebindingAction = isListening ? null : act;
        this.renderKeybindsUI();
      });
      grid.appendChild(row);
    });
  }

  updateKeybindBadges() {
    const kb = this.settings.keybinds || {};
    const b1 = document.querySelector('#btn-skill-1 .key-badge');
    if (b1) b1.textContent = this.formatKeyCode(kb.skill1 || 'KeyQ');
    const b2 = document.querySelector('#btn-skill-2 .key-badge');
    if (b2) b2.textContent = this.formatKeyCode(kb.skill2 || 'KeyE');
    const bu = document.querySelector('#btn-skill-ult .key-badge');
    if (bu) bu.textContent = this.formatKeyCode(kb.ult || 'KeyR');
    const bs = document.querySelector('#btn-skill-sub .key-badge');
    if (bs) bs.textContent = `Chuột Phải / ${this.formatKeyCode(kb.dodge || 'ShiftLeft')}`;
  }

  saveMidRunState() {
    if (!this.running || !this.player || this.player.dead) return;
    if (!this.isCampaignOps() && this.mode !== 'endless') return;
    try {
      const payload = {
        mode: this.isCampaignOps() ? 'campaign' : this.mode,
        squadOrder: [...this.squadOrder],
        activeSlotIdx: this.activeSlotIdx,
        stageIdx: this.stageIdx,
        waveIdx: this.waveIdx,
        opsSector: this.opsSector || 1,
        opsBag: Array.isArray(this.opsBag) ? this.opsBag.slice(0, 40) : [],
        opsMedCharges: this.opsMedCharges || 0,
        activeOpsLoadout: this.activeOpsLoadout ? { ...this.activeOpsLoadout } : null,
        opsLoadoutPaidCost: this.opsLoadoutPaidCost || 0,
        endlessFloor: this.endlessFloor,
        rerollsLeft: this.rerollsLeft,
        maxComboReached: this.maxComboReached,
        totalKills: this.totalKills,
        totalDamageDealt: this.totalDamageDealt,
        runElapsedTime: this.runElapsedTime,
        parryCount: this.parryCount,
        perfectDodgeCount: this.perfectDodgeCount,
        finisherCount: this.finisherCount,
        reactionCount: this.reactionCount,
        forteBurstCount: this.forteBurstCount,
        damageTaken: this.damageTaken,
        introSwapCount: this.introSwapCount,
        charStates: this.player.charStates,
        collectedUpgradeIds: this.player.collectedUpgrades.map(c => c.id)
      };
      localStorage.setItem('shinobi_wuwa_midrun_v1', JSON.stringify(payload));
    } catch (e) {}
    this.syncResumeButton();
  }

  loadMidRunState() {
    try {
      const raw = JSON.parse(localStorage.getItem('shinobi_wuwa_midrun_v1') || 'null');
      if (!raw || (raw.mode !== 'campaign' && raw.mode !== 'operations' && raw.mode !== 'endless')) return null;
      if (raw.mode === 'operations') raw.mode = 'campaign';
      return raw;
    } catch (e) {
      return null;
    }
  }

  clearMidRunSave() {
    try {
      localStorage.removeItem('shinobi_wuwa_midrun_v1');
    } catch (e) {}
    this.syncResumeButton();
  }

  syncResumeButton() {
    const btn = document.getElementById('btn-resume-run');
    if (!btn) return;
    const saved = this.loadMidRunState();
    if (!saved) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');
    const secNum = saved.opsSector || ((saved.stageIdx || 0) + 1);
    const infoText = saved.mode === 'campaign'
      ? `▶️ TIẾP TỤC (Chiến Dịch • Chương ${secNum})`
      : `▶️ TIẾP TỤC (Tháp Tầng ${saved.endlessFloor || 1})`;
    btn.querySelector('span').textContent = infoText;
  }

  resumeSavedRun() {
    const saved = this.loadMidRunState();
    if (!saved) return;
    this.mode = saved.mode === 'operations' ? 'campaign' : saved.mode;
    const allCharIds = Object.keys(window.GAME_DATA.characters);
    this.squadOrder = (Array.isArray(saved.squadOrder) ? saved.squadOrder : [])
      .filter(id => allCharIds.includes(id))
      .slice(0, 1);
    if (saved.activeOpsLoadout && typeof saved.activeOpsLoadout === 'object') {
      this.activeOpsLoadout = { ...saved.activeOpsLoadout };
    }
    this.opsLoadoutPaidCost = saved.opsLoadoutPaidCost || 0;
    this.selectedCampaignChapter = Math.max(1, saved.opsSector || ((saved.stageIdx || 0) + 1));
    this.startNewRun(true);
    this.stageIdx = saved.stageIdx || 0;
    this.waveIdx = saved.waveIdx || 0;
    this.opsSector = Math.max(1, saved.opsSector || ((saved.stageIdx || 0) + 1));
    this.opsBag = Array.isArray(saved.opsBag) ? [...saved.opsBag] : [];
    this.opsMedCharges = saved.opsMedCharges !== undefined ? saved.opsMedCharges : 0;
    this.endlessFloor = saved.endlessFloor || 1;
    this.rerollsLeft = saved.rerollsLeft !== undefined ? saved.rerollsLeft : 3;
    this.maxComboReached = saved.maxComboReached || 0;
    this.totalKills = saved.totalKills || 0;
    this.totalDamageDealt = saved.totalDamageDealt || 0;
    this.runElapsedTime = saved.runElapsedTime || 0;
    this.parryCount = saved.parryCount || 0;
    this.perfectDodgeCount = saved.perfectDodgeCount || 0;
    this.finisherCount = saved.finisherCount || 0;
    this.reactionCount = saved.reactionCount || 0;
    this.forteBurstCount = saved.forteBurstCount || 0;
    this.damageTaken = saved.damageTaken || 0;
    this.introSwapCount = saved.introSwapCount || 0;

    if (Array.isArray(saved.collectedUpgradeIds)) {
      saved.collectedUpgradeIds.forEach((uid) => {
        const card = window.GAME_DATA.upgrades.find(u => u.id === uid);
        if (card) this.selectUpgradeCard(card, true, true);
      });
    }
    if (saved.charStates && typeof saved.charStates === 'object') {
      for (const cid in saved.charStates) {
        if (this.player.charStates[cid]) {
          this.player.charStates[cid] = { ...this.player.charStates[cid], ...saved.charStates[cid] };
        }
      }
      const targetSlot = Math.max(0, Math.min(this.squadOrder.length - 1, saved.activeSlotIdx || 0));
      const targetCid = this.squadOrder[targetSlot] || this.squadOrder[0];
      const targetSt = this.player.charStates[targetCid];
      if (!targetSt || targetSt.hp <= 0) {
        const aliveIdx = this.squadOrder.findIndex(id => this.player.charStates[id] && this.player.charStates[id].hp > 0);
        this.activeSlotIdx = aliveIdx !== -1 ? aliveIdx : 0;
      } else {
        this.activeSlotIdx = targetSlot;
      }
      this.selectedCharId = this.squadOrder[this.activeSlotIdx];
      this.player.morphToCharacter(this.selectedCharId);
    }
    this.updateSkillWheelIcons();
    this.renderSquadSwitcher();
    if (this.isCampaignOps()) this.startOpsSector(true);
    else this.startEndlessFloor(true);
    this.showToast('▶️', 'KHÔI PHỤC LƯỢT CHƠI', 'Đã Tiếp Tục Tiến Trình!', 'Toàn bộ Ấn Chú, Ba Lô và HP nhân vật đã được giữ nguyên.', 'tip');
  }

  saveMetaProgression() {
    try {
      localStorage.setItem('shinobi_wuwa_meta_v2', JSON.stringify(this.metaSave));
    } catch (e) {}
    this.equippedEcho = this.metaSave.equippedEcho;
    this.equippedWeapon = this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
    this.syncCrystalDisplays();
    this.renderStartLoadoutSummary();
  }

  addCrystals(amount) {
    this.metaSave.crystals += amount;
    this.saveMetaProgression();
  }

  // ==================== ACHIEVEMENTS & TOASTS ====================
  unlockAchievement(id) {
    if (!this.metaSave.achievements) this.metaSave.achievements = [];
    if (this.metaSave.achievements.includes(id)) return;
    const ach = window.GAME_DATA.achievements.find(a => a.id === id);
    if (!ach) return;
    this.metaSave.achievements.push(id);
    this.metaSave.crystals += ach.reward;
    this.saveMetaProgression();
    window.SFX.playUpgradePick(false);
    this.showToast(ach.icon, 'THÀNH TỰU MỞ KHÓA', ach.name, `${ach.desc} (+💎 ${ach.reward})`);
  }

  showToast(icon, label, title, desc, type = 'achievement') {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = `toast-item ${type === 'tip' ? 'tip' : ''}`;
    el.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div>
        <div class="toast-label">${label}</div>
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${desc}</div>
      </div>
    `;
    stack.appendChild(el);
    while (stack.children.length > 4) stack.removeChild(stack.firstChild);
    setTimeout(() => el.remove(), type === 'tip' ? 6200 : 4200);
  }

  // First-run onboarding: staggered tip toasts covering the core Wuthering-style loop
  runFirstTimeTutorial() {
    if (this.metaSave.tutorialDone) return;
    const tips = [
      ['🖱️', 'Đánh & Trọng Kích', 'Nhấp Chuột Trái để đánh thường. GIỮ Chuột Trái để tung Trọng Kích phá Độ Bền.'],
      ['⭕', 'Đàn Đao (Parry)', 'Khi kẻ địch hiện VÒNG VÀNG, đánh trúng ngay lúc đó để Đàn Đao và làm choáng chúng.'],
      ['💨', 'Né Hoàn Hảo', 'Bấm Chuột Phải/Shift đúng lúc bị tấn công hoặc khi đứng trong VÒNG ĐỎ của Boss để làm chậm thời gian.'],
      ['👊', 'Tay Không & Vũ Khí', 'Vô trận không trang bị vũ khí sẽ đánh bằng tay (chỉ dùng Đánh Thường + KN1 Q). Trang bị Vũ Khí để mở KN2 (E) & KN3 (R)!']
    ];
    tips.forEach(([icon, title, desc], i) => {
      setTimeout(() => {
        if (this.running) this.showToast(icon, `HƯỚNG DẪN ${i + 1}/${tips.length}`, title, desc, 'tip');
      }, 2200 + i * 4200);
    });
    this.metaSave.tutorialDone = true;
    this.saveMetaProgression();
  }

  syncCrystalDisplays() {
    const c = this.metaSave.crystals;
    const tEl = document.getElementById('title-crystal-count');
    if (tEl) tEl.textContent = `💎 ${c}`;
    const hEl = document.getElementById('hud-crystals');
    if (hEl) hEl.textContent = `💎 ${c}`;
    const wEl = document.getElementById('workshop-crystal-badge');
    if (wEl) wEl.textContent = `💎 ${c} Tinh Thể Dư Âm`;
    const brEl = document.getElementById('bossrush-crystal-badge');
    if (brEl) brEl.textContent = `💎 ${c} Tinh Thể`;
  }

  getHologramTierConfig(tier) {
    const configs = {
      1: { roman: 'I', name: 'Chuẩn', hpMult: 1.0, atkMult: 1.0, reward: 40 },
      2: { roman: 'II', name: 'Tinh Anh', hpMult: 1.5, atkMult: 1.2, reward: 60 },
      3: { roman: 'III', name: 'Tai Ương', hpMult: 2.2, atkMult: 1.45, reward: 90 },
      4: { roman: 'IV', name: 'Tuyệt Vọng', hpMult: 3.1, atkMult: 1.75, reward: 130 },
      5: { roman: 'V', name: 'Cực Hạn', hpMult: 4.3, atkMult: 2.1, reward: 200 }
    };
    return configs[tier] || configs[1];
  }

  openBossRushModal() {
    this.renderBossRush();
    document.getElementById('bossrush-modal').classList.remove('hidden');
  }

  renderBossRush() {
    this.syncCrystalDisplays();
    const tierRow = document.getElementById('hologram-tier-selector');
    const grid = document.getElementById('bossrush-grid');
    if (!tierRow || !grid) return;

    tierRow.innerHTML = '';
    [1, 2, 3, 4, 5].forEach((t) => {
      const cfg = this.getHologramTierConfig(t);
      const btn = document.createElement('button');
      btn.className = `tier-btn ${this.selectedHologramTier === t ? 'active' : ''}`;
      btn.textContent = `Bậc ${cfg.roman} • ${cfg.name} (HP x${cfg.hpMult})`;
      btn.addEventListener('click', () => {
        this.selectedHologramTier = t;
        this.renderBossRush();
      });
      tierRow.appendChild(btn);
    });

    grid.innerHTML = '';
    const tierCfg = this.getHologramTierConfig(this.selectedHologramTier);
    const records = this.metaSave.hologramRecords || {};
    (window.GAME_DATA.hologramBosses || []).forEach((b) => {
      const rec = records[`${b.id}_t${this.selectedHologramTier}`];
      const recText = rec
        ? `⏱️ Kỷ lục: ${rec.bestTime}s • Đã nhận thưởng ✓`
        : `Chưa chinh phục • Thưởng lần đầu: +${tierCfg.reward} 💎`;
      const card = document.createElement('div');
      card.className = 'bossrush-card';
      card.innerHTML = `
        <div class="bossrush-card-left">
          <div class="bossrush-icon">${b.icon}</div>
          <div>
            <h4>${b.name}</h4>
            <p>${b.title} • ATK x${tierCfg.atkMult}</p>
            <div class="bossrush-record">${recText}</div>
          </div>
        </div>
        <button class="primary-cta-btn small">⚔️ KHIÊU CHIẾN</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        document.getElementById('bossrush-modal').classList.add('hidden');
        this.mode = 'bossrush';
        this.hologramBossId = b.id;
        this.hologramTier = this.selectedHologramTier;
        this.startNewRun();
      });
      grid.appendChild(card);
    });
  }

  // ==================== UPDATE 1.4: CHAOS MODIFIERS & MATCH HISTORY ====================
  getActiveChaosCount() {
    return Object.values(this.chaosMods || {}).filter(Boolean).length;
  }

  getChaosRewardMult() {
    if (this.mode === 'training') return 1.0;
    let mult = 1.0;
    if (this.chaosMods.brutal) mult += 0.30;
    if (this.chaosMods.blitz) mult += 0.25;
    if (this.chaosMods.hardcoreHeal) mult += 0.25;
    if (this.chaosMods.glitchSurge) mult += 0.20;
    return mult;
  }

  addCombatCrystals(baseAmount) {
    const ghostMult = 1 + ((this.player && this.player.mods && this.player.mods.crystalBonus) || 0);
    const finalAmt = Math.max(1, Math.round(baseAmount * this.getChaosRewardMult() * ghostMult));
    this.runCrystalsEarned = (this.runCrystalsEarned || 0) + finalAmt;
    this.addCrystals(finalAmt);
    return finalAmt;
  }

  syncChaosUI() {
    document.querySelectorAll('.chaos-chip[data-chaos]').forEach((chip) => {
      const key = chip.getAttribute('data-chaos');
      chip.classList.toggle('active', !!(this.chaosMods && this.chaosMods[key]));
    });
    const multBadge = document.getElementById('chaos-mult-badge');
    if (multBadge) {
      let mult = 1.0;
      if (this.chaosMods.brutal) mult += 0.30;
      if (this.chaosMods.blitz) mult += 0.25;
      if (this.chaosMods.hardcoreHeal) mult += 0.25;
      if (this.chaosMods.glitchSurge) mult += 0.20;
      multBadge.textContent = `Thưởng: x${mult.toFixed(2)} 💎`;
    }
    const toggleBtn = document.getElementById('btn-toggle-chaos');
    if (toggleBtn) {
      const cnt = this.getActiveChaosCount();
      let mult = 1.0;
      if (this.chaosMods.brutal) mult += 0.30;
      if (this.chaosMods.blitz) mult += 0.25;
      if (this.chaosMods.hardcoreHeal) mult += 0.25;
      if (this.chaosMods.glitchSurge) mult += 0.20;
      toggleBtn.textContent = `☠️ Biến Số: ${cnt}/4 • x${mult.toFixed(2)} 💎 ${this.chaosPanelOpen ? '▴' : '▾'}`;
    }
    this.renderPrepOverview();
  }

  syncOpsLoadoutUI() {
    const bar = document.getElementById('ops-loadout-bar');
    if (bar) {
      bar.classList.toggle('hidden', !this.isCampaignOps());
    }
    document.querySelectorAll('.loadout-chip[data-loadout]').forEach((chip) => {
      const key = chip.getAttribute('data-loadout');
      chip.classList.toggle('active', !!(this.opsLoadout && this.opsLoadout[key]));
    });
    const costEl = document.getElementById('ops-loadout-cost-badge');
    if (costEl) {
      const items = (window.GAME_DATA && window.GAME_DATA.opsLoadoutItems) || [];
      const total = items.reduce((s, it) => s + (this.opsLoadout && this.opsLoadout[it.id] ? it.cost : 0), 0);
      costEl.textContent = `Phí Tiếp Tế: 💎 ${total}`;
    }
    this.renderPrepOverview();
  }

  openHistoryModal() {
    this.renderHistoryModal();
    document.getElementById('history-modal').classList.remove('hidden');
  }

  renderHistoryModal() {
    const cs = this.metaSave.careerStats || {};
    const careerGrid = document.getElementById('history-career-grid');
    if (careerGrid) {
      const runs = cs.totalRuns || 0;
      const wins = cs.victories || 0;
      const winRate = runs > 0 ? Math.round((wins / runs) * 100) : 0;
      careerGrid.innerHTML = `
        <div class="history-stat-box"><span class="history-stat-label">Tổng Lượt / Thắng</span><span class="history-stat-val">${wins}/${runs} (${winRate}%)</span></div>
        <div class="history-stat-box"><span class="history-stat-label">DPS Kỷ Lục</span><span class="history-stat-val">${(cs.bestDps || 0).toLocaleString()}</span></div>
        <div class="history-stat-box"><span class="history-stat-label">Kẻ Địch Đã Hạ</span><span class="history-stat-val">${(cs.totalKills || 0).toLocaleString()}</span></div>
        <div class="history-stat-box"><span class="history-stat-label">Đàn Đao / Phản Ứng</span><span class="history-stat-val">${cs.totalParries || 0} / ${cs.totalReactions || 0}</span></div>
      `;
    }
    const listEl = document.getElementById('history-run-list');
    if (listEl) {
      const entries = this.metaSave.matchHistory || [];
      if (entries.length === 0) {
        listEl.innerHTML = '<div class="synergy-detail-item">Chưa có trận đấu nào được ghi nhận. Hãy xuất chiến để lưu chiến tích!</div>';
        return;
      }
      const modeNames = {
        campaign: '🏯 Chiến Dịch',
        operations: '🚁 Chiến Dịch Rút Quân',
        duel: '⚔️ Quyết Đấu',
        endless: '🌀 Tháp Nghịch Cảnh',
        bossrush: '💀 Hologram'
      };
      listEl.innerHTML = entries.map((r) => `
        <div class="history-row ${r.victory ? 'win' : 'loss'}">
          <div style="display:flex; align-items:center; gap:10px;">
            <div class="history-rank-pill">${r.rank || 'A'}</div>
            <div>
              <div style="font-weight:900; color:#f8fafc;">${modeNames[r.mode] || r.mode} • ${r.victory ? 'CHIẾN THẮNG' : 'THẤT BẠI'}${r.chaosCount > 0 ? ` • ☠️ ${r.chaosCount} Biến Số` : ''}</div>
              <div style="color:#94a3b8; font-size:11px;">Đội: ${r.squadLabel || '---'} • ${(r.dps || 0).toLocaleString()} DPS • ${r.kills || 0} hạ gục • ${r.date || ''}</div>
            </div>
          </div>
          <div style="text-align:right; font-weight:900; color:#fde047;">
            <div>+${r.crystals || 0} 💎</div>
            ${typeof r.rpDelta === 'number' ? `<div style="font-size:11px; color:${r.rpDelta >= 0 ? '#34d399' : '#fda4af'};">${r.rpDelta >= 0 ? '+' : ''}${r.rpDelta} RP</div>` : ''}
          </div>
        </div>
      `).join('');
    }
  }

  // ==================== UPDATE 1.6 / 1.7: AETHER INTERFACE, RANK LADDER & BLACK SITE STASH ====================
  getUnclaimedGiftsInfo() {
    const giftDefs = [
      { key: 'v1GiftClaimed', amount: 300 },
      { key: 'v11GiftClaimed', amount: 350 },
      { key: 'v12GiftClaimed', amount: 400 },
      { key: 'v13GiftClaimed', amount: 450 },
      { key: 'v14GiftClaimed', amount: 500 },
      { key: 'v15GiftClaimed', amount: 600 },
      { key: 'v16GiftClaimed', amount: 700 },
      { key: 'v17GiftClaimed', amount: 800 },
      { key: 'v18GiftClaimed', amount: 900 },
      { key: 'v19GiftClaimed', amount: 1000 }
    ];
    const unclaimedList = giftDefs.filter(g => !this.metaSave || !this.metaSave[g.key]);
    const totalCrystals = unclaimedList.reduce((s, g) => s + g.amount, 0);
    return { count: unclaimedList.length, totalCrystals, unclaimedList };
  }

  claimAllUnclaimedGifts() {
    const info = this.getUnclaimedGiftsInfo();
    if (info.count === 0) return 0;
    for (const g of info.unclaimedList) {
      this.metaSave[g.key] = true;
    }
    this.metaSave.crystals += info.totalCrystals;
    this.saveMetaProgression();
    window.SFX.playUpgradePick(true);
    this.showToast('🎁', 'HỘP QUÀ UPDATE 1.0 → 1.9', `Đã Nhận ${info.count} Phần Quà!`, `Tổng cộng +${info.totalCrystals.toLocaleString()} 💎 Tinh Thể Dư Âm đã vào túi!`);
    this.renderWorkshop();
    return info.totalCrystals;
  }

  // ==================== UPDATE 1.9: TRUE 3D WEBGL ENGINE & CAMERA CONTROLS ====================
  is3DActive() {
    return !!(this.renderer3d && this.renderer3d.available && this.settings && this.settings.renderMode !== '2.5d');
  }

  isThirdPerson() {
    return this.is3DActive() && (((this.settings && this.settings.camera3dMode) || 'tps') === 'tps');
  }

  getWorldMoveVector(mx, my) {
    if (!this.isThirdPerson() || !this.renderer3d) {
      return { wx: mx, wy: my };
    }
    const yaw = this.renderer3d.tpsYaw || 0;
    const fwd = -my; // W (my=-1) -> forward along camera look (+1)
    const right = mx; // D (mx=+1) -> right of camera (+1)
    return {
      wx: fwd * Math.cos(yaw) - right * Math.sin(yaw),
      wy: fwd * Math.sin(yaw) + right * Math.cos(yaw)
    };
  }

  toggleMouseLookLock() {
    if (!this.isThirdPerson() || !this.canvas) return;
    try {
      if (document.pointerLockElement === this.canvas) {
        if (document.exitPointerLock) document.exitPointerLock();
        if (this.player && window.VFX) {
          window.VFX.spawnDamageText(this.player.x, this.player.y, 70, '🖱️ Đã Thoát Xoay Chuột Tự Do', 'status');
        }
      } else if (this.canvas.requestPointerLock) {
        this.canvas.requestPointerLock();
        if (this.player && window.VFX) {
          window.VFX.spawnDamageText(this.player.x, this.player.y, 70, '🎥 Xoay Chuột Thứ 3 BẬT! (V/Esc để thoát)', 'status');
        }
      }
    } catch (e) {}
  }

  syncRenderModeCanvas() {
    const active3d = this.is3DActive();
    if (this.canvas3d && this.canvas3d.classList) {
      this.canvas3d.classList.toggle('hidden', !active3d);
    }
    const camBtn = document.getElementById('btn-cam3d-cycle');
    if (camBtn) {
      camBtn.classList.toggle('hidden', !active3d);
      const names = { tps: 'Thứ 3', action: 'Ngang', tactical: 'Chiến Thuật', wide: 'Toàn Cảnh' };
      const mode = (this.settings && this.settings.camera3dMode) || 'tps';
      camBtn.textContent = `Cam: ${names[mode] || 'Thứ 3'} [C]`;
    }
  }

  cycle3DCameraMode() {
    if (!this.is3DActive()) return null;
    const order = ['tps', 'action', 'tactical', 'wide'];
    const cur = (this.settings && this.settings.camera3dMode) || 'tps';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    this.settings.camera3dMode = next;
    this.settings.tpsDefaultMigrated = true;
    this.saveSettings();
    this.syncRenderModeCanvas();
    const camSel = document.getElementById('setting-cam3d-mode');
    if (camSel) camSel.value = next;
    if (next === 'tps' && this.renderer3d && this.renderer3d.resetTpsCamera) {
      this.renderer3d.resetTpsCamera(this.player && typeof this.player.facingAngle === 'number' ? this.player.facingAngle : 0);
    }
    window.SFX.playChakraOrb();
    const names = {
      tps: '🎮 Góc Nhìn Thứ 3 (Sau Lưng — Wuthering 3D)',
      action: '⚔️ Ngang Gần (Side 3D)',
      tactical: '📐 Chiến Thuật Trên Cao',
      wide: '🏔️ Toàn Cảnh Điện Ảnh 3D'
    };
    if (this.running && this.player && window.VFX) {
      window.VFX.spawnDamageText(this.player.x, this.player.y, 75, `🎥 ${names[next]}`, 'status');
    }
    return next;
  }

  getRankTier(rp = null) {
    const tiers = (window.GAME_DATA && window.GAME_DATA.rankTiers) || [];
    const pts = Math.max(0, Math.round(rp !== null ? rp : ((this.metaSave && this.metaSave.rankPoints) || 0)));
    let current = tiers[0] || { id: 'private', name: 'Binh Nhất', icon: '🥉', minRp: 0, color: '#94a3b8', reward: 80, lossPenalty: 0 };
    for (const t of tiers) {
      if (pts >= t.minRp) current = t;
    }
    return current;
  }

  getNextRankTier(rp = null) {
    const tiers = (window.GAME_DATA && window.GAME_DATA.rankTiers) || [];
    const pts = Math.max(0, Math.round(rp !== null ? rp : ((this.metaSave && this.metaSave.rankPoints) || 0)));
    return tiers.find(t => t.minRp > pts) || null;
  }

  claimRankMilestone(tierId) {
    const tiers = (window.GAME_DATA && window.GAME_DATA.rankTiers) || [];
    const tier = tiers.find(t => t.id === tierId);
    if (!tier) return false;
    if (!Array.isArray(this.metaSave.claimedRankRewards)) this.metaSave.claimedRankRewards = [];
    if (this.metaSave.claimedRankRewards.includes(tierId)) return false;
    const peak = Math.max(this.metaSave.peakRankPoints || 0, this.metaSave.rankPoints || 0);
    if (peak < tier.minRp) return false;

    this.metaSave.claimedRankRewards.push(tierId);
    this.metaSave.crystals += tier.reward;
    this.saveMetaProgression();
    window.SFX.playUpgradePick(true);
    this.showToast(tier.icon, 'THƯỞNG MỐC RANK MÙA GIẢI', `Đã Nhận Mốc ${tier.name}!`, `+${tier.reward} 💎 Tinh Thể Dư Âm đã cộng vào túi!`);
    this.renderWorkshop();
    return true;
  }

  applyMatchRankDelta(victory, combatRank = 'A') {
    if (this.mode === 'training' || !this.metaSave || !this.metaSave.rankedEnabled) return null;
    const prevRp = Math.max(0, Math.round(this.metaSave.rankPoints || 0));
    const prevTier = this.getRankTier(prevRp);
    let delta = 0;
    let rookieProtected = false;

    if (victory) {
      let base = 30;
      if (this.isCampaignOps()) {
        const keptVal = (this.opsLastSettlement && this.opsLastSettlement.keptValue) || 0;
        base = 36 + Math.max(0, (this.opsSector || 1) - 1) * 18 + Math.min(35, Math.floor(keptVal / 30));
      } else if (this.mode === 'bossrush') {
        base = 28 + (this.hologramTier || 1) * 14;
      } else if (this.mode === 'endless') {
        base = 24 + Math.min(60, (this.endlessFloor || 1) * 5);
      } else if (this.mode === 'duel') {
        base = 34;
      }
      const rankBonus = combatRank === 'SSS' ? 22 : (combatRank === 'S' ? 12 : (combatRank === 'A' ? 5 : 0));
      const chaosBonus = this.getActiveChaosCount() * 10;
      let streakBonus = 0;
      if (this.isCampaignOps()) {
        this.metaSave.exfilStreak = (this.metaSave.exfilStreak || 0) + 1;
        streakBonus = Math.min(30, Math.max(0, this.metaSave.exfilStreak - 1) * 8);
      }
      delta = base + rankBonus + chaosBonus + streakBonus;
    } else {
      if (this.isCampaignOps()) {
        this.metaSave.exfilStreak = 0;
      }
      if (prevRp < 500 || !prevTier.lossPenalty) {
        delta = 0;
        rookieProtected = true;
      } else {
        const opsExtra = this.isCampaignOps() ? 6 : 0;
        const rankMitigate = combatRank === 'A' ? 6 : 0;
        delta = -Math.max(8, prevTier.lossPenalty + opsExtra - rankMitigate);
      }
    }

    const newRp = Math.max(0, prevRp + delta);
    this.metaSave.rankPoints = newRp;
    if (newRp > (this.metaSave.peakRankPoints || 0)) {
      this.metaSave.peakRankPoints = newRp;
    }
    const newTier = this.getRankTier(newRp);
    const promoted = newTier.minRp > prevTier.minRp;

    if (newRp >= 500) this.unlockAchievement('rank_sergeant');
    if (newRp >= 3000) this.unlockAchievement('rank_pinnacle');
    this.saveMetaProgression();
    this.renderStartLoadoutSummary();

    return {
      delta,
      prevRp,
      newRp,
      prevTier,
      newTier,
      promoted,
      rookieProtected,
      exfilStreak: this.metaSave.exfilStreak || 0
    };
  }

  renderRankTab() {
    const overviewEl = document.getElementById('rank-overview-card');
    const ladderEl = document.getElementById('rank-ladder-grid');
    if (!overviewEl || !ladderEl) return;

    const rp = Math.max(0, Math.round(this.metaSave.rankPoints || 0));
    const peak = Math.max(rp, Math.round(this.metaSave.peakRankPoints || 0));
    const tier = this.getRankTier(rp);
    const nextTier = this.getNextRankTier(rp);
    const streak = this.metaSave.exfilStreak || 0;
    const progressPct = nextTier
      ? Math.max(0, Math.min(100, Math.round(((rp - tier.minRp) / Math.max(1, nextTier.minRp - tier.minRp)) * 100)))
      : 100;
    const nextText = nextTier
      ? `Cần thêm <b>${nextTier.minRp - rp} RP</b> để lên ${nextTier.icon} ${nextTier.name}`
      : '🔥 ĐÃ ĐẠT BẬC TỐI THƯỢNG — ĐỈNH CAO DELTA!';

    overviewEl.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="font-size:38px;">${tier.icon}</div>
          <div>
            <div style="font-size:18px; font-weight:900; color:${tier.color};">${tier.name} • ${rp.toLocaleString()} RP</div>
            <div style="font-size:12px; color:#cbd5e1;">Đỉnh Mùa Giải: <b>${peak.toLocaleString()} RP</b> • Chuỗi Rút Quân (Exfil Streak): <b style="color:#34d399;">${streak}</b></div>
          </div>
        </div>
        <div style="font-size:12px; font-weight:800; color:${rp < 500 ? '#38bdf8' : '#fde047'};">
          ${rp < 500 ? '🛡️ Bảo Hộ Tân Thủ Đang Bật (< 500 RP không bị trừ điểm)' : `⚔️ Trừ điểm khi thua: -${tier.lossPenalty} RP`}
        </div>
      </div>
      <div class="ach-progress-bar" style="margin:0;"><div class="ach-progress-fill" style="width:${progressPct}%;"></div></div>
      <div style="font-size:12px; color:#94a3b8; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <span>${nextText}</span>
        <span>Trạng thái: <b style="color:${this.metaSave.rankedEnabled ? '#34d399' : '#f87171'};">${this.metaSave.rankedEnabled ? '🏆 ĐANG BẬT RANK' : '🏳️ ĐANG TẮT RANK'}</b></span>
      </div>
    `;

    const tiers = (window.GAME_DATA && window.GAME_DATA.rankTiers) || [];
    const claimed = Array.isArray(this.metaSave.claimedRankRewards) ? this.metaSave.claimedRankRewards : [];
    ladderEl.innerHTML = '';
    tiers.forEach((t) => {
      const reached = peak >= t.minRp;
      const isClaimed = claimed.includes(t.id);
      const isCurrent = tier.id === t.id;
      const row = document.createElement('div');
      row.className = `rank-tier-row ${reached ? 'reached' : ''}`;
      row.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-size:24px;">${t.icon}</span>
          <div>
            <div style="font-weight:900; color:${t.color};">${t.name}${isCurrent ? ' ★' : ''}</div>
            <div style="font-size:11px; color:#94a3b8;">Mốc ${t.minRp.toLocaleString()} RP • Thua: ${t.lossPenalty === 0 ? '0 RP (Bảo Hộ)' : `-${t.lossPenalty} RP`}</div>
          </div>
        </div>
        <button type="button" class="talent-upgrade-btn" style="padding:5px 10px; font-size:11px;" ${(!reached || isClaimed) ? 'disabled' : ''}>
          ${isClaimed ? '✓ Đã nhận' : (reached ? `🎁 +${t.reward} 💎` : `🔒 +${t.reward} 💎`)}
        </button>
      `;
      const btn = row.querySelector('button');
      if (btn && reached && !isClaimed) {
        btn.addEventListener('click', () => this.claimRankMilestone(t.id));
      }
      ladderEl.appendChild(row);
    });
  }

  sellStashItem(uid) {
    if (!Array.isArray(this.metaSave.opsStash)) return 0;
    const idx = this.metaSave.opsStash.findIndex(it => it.uid === uid);
    if (idx < 0) return 0;
    const [item] = this.metaSave.opsStash.splice(idx, 1);
    const val = item.value || 0;
    if (val > 0) this.addCrystals(val);
    this.saveMetaProgression();
    window.SFX.playUpgradePick(item.rarity === 'red' || item.rarity === 'gold');
    this.renderWorkshop();
    return val;
  }

  sellStashItems(keepRed = false) {
    const stash = Array.isArray(this.metaSave.opsStash) ? this.metaSave.opsStash : [];
    if (stash.length === 0) return { soldCount: 0, soldValue: 0 };
    const remaining = [];
    let soldCount = 0;
    let soldValue = 0;
    for (const item of stash) {
      if (keepRed && item.rarity === 'red') {
        remaining.push(item);
      } else {
        soldCount++;
        soldValue += item.value || 0;
      }
    }
    if (soldCount === 0) {
      this.showToast('📦', 'KHO ĐỒ DELTA', 'Không có đồ thường để bán!', 'Kho hiện chỉ còn Cổ Vật Đỏ đang được bảo lưu.', 'tip');
      return { soldCount: 0, soldValue: 0 };
    }
    this.metaSave.opsStash = remaining;
    this.addCrystals(soldValue);
    this.saveMetaProgression();
    window.SFX.playUpgradePick(true);
    this.showToast('💰', 'THANH LÝ KHO DELTA', `Đã bán ${soldCount} vật phẩm!`, `Thu về +${soldValue.toLocaleString()} 💎 Tinh Thể Dư Âm${keepRed ? ' (đã giữ Cổ Vật Đỏ)' : ''}.`);
    this.renderWorkshop();
    return { soldCount, soldValue };
  }

  renderOpsStash() {
    const stash = Array.isArray(this.metaSave.opsStash) ? this.metaSave.opsStash : [];
    const totalVal = stash.reduce((s, it) => s + (it.value || 0), 0);
    const normalCnt = stash.filter(it => it.rarity !== 'red').length;

    const sumEl = document.getElementById('ops-stash-summary');
    if (sumEl) {
      sumEl.textContent = `${stash.length}/60 món • 💎 ${totalVal.toLocaleString()}`;
    }
    const sellNormBtn = document.getElementById('btn-sell-stash-normal');
    if (sellNormBtn) sellNormBtn.disabled = normalCnt === 0;
    const sellAllBtn = document.getElementById('btn-sell-stash-all');
    if (sellAllBtn) sellAllBtn.disabled = stash.length === 0;

    const grid = document.getElementById('ops-stash-grid');
    if (!grid) return;
    if (stash.length === 0) {
      grid.innerHTML = '<div class="synergy-detail-item" style="grid-column:1/-1;">Kho đang trống. Rút quân thành công hoặc giữ đồ qua Két Sắt 🔒 trong chế độ Chiến Dịch Rút Quân (Delta Ops) để tích trữ chiến lợi phẩm tại đây!</div>';
      return;
    }
    grid.innerHTML = '';
    stash.forEach((it) => {
      const card = document.createElement('div');
      card.className = `stash-item-card rarity-${it.rarity || 'blue'}`;
      card.innerHTML = `
        <div style="display:flex; align-items:center; gap:7px; min-width:0;">
          <span style="font-size:18px;">${it.icon || '📦'}</span>
          <div style="overflow:hidden;">
            <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#f8fafc;">${it.name}</div>
            <div style="font-size:10px; color:#fde047;">💎 ${(it.value || 0).toLocaleString()}</div>
          </div>
        </div>
        <button type="button" class="dock-mini-btn" style="flex-shrink:0;">Bán</button>
      `;
      card.querySelector('button').addEventListener('click', () => this.sellStashItem(it.uid));
      grid.appendChild(card);
    });
  }

  // ==================== UPDATE 1.8: GEAR SETS, LOADOUT PRESETS & PRE-MATCH OVERVIEW ====================
  computeLoadoutBonuses(echoId, weaponId, gearSetId, stanceId) {
    const out = {
      atkMult: 0,
      skillDmgMult: 0,
      atkSpeed: 0,
      cdr: 0,
      critChance: 0,
      critDmg: 0,
      dmgReduction: 0,
      hpPct: 0,
      speedPct: 0,
      chainLightning: 0,
      vibrationBonus: 0,
      crystalBonus: 0,
      healBonus: 0
    };
    // Echo Passive
    if (echoId === 'echo_samurai') out.dmgReduction += 0.10;
    else if (echoId === 'echo_kirigami') out.skillDmgMult += 0.12;
    else if (echoId === 'echo_jakuryu') out.critChance += 0.10;
    else if (echoId === 'echo_mukuro') out.atkMult += 0.20;
    else if (echoId === 'echo_tsukuyomi') out.cdr += 0.15;
    else if (echoId === 'echo_kagutsuchi') {
      out.atkMult += 0.10;
      out.atkSpeed += 0.10;
      out.cdr += 0.10;
      out.hpPct += 0.10;
    } else if (echoId === 'echo_valkyrie') {
      out.atkMult += 0.15;
      out.vibrationBonus += 0.20;
    }

    // Weapon Passive + Weapon Forge Enhancement (+1 to +5: +6% ATK & +5% Skill DMG per level!)
    if (weaponId === 'wpn_katana_default') out.atkSpeed += 0.08;
    else if (weaponId === 'wpn_thunder_edge') out.atkMult += 0.18;
    else if (weaponId === 'wpn_crimson_scythe') out.critDmg += 0.30;
    else if (weaponId === 'wpn_celestial_jade') out.skillDmgMult += 0.25;
    else if (weaponId === 'wpn_void_crescent') {
      out.critChance += 0.15;
      out.atkSpeed += 0.15;
    } else if (weaponId === 'wpn_eclipse_halberd') {
      out.atkMult += 0.22;
      out.cdr += 0.12;
    } else if (weaponId === 'wpn_crimson_greatsword') {
      out.atkMult += 0.25;
      out.critDmg += 0.25;
    }
    const forgeLv = (weaponId && weaponId !== 'none') ? this.getWeaponForgeLevel(weaponId) : 0;
    if (forgeLv > 0) {
      out.atkMult += forgeLv * 0.06;
      out.skillDmgMult += forgeLv * 0.05;
    }

    // Gear Set Passive (Update 1.8)
    const gearSet = ((window.GAME_DATA && window.GAME_DATA.gearSets) || []).find(g => g.id === gearSetId);
    if (gearSet && gearSet.stats) {
      for (const [k, v] of Object.entries(gearSet.stats)) {
        if (typeof out[k] === 'number') out[k] += v;
      }
    }

    // Tactical Stance (Update 1.8)
    const stance = ((window.GAME_DATA && window.GAME_DATA.tacticalStances) || []).find(s => s.id === stanceId);
    if (stance && stance.stats) {
      for (const [k, v] of Object.entries(stance.stats)) {
        if (typeof out[k] === 'number') out[k] += v;
      }
    }
    return out;
  }

  ensureDefaultPresets() {
    if (!this.metaSave) return;
    if (!Array.isArray(this.metaSave.loadoutPresets)) this.metaSave.loadoutPresets = [null, null, null];
    const defaults = [
      { name: 'Bộ 1: Chuẩn', squadOrder: ['kaito'], stance: 'balanced' },
      { name: 'Bộ 2: Delta Ops', squadOrder: ['akane'], stance: 'defensive' },
      { name: 'Bộ 3: Săn Boss', squadOrder: ['yami'], stance: 'aggressive' }
    ];
    for (let i = 0; i < 3; i++) {
      if (!this.metaSave.loadoutPresets[i] || typeof this.metaSave.loadoutPresets[i] !== 'object') {
        this.metaSave.loadoutPresets[i] = {
          name: defaults[i].name,
          squadOrder: [...defaults[i].squadOrder],
          equippedEcho: this.metaSave.equippedEcho || 'echo_samurai',
          equippedWeapon: this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none',
          equippedGearSet: this.metaSave.equippedGearSet || 'set_ronin',
          activeStance: defaults[i].stance,
          chaosMods: { brutal: false, blitz: false, hardcoreHeal: false, glitchSurge: false },
          opsLoadout: { armor_vest: false, ap_rounds: false, keycard_red: false, med_stim: false, gear_insurance: false }
        };
      } else if (Array.isArray(this.metaSave.loadoutPresets[i].squadOrder) && this.metaSave.loadoutPresets[i].squadOrder.length > 1) {
        this.metaSave.loadoutPresets[i].squadOrder = this.metaSave.loadoutPresets[i].squadOrder.slice(0, 1);
      }
    }
  }

  saveLoadoutPreset(idx = 0) {
    this.ensureDefaultPresets();
    const slot = Math.max(0, Math.min(2, Number(idx) || 0));
    const prevName = (this.metaSave.loadoutPresets[slot] && this.metaSave.loadoutPresets[slot].name) || `Bộ ${slot + 1}`;
    this.metaSave.activePresetIdx = slot;
    this.metaSave.loadoutPresets[slot] = {
      name: prevName,
      squadOrder: [this.selectedCharId || this.squadOrder[0] || 'kaito'],
      equippedEcho: this.metaSave.equippedEcho || 'echo_samurai',
      equippedWeapon: this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none',
      equippedGearSet: this.metaSave.equippedGearSet || 'set_ronin',
      activeStance: this.metaSave.activeStance || 'balanced',
      chaosMods: { ...this.chaosMods },
      opsLoadout: { ...this.opsLoadout }
    };
    this.saveMetaProgression();
    this.unlockAchievement('preset_tactician');
    window.SFX.playUpgradePick(false);
    this.showToast('💾', 'BỘ TRANG BỊ LƯU NHANH', `Đã Lưu "${prevName}"!`, 'Đã ghi nhớ Nhân Vật, Vũ Khí (hoặc Tay Không), Dư Âm, Bộ Trang Bị & Chiến Thuật.', 'tip');
    this.renderPrepOverview();
    return this.metaSave.loadoutPresets[slot];
  }

  loadLoadoutPreset(idx = 0) {
    this.ensureDefaultPresets();
    const slot = Math.max(0, Math.min(2, Number(idx) || 0));
    const p = this.metaSave.loadoutPresets[slot];
    if (!p) return false;
    this.metaSave.activePresetIdx = slot;
    const allChars = Object.keys((window.GAME_DATA && window.GAME_DATA.characters) || {});
    if (Array.isArray(p.squadOrder) && p.squadOrder.length > 0) {
      const valid = p.squadOrder.filter(id => allChars.includes(id)).slice(0, 1);
      if (valid.length > 0) {
        this.squadOrder = valid;
        this.selectedCharId = this.squadOrder[0];
      }
    }
    if ((this.metaSave.unlockedEchoes || ['echo_samurai']).includes(p.equippedEcho)) {
      this.metaSave.equippedEcho = p.equippedEcho;
      this.equippedEcho = p.equippedEcho;
    }
    if (p.equippedWeapon === 'none' || (this.metaSave.unlockedWeapons || ['wpn_katana_default']).includes(p.equippedWeapon)) {
      this.metaSave.equippedWeapon = p.equippedWeapon;
      this.equippedWeapon = p.equippedWeapon;
    }
    if ((this.metaSave.unlockedGearSets || ['set_ronin']).includes(p.equippedGearSet)) {
      this.metaSave.equippedGearSet = p.equippedGearSet;
      this.equippedGearSet = p.equippedGearSet;
    }
    this.metaSave.activeStance = p.activeStance || 'balanced';
    this.activeStance = this.metaSave.activeStance;
    if (p.chaosMods && typeof p.chaosMods === 'object') {
      this.chaosMods = { brutal: false, blitz: false, hardcoreHeal: false, glitchSurge: false, ...p.chaosMods };
    }
    if (p.opsLoadout && typeof p.opsLoadout === 'object') {
      this.opsLoadout = { armor_vest: false, ap_rounds: false, keycard_red: false, med_stim: false, gear_insurance: false, ...p.opsLoadout };
    }
    this.saveMetaProgression();
    this.unlockAchievement('preset_tactician');
    window.SFX.playChakraOrb();
    this.renderCharSelectGrid();
    this.syncChaosUI();
    this.syncOpsLoadoutUI();
    this.renderStartLoadoutSummary();
    this.renderPrepOverview();
    return true;
  }

  renameLoadoutPreset(idx, newName) {
    this.ensureDefaultPresets();
    const slot = Math.max(0, Math.min(2, Number(idx) || 0));
    if (!newName || !newName.trim()) return false;
    this.metaSave.loadoutPresets[slot].name = newName.trim().slice(0, 18);
    this.saveMetaProgression();
    this.renderPrepOverview();
    return true;
  }

  renderPrepOverview() {
    if (!window.GAME_DATA || !this.metaSave) return;
    this.ensureDefaultPresets();

    const echoId = this.metaSave.equippedEcho || 'echo_samurai';
    const weaponId = this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
    const gearSetId = this.metaSave.equippedGearSet || 'set_ronin';
    const stanceId = this.metaSave.activeStance || 'balanced';
    const t = this.metaSave.talents || {};
    const eq = this.computeLoadoutBonuses(echoId, weaponId, gearSetId, stanceId);

    // Compute live squad stats & estimated Combat Power
    const squadChars = this.squadOrder.map(id => window.GAME_DATA.characters[id]).filter(Boolean);
    const lead = squadChars[0] || window.GAME_DATA.characters.kaito;
    const totalAtkPct = Math.round(((t.atk || 0) * 0.08 + eq.atkMult) * 100);
    const totalCritPct = Math.round((((lead && lead.stats.critChance) || 0.18) + (t.crit || 0) * 0.03 + eq.critChance) * 100);
    const totalCdrPct = Math.min(70, Math.round(eq.cdr * 100));
    const totalDrPct = Math.max(0, Math.min(65, Math.round(eq.dmgReduction * 100)));
    const avgHp = Math.round((squadChars.reduce((s, c) => s + c.stats.maxHp + (t.hp || 0) * 120, 0) / Math.max(1, squadChars.length)) * (1 + eq.hpPct));
    const opsBonus = this.isCampaignOps()
      ? ((this.opsLoadout.ap_rounds ? 240 : 0) + (this.opsLoadout.armor_vest ? 180 : 0) + (this.opsLoadout.med_stim ? 150 : 0))
      : 0;
    const powerScore = Math.round(
      avgHp * 0.55 +
      (((lead && lead.stats.atk) || 50) * (1 + totalAtkPct / 100)) * 12 +
      totalCritPct * 9 +
      totalCdrPct * 8 +
      totalDrPct * 7 +
      (t.forte || 0) * 65 +
      opsBonus
    );

    const powerEl = document.getElementById('prep-power-badge');
    if (powerEl) powerEl.textContent = `⚡ Lực Chiến: ${powerScore.toLocaleString()}`;

    const modeLabels = {
      campaign: `🚁 Chiến Dịch • Chương ${this.selectedCampaignChapter || 1}`,
      operations: `🚁 Chiến Dịch • Chương ${this.selectedCampaignChapter || 1}`,
      duel: '⚔️ Quyết Đấu 1v1',
      endless: '🌀 Tháp Vô Tận',
      training: '🥋 Dojo Tập Luyện'
    };
    const modeSumEl = document.getElementById('prep-mode-summary');
    if (modeSumEl) {
      const chaosCnt = this.getActiveChaosCount();
      const rankTag = this.mode === 'training' ? 'Sandbox' : (this.metaSave.rankedEnabled ? '🏆 Rank BẬT' : '🏳️ Giải Trí');
      modeSumEl.textContent = `${modeLabels[this.mode] || this.mode} • ${rankTag}${chaosCnt > 0 ? ` • ☠️ ${chaosCnt} Biến Số` : ''}`;
    }

    // Update Preset Buttons
    const activePreset = this.metaSave.activePresetIdx || 0;
    for (let i = 0; i < 3; i++) {
      const btn = document.getElementById(`btn-preset-${i}`);
      if (btn) {
        const p = this.metaSave.loadoutPresets[i];
        btn.textContent = `📋 ${(p && p.name) || `Bộ ${i + 1}`}`;
        btn.classList.toggle('active', i === activePreset);
      }
    }

    // Live Stats Grid
    const statsEl = document.getElementById('prep-stats-summary');
    if (statsEl) {
      const safeCap = this.getSafeBoxCapacity();
      statsEl.innerHTML = `
        <div class="prep-stat-cell"><span>HP Tối Đa</span><b style="color:#4ade80;">${avgHp.toLocaleString()}</b></div>
        <div class="prep-stat-cell"><span>Tấn Công (+%)</span><b style="color:#fbbf24;">${totalAtkPct >= 0 ? '+' : ''}${totalAtkPct}%</b></div>
        <div class="prep-stat-cell"><span>Chí Mạng</span><b style="color:#f472b6;">${totalCritPct}%</b></div>
        <div class="prep-stat-cell"><span>Giảm Hồi Chiêu</span><b style="color:#38bdf8;">${totalCdrPct}%</b></div>
        <div class="prep-stat-cell"><span>Giảm Sát Thương</span><b style="color:#c084fc;">${totalDrPct}%</b></div>
        <div class="prep-stat-cell"><span>Két An Toàn</span><b style="color:#34d399;">🔒 ${safeCap} ô</b></div>
      `;
    }

    // Readiness Hints
    const hintsEl = document.getElementById('prep-readiness-hints');
    if (hintsEl) {
      const hints = [];
      if (!weaponId || weaponId === 'none') {
        hints.push('<span class="prep-hint-pill warn">👊 Đang Tay Không (Đánh Bằng Tay) — Chọn Vũ Khí để mở KN2 (E) & KN3 (R)</span>');
      }
      const giftInfo = this.getUnclaimedGiftsInfo();
      if (giftInfo.count > 0) {
        hints.push(`<span class="prep-hint-pill warn">🎁 Còn ${giftInfo.count} quà chưa nhận (+${giftInfo.totalCrystals.toLocaleString()} 💎)</span>`);
      }
      if (this.isCampaignOps()) {
        const items = window.GAME_DATA.opsLoadoutItems || [];
        const cost = items.reduce((s, it) => s + (this.opsLoadout[it.id] ? it.cost : 0), 0);
        if (cost > this.metaSave.crystals) {
          hints.push(`<span class="prep-hint-pill warn">⚠️ Thiếu 💎 Tiếp Tế Chợ Đen (${cost}/${this.metaSave.crystals})</span>`);
        } else if (cost > 0) {
          hints.push(`<span class="prep-hint-pill ok">✓ Tiếp Tế Chợ Đen: 💎 ${cost}</span>`);
        } else {
          hints.push(`<span class="prep-hint-pill">💡 Chưa mang Tiếp Tế Chợ Đen (Miễn phí)</span>`);
        }
      }
      const stashLen = (this.metaSave.opsStash || []).length;
      if (stashLen > 0) {
        hints.push(`<span class="prep-hint-pill">📦 Kho Delta: ${stashLen} món chờ bán</span>`);
      }
      if (hints.length === 0) {
        hints.push('<span class="prep-hint-pill ok">✓ Nhân vật & Trang bị đã sẵn sàng xuất chiến!</span>');
      }
      hintsEl.innerHTML = hints.join('');
    }

    // Populate Quick Selectors (only unlocked items; Weapons always include 'none' Bare-Handed option!)
    const populateSelect = (selId, list, unlockedIds, currentId, allowNoneLabel = null) => {
      const sel = document.getElementById(selId);
      if (!sel) return;
      sel.innerHTML = '';
      if (allowNoneLabel) {
        const noneOpt = document.createElement('option');
        noneOpt.value = 'none';
        noneOpt.textContent = allowNoneLabel;
        if (currentId === 'none') noneOpt.selected = true;
        sel.appendChild(noneOpt);
      }
      list.forEach((item) => {
        if (unlockedIds && !unlockedIds.includes(item.id)) return;
        const opt = document.createElement('option');
        opt.value = item.id;
        opt.textContent = `${item.icon} ${item.name}`;
        if (item.id === currentId) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.value = currentId;
    };

    populateSelect('prep-select-gearset', window.GAME_DATA.gearSets || [], this.metaSave.unlockedGearSets || ['set_ronin'], gearSetId);
    populateSelect('prep-select-weapon', window.GAME_DATA.weapons || [], this.metaSave.unlockedWeapons || ['wpn_katana_default'], weaponId, '👊 Tay Không (Đánh Bằng Tay)');
    populateSelect('prep-select-echo', window.GAME_DATA.echoes || [], this.metaSave.unlockedEchoes || ['echo_samurai'], echoId);
    populateSelect('prep-select-stance', window.GAME_DATA.tacticalStances || [], null, stanceId);

    const passiveEl = document.getElementById('prep-gearset-passive');
    if (passiveEl) {
      const gs = (window.GAME_DATA.gearSets || []).find(g => g.id === gearSetId);
      const wp = weaponId !== 'none' ? (window.GAME_DATA.weapons || []).find(w => w.id === weaponId) : null;
      const wSk = wp && wp.skills
        ? ` • KN2(E): ${wp.skills.skill2.icon}${wp.skills.skill2.shortName} • KN3(R): ${wp.skills.skill3.icon}${wp.skills.skill3.shortName}`
        : ' • 👊 Tay Không (Khóa KN2 & KN3)';
      if (gs) {
        passiveEl.textContent = `${gs.icon} ${gs.name}: ${gs.passiveDesc}${wSk}`;
      }
    }
    this.updateLobbyStageShowcase();
  }

  updateLobbyStageShowcase() {
    const chEl = document.getElementById('lobby-stage-chapter');
    const titleEl = document.getElementById('lobby-stage-title');
    const nameEl = document.getElementById('lobby-stage-name');
    const wpnEl = document.getElementById('lobby-stage-weapon');
    const passEl = document.getElementById('lobby-stage-passive');
    if (!nameEl || !window.GAME_DATA) return;

    const ch = window.GAME_DATA.characters[this.selectedCharId] || window.GAME_DATA.characters.kaito;
    if (titleEl) titleEl.textContent = (ch.title || '').toUpperCase();
    nameEl.textContent = (ch.name || 'SHINOBI').toUpperCase();
    nameEl.style.setProperty('--hero-accent', ch.primaryColor || '#38bdf8');

    if (wpnEl) {
      const wpnId = this.metaSave && this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
      const wpn = wpnId !== 'none' ? (window.GAME_DATA.weapons || []).find(w => w.id === wpnId) : null;
      if (wpn) {
        const flv = this.getWeaponForgeLevel ? this.getWeaponForgeLevel(wpn.id) : 0;
        wpnEl.textContent = `Vũ Khí: ${wpn.name}${flv > 0 ? ` +${flv}` : ''}`;
      } else {
        wpnEl.textContent = 'Vũ Khí: Tay Không (Võ Đạo)';
      }
    }
    if (passEl) {
      const pName = (ch.basicPassive && ch.basicPassive.name) || (ch.skills && ch.skills.skill1 && ch.skills.skill1.name) || 'Nội Tại';
      passEl.textContent = `Nội Tại: ${pName}`;
    }
    if (chEl) {
      if (this.mode === 'campaign') {
        const sec = this.getOpsSectorConfig ? this.getOpsSectorConfig(this.selectedCampaignChapter || 1) : null;
        chEl.textContent = sec ? `CHƯƠNG ${sec.roman || sec.sector} • ${(sec.shortName || sec.name || '').toUpperCase()}` : 'CHIẾN DỊCH CỐT TRUYỆN';
      } else {
        const mNames = { endless: 'THÁP NGHỊCH CẢNH • VÔ TẬN', duel: 'QUYẾT ĐẤU TRƯỜNG 1V1', training: 'PHÒNG TẬP DOJO SANDBOX', bossrush: 'ĐỘT KÍCH HOLOGRAM BOSS' };
        chEl.textContent = mNames[this.mode] || 'CHIẾN DỊCH';
      }
    }
  }

  renderStartLoadoutSummary() {
    const el = document.getElementById('start-loadout-summary');
    if (el && window.GAME_DATA) {
      const echo = window.GAME_DATA.echoes.find(e => e.id === (this.metaSave.equippedEcho || 'echo_samurai'));
      const wpnId = this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
      const wpn = wpnId !== 'none' ? window.GAME_DATA.weapons.find(w => w.id === wpnId) : null;
      const gs = (window.GAME_DATA.gearSets || []).find(g => g.id === (this.metaSave.equippedGearSet || 'set_ronin'));
      const cap = this.getSafeBoxCapacity();
      el.innerHTML = `<span>${gs ? gs.icon : '🦺'} ${gs ? gs.name : '---'}</span> • <span>${wpn ? `${wpn.icon} ${wpn.name}` : '👊 Tay Không'}</span> • <span>${echo ? echo.icon : '🌟'} ${echo ? echo.name : '---'}</span> • <span style="color:#34d399;">🔒 ${cap} ô</span>`;
    }
    const dot = document.getElementById('workshop-gift-badge');
    if (dot) {
      const info = this.getUnclaimedGiftsInfo();
      dot.textContent = info.count > 0 ? String(info.count) : '';
      dot.classList.toggle('hidden', info.count <= 0);
    }
    const rankBtn = document.getElementById('start-rank-badge');
    if (rankBtn && window.GAME_DATA) {
      const rp = Math.max(0, Math.round((this.metaSave && this.metaSave.rankPoints) || 0));
      const tier = this.getRankTier(rp);
      rankBtn.textContent = `${tier.icon} ${tier.name} • ${rp.toLocaleString()} RP`;
      rankBtn.style.borderColor = tier.color;
    }
    const toggleRankBtn = document.getElementById('btn-toggle-ranked');
    if (toggleRankBtn) {
      const on = !!(this.metaSave && this.metaSave.rankedEnabled);
      toggleRankBtn.classList.toggle('active', on);
      toggleRankBtn.textContent = on ? '🏆 Rank: BẬT' : '🏳️ Rank: TẮT';
    }
    this.renderPrepOverview();
  }

  switchWorkshopTab(tabId) {
    this.workshopTab = tabId || 'gear';
    document.querySelectorAll('#workshop-tabs [data-ws-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-ws-tab') === this.workshopTab);
    });
    document.querySelectorAll('[data-ws-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-ws-panel') !== this.workshopTab);
    });
  }

  switchBuildTab(tabId) {
    this.buildTab = tabId || 'build';
    document.querySelectorAll('#build-tabs [data-build-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-build-tab') === this.buildTab);
    });
    document.querySelectorAll('[data-build-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-build-panel') !== this.buildTab);
    });
  }

  openWorkshopModal() {
    this.renderWorkshop();
    this.switchWorkshopTab(this.workshopTab || 'gear');
    document.getElementById('workshop-modal').classList.remove('hidden');
  }

  getWeaponForgeLevel(wpnId) {
    if (!wpnId || wpnId === 'none' || !this.metaSave) return 0;
    if (!this.metaSave.weaponLevels) this.metaSave.weaponLevels = {};
    return Math.max(0, Math.min(5, Number(this.metaSave.weaponLevels[wpnId] || 0)));
  }

  getWeaponForgeCost(wp, curLv) {
    const base = (wp && wp.rarity === '5★') ? 120 : ((wp && wp.rarity === '4★') ? 90 : 60);
    return Math.round(base * (1 + curLv * 0.55));
  }

  forgeWeapon(wpnId) {
    const wp = (window.GAME_DATA && window.GAME_DATA.weapons || []).find(w => w.id === wpnId);
    if (!wp) return false;
    const lv = this.getWeaponForgeLevel(wpnId);
    if (lv >= 5) return false;
    const cost = this.getWeaponForgeCost(wp, lv);
    if ((this.metaSave.crystals || 0) < cost) return false;

    this.metaSave.crystals -= cost;
    if (!this.metaSave.weaponLevels) this.metaSave.weaponLevels = {};
    this.metaSave.weaponLevels[wpnId] = lv + 1;
    this.saveMetaProgression();
    if (window.SFX && window.SFX.playParryClang) window.SFX.playParryClang();
    if (window.SFX && window.SFX.playWeaponEquip) window.SFX.playWeaponEquip();
    this.showToast(
      '⚒️',
      `RÈN CƯỜNG HÓA +${lv + 1}!`,
      `${wp.icon} ${wp.name} (+${lv + 1})`,
      `Tổng thưởng rèn: +${(lv + 1) * 6}% ATK & +${(lv + 1) * 5}% ST Kỹ Năng!`
    );
    this.syncCrystalDisplays();
    this.renderCharSelectGrid();
    this.renderPrepOverview();
    this.renderWorkshop();
    if (this.running && this.equippedWeapon === wpnId) {
      this.applyPlayerEquipmentState(false);
      this.updateHUD();
    }
    return true;
  }

  getComboStyleBonus() {
    const c = this.comboCount || 0;
    if (c >= 60) return { tier: 'SSS', atkMult: 0.35, critChance: 0.25, atkSpeed: 0.18, forteMult: 0.30, label: 'SSS • +35% ATK • +25% CM!', color: '#f43f5e' };
    if (c >= 40) return { tier: 'SS', atkMult: 0.26, critChance: 0.18, atkSpeed: 0.14, forteMult: 0.22, label: 'SS • +26% ATK • +18% CM', color: '#f97316' };
    if (c >= 25) return { tier: 'S', atkMult: 0.18, critChance: 0.12, atkSpeed: 0.10, forteMult: 0.15, label: 'S • +18% ATK • +12% CM', color: '#fbbf24' };
    if (c >= 15) return { tier: 'A', atkMult: 0.12, critChance: 0.08, atkSpeed: 0.08, forteMult: 0.10, label: 'A • +12% ATK • +8% CM', color: '#38bdf8' };
    if (c >= 8) return { tier: 'B', atkMult: 0.06, critChance: 0, atkSpeed: 0.05, forteMult: 0, label: 'B • +6% ATK • +5% Tốc', color: '#34d399' };
    return { tier: 'C', atkMult: 0, critChance: 0, atkSpeed: 0, forteMult: 0, label: '', color: '#38bdf8' };
  }

  renderWorkshop() {
    this.syncCrystalDisplays();

    const giftBtn = document.getElementById('btn-claim-v1-gift');
    if (giftBtn) {
      giftBtn.disabled = !!this.metaSave.v1GiftClaimed;
      giftBtn.textContent = this.metaSave.v1GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.0'
        : '🎁 Quà Mừng Update 1.0 (+300 💎)';
    }
    const giftV11Btn = document.getElementById('btn-claim-v11-gift');
    if (giftV11Btn) {
      giftV11Btn.disabled = !!this.metaSave.v11GiftClaimed;
      giftV11Btn.textContent = this.metaSave.v11GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.1'
        : '🌙 Quà Mừng Update 1.1 (+350 💎)';
    }
    const giftV12Btn = document.getElementById('btn-claim-v12-gift');
    if (giftV12Btn) {
      giftV12Btn.disabled = !!this.metaSave.v12GiftClaimed;
      giftV12Btn.textContent = this.metaSave.v12GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.2'
        : '⚡ Quà Update 1.2 (+400 💎)';
    }
    const giftV13Btn = document.getElementById('btn-claim-v13-gift');
    if (giftV13Btn) {
      giftV13Btn.disabled = !!this.metaSave.v13GiftClaimed;
      giftV13Btn.textContent = this.metaSave.v13GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.3'
        : '🎼 Quà Update 1.3 (+450 💎)';
    }
    const giftV14Btn = document.getElementById('btn-claim-v14-gift');
    if (giftV14Btn) {
      giftV14Btn.disabled = !!this.metaSave.v14GiftClaimed;
      giftV14Btn.classList.toggle('claimed', !!this.metaSave.v14GiftClaimed);
      giftV14Btn.textContent = this.metaSave.v14GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.4'
        : '🌑 Quà Update 1.4 (+500 💎)';
    }
    const giftV15Btn = document.getElementById('btn-claim-v15-gift');
    if (giftV15Btn) {
      giftV15Btn.disabled = !!this.metaSave.v15GiftClaimed;
      giftV15Btn.classList.toggle('claimed', !!this.metaSave.v15GiftClaimed);
      giftV15Btn.textContent = this.metaSave.v15GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.5'
        : '⚔️ Quà Update 1.5 (+600 💎)';
    }
    const giftV16Btn = document.getElementById('btn-claim-v16-gift');
    if (giftV16Btn) {
      giftV16Btn.disabled = !!this.metaSave.v16GiftClaimed;
      giftV16Btn.classList.toggle('claimed', !!this.metaSave.v16GiftClaimed);
      giftV16Btn.textContent = this.metaSave.v16GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.6'
        : '✨ Quà Update 1.6 (+700 💎)';
    }
    const giftV17Btn = document.getElementById('btn-claim-v17-gift');
    if (giftV17Btn) {
      giftV17Btn.disabled = !!this.metaSave.v17GiftClaimed;
      giftV17Btn.classList.toggle('claimed', !!this.metaSave.v17GiftClaimed);
      giftV17Btn.textContent = this.metaSave.v17GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.7'
        : '🏆 Quà Update 1.7 (+800 💎)';
    }
    const giftV18Btn = document.getElementById('btn-claim-v18-gift');
    if (giftV18Btn) {
      giftV18Btn.disabled = !!this.metaSave.v18GiftClaimed;
      giftV18Btn.classList.toggle('claimed', !!this.metaSave.v18GiftClaimed);
      giftV18Btn.textContent = this.metaSave.v18GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.8'
        : '🎖️ Quà Update 1.8 (+900 💎)';
    }
    const giftV19Btn = document.getElementById('btn-claim-v19-gift');
    if (giftV19Btn) {
      giftV19Btn.disabled = !!this.metaSave.v19GiftClaimed;
      giftV19Btn.classList.toggle('claimed', !!this.metaSave.v19GiftClaimed);
      giftV19Btn.textContent = this.metaSave.v19GiftClaimed
        ? '✓ ĐÃ NHẬN QUÀ UPDATE 1.9 3D'
        : '🌐 Quà Update 1.9 3D (+1000 💎)';
    }
    const claimAllBtn = document.getElementById('btn-claim-all-gifts');
    if (claimAllBtn) {
      const info = this.getUnclaimedGiftsInfo();
      claimAllBtn.disabled = info.count === 0;
      claimAllBtn.textContent = info.count > 0
        ? `🎁 Nhận Tất Cả ${info.count} Quà (+${info.totalCrystals.toLocaleString()} 💎)`
        : '✓ Đã Nhận Hết Quà';
    }

    // 0. Render Tactical Gear Sets (Update 1.8)
    const gearGrid = document.getElementById('gearset-select-grid');
    if (gearGrid && window.GAME_DATA.gearSets) {
      const unlockedSets = this.metaSave.unlockedGearSets || ['set_ronin'];
      gearGrid.innerHTML = '';
      window.GAME_DATA.gearSets.forEach((gs) => {
        const unlocked = unlockedSets.includes(gs.id);
        const equipped = (this.metaSave.equippedGearSet || 'set_ronin') === gs.id;
        const canAfford = this.metaSave.crystals >= gs.cost;
        const card = document.createElement('div');
        card.className = `echo-card ${equipped ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="echo-card-top">
            <span class="echo-icon">${gs.icon}</span>
            <div>
              <div class="echo-title" style="color:${gs.color};">${gs.name}</div>
              <div class="echo-cost-tag">${gs.rarity} • ${gs.passiveDesc}</div>
            </div>
          </div>
          <div class="echo-desc">${gs.desc}</div>
          <button class="echo-btn ${equipped ? 'active' : ''}" ${(!unlocked && !canAfford) ? 'disabled' : ''}>
            ${equipped ? '✓ ĐANG TRANG BỊ' : (unlocked ? 'TRANG BỊ NGAY' : `MỞ KHÓA (💎 ${gs.cost})`)}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (unlocked) {
            window.SFX.playChakraOrb();
            this.metaSave.equippedGearSet = gs.id;
            this.equippedGearSet = gs.id;
            this.saveMetaProgression();
            this.renderWorkshop();
          } else if (this.metaSave.crystals >= gs.cost) {
            window.SFX.playUpgradePick(true);
            this.metaSave.crystals -= gs.cost;
            if (!Array.isArray(this.metaSave.unlockedGearSets)) this.metaSave.unlockedGearSets = ['set_ronin'];
            this.metaSave.unlockedGearSets.push(gs.id);
            this.metaSave.equippedGearSet = gs.id;
            this.equippedGearSet = gs.id;
            this.saveMetaProgression();
            if (this.metaSave.unlockedGearSets.length >= 3) this.unlockAchievement('gear_set_collector');
            this.renderWorkshop();
          }
        });
        gearGrid.appendChild(card);
      });
    }

    // 1. Render Echoes
    const echoGrid = document.getElementById('echo-select-grid');
    if (echoGrid) {
      echoGrid.innerHTML = '';
      window.GAME_DATA.echoes.forEach((ec) => {
        const unlocked = this.metaSave.unlockedEchoes.includes(ec.id);
        const equipped = this.metaSave.equippedEcho === ec.id;
        const canAfford = this.metaSave.crystals >= ec.cost;
        const card = document.createElement('div');
        card.className = `echo-card ${equipped ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="echo-card-top">
            <span class="echo-icon">${ec.icon}</span>
            <div>
              <div class="echo-title">${ec.name}</div>
              <div class="echo-cost-tag">${ec.rarity} • ${ec.passiveDesc}</div>
            </div>
          </div>
          <div class="echo-desc">${ec.desc}</div>
          <button class="echo-btn ${equipped ? 'active' : ''}" ${(!unlocked && !canAfford) ? 'disabled' : ''}>
            ${equipped ? '✓ ĐANG TRANG BỊ' : (unlocked ? 'TRANG BỊ NGAY' : `MỞ KHÓA (💎 ${ec.cost})`)}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (unlocked) {
            window.SFX.playChakraOrb();
            this.metaSave.equippedEcho = ec.id;
            this.saveMetaProgression();
            this.renderWorkshop();
          } else if (this.metaSave.crystals >= ec.cost) {
            window.SFX.playUpgradePick(true);
            this.metaSave.crystals -= ec.cost;
            this.metaSave.unlockedEchoes.push(ec.id);
            this.metaSave.equippedEcho = ec.id;
            this.saveMetaProgression();
            if (ec.id === 'echo_mukuro' || ec.id === 'echo_tsukuyomi') this.unlockAchievement('echo_5star');
            this.renderWorkshop();
          }
        });
        echoGrid.appendChild(card);
      });
    }

    // 1b. Render Signature Weapons (+ Unarmed / Bare-Handed Card!)
    const wpnGrid = document.getElementById('weapon-select-grid');
    if (wpnGrid && window.GAME_DATA.weapons) {
      const unlockedWpns = this.metaSave.unlockedWeapons || ['wpn_katana_default'];
      const curWpnId = this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
      wpnGrid.innerHTML = '';

      // Bare-Handed / Unarmed Card
      const unarmedEquipped = !curWpnId || curWpnId === 'none';
      const bareCard = document.createElement('div');
      bareCard.className = `echo-card ${unarmedEquipped ? 'equipped' : ''}`;
      bareCard.innerHTML = `
        <div class="echo-card-top">
          <span class="echo-icon">👊</span>
          <div>
            <div class="echo-title">Tay Không (Đánh Bằng Tay)</div>
            <div class="echo-cost-tag">Mặc Định • Không Vũ Khí</div>
          </div>
        </div>
        <div class="echo-desc">Chiến đấu bằng quyền thuật tay không. Vẫn dùng được Đánh Thường + Nội Tại Nhân Vật + KN1 (Q), nhưng khóa KN2 (E) & KN3 (R).</div>
        <button class="echo-btn ${unarmedEquipped ? 'active' : ''}">
          ${unarmedEquipped ? '✓ ĐANG ĐÁNH TAY KHÔNG' : '👊 GỠ VŨ KHÍ → TAY KHÔNG'}
        </button>
      `;
      bareCard.querySelector('button').addEventListener('click', () => {
        window.SFX.playChakraOrb();
        this.metaSave.equippedWeapon = 'none';
        this.equippedWeapon = 'none';
        this.saveMetaProgression();
        this.renderCharSelectGrid();
        this.renderWorkshop();
      });
      wpnGrid.appendChild(bareCard);

      window.GAME_DATA.weapons.forEach((wp) => {
        const unlocked = unlockedWpns.includes(wp.id);
        const equipped = curWpnId === wp.id;
        const canAfford = this.metaSave.crystals >= wp.cost;
        const forgeLv = this.getWeaponForgeLevel(wp.id);
        const isMaxForge = forgeLv >= 5;
        const forgeCost = isMaxForge ? 0 : this.getWeaponForgeCost(wp, forgeLv);
        const canForge = unlocked && !isMaxForge && this.metaSave.crystals >= forgeCost;
        const card = document.createElement('div');
        card.className = `echo-card ${equipped ? 'equipped' : ''}`;
        const sk2 = wp.skills && wp.skills.skill2;
        const sk3 = wp.skills && wp.skills.skill3;
        card.innerHTML = `
          <div class="echo-card-top">
            <span class="echo-icon">${wp.icon}</span>
            <div>
              <div class="echo-title">${wp.name}${forgeLv > 0 ? `<span class="weapon-forge-badge">+${forgeLv}</span>` : ''}</div>
              <div class="echo-cost-tag">${wp.rarity} • ${wp.passiveDesc}${forgeLv > 0 ? ` • ⚒️ +${forgeLv * 6}% ATK / +${forgeLv * 5}% KN` : ''}</div>
            </div>
          </div>
          <div class="echo-desc">${wp.desc}</div>
          ${sk2 && sk3 ? `
            <div class="char-skills-mini" style="margin:4px 0 8px;">
              <div><b>KN2 (E):</b> ${sk2.icon} ${sk2.name} (${sk2.cooldown}s)</div>
              <div><b>KN3 (R):</b> ${sk3.icon} ${sk3.name}</div>
            </div>
          ` : ''}
          <div class="weapon-card-actions">
            <button type="button" class="echo-btn ${equipped ? 'active' : ''}" data-act="equip" ${(!unlocked && !canAfford) ? 'disabled' : ''}>
              ${equipped ? '✓ ĐANG DÙNG (Gỡ)' : (unlocked ? 'TRANG BỊ' : `MỞ KHÓA (💎 ${wp.cost})`)}
            </button>
            ${unlocked ? `
              <button type="button" class="weapon-forge-btn" data-act="forge" ${(!canForge) ? 'disabled' : ''} title="Rèn Cường Hóa (+6% ATK & +5% ST Kỹ Năng mỗi cấp, tối đa +5)">
                ${isMaxForge ? '⚒️ MAX +5' : `⚒️ Rèn +${forgeLv + 1} (💎 ${forgeCost})`}
              </button>
            ` : ''}
          </div>
        `;
        const eqBtn = card.querySelector('[data-act="equip"]');
        if (eqBtn) {
          eqBtn.addEventListener('click', () => {
            if (unlocked) {
              window.SFX.playChakraOrb();
              this.metaSave.equippedWeapon = equipped ? 'none' : wp.id;
              this.equippedWeapon = this.metaSave.equippedWeapon;
              this.saveMetaProgression();
              this.renderCharSelectGrid();
              this.renderPrepOverview();
              this.renderWorkshop();
            } else if (this.metaSave.crystals >= wp.cost) {
              window.SFX.playUpgradePick(true);
              this.metaSave.crystals -= wp.cost;
              if (!this.metaSave.unlockedWeapons) this.metaSave.unlockedWeapons = ['wpn_katana_default'];
              this.metaSave.unlockedWeapons.push(wp.id);
              this.metaSave.equippedWeapon = wp.id;
              this.equippedWeapon = wp.id;
              this.saveMetaProgression();
              if (wp.rarity === '5★') this.unlockAchievement('weapon_5star');
              this.renderCharSelectGrid();
              this.renderPrepOverview();
              this.renderWorkshop();
            }
          });
        }
        const forgeBtn = card.querySelector('[data-act="forge"]');
        if (forgeBtn) {
          forgeBtn.addEventListener('click', () => this.forgeWeapon(wp.id));
        }
        wpnGrid.appendChild(card);
      });
    }

    // 2. Render Talents
    const talentGrid = document.getElementById('talent-upgrade-grid');
    if (talentGrid) {
      talentGrid.innerHTML = '';
      window.GAME_DATA.talents.forEach((tal) => {
        const lv = this.metaSave.talents[tal.id] || 0;
        const isMax = lv >= tal.maxLevel;
        const cost = tal.baseCost + lv * tal.costStep;
        const canAfford = !isMax && this.metaSave.crystals >= cost;

        const card = document.createElement('div');
        card.className = 'talent-card';
        card.innerHTML = `
          <div class="talent-info">
            <h4>${tal.icon} ${tal.name} <span style="color:#22e5ff;">(Cấp ${lv}/${tal.maxLevel})</span></h4>
            <p>${tal.descPerLv}</p>
          </div>
          <button class="talent-upgrade-btn" ${!canAfford ? 'disabled' : ''}>
            ${isMax ? 'ĐÃ TỐI ĐA' : `Nâng Cấp (💎 ${cost})`}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!isMax && this.metaSave.crystals >= cost) {
            window.SFX.playUpgradePick(false);
            this.metaSave.crystals -= cost;
            this.metaSave.talents[tal.id] = lv + 1;
            this.saveMetaProgression();
            this.renderWorkshop();
          }
        });
        talentGrid.appendChild(card);
      });
    }

    // 2b. Render Delta Ops Black Site Upgrades & Red Relic Shelf
    const blackSiteGrid = document.getElementById('blacksite-upgrade-grid');
    if (blackSiteGrid && window.GAME_DATA.blackSiteUpgrades) {
      if (!this.metaSave.blackSite) this.metaSave.blackSite = { safeBox: 0, lootScanner: 0, exfilBeacon: 0 };
      blackSiteGrid.innerHTML = '';
      window.GAME_DATA.blackSiteUpgrades.forEach((bs) => {
        const lv = this.metaSave.blackSite[bs.id] || 0;
        const isMax = lv >= bs.maxLevel;
        const cost = isMax ? 0 : bs.costs[lv];
        const canAfford = !isMax && this.metaSave.crystals >= cost;
        const card = document.createElement('div');
        card.className = 'talent-card';
        card.innerHTML = `
          <div class="talent-info">
            <h4>${bs.icon} ${bs.name} <span style="color:#34d399;">(Cấp ${lv}/${bs.maxLevel})</span></h4>
            <p>${bs.desc}</p>
          </div>
          <button class="talent-upgrade-btn" ${!canAfford ? 'disabled' : ''}>
            ${isMax ? 'ĐÃ TỐI ĐA' : `Nâng Cấp (💎 ${cost})`}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!isMax && this.metaSave.crystals >= cost) {
            window.SFX.playUpgradePick(true);
            this.metaSave.crystals -= cost;
            this.metaSave.blackSite[bs.id] = lv + 1;
            this.saveMetaProgression();
            this.renderWorkshop();
          }
        });
        blackSiteGrid.appendChild(card);
      });
    }
    const relicShelf = document.getElementById('red-relic-shelf');
    if (relicShelf && window.GAME_DATA.opsLootTable) {
      const collected = this.metaSave.redRelicsCollected || {};
      const redItems = window.GAME_DATA.opsLootTable.filter(i => i.rarity === 'red');
      relicShelf.innerHTML = redItems.map((item) => {
        const count = collected[item.id] || 0;
        return `
          <div class="red-relic-badge ${count > 0 ? 'collected' : ''}">
            <span style="font-size:22px;">${item.icon}</span>
            <div>
              <div>${item.name}</div>
              <div style="font-size:11px; opacity:0.85;">${count > 0 ? `✓ Đã rút về: x${count}` : '🔒 Chưa rút thành công'}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    // 3. Render Achievements (with 1.6 Progress Bar & Filter!)
    const achGrid = document.getElementById('achievement-grid');
    if (achGrid) {
      const unlockedList = this.metaSave.achievements || [];
      const totalAch = window.GAME_DATA.achievements.length;
      const pct = totalAch > 0 ? Math.round((unlockedList.length / totalAch) * 100) : 0;
      const fillEl = document.getElementById('ach-progress-fill');
      if (fillEl) fillEl.style.width = `${pct}%`;

      achGrid.innerHTML = '';
      window.GAME_DATA.achievements.forEach((a) => {
        const done = unlockedList.includes(a.id);
        if (this.achFilter === 'unlocked' && !done) return;
        if (this.achFilter === 'locked' && done) return;
        const card = document.createElement('div');
        card.className = `achievement-card ${done ? 'unlocked' : ''}`;
        card.innerHTML = `
          <span class="ach-icon">${done ? a.icon : '🔒'}</span>
          <div>
            <div class="ach-name">${a.name}</div>
            <div class="ach-desc">${a.desc}</div>
            <div class="ach-reward">${done ? '✓ Đã nhận' : 'Thưởng'} 💎 ${a.reward}</div>
          </div>
        `;
        achGrid.appendChild(card);
      });
      const progEl = document.getElementById('achievement-progress-text');
      if (progEl) progEl.textContent = `${unlockedList.length}/${totalAch} (${pct}%)`;
    }

    // 4. Update 1.7: Render Black Site Stash & Competitive Rank Ladder
    this.renderOpsStash();
    this.renderRankTab();
  }

  saveBestRecords() {
    if (this.maxComboReached > this.bestRecords.maxCombo) {
      this.bestRecords.maxCombo = this.maxComboReached;
    }
    if (this.mode === 'endless' && this.endlessFloor > this.bestRecords.maxFloor) {
      this.bestRecords.maxFloor = this.endlessFloor;
    }
    try {
      localStorage.setItem('shinobi_wuwa_best', JSON.stringify(this.bestRecords));
    } catch (e) {}
    this.renderBestRecordBadge();
  }

  renderBestRecordBadge() {
    const badge = document.getElementById('best-record-badge');
    if (badge) {
      badge.textContent = `🏆 Kỷ Lục Cá Nhân: Combo Cao Nhất ${this.bestRecords.maxCombo} HITS | Tháp Nghịch Cảnh Tầng ${this.bestRecords.maxFloor}`;
    }
  }

  renderSquadSwitcher() {
    const container = document.getElementById('squad-switcher');
    if (!container) return;
    container.innerHTML = '';
    container.classList.add('hidden');
  }

  // ==================== WUTHERING WAVES INPUT SYSTEM ====================
  initInputs() {
    // Prevent default right-click context menu on canvas so RMB = Dodge!
    window.addEventListener('contextmenu', (e) => {
      if (this.running && !this.paused) {
        e.preventDefault();
      }
    });

    // Mouse Controls on Canvas (LMB = Basic / Hold Heavy, RMB = Dodge, MMB = Lock-On)
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.running || this.paused || !this.player || this.player.dead) return;

      if (e.button === 0) {
        // Left Click (LMB): Start Tap/Hold tracking + perform immediate Basic Attack (with Input Buffering!)
        this.lmbDown = true;
        this.lmbHoldTime = 0;
        this.lmbHeavyTriggered = false;
        this.triggerAction('attack');
      } else if (e.button === 2) {
        // Right Click (RMB): Wuthering Waves Instant Dodge / Extreme Evasion!
        e.preventDefault();
        this.triggerAction('sub');
      } else if (e.button === 1) {
        // Middle Click (MMB): Toggle Target Lock-On
        e.preventDefault();
        this.toggleLockOn();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.lmbDown = false;
        this.lmbHoldTime = 0;
      }
    });

    // Update 1.9: Mouse Wheel Smooth 3D Camera Zoom + Third-Person Mouse Orbit (Pointer-Lock [V], Alt+Move, or Middle-Drag)!
    this.tpsDragging = false;
    this.tpsLastMouseX = 0;
    this.tpsLastMouseY = 0;
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 1 && this.running && !this.paused && this.isThirdPerson()) {
        this.tpsDragging = true;
        this.tpsLastMouseX = e.clientX;
        this.tpsLastMouseY = e.clientY;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 1) this.tpsDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.running || this.paused || !this.isThirdPerson() || !this.renderer3d) return;
      if (document.pointerLockElement === this.canvas) {
        this.renderer3d.orbitCamera((e.movementX || 0) * 0.0045, (e.movementY || 0) * 0.0028);
      } else if (this.tpsDragging || e.altKey) {
        const dx = e.clientX - (this.tpsLastMouseX || e.clientX);
        const dy = e.clientY - (this.tpsLastMouseY || e.clientY);
        this.tpsLastMouseX = e.clientX;
        this.tpsLastMouseY = e.clientY;
        if (Math.abs(dx) < 120 && Math.abs(dy) < 120) {
          this.renderer3d.orbitCamera(dx * 0.006, dy * 0.0035);
        }
      } else {
        this.tpsLastMouseX = e.clientX;
        this.tpsLastMouseY = e.clientY;
      }
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (this.running && !this.paused && this.is3DActive()) {
        e.preventDefault();
        this.renderer3d.adjustZoom(e.deltaY > 0 ? 1.25 : -1.25);
      }
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (this.rebindingAction) {
        e.preventDefault();
        if (code === 'Escape') {
          this.rebindingAction = null;
          this.renderKeybindsUI();
          return;
        }
        if (this.settings.keybinds) {
          this.settings.keybinds[this.rebindingAction] = code;
        }
        this.rebindingAction = null;
        this.saveSettings();
        this.renderKeybindsUI();
        this.updateKeybindBadges();
        window.SFX.playChakraOrb();
        return;
      }
      this.keys[code] = true;

      // Upgrade modal quick pick 1, 2, 3
      const upModal = document.getElementById('upgrade-modal');
      if (!upModal.classList.contains('hidden')) {
        if (code === 'Digit1' && this.currentDraftCards[0]) this.selectUpgradeCard(this.currentDraftCards[0]);
        if (code === 'Digit2' && this.currentDraftCards[1]) this.selectUpgradeCard(this.currentDraftCards[1]);
        if (code === 'Digit3' && this.currentDraftCards[2]) this.selectUpgradeCard(this.currentDraftCards[2]);
        return;
      }

      // F3: Toggle live FPS/VFX Monitor HUD | F4: Toggle full Telemetry & Balance Diagnostics Modal
      if (code === 'F3') {
        e.preventDefault();
        this.togglePerfOverlay();
        return;
      }
      if (code === 'F4') {
        e.preventDefault();
        const tm = document.getElementById('telemetry-modal');
        if (tm && !tm.classList.contains('hidden')) this.closeTelemetryModal();
        else this.openTelemetryModal('perf');
        return;
      }

      if (code === 'Tab' || code === 'Escape') {
        e.preventDefault();
        const tm = document.getElementById('telemetry-modal');
        if (code === 'Escape' && tm && !tm.classList.contains('hidden')) {
          this.closeTelemetryModal();
          return;
        }
        if (this.running) {
          const bm = document.getElementById('build-modal');
          if (bm.classList.contains('hidden')) this.openBuildModal('build');
          else this.closeBuildModal();
        } else if (code === 'Escape') {
          ['build-modal', 'workshop-modal', 'bossrush-modal', 'history-modal', 'telemetry-modal'].forEach((mid) => {
            const el = document.getElementById(mid);
            if (el) el.classList.add('hidden');
          });
        }
        return;
      }

      // Update 1.8 UX: Press Enter on Start Screen (no modals open) to launch battle quickly
      if (code === 'Enter' && !this.running) {
        const startEl = document.getElementById('start-screen');
        const anyModalOpen = ['workshop-modal', 'bossrush-modal', 'history-modal', 'build-modal', 'result-modal', 'telemetry-modal'].some((mid) => {
          const el = document.getElementById(mid);
          return el && !el.classList.contains('hidden');
        });
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (startEl && !startEl.classList.contains('hidden') && !anyModalOpen && !['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(tag)) {
          const startBtn = document.getElementById('btn-start-game');
          if (startBtn) startBtn.click();
          return;
        }
      }

      if (code === 'KeyM') {
        const on = window.SFX.toggle();
        const aBtn = document.getElementById('btn-toggle-audio');
        if (aBtn) {
          aBtn.textContent = on ? 'Âm Thanh' : 'Đã Tắt';
          aBtn.classList.toggle('muted-state', !on);
        }
      }

      if (!this.running || this.paused || !this.player) return;

      // Solo 1-Character Mode: No 1-2 Character Swap!
      // Customizable Keybinds + Primary Keys (Q = KN1 Nhân Vật, E = KN2 Vũ Khí, R = KN3 Tuyệt Kỹ Vũ Khí)
      const kb = this.settings.keybinds || {};
      if (code === (kb.shrine || 'KeyG')) this.handleInteractKey();
      if (code === (kb.medkit || 'KeyH')) this.useOpsMedkit(false);
      if (code === (kb.skill1 || 'KeyQ') || code === 'KeyU') this.triggerAction('skill1');
      if (code === (kb.skill2 || 'KeyE') || code === 'KeyI') this.triggerAction('skill2');
      if (code === (kb.ult || 'KeyR') || code === 'KeyO') this.triggerAction('ult');
      const dodgeKey = kb.dodge || 'ShiftLeft';
      if (code === dodgeKey || (dodgeKey === 'ShiftLeft' && code === 'ShiftRight') || code === 'KeyL') {
        e.preventDefault();
        this.triggerAction('sub');
      }
      if (code === (kb.lockon || 'KeyX')) this.toggleLockOn();
      if (code === 'KeyC') this.cycle3DCameraMode();
      if (code === 'KeyV') this.toggleMouseLookLock();
      if (code === 'BracketLeft' && this.isThirdPerson() && this.renderer3d) this.renderer3d.orbitCamera(-0.22, 0);
      if (code === 'BracketRight' && this.isThirdPerson() && this.renderer3d) this.renderer3d.orbitCamera(0.22, 0);
      if (code === 'KeyJ') {
        if (!e.repeat) {
          this.lmbDown = true;
          this.lmbHoldTime = 0;
          this.lmbHeavyTriggered = false;
          this.triggerAction('attack');
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'KeyJ') {
        this.lmbDown = false;
        this.lmbHoldTime = 0;
      }
    });

    // Bind On-Screen Action Buttons (Touch + Mouse)
    document.querySelectorAll('.action-btn').forEach((btn) => {
      const act = btn.dataset.action;
      const handler = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 110);
        if (act === 'attack') {
          this.lmbDown = true;
          this.lmbHoldTime = 0;
          this.lmbHeavyTriggered = false;
          this.player.performNormalAttack(this);
        } else {
          this.triggerAction(act);
        }
      };
      const releaseHandler = () => {
        if (act === 'attack') {
          this.lmbDown = false;
          this.lmbHoldTime = 0;
        }
      };
      btn.addEventListener('mousedown', handler);
      btn.addEventListener('mouseup', releaseHandler);
      btn.addEventListener('touchstart', handler, { passive: false });
      btn.addEventListener('touchend', releaseHandler);
    });

    // Virtual Joystick
    const joyBase = document.getElementById('joystick-base');
    const joyStick = document.getElementById('joystick-stick');
    const maxRadius = 42;

    const updateStick = (clientX, clientY) => {
      const rect = joyBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.x = dx / maxRadius;
      this.joyVec.y = dy / maxRadius;
    };

    const resetStick = () => {
      this.joyActive = false;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      joyStick.style.transform = 'translate(0px, 0px)';
    };

    joyBase.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      this.joyActive = true;
      updateStick(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', (e) => {
      if (this.joyActive) updateStick(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => {
      if (this.joyActive) resetStick();
    });

    joyBase.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.joyActive = true;
      const t = e.touches[0];
      updateStick(t.clientX, t.clientY);
    }, { passive: false });
    joyBase.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (!this.joyActive) return;
      const t = e.touches[0];
      updateStick(t.clientX, t.clientY);
    }, { passive: false });
    joyBase.addEventListener('touchend', () => resetStick());
  }

  getMovementInputVector() {
    let mx = this.joyVec.x;
    let my = this.joyVec.y;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
    return { mx, my };
  }

  flashHudButton(btnId) {
    const el = document.getElementById(btnId);
    if (!el) return;
    el.classList.add('key-flash');
    setTimeout(() => el.classList.remove('key-flash'), 140);
  }

  triggerAction(action, fromBuffer = false) {
    if (!this.running || this.paused || !this.player || this.player.dead) return false;
    let ok = false;
    if (action === 'attack') {
      this.flashHudButton('btn-skill-atk');
      ok = !!this.player.performNormalAttack(this);
    } else if (action === 'skill1') {
      this.flashHudButton('btn-skill-1');
      ok = !!this.player.useSkill1(this);
    } else if (action === 'skill2') {
      this.flashHudButton('btn-skill-2');
      ok = !!this.player.useWeaponSkill2(this);
    } else if (action === 'ult') {
      this.flashHudButton('btn-skill-ult');
      ok = !!this.player.useUltimate(this);
    } else if (action === 'sub') {
      this.flashHudButton('btn-skill-sub');
      const { mx, my } = this.getMovementInputVector();
      const { wx, wy } = this.getWorldMoveVector(mx, my);
      ok = !!this.player.useSubstitution(this, wx, wy);
    }
    if (!ok && !fromBuffer && this.settings && this.settings.inputBuffer !== false) {
      this.bufferedInput = { type: action, timer: 0.22 };
    }
    return ok;
  }

  processBufferedInput(rawDt) {
    if (!this.bufferedInput) return false;
    this.bufferedInput.timer -= rawDt;
    if (this.bufferedInput.timer <= 0) {
      this.bufferedInput = null;
      return false;
    }
    const { type, arg } = this.bufferedInput;
    const executed = type === 'swap'
      ? this.swapCharacter(arg, true)
      : this.triggerAction(type, true);
    if (executed) {
      if (window.Telemetry) window.Telemetry.recordControl('bufferSaves');
      this.bufferedInput = null;
      return true;
    }
    return false;
  }

  toggleLockOn() {
    const alive = this.enemies.filter(e => !e.dead);
    if (alive.length === 0) {
      this.lockedTarget = null;
      return;
    }
    if (!this.lockedTarget || this.lockedTarget.dead) {
      this.lockedTarget = this.findNearestOpponent(this.player, 1200);
      if (this.lockedTarget) {
        window.VFX.spawnDamageText(this.lockedTarget.x, this.lockedTarget.y, 70, '🎯 ĐÃ KHÓA MỤC TIÊU', 'status');
      }
    } else {
      const idx = alive.indexOf(this.lockedTarget);
      if (idx === alive.length - 1) {
        this.lockedTarget = null;
        window.VFX.spawnDamageText(this.player.x, this.player.y, 60, '🔓 BỎ KHÓA MỤC TIÊU', 'status');
      } else {
        this.lockedTarget = alive[(idx + 1) % alive.length];
      }
    }
  }

  // Solo 1-Character Mode: Character swap disabled
  swapCharacter() {
    return false;
  }

  isUnarmed() {
    return !this.equippedWeapon || this.equippedWeapon === 'none';
  }

  getEquippedWeaponData() {
    if (this.isUnarmed()) return null;
    const list = (window.GAME_DATA && window.GAME_DATA.weapons) || [];
    return list.find(w => w.id === this.equippedWeapon) || null;
  }

  updateSkillWheelIcons() {
    if (!this.player) return;
    const ch = window.GAME_DATA.characters[this.player.charId];
    const wpn = this.getEquippedWeaponData();
    const unarmed = !wpn;
    const sk2 = wpn && wpn.skills && wpn.skills.skill2;
    const sk3 = wpn && wpn.skills && wpn.skills.skill3;

    document.getElementById('player-avatar-art').textContent = ch.avatar;
    document.getElementById('hud-player-name').textContent = ch.name;
    document.getElementById('icon-skill1').textContent = ch.skills.skill1.icon;
    document.getElementById('label-skill1').textContent = ch.skills.skill1.shortName;

    const iconAtk = document.getElementById('icon-atk');
    const labelAtk = document.getElementById('label-atk');
    const svgSword = '<svg class="skill-svg-ico atk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/></svg>';
    const svgFist = '<svg class="skill-svg-ico atk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>';
    const svgLock = '<svg class="skill-svg-ico lock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    if (iconAtk) iconAtk.innerHTML = unarmed ? svgFist : svgSword;
    if (labelAtk) labelAtk.textContent = unarmed ? 'ĐẤM / GIỮ' : 'ĐÁNH / GIỮ';

    const i2 = document.getElementById('icon-skill2');
    const l2 = document.getElementById('label-skill2');
    if (i2) {
      if (unarmed) i2.innerHTML = svgLock;
      else i2.textContent = sk2 ? sk2.icon : '💨';
    }
    if (l2) l2.textContent = unarmed ? 'Cần Vũ Khí' : (sk2 ? sk2.shortName : 'KN2');

    const iu = document.getElementById('icon-ult');
    const lu = document.getElementById('label-ult');
    if (iu) {
      if (unarmed) iu.innerHTML = svgLock;
      else iu.textContent = sk3 ? sk3.icon : ch.skills.ult.icon;
    }
    if (lu) lu.textContent = unarmed ? 'Cần Vũ Khí' : (sk3 ? sk3.shortName : ch.skills.ult.shortName);

    const btn1 = document.getElementById('btn-skill-1');
    if (btn1) btn1.title = `KN1 (Nhân Vật): ${ch.skills.skill1.name} — ${ch.skills.skill1.desc}`;
    const btn2 = document.getElementById('btn-skill-2');
    if (btn2) {
      btn2.classList.toggle('unarmed-locked', unarmed);
      btn2.title = unarmed
        ? 'KN2 (E) Đang Khóa — Trang bị Vũ Khí trong Tùy Chỉnh Trong Trận hoặc Chuẩn Bị để mở khóa!'
        : `KN2 (Vũ Khí: ${wpn.name}): ${sk2.name} — ${sk2.desc}`;
    }
    const btnU = document.getElementById('btn-skill-ult');
    if (btnU) {
      btnU.classList.toggle('unarmed-locked', unarmed);
      btnU.title = unarmed
        ? 'KN3 / Tuyệt Kỹ (R) Đang Khóa — Trang bị Vũ Khí để mở khóa!'
        : `KN3 (Tuyệt Kỹ Vũ Khí: ${wpn.name}): ${sk3.name} — ${sk3.desc}`;
    }
  }

  // ==================== START & PROGRESSION ====================
  startNewRun(fromResume = false) {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('workshop-modal').classList.add('hidden');
    const brModal = document.getElementById('bossrush-modal');
    if (brModal) brModal.classList.add('hidden');
    document.getElementById('result-modal').classList.add('hidden');
    document.getElementById('upgrade-modal').classList.add('hidden');
    document.getElementById('hud-layer').classList.remove('hidden');

    if (!fromResume) this.clearMidRunSave();

    window.VFX.clear();
    this.enemies = [];
    this.clones = [];
    this.projectiles = [];
    this.damageIndicators = [];
    this.lockedTarget = null;
    this.stageIdx = 0;
    this.waveIdx = 0;
    this.duelRound = 0;
    this.endlessFloor = 1;
    this.rerollsLeft = 3;
    this.comboCount = 0;
    this.maxComboReached = 0;
    this.totalKills = 0;
    this.totalDamageDealt = 0;
    this.runElapsedTime = 0;
    this.parryCount = 0;
    this.perfectDodgeCount = 0;
    this.finisherCount = 0;
    this.reactionCount = 0;
    this.forteBurstCount = 0;
    this.bossRushDraftsLeft = 0;
    this.damageTaken = 0;
    this.overtimeTriggered = false;
    this.introSwapCount = 0;
    this.glitchShrine = null;
    this.fieldWeapons = [];

    // Normalize Solo 1-Character Selection before spawning player
    const allCharIds = Object.keys(window.GAME_DATA.characters);
    const chosenId = (Array.isArray(this.squadOrder) && allCharIds.includes(this.squadOrder[0]))
      ? this.squadOrder[0]
      : (allCharIds.includes(this.selectedCharId) ? this.selectedCharId : 'kaito');
    this.squadOrder = [chosenId];
    this.selectedCharId = chosenId;
    this.activeSlotIdx = 0;
    this.renderCharSelectGrid();
    this.eclipseReviveUsed = false;
    this.runCrystalsEarned = 0;
    this.opsSector = this.isCampaignOps() ? Math.max(1, this.selectedCampaignChapter || 1) : 1;
    this.stageIdx = Math.max(0, this.opsSector - 1);
    this.opsBossSpawned = false;
    this.opsBag = [];
    this.opsCrates = [];
    this.opsContract = null;
    this.opsExtraction = null;
    this.opsAdvanceGate = null;
    this.opsExfilSuccess = false;
    this.opsSettled = false;
    this.opsLastSettlement = null;
    this.opsMedCharges = (this.isCampaignOps() && this.activeOpsLoadout && this.activeOpsLoadout.med_stim) ? 2 : 0;
    this.opsAirdropTimer = 0;
    this.opsAirdropSpawned = false;
    this.opsPaidExfil = null;
    this.activeBounty = null;
    this.bountyStreak = 0;
    this.lastRankDelta = null;
    this.lastOpsKeptUids = [];
    if (this.squadOrder.includes('yami')) this.unlockAchievement('yami_master');
    if (this.squadOrder.includes('raika')) this.unlockAchievement('raika_savior');
    if (this.squadOrder.includes('akane')) this.unlockAchievement('akane_vanguard');
    const ch = window.GAME_DATA.characters[this.selectedCharId];
    this.player = new window.ShinobiEntity({
      id: 'player',
      name: ch.name,
      title: ch.title,
      charId: ch.id,
      team: 'player',
      isPlayer: true,
      x: 280,
      y: Math.round((this.groundMinY + this.groundMaxY) / 2),
      dir: 1
    });

    // Apply Permanent Meta-Progression Talents, Per-Char HP & Unified Drift-Free Equipment Engine (Update 1.8)
    this.equippedEcho = this.metaSave.equippedEcho || 'echo_samurai';
    this.equippedWeapon = this.metaSave.equippedWeapon !== undefined ? this.metaSave.equippedWeapon : 'none';
    this.equippedGearSet = this.metaSave.equippedGearSet || 'set_ronin';
    this.activeStance = this.metaSave.activeStance || 'balanced';
    this.appliedEquipDelta = null;
    this.bufferedInput = null;

    const t = this.metaSave.talents || {};
    this.player.initSquadVitals((t.hp || 0) * 120);
    if (t.atk > 0) this.player.mods.atkMult += t.atk * 0.08;
    if (t.forte > 0) this.player.mods.forteGainMult = (this.player.mods.forteGainMult || 0) + t.forte * 0.12;
    if (t.crit > 0) {
      this.player.mods.critChance += t.crit * 0.03;
      this.player.mods.critDmg += t.crit * 0.10;
    }
    this.applyPlayerEquipmentState(true);

    // Unified Campaign Black Market Loadout Run Bonuses
    if (this.isCampaignOps() && this.activeOpsLoadout) {
      if (this.activeOpsLoadout.armor_vest) {
        this.player.mods.dmgReduction = Math.min(0.65, this.player.mods.dmgReduction + 0.15);
      }
      if (this.activeOpsLoadout.ap_rounds) {
        this.player.mods.atkMult += 0.25;
      }
    }

    const dojoBar = document.getElementById('dojo-toolbar');
    if (dojoBar) dojoBar.classList.toggle('hidden', this.mode !== 'training');
    const opsHud = document.getElementById('ops-hud-panel');
    if (opsHud) opsHud.classList.toggle('hidden', !this.isCampaignOps());

    this.updateSkillWheelIcons();
    this.renderSquadSwitcher();
    this.syncCrystalDisplays();
    this.bountyStreak = 0;
    this.rollTacticalBounty(true);
    if (this.renderer3d && this.renderer3d.resetTpsCamera) this.renderer3d.resetTpsCamera(0);

    this.running = true;
    this.paused = false;
    if (window.Telemetry) {
      window.Telemetry.logEvent(
        'RUN_START',
        `${this.mode}${this.isCampaignOps() ? `:Ch${this.opsSector}` : ''} | Squad=${this.squadOrder.join(',')} | Set=${this.equippedGearSet} | Stance=${this.activeStance} | Chaos=${this.getActiveChaosCount()}`
      );
    }

    if (this.isUnarmed() && this.player && window.VFX) {
      window.VFX.spawnDamageText(this.player.x, this.player.y, 75, '👊 CHẾ ĐỘ TAY KHÔNG! (Đánh Bằng Tay)', 'status');
    }
    if (!fromResume) {
      if (this.isCampaignOps()) {
        this.startOpsSector(false);
      } else if (this.mode === 'duel') {
        this.startDuelRound();
      } else if (this.mode === 'bossrush') {
        this.startBossRushFight();
      } else if (this.mode === 'training') {
        this.startTrainingDojo();
      } else {
        this.startEndlessFloor();
      }
      this.runFirstTimeTutorial();
    }
  }

  startTrainingDojo() {
    this.bgTheme = 'astral';
    this.roundTimer = 999;
    this.enemies = [];
    this.projectiles = [];
    this.lockedTarget = null;
    this.glitchShrine = null;
    this.fieldWeapons = [];
    window.SFX.setBgmMode('battle');
    this.spawnMob('elite_samurai', 1.0, 0);
    this.activeTargetEnemy = this.enemies[0] || null;
    this.syncShadowClones();
    document.getElementById('hud-mode-badge').textContent = 'PHÒNG TẬP DOJO 1.5';
    this.showWaveBanner('PHÒNG TẬP DOJO (SANDBOX 1.5)', 'DÙNG THANH CÔNG CỤ PHÍA TRÊN ĐỂ THỬ FORTE ĐỘC QUYỀN / PHẢN ỨNG NGUYÊN TỐ / GLITCH!');
  }

  // Mid-Run Event: Glitch Portal Shrine (Cổng Thử Thách Dị Biến Update 1.1)
  spawnGlitchShrine(forceNearPlayer = false) {
    const sx = forceNearPlayer && this.player
      ? Math.max(120, Math.min(this.arenaWidth - 120, this.player.x + this.player.dir * 160))
      : Math.max(420, Math.min(this.arenaWidth - 260, (this.player ? this.player.x : 300) + 340));
    const sy = this.player ? this.player.y : Math.round((this.groundMinY + this.groundMaxY) / 2);
    this.glitchShrine = { x: sx, y: sy, active: true };
    window.VFX.spawnShockwave(sx, sy, 130, '#d946ef', 0.35);
    window.VFX.spawnDamageText(sx, sy, 65, '🌀 CỔNG DỊ BIẾN XUẤT HIỆN! (Bấm G)', 'glitch');
  }

  activateGlitchShrine() {
    if (!this.glitchShrine || !this.glitchShrine.active || !this.player || this.player.dead) return;
    const { x, y } = this.glitchShrine;
    this.glitchShrine.active = false;
    window.SFX.playUltimateCutin();
    window.VFX.spawnShockwave(x, y, 200, '#22e5ff', 0.4);
    this.addScreenShake(10, 0.28);

    const scaleMult = this.mode === 'endless' ? (1 + this.endlessFloor * 0.25) : (1 + this.stageIdx * 0.35);
    const bounty = new window.ShinobiEntity({
      name: '👾 Bóng Ma Dị Biến',
      title: 'Hạ gục nhận +45 💎 & 1 Thẻ Glitch!',
      avatar: '👾',
      charId: 'yami',
      team: 'enemy',
      enemyType: 'rogue_jonin',
      x: Math.max(80, Math.min(this.arenaWidth - 80, x)),
      y,
      dir: this.player.x >= x ? 1 : -1,
      maxHp: Math.round(980 * scaleMult),
      atk: Math.round(44 * scaleMult),
      speed: 4.8,
      outfitColor: '#2e1065',
      scarfColor: '#d946ef',
      hairColor: '#f0abfc',
      aiLevel: 4
    });
    bounty.isGlitchBounty = true;
    this.enemies.push(bounty);
    this.activeTargetEnemy = bounty;
    window.VFX.spawnDamageText(x, y, 90, '👾 THỬ THÁCH DỊ BIẾN: HẠ GỤC ĐỂ NHẬN LỖI HỆ THỐNG!', 'glitch');
  }

  startEndlessFloor(fromResume = false) {
    const themes = ['konoha', 'forest', 'valley', 'astral'];
    this.bgTheme = themes[(this.endlessFloor - 1) % themes.length];
    this.roundTimer = 99;
    this.overtimeTriggered = false;
    this.enemies = [];
    this.projectiles = [];
    this.lockedTarget = null;
    this.glitchShrine = null;
    this.fieldWeapons = [];

    if (!fromResume) this.healSquadBetweenWaves(0.25, true);
    if (this.player.mods.startOrbs > 0) {
      this.player.chakraOrbs = Math.min(4, this.player.chakraOrbs + this.player.mods.startOrbs);
    }

    const scaleMult = 1 + (this.endlessFloor - 1) * 0.32;
    const isBossFloor = this.endlessFloor % 2 === 0;
    window.SFX.setBgmMode(isBossFloor ? 'boss' : 'battle');
    const bossKeys = ['zabuza_boss', 'orochi_boss', 'pain_boss', 'madara_boss', 'astral_empress', 'eclipse_overlord', 'crimson_valkyrie'];

    document.getElementById('hud-mode-badge').textContent = `THÁP TẦNG ${this.endlessFloor}`;
    this.showWaveBanner('THÁP NGHỊCH CẢNH VÔ TẬN', `TẦNG ${this.endlessFloor} ${isBossFloor ? '— BOSS TAI ƯƠNG!' : ''}`);

    if (isBossFloor) {
      const bKey = bossKeys[Math.floor((this.endlessFloor / 2 - 1) % bossKeys.length)];
      this.spawnBoss(bKey, scaleMult);
      this.spawnMob('rogue_jonin', scaleMult, 0);
      this.spawnMob('archer', scaleMult, 1);
    } else {
      const count = Math.min(8, 3 + Math.floor(this.endlessFloor / 2));
      const mobTypes = ['bandit', 'archer', 'bomber', 'elite_samurai', 'rogue_jonin'];
      for (let i = 0; i < count; i++) {
        const mType = mobTypes[(i + this.endlessFloor) % mobTypes.length];
        this.spawnMob(mType, scaleMult, i);
      }
      this.spawnGlitchShrine();
    }

    this.activeTargetEnemy = this.enemies[0] || null;
    this.syncShadowClones();
  }

  startBossRushFight() {
    const bossList = window.GAME_DATA.hologramBosses || [];
    const bossInfo = bossList.find(b => b.id === this.hologramBossId) || bossList[0];
    this.hologramBossId = bossInfo.id;
    this.hologramTier = this.hologramTier || 1;
    this.bgTheme = bossInfo.bgTheme || 'astral';
    this.roundTimer = 150;
    this.overtimeTriggered = false;
    this.enemies = [];
    this.projectiles = [];
    this.lockedTarget = null;
    this.glitchShrine = null;
    window.SFX.setBgmMode('boss');

    this.player.x = 320;
    this.player.y = Math.round((this.groundMinY + this.groundMaxY) / 2);
    this.player.z = 0;
    this.player.dir = 1;
    this.healSquadBetweenWaves(1.0, true);
    this.player.chakraOrbs = Math.min(4, 2 + (this.player.mods.startOrbs || 0));

    if (this.bossRushDraftEnabled) {
      this.bossRushDraftsLeft = 4;
      this.openUpgradeModal('ĐỘT KÍCH HOLOGRAM — CHỌN ẤN CHÚ KHỞI ĐẦU (1/4)', false);
      return;
    }
    this.spawnBossRushTarget();
  }

  spawnBossRushTarget() {
    const bossList = window.GAME_DATA.hologramBosses || [];
    const bossInfo = bossList.find(b => b.id === this.hologramBossId) || bossList[0];
    const tierCfg = this.getHologramTierConfig(this.hologramTier || 1);
    this.roundTimer = 150;
    this.overtimeTriggered = false;
    window.SFX.setBgmMode('boss');

    this.spawnBoss(bossInfo.id, tierCfg.hpMult);
    const boss = this.enemies[0];
    if (boss) {
      boss.atk = Math.round(boss.atk * tierCfg.atkMult);
      boss.aiLevel = 2 + this.hologramTier;
      boss.name = `${boss.name} [BẬC ${tierCfg.roman}]`;
    }
    this.syncShadowClones();
    document.getElementById('hud-mode-badge').textContent = `HOLOGRAM ${tierCfg.roman} • ${bossInfo.icon}`;
    this.showWaveBanner(
      `ĐỘT KÍCH BOSS — HOLOGRAM BẬC ${tierCfg.roman}`,
      `${bossInfo.name} (HP x${tierCfg.hpMult} • ATK x${tierCfg.atkMult})`
    );
  }

  applyWaveStartShields() {
    if (!this.player || this.player.dead) return;
    let shieldPct = 0;
    if (this.equippedEcho === 'echo_valkyrie') shieldPct += 0.15;
    if (this.equippedGearSet === 'set_aegis') shieldPct += 0.22;
    if (this.isCampaignOps() && this.activeOpsLoadout && this.activeOpsLoadout.armor_vest) {
      shieldPct += 0.30;
    }
    if (shieldPct > 0) {
      const shAmt = Math.round(this.player.maxHp * shieldPct);
      this.player.shield = Math.min(this.player.maxHp * 0.75, Math.max(this.player.shield, shAmt));
    }
  }

  healSquadBetweenWaves(ratio = 0.25, reviveKo = true) {
    if (!this.player) return;
    const effRatio = (ratio < 1.0 && this.mode !== 'training' && this.chaosMods && this.chaosMods.hardcoreHeal) ? ratio * 0.5 : ratio;
    if (this.player.charStates) {
      for (const cid in this.player.charStates) {
        const st = this.player.charStates[cid];
        if (!st || !st.maxHp) continue;
        if (st.hp <= 0 && !reviveKo) continue;
        const base = Math.max(0, st.hp || 0);
        st.hp = Math.min(st.maxHp, Math.max(reviveKo ? Math.round(st.maxHp * 0.35) : 0, base + Math.round(st.maxHp * effRatio)));
      }
      const curSt = this.player.charStates[this.player.charId];
      if (curSt && curSt.maxHp) {
        this.player.maxHp = curSt.maxHp;
        this.player.hp = Math.min(this.player.maxHp, curSt.hp);
      }
    } else {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * effRatio));
    }
    this.applyWaveStartShields();
  }

  returnToTitle() {
    if (this.running && this.player && !this.player.dead) {
      this.saveMidRunState();
    }
    this.running = false;
    this.paused = false;
    window.SFX.setBgmMode('title');
    const dojoBar = document.getElementById('dojo-toolbar');
    if (dojoBar) dojoBar.classList.add('hidden');
    const brModal = document.getElementById('bossrush-modal');
    if (brModal) brModal.classList.add('hidden');
    const opsHud = document.getElementById('ops-hud-panel');
    if (opsHud) opsHud.classList.add('hidden');
    const lowHpVig = document.getElementById('low-hp-vignette');
    if (lowHpVig) lowHpVig.classList.add('hidden');
    this.hideCommsDialogue();
    const bountyEl = document.getElementById('tactical-bounty-pill');
    if (bountyEl) bountyEl.classList.add('hidden');
    if (this.mode === 'bossrush' || this.mode === 'operations') {
      this.mode = 'campaign';
    }
    document.getElementById('hud-layer').classList.add('hidden');
    document.getElementById('upgrade-modal').classList.add('hidden');
    document.getElementById('result-modal').classList.add('hidden');
    this.renderCharSelectGrid();
    this.syncResumeButton();
    this.renderStartLoadoutSummary();
    this.selectGameMode(this.mode || 'campaign');
    document.getElementById('start-screen').classList.remove('hidden');
  }

  startCampaignWave(fromResume = false) {
    const stage = window.GAME_DATA.stages[this.stageIdx];
    if (!stage) {
      this.showResultModal(true);
      return;
    }

    const wave = stage.waves[this.waveIdx];
    this.bgTheme = stage.bgTheme;
    this.roundTimer = 99;
    this.overtimeTriggered = false;
    this.enemies = [];
    this.projectiles = [];
    this.lockedTarget = null;
    this.glitchShrine = null;
    window.SFX.setBgmMode(wave.isBoss ? 'boss' : 'battle');

    if (!fromResume) this.healSquadBetweenWaves(0.25, true);
    if (this.player.mods.startOrbs > 0) {
      this.player.chakraOrbs = Math.min(4, this.player.chakraOrbs + this.player.mods.startOrbs);
    }

    document.getElementById('hud-mode-badge').textContent = `Ải ${this.stageIdx + 1}-${this.waveIdx + 1}`;
    this.showWaveBanner(stage.name, wave.title);

    const scaleMult = 1 + (this.stageIdx * 0.45) + (this.waveIdx * 0.2);

    if (wave.isBoss) {
      this.spawnBoss(wave.bossType, scaleMult);
    } else if (this.waveIdx >= 1 || this.stageIdx >= 1) {
      this.spawnGlitchShrine();
    }

    wave.enemies.forEach((group) => {
      for (let i = 0; i < group.count; i++) {
        this.spawnMob(group.type, scaleMult, i);
      }
    });

    this.activeTargetEnemy = this.enemies[0] || null;
    this.syncShadowClones();
  }

  spawnMob(type, scaleMult, idx) {
    const templates = {
      bandit: { name: 'Hạ Nhẫn Phản Bội', avatar: '🥷', hp: 230, atk: 20, speed: 3.6, color: '#64748b' },
      archer: { name: 'Ám Bộ Phóng Tiêu', avatar: '🎯', hp: 185, atk: 24, speed: 3.4, color: '#eab308' },
      bomber: { name: 'Nhẫn Giả Bùa Nổ', avatar: '🧨', hp: 250, atk: 30, speed: 4.1, color: '#f97316' },
      elite_samurai: { name: 'Thiết Giáp Võ Sĩ', avatar: '👹', hp: 420, atk: 32, speed: 3.1, color: '#38bdf8' },
      rogue_jonin: { name: 'Thượng Nhẫn Lưu Vong', avatar: '⚡', hp: 520, atk: 38, speed: 4.4, color: '#a855f7' }
    };
    const t = templates[type] || templates.bandit;
    const isChaos = this.mode !== 'training';
    const chaosHpMult = (isChaos && this.chaosMods.brutal) ? 1.40 : 1.0;
    const chaosAtkMult = (isChaos && this.chaosMods.brutal) ? 1.30 : 1.0;
    const chaosSpdMult = (isChaos && this.chaosMods.blitz) ? 1.25 : 1.0;
    const chaosAiBoost = (isChaos && this.chaosMods.glitchSurge) ? 1 : 0;
    const spawnX = Math.min(this.arenaWidth - 100, this.player.x + 380 + idx * 110 + Math.random() * 160);
    const spawnY = this.groundMinY + 30 + Math.random() * (this.groundMaxY - this.groundMinY - 50);

    const mob = new window.ShinobiEntity({
      name: t.name,
      avatar: t.avatar,
      charId: 'kaito',
      team: 'enemy',
      enemyType: type,
      x: spawnX,
      y: spawnY,
      dir: -1,
      maxHp: Math.round(t.hp * scaleMult * chaosHpMult),
      atk: Math.round(t.atk * scaleMult * chaosAtkMult),
      speed: t.speed * chaosSpdMult,
      outfitColor: '#1e293b',
      scarfColor: t.color,
      hairColor: '#0f172a',
      aiLevel: this.stageIdx + 1 + chaosAiBoost
    });
    this.enemies.push(mob);
  }

  spawnBoss(bossType, scaleMult) {
    const bosses = {
      zabuza_boss: {
        name: 'Huyết Vụ Trảm Quỷ: Kirigami',
        title: 'Canh Vòng Vàng để Đàn Đao (Parry)!',
        avatar: '🗡️',
        charId: 'kaito',
        hp: 1550,
        atk: 44,
        bars: 3,
        outfitColor: '#0f172a',
        scarfColor: '#38bdf8'
      },
      orochi_boss: {
        name: 'Xà Ma Hoàng: Jakuryu',
        title: 'Chúa Tể Cấm Thuật Cổ Đại',
        avatar: '🐍',
        charId: 'ren',
        hp: 2400,
        atk: 54,
        bars: 4,
        outfitColor: '#3b0764',
        scarfColor: '#a855f7'
      },
      pain_boss: {
        name: 'Thiên Đạo Thần Quân: Nagami',
        title: 'Thần La Vạn Tượng — Thủ Lĩnh Hội Hư Không',
        avatar: '👁️',
        charId: 'ren',
        hp: 3400,
        atk: 65,
        bars: 5,
        outfitColor: '#111827',
        scarfColor: '#dc2626'
      },
      madara_boss: {
        name: 'Hư Không Đế Quân: Mukuro',
        title: 'Thần Ma Lục Đạo Tối Thượng',
        avatar: '☄️',
        charId: 'ren',
        hp: 4600,
        atk: 76,
        bars: 6,
        outfitColor: '#450a0a',
        scarfColor: '#f43f5e'
      },
      astral_empress: {
        name: 'Tinh Nguyệt Nữ Đế: Tsukuyomi',
        title: 'Chủ Nhân Cung Điện Hư Không',
        avatar: '🌌',
        charId: 'yami',
        hp: 5800,
        atk: 84,
        bars: 7,
        outfitColor: '#1e1b4b',
        scarfColor: '#c084fc'
      },
      eclipse_overlord: {
        name: 'Hỗn Mang Nhật Thực Vương: Kagutsuchi',
        title: 'Bóng Tối Vĩnh Cửu — Chương VI (Update 1.4)',
        avatar: '🌑',
        charId: 'ren',
        hp: 7400,
        atk: 96,
        bars: 8,
        outfitColor: '#290918',
        scarfColor: '#f59e0b'
      },
      crimson_valkyrie: {
        name: 'Huyết Giáp Nguyên Soái: Valkyrie',
        title: 'Chiến Thần Cơ Giới — Chương VII (Update 1.5)',
        avatar: '⚔️',
        charId: 'akane',
        hp: 9200,
        atk: 108,
        bars: 9,
        outfitColor: '#450a0a',
        scarfColor: '#ef4444'
      }
    };
    const b = bosses[bossType] || bosses.zabuza_boss;
    const isChaos = this.mode !== 'training';
    const chaosHpMult = (isChaos && this.chaosMods.brutal) ? 1.40 : 1.0;
    const chaosAtkMult = (isChaos && this.chaosMods.brutal) ? 1.30 : 1.0;
    const chaosSpdMult = (isChaos && this.chaosMods.blitz) ? 1.25 : 1.0;
    const chaosAiBoost = (isChaos && this.chaosMods.glitchSurge) ? 1 : 0;
    const boss = new window.ShinobiEntity({
      name: b.name,
      title: b.title,
      avatar: b.avatar,
      charId: b.charId,
      team: 'enemy',
      isBoss: true,
      x: Math.min(this.arenaWidth - 180, this.player.x + 520),
      y: Math.round((this.groundMinY + this.groundMaxY) / 2),
      dir: -1,
      maxHp: Math.round(b.hp * scaleMult * chaosHpMult),
      hpBars: b.bars,
      atk: Math.round(b.atk * chaosAtkMult),
      speed: 4.5 * chaosSpdMult,
      outfitColor: b.outfitColor,
      scarfColor: b.scarfColor,
      hairColor: bossType === 'pain_boss' ? '#f97316' : (bossType === 'eclipse_overlord' ? '#fbbf24' : '#e2e8f0'),
      aiLevel: this.stageIdx + 2 + chaosAiBoost
    });
    boss.bossType = bossType;
    this.enemies.unshift(boss);
    this.activeTargetEnemy = boss;
    window.SFX.setBgmMode('boss');
    this.showBossWarning(b.name, b.title);
    if (window.GAME_DATA && window.GAME_DATA.campaignDialogues && window.GAME_DATA.campaignDialogues.bosses[bossType]) {
      const bq = window.GAME_DATA.campaignDialogues.bosses[bossType];
      this.showCommsDialogue(b.avatar || '👹', b.name, bq.intro, 'THÁCH ĐẤU BOSS', true, 4600);
    }
  }

  startDuelRound() {
    const opData = window.GAME_DATA.duelOpponents[this.duelRound];
    if (!opData) {
      this.showResultModal(true);
      return;
    }

    const themes = ['konoha', 'forest', 'valley', 'astral'];
    this.bgTheme = themes[this.duelRound % themes.length];
    this.roundTimer = 99;
    this.overtimeTriggered = false;
    this.enemies = [];
    this.projectiles = [];
    this.lockedTarget = null;
    this.glitchShrine = null;
    this.fieldWeapons = [];
    window.SFX.setBgmMode('battle');

    this.player.x = 380;
    this.player.y = Math.round((this.groundMinY + this.groundMaxY) / 2);
    this.player.z = 0;
    this.player.dir = 1;
    this.healSquadBetweenWaves(1.0, true);
    this.player.chakraOrbs = Math.min(4, 2 + (this.player.mods.startOrbs || 0));

    const chTemplate = window.GAME_DATA.characters[opData.charId];
    const rival = new window.ShinobiEntity({
      name: opData.name,
      title: opData.title,
      avatar: chTemplate.avatar,
      charId: opData.charId,
      team: 'enemy',
      isBoss: true,
      x: 980,
      y: this.player.y,
      dir: -1,
      maxHp: Math.round(1150 * opData.hpMult * (this.chaosMods.brutal ? 1.4 : 1.0)),
      hpBars: opData.round >= 4 ? 3 : 2,
      atk: Math.round(40 * opData.atkMult * (this.chaosMods.brutal ? 1.3 : 1.0)),
      speed: 5.0 * (this.chaosMods.blitz ? 1.25 : 1.0),
      aiLevel: opData.aiLevel + (this.chaosMods.glitchSurge ? 1 : 0),
      startOrbs: 2
    });

    this.enemies.push(rival);
    this.activeTargetEnemy = rival;
    this.syncShadowClones();

    document.getElementById('hud-mode-badge').textContent = `QUYẾT ĐẤU VÒNG ${opData.round}/${window.GAME_DATA.duelOpponents.length}`;
    this.showWaveBanner(`QUYẾT ĐẤU TRƯỜNG 1V1 — VÒNG ${opData.round}`, `${this.player.name} VS ${opData.name}`);
  }

  syncShadowClones() {
    if (!this.player) return;
    let desiredClones = this.player.mods.bonusClones || 0;
    if (this.player.pathCounts.clone >= 6) desiredClones += 3;
    else if (this.player.pathCounts.clone >= 4) desiredClones += 2;
    else if (this.player.pathCounts.clone >= 2) desiredClones += 1;

    const regularClones = this.clones.filter(c => !c.isOutroPhantom);
    while (regularClones.length < desiredClones) {
      const c = this.spawnShadowClone();
      regularClones.push(c);
    }
  }

  spawnShadowClone() {
    const offset = (this.clones.length % 2 === 0 ? -75 : 75);
    const cloneDmgRatio = this.player.pathCounts.clone >= 4 ? 0.75 : 0.5;
    const clone = new window.ShinobiEntity({
      name: `${this.player.name} (Phân Thân)`,
      charId: this.player.charId,
      team: 'player',
      isClone: true,
      x: this.player.x + offset,
      y: Math.max(this.groundMinY, Math.min(this.groundMaxY, this.player.y + (Math.random() - 0.5) * 60)),
      dir: this.player.dir,
      maxHp: Math.round(this.player.maxHp * 0.35),
      atk: Math.round(this.player.getEffectiveAtk() * cloneDmgRatio),
      speed: this.player.speed * 0.95,
      mods: this.player.mods,
      cloneLife: 18
    });
    window.SFX.playSubstitution();
    window.VFX.spawnSmokePuff(clone.x, clone.y, 10, 14, '#a855f7');
    this.clones.push(clone);
    return clone;
  }

  // ==================== BULLET TIME (PERFECT DODGE / PARRY) ====================
  triggerBulletTime(duration = 0.55) {
    this.bulletTimeTimer = Math.max(this.bulletTimeTimer, duration);
    this.timeScale = 0.28;
    if (this.renderer3d && this.renderer3d.triggerFovKick) this.renderer3d.triggerFovKick(-4.2);
    document.getElementById('fx-overlay').classList.remove('hidden');
  }

  // Weapon 4★ Passive: Thiên Lôi Tuyệt Ảnh Kiếm — shoots 3 lightning slash waves!
  fireThunderEdgeWaves(caster) {
    const c = caster || this.player;
    if (!c) return;
    window.SFX.playLightning();
    [-1.4, 0, 1.4].forEach((vy) => {
      this.projectiles.push(new window.Projectile({
        x: c.x + c.dir * 32,
        y: c.y,
        z: c.z + 32,
        vx: c.dir * 14,
        vy,
        radius: 36,
        dmg: c.getEffectiveAtk() * 1.15,
        owner: c,
        type: 'slash_wave',
        color: '#38bdf8',
        life: 0.75,
        pierce: true,
        knockup: 6.5,
        element: 'lightning'
      }));
    });
  }

  // Triple-Resonator Chain Execution ("Tam Tuyệt Hợp Kích") when attacking Vibration-Broken target
  executeTripleChainFinisher(target) {
    if (!target || target.dead || !target.executionReady || !this.player) return;
    target.executionReady = false;
    this.finisherCount++;

    this.triggerBulletTime(0.55);
    this.hitstopTimer = Math.max(this.hitstopTimer || 0, 0.055);
    if (this.renderer3d && this.renderer3d.triggerFovKick) this.renderer3d.triggerFovKick(-6.2);
    window.SFX.playUltimateCutin();
    if (window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
    this.addScreenShake(15, 0.38);

    // Spawn 2 Resonance Echo Phantoms of the active Solo Fighter flanking the broken target
    const chData = window.GAME_DATA.characters[this.player.charId];
    [1, -1].forEach((sideDir, i) => {
      const offset = 58 + i * 12;
      const phantom = new window.ShinobiEntity({
        name: `${chData ? chData.name : this.player.name} (Tàn Ảnh)`,
        charId: this.player.charId,
        team: 'player',
        isClone: true,
        isOutroPhantom: true,
        x: Math.max(60, Math.min(this.arenaWidth - 60, target.x - sideDir * offset)),
        y: target.y,
        dir: sideDir,
        maxHp: 9999,
        atk: Math.round(this.player.getEffectiveAtk() * 0.9),
        speed: this.player.speed,
        mods: this.player.mods,
        cloneLife: 1.4
      });
      phantom.invulnTimer = 1.4;
      this.clones.push(phantom);
      window.VFX.spawnAfterimage(phantom, chData ? chData.primaryColor : '#fde047');
    });

    // 3-Element Combination Slash VFX + Sky Thunder
    window.VFX.spawnSlashArc(target.x, target.y, 40, 1, '#38bdf8', 145, 0.55);
    window.VFX.spawnSlashArc(target.x, target.y, 40, -1, '#f43f5e', 145, -0.55);
    window.VFX.spawnSlashArc(target.x, target.y, 35, 1, '#c084fc', 155, 0.08);
    window.VFX.spawnSkyThunder(target.x, target.y, '#fde047', 7);
    window.VFX.spawnShockwave(target.x, target.y, 220, '#fde047', 0.42);
    window.VFX.spawnHitFlare(target.x, target.y, target.z + 30, '#f472b6', 96, 0.26);
    window.VFX.triggerScreenFlash('#fde047', 0.24, 4.0);
    window.VFX.spawnDamageText(target.x, target.y, target.z + 95, '⚔️ TUYỆT KỸ KẾT LIỄU!! (+10 💎)', 'glitch');

    const voidExec = !!(this.player.mods && this.player.mods.glitchVoidExecute);
    const bonusDmg = Math.round(this.player.getEffectiveAtk() * (voidExec ? 7.2 : 3.6));
    target.hp -= bonusDmg;
    this.totalDamageDealt += bonusDmg;
    window.VFX.spawnDamageText(target.x, target.y, target.z + 30, `${bonusDmg}!`, 'crit');

    if (voidExec) {
      const healAmt = Math.round(this.player.maxHp * 0.20);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmt);
      window.VFX.spawnDamageText(this.player.x, this.player.y, 50, `💀 +${healAmt} HP (HƯ KHÔNG TRẢM)`, 'heal');
      for (const e of this.enemies) {
        if (e.dead || e === target || e.brokenTimer > 0) continue;
        e.vibrationGauge = Math.max(0, e.vibrationGauge - 50);
        if (e.vibrationGauge <= 0) {
          e.brokenTimer = 4.0;
          e.executionReady = true;
        }
      }
    }

    this.addCrystals(10);
    this.unlockAchievement('triple_finisher');
    if (target.hp <= 0) {
      this.handleEntityDeath(target, this.player);
    }
  }

  // ==================== COMBAT DAMAGE, PARRY & VIBRATION BREAK ====================
  applyDamage(attacker, target, rawDmg, opts = {}) {
    if (!target || target.dead || target.invulnTimer > 0) return;

    const wasBrokenBefore = target.brokenTimer > 0;

    // 1. Check Wuthering Waves GOLDEN CIRCLE PARRY (ĐÀN ĐAO!)
    if (attacker && attacker.team === 'player' && opts.canParry && target.parryWindowTimer > 0) {
      target.parryWindowTimer = 0;
      target.aiParryStrikePending = false;
      target.hitStunTimer = 1.1;

      window.SFX.playParryClang();
      this.triggerBulletTime(0.48);
      this.hitstopTimer = Math.max(this.hitstopTimer || 0, 0.055);
      if (this.renderer3d && this.renderer3d.triggerFovKick) this.renderer3d.triggerFovKick(-5.2);
      if (this.renderer3d && this.renderer3d.triggerImpactLight) {
        this.renderer3d.triggerImpactLight(target.x, target.y, target.z + 28, '#fde047', 6.8, this);
      }
      this.addScreenShake(14, 0.32);

      // Massive golden parry spark burst + starburst flare & impact screen flash!
      window.VFX.spawnHitSpark(target.x, target.y, target.z + 20, '#fde047', 28, 1.8);
      window.VFX.spawnHitFlare(target.x, target.y, target.z + 24, '#fde047', 88, 0.22);
      window.VFX.triggerScreenFlash('#fde047', 0.26, 4.4);
      window.VFX.spawnSlashArc(target.x, target.y, 35, 1, '#fde047', 125, 0.5);
      window.VFX.spawnSlashArc(target.x, target.y, 35, -1, '#ffffff', 125, -0.5);
      window.VFX.spawnShockwave(target.x, target.y, 130, '#fde047', 0.25);
      window.VFX.spawnDamageText(target.x, target.y, target.z + 75, '⚡ ĐÀN ĐAO THÀNH CÔNG (PARRY!)', 'crit');
      this.parryCount++;
      this.unlockAchievement('first_parry');
      this.notifyBountyProgress('parry_break', 1);
      this.triggerEchoResonance('parry');

      if (this.equippedWeapon === 'wpn_thunder_edge') {
        this.fireThunderEdgeWaves(this.player);
      }

      // Shred 42% Vibration Strength & bonus damage
      opts.vibrationDmg = (opts.vibrationDmg || 10) + 42;
      rawDmg *= 2.1;

      if (this.player) {
        this.player.addForteAndConcerto(32, 28);
        this.player.addChakraProgress(50);
      }
    }

    let dmg = rawDmg;

    // Kaito Outro Buff: +30% Skill Damage
    if (this.player && attacker && attacker.team === 'player' && opts.isSkill && this.player.outroBuffTimer > 0 && this.player.outroBuffType === 'kaito') {
      dmg *= 1.30;
    }

    // Bonus damage against Vibration-Broken enemies (+35%, or +70% with Glitch Armor Shred) & Superconduct (+25%)
    if (target.brokenTimer > 0) {
      dmg *= (this.player && this.player.mods && this.player.mods.glitchArmorShred) ? 1.70 : 1.35;
    }
    if (target.superconductTimer > 0) {
      dmg *= 1.25;
    }

    // Airborne bonus damage
    if (target.z > 20 && attacker && attacker.mods) {
      const airBonus = (attacker.mods.airborneBonus || 0) + (attacker.pathCounts && attacker.pathCounts.blade >= 2 ? 0.35 : 0);
      dmg *= (1 + airBonus);
    }

    // Critical Hit check (includes Solo Concerto Surge +15% Crit!)
    let isCrit = false;
    if (attacker) {
      const yamiOutro = (this.player && attacker.team === 'player' && this.player.outroBuffTimer > 0 && this.player.outroBuffType === 'yami');
      const soloSurge = (this.player && attacker.team === 'player' && this.player.outroBuffTimer > 0 && this.player.outroBuffType === 'solo_surge');
      const styleCrit = (attacker.team === 'player') ? (this.getComboStyleBonus().critChance || 0) : 0;
      const echoCrit = (attacker.team === 'player' && this.player && this.player.echoCritBuffTimer > 0) ? 0.20 : 0;
      let critChance = (attacker.critChance || 0.15) + (attacker.mods ? attacker.mods.critChance : 0) + (yamiOutro ? 0.25 : 0) + (soloSurge ? 0.15 : 0) + styleCrit + echoCrit + (opts.bonusCritChance || 0);
      if (attacker.pathCounts && attacker.pathCounts.blade >= 2) critChance += 0.20;

      if (attacker.ambushCritReady) {
        attacker.ambushCritReady = false;
        isCrit = true;
        dmg *= 2.5;
      } else if (Math.random() < critChance) {
        isCrit = true;
        const critMult = (attacker.critDmg || 1.65) + (attacker.mods ? attacker.mods.critDmg : 0) + (yamiOutro ? 0.40 : 0);
        dmg *= critMult;
      }
    }

    if (target.mods && target.mods.dmgReduction) {
      const effDr = Math.max(-0.25, Math.min(0.75, target.mods.dmgReduction));
      dmg *= (1 - effDr);
    }

    // Update 1.2: Elite Samurai Energy Guard Mitigation / Break (Heavy/Skill shatters it!)
    if (attacker && attacker.team === 'player' && target.guardTimer > 0) {
      const isHeavyOrSkill = !!(opts.isSkill || opts.isUlt || (opts.vibrationDmg && opts.vibrationDmg >= 15) || this.lmbHoldTime >= 0.18 || this.lmbHeavyTriggered);
      if (isHeavyOrSkill) {
        target.guardTimer = 0;
        target.hitStunTimer = Math.max(target.hitStunTimer, 0.85);
        dmg *= 1.35;
        opts.vibrationDmg = (opts.vibrationDmg || 10) + 28;
        window.SFX.playParryClang();
        window.VFX.spawnShockwave(target.x, target.y, 120, '#38bdf8', 0.25);
        window.VFX.spawnDamageText(target.x, target.y, target.z + 75, '💥 PHÁ GIÁP SAMURAI!', 'crit');
      } else {
        dmg *= 0.35;
        window.VFX.spawnDamageText(target.x, target.y, target.z + 45, '🛡️ GIÁP CHẮN', 'status');
      }
    }

    dmg = Math.max(1, Math.round(dmg));

    if (target.shield > 0) {
      if (target.shield >= dmg) {
        target.shield -= dmg;
        dmg = 0;
      } else {
        dmg -= target.shield;
        target.shield = 0;
      }
    }

    target.hp -= dmg;
    target.hitFlashTimer = isCrit ? 0.13 : 0.09;
    target.hitFlashColor = isCrit ? 'gold' : 'white';
    if (target.isPlayer) {
      if (dmg > 0) this.damageTaken += dmg;
      if (dmg >= target.maxHp * 0.10 && window.VFX && window.VFX.triggerScreenFlash) {
        window.VFX.triggerScreenFlash('#ef4444', 0.14, 4.8);
      }
      if (target.charStates && target.charStates[target.charId]) {
        target.charStates[target.charId].hp = Math.max(0, target.hp);
      }
      // Auto-trigger Campaign Med-Stim when HP drops below 25%
      if (this.isCampaignOps() && this.opsMedCharges > 0 && target.hp > 0 && target.hp < target.maxHp * 0.25) {
        this.useOpsMedkit(true);
      }
    } else if (attacker && attacker.team === 'player') {
      if (isCrit || opts.isUlt || (opts.vibrationDmg && opts.vibrationDmg >= 20)) {
        this.hitstopTimer = Math.max(this.hitstopTimer || 0, opts.isUlt ? 0.042 : 0.026);
      } else if (attacker.comboStep >= 3 || opts.isSkill) {
        this.hitstopTimer = Math.max(this.hitstopTimer || 0, 0.016);
      }
    }

    // Vibration Strength Shred (Thanh Độ Bền Wuthering Waves + Superconduct + Akane Outro + Valkyrie Echo + Glitch Armor Shred!)
    if (attacker && attacker.team === 'player' && !wasBrokenBefore) {
      let vibMult = target.superconductTimer > 0 ? 1.35 : 1.0;
      if (this.player && this.player.mods && this.player.mods.glitchArmorShred) vibMult *= 1.60;
      if (this.player && this.player.outroBuffTimer > 0 && this.player.outroBuffType === 'akane') vibMult *= 1.40;
      if (this.equippedEcho === 'echo_valkyrie') vibMult *= 1.20;
      if (this.player && this.player.mods && this.player.mods.vibrationBonus) vibMult *= (1 + this.player.mods.vibrationBonus);
      if (this.isCampaignOps() && this.activeOpsLoadout && this.activeOpsLoadout.ap_rounds) vibMult *= 1.35;
      const vibShred = (opts.vibrationDmg || (opts.isSkill ? 14 : 6)) * vibMult;
      target.vibrationGauge = Math.max(0, target.vibrationGauge - vibShred * (target.isBoss ? 0.65 : 1.1));
      if (target.vibrationGauge <= 0) {
        target.brokenTimer = 4.0;
        target.executionReady = true;
        target.parryWindowTimer = 0;
        target.aiParryStrikePending = false;
        window.SFX.playParryClang();
        if (window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
        this.hitstopTimer = Math.max(this.hitstopTimer || 0, 0.055);
        if (this.renderer3d && this.renderer3d.triggerFovKick) this.renderer3d.triggerFovKick(-4.5);
        this.addScreenShake(12, 0.3);
        this.addCrystals(target.isBoss ? 12 : 4);
        this.unlockAchievement('first_break');
        if (attacker.charId === 'akane') this.unlockAchievement('akane_vanguard');
        if (this.equippedWeapon === 'wpn_crimson_greatsword' && this.player) {
          const gHeal = Math.round(this.player.maxHp * 0.12);
          this.player.heal(gHeal);
          window.VFX.spawnShockwave(target.x, target.y, 195, '#ef4444', 0.38);
          window.VFX.spawnDamageText(target.x, target.y, target.z + 95, '🔥 XÍCH LONG PHÁ THIÊN!', 'crit');
          this.dealAreaDamage(target.x, target.y, 195, this.player.getEffectiveAtk() * 2.5, this.player, { element: 'fire', noStagger: true });
        }
        window.VFX.spawnSmokePuff(target.x, target.y, 15, 20, '#fde047');
        window.VFX.spawnShockwave(target.x, target.y, 160, '#fde047', 0.35);
        window.VFX.spawnLootOrbs(target.x, target.y, target.z, 5);
        window.VFX.spawnDamageText(target.x, target.y, target.z + 80, '💥 PHÁ VỠ ĐỘ BỀN! (+35% SÁT THƯƠNG)', 'crit');
        this.notifyBountyProgress('parry_break', 1);
      }
    }

    if (attacker && attacker.team === 'player') {
      this.totalDamageDealt += dmg;
      this.activeTargetEnemy = target;
      this.incrementCombo();

      if (isCrit && this.player.mods.critVamp > 0) {
        const heal = Math.max(4, Math.round(this.player.maxHp * this.player.mods.critVamp));
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      }
      // Weapon 5★ (1.1): Tàn Nguyệt Hư Không Song Đao — Crits launch piercing 360° Void Scythe wave!
      if (isCrit && this.equippedWeapon === 'wpn_void_crescent' && this.player.voidScytheCd <= 0) {
        this.player.voidScytheCd = 0.45;
        const vAim = this.player.getAimVector ? this.player.getAimVector(this, target) : null;
        const vp = vAim ? vAim.offset(32) : { x: this.player.x + this.player.dir * 32, y: this.player.y };
        const vv = vAim ? vAim.vel(15.5) : { vx: this.player.dir * 15.5, vy: 0 };
        this.projectiles.push(new window.Projectile({
          x: vp.x,
          y: vp.y,
          z: this.player.z + 32,
          vx: vv.vx,
          vy: vv.vy,
          radius: 42,
          dmg: this.player.getEffectiveAtk() * 1.1,
          owner: this.player,
          type: 'slash_wave',
          color: '#e879f9',
          life: 0.8,
          pierce: true,
          knockup: 5.5,
          element: 'glitch'
        }));
      }
      if (attacker.isClone && this.player.mods.cloneLifesteal) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(dmg * 0.12));
      }

      if (isCrit && this.player.pathCounts.blade >= 6) {
        this.player.cooldowns.skill1 = Math.max(0, this.player.cooldowns.skill1 - 0.8);
        if (!target.isBoss && target.hp > 0 && target.hp / target.maxHp < 0.15) {
          target.hp = 0;
          window.VFX.spawnDamageText(target.x, target.y, target.z + 55, 'ÁM BỘ KẾT LIỄU!', 'crit');
        }
      }

      if (this.player.pathCounts.fire >= 2 || opts.element === 'fire') {
        target.burnTimer = 3.2;
      }

      if (opts.element === 'ice' && Math.random() < 0.45) {
        target.freezeTimer = 1.1;
        window.VFX.spawnDamageText(target.x, target.y, target.z + 45, '❄️ ĐÓNG BĂNG!', 'status');
      }

      if (this.player.mods.explosiveTagHit) {
        this.player.hitCountTracker++;
        if (this.player.hitCountTracker % 6 === 0) {
          window.SFX.playFire();
          window.VFX.spawnHitSpark(target.x, target.y, target.z, '#ef4444', 18, 1.4);
          window.VFX.spawnDamageText(target.x, target.y, target.z + 50, '🧨 BÙA NỔ!', 'crit');
          this.dealAreaDamage(target.x, target.y, 110, this.player.getEffectiveAtk() * 1.6, this.player, {
            knockup: 6.5,
            noStagger: true
          });
        }
      }

      const chainCount = (this.player.mods.chainLightning || 0) + (this.player.pathCounts.lightning >= 2 ? 2 : 0);
      if (chainCount > 0 && opts.element !== 'chain' && Math.random() < 0.45) {
        this.triggerChainLightning(target, chainCount, Math.round(dmg * 0.55));
      }
    }

    if (target === this.player && attacker && attacker !== this.player) {
      if (!this.damageIndicators) this.damageIndicators = [];
      if (this.damageIndicators.length > 6) this.damageIndicators.shift();
      this.damageIndicators.push({
        x: attacker.x,
        y: attacker.y,
        life: 0.72,
        maxLife: 0.72,
        isBoss: !!attacker.isBoss
      });
    }

    window.SFX.playHit(opts.isSkill || opts.knockup > 7, isCrit);
    const sparkColor = isCrit ? '#fde047' : (opts.element === 'fire' ? '#f97316' : (opts.element === 'lightning' ? '#38bdf8' : '#ffffff'));
    window.VFX.spawnHitSpark(target.x, target.y, target.z, sparkColor, isCrit ? 16 : 9, isCrit ? 1.3 : 1.0);
    window.VFX.spawnDamageText(target.x, target.y, target.z, isCrit ? `${dmg}!` : dmg, isCrit ? 'crit' : 'normal');

    if (opts.isSkill || isCrit) {
      this.hitstopTimer = opts.isUlt ? 0.08 : 0.03;
    }

    if (!opts.noStagger) {
      target.hitStunTimer = opts.isSkill ? 0.50 : 0.34;
      if (opts.knockup && opts.knockup > 0) {
        target.vz = Math.max(target.vz, opts.knockup);
        target.z = Math.max(target.z, 4);
        if (target.burnTimer > 0 && this.player && this.player.pathCounts.fire >= 4 && !opts.fromBurnPop) {
          window.SFX.playFire();
          window.VFX.spawnSmokePuff(target.x, target.y, target.z, 12, '#f97316');
          this.dealAreaDamage(target.x, target.y, 110, this.player.getEffectiveAtk() * 0.9, this.player, {
            fromBurnPop: true,
            noStagger: true
          });
        }
      } else if (target.z > 8) {
        target.vz = Math.max(target.vz, 5.2);
      }

      if (opts.knockback) {
        target.vx = opts.knockback;
      }
    }

    if (target.hp <= 0) {
      this.handleEntityDeath(target, attacker);
      return;
    }

    // Update 1.2: 1v1 Duel Rival AI Substitution Escape when pressured
    if (!target.isPlayer && this.mode === 'duel' && target.hitStunTimer > 0.12 && target.aiSubCd <= 0 && target.chakraOrbs >= 1) {
      target.aiSubCd = Math.max(4.5, 9.2 - (target.aiLevel || 1) * 0.65);
      const escapeDir = target.x < this.arenaWidth * 0.5 ? 1 : -1;
      target.useSubstitution(this, escapeDir, 0);
      window.VFX.spawnDamageText(target.x, target.y, 70, '🪵 AI THẾ THÂN THOÁT THÂN!', 'status');
    }

    // Triple-Resonator Chain Execution ("Tam Tuyệt Hợp Kích")
    if (attacker && attacker.team === 'player' && wasBrokenBefore && target.brokenTimer > 0 && target.executionReady && (opts.isSkill || this.lmbHoldTime > 0.15 || opts.canParry)) {
      this.executeTripleChainFinisher(target);
    }

    // Update 1.3: Elemental Resonance Reactions on Enemies!
    if (attacker && attacker.team === 'player' && target && !target.dead && opts.element && !opts.fromReaction) {
      this.triggerElementalReaction(attacker, target, opts.element, dmg);
    }
  }

  triggerElementalReaction(attacker, target, elem, baseDmg) {
    const valid = ['fire', 'lightning', 'ice', 'glitch'];
    if (!valid.includes(elem)) return;
    const prev = target.elementAura;
    if (!prev || prev === elem) {
      target.elementAura = elem;
      target.elementAuraTimer = 6.0;
      return;
    }

    target.elementAura = null;
    target.elementAuraTimer = 0;
    this.reactionCount++;
    if (this.reactionCount >= 10) this.unlockAchievement('elemental_master');
    if (this.reactionCount >= 25) this.unlockAchievement('reaction_storm');

    const rxnMult = (this.player && this.player.mods && this.player.mods.glitchElementalStorm) ? 2.0 : 1.0;

    const pair = [prev, elem].sort().join('+');
    if (this.renderer3d && this.renderer3d.triggerImpactLight) {
      const rxCol = pair === 'fire+lightning' ? '#f97316' : (pair === 'ice+lightning' ? '#22d3ee' : (pair === 'fire+ice' ? '#fb923c' : '#d946ef'));
      this.renderer3d.triggerImpactLight(target.x, target.y, target.z + 28, rxCol, 6.2, this);
    }
    if (pair === 'fire+lightning') {
      // Quá Tải (Overload): Explosive AoE blast!
      window.SFX.playFire();
      window.VFX.spawnShockwave(target.x, target.y, 175, '#f97316', 0.35);
      window.VFX.spawnHitSpark(target.x, target.y, target.z + 20, '#fde047', 22, 1.5);
      window.VFX.spawnDamageText(target.x, target.y, target.z + 82, '💥 QUÁ TẢI (OVERLOAD)!', 'crit');
      this.dealAreaDamage(target.x, target.y, 145, Math.max(45, attacker.getEffectiveAtk() * 1.9 * rxnMult), this.player, {
        knockup: 8.5,
        fromReaction: true,
        noStagger: true
      });
    } else if (pair === 'ice+lightning') {
      // Siêu Dẫn (Superconduct): +25% DMG taken & +35% Vibration Shred for 5.5s!
      window.SFX.playLightning();
      target.superconductTimer = 5.5;
      window.VFX.spawnShockwave(target.x, target.y, 150, '#22d3ee', 0.32);
      window.VFX.spawnDamageText(target.x, target.y, target.z + 82, '⚡ SIÊU DẪN! (-PHÒNG THỦ)', 'status');
    } else if (pair === 'fire+ice') {
      // Tan Chảy (Melt): 1.5x Instant Melt Strike!
      window.SFX.playHit(true, true);
      window.VFX.spawnHitSpark(target.x, target.y, target.z + 20, '#fb923c', 18, 1.4);
      window.VFX.spawnDamageText(target.x, target.y, target.z + 82, '🔥 TAN CHẢY (MELT x1.5)!', 'crit');
      this.applyDamage(this.player, target, Math.max(50, Math.round((baseDmg * 0.5 + attacker.getEffectiveAtk() * 1.4) * rxnMult)), {
        fromReaction: true,
        noStagger: true
      });
    } else {
      // Hư Không Cộng Hưởng (Void Resonance with glitch aura): Pull + Shred Vibration!
      window.SFX.playParryClang();
      window.VFX.spawnShockwave(target.x, target.y, 190, '#c084fc', 0.38);
      window.VFX.spawnDamageText(target.x, target.y, target.z + 82, '🌌 HƯ KHÔNG CỘNG HƯỞNG!', 'glitch');
      this.pullEnemiesToward(target.x, target.y, 260, 40);
      this.dealAreaDamage(target.x, target.y, 155, Math.max(50, attacker.getEffectiveAtk() * 1.75 * rxnMult), this.player, {
        fromReaction: true,
        vibrationDmg: 18,
        noStagger: true
      });
    }

    // Glitch 1.4: Elemental Storm -> Chain Lightning up to 3 enemies!
    if (this.player && this.player.mods && this.player.mods.glitchElementalStorm) {
      this.triggerChainLightning(target, 3, Math.max(30, attacker.getEffectiveAtk() * 1.15));
    }

    // Weapon 6★ Passive (1.4): Hỗn Mang Nhật Thực Kích -> Eclipse Thunder Blast on Reaction!
    if (this.equippedWeapon === 'wpn_eclipse_halberd') {
      window.VFX.spawnSkyThunder(target.x, target.y, '#fbbf24', 5);
      window.VFX.spawnShockwave(target.x, target.y, 170, '#f59e0b', 0.32);
      this.dealAreaDamage(target.x, target.y, 170, Math.max(55, attacker.getEffectiveAtk() * 1.6), this.player, {
        fromReaction: true,
        element: 'chain',
        noStagger: true
      });
    }
  }

  triggerChainLightning(sourceEnemy, jumps, dmg) {
    let current = sourceEnemy;
    const visited = new Set([sourceEnemy]);
    window.SFX.playLightning();

    for (let i = 0; i < jumps; i++) {
      let best = null;
      let bestDist = 260;
      for (const e of this.enemies) {
        if (e.dead || visited.has(e)) continue;
        const d = Math.hypot(e.x - current.x, e.y - current.y);
        if (d < bestDist) {
          bestDist = d;
          best = e;
        }
      }
      if (!best) break;
      visited.add(best);
      window.VFX.spawnLightningBolt(current.x, current.y, current.z + 30, best.x, best.y, best.z + 30, '#38bdf8', 3.5);
      this.applyDamage(this.player, best, dmg, { element: 'chain', noStagger: true });
      current = best;
    }
  }

  dealAreaDamage(cx, cy, radius, dmg, owner, opts = {}) {
    const team = owner ? owner.team : 'player';
    const targets = this.getOpponents(team);
    let count = 0;
    for (const t of targets) {
      if (t.dead || t.invulnTimer > 0) continue;
      const dist = Math.hypot(t.x - cx, (t.y - cy) * 1.4);
      if (dist <= radius) {
        count++;
        this.applyDamage(owner, t, dmg, opts);
      }
    }
    return count;
  }

  pullEnemiesToward(cx, cy, radius, strength) {
    for (const e of this.enemies) {
      if (e.dead) continue;
      const dx = cx - e.x;
      const dy = cy - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist < radius && dist > 12) {
        e.x += (dx / dist) * strength;
        e.y += (dy / dist) * (strength * 0.6);
      }
    }
  }

  handleEntityDeath(entity, killer) {
    if (entity.dead) return;
    entity.dead = true;
    entity.hp = 0;

    window.VFX.spawnSmokePuff(entity.x, entity.y, entity.z, 20, '#e2e8f0');

    if (entity.isPlayer) {
      if (entity.mods && entity.mods.glitchEclipseRevive && !this.eclipseReviveUsed) {
        this.eclipseReviveUsed = true;
        entity.dead = false;
        entity.hp = Math.round(entity.maxHp * 0.60);
        if (entity.charStates && entity.charStates[entity.charId]) {
          entity.charStates[entity.charId].hp = entity.hp;
        }
        entity.hitStunTimer = 0;
        entity.freezeTimer = 0;
        entity.invulnTimer = 2.0;
        this.unlockAchievement('raika_savior');
        window.SFX.playUltimateCutin();
        this.addScreenShake(14, 0.35);
        window.VFX.spawnShockwave(entity.x, entity.y, 260, '#f59e0b', 0.45);
        window.VFX.spawnDamageText(entity.x, entity.y, 92, '🐦‍🔥 NHẬT THỰC TÁI SINH! (+60% HP & NỔ 280%)', 'glitch');
        for (const op of this.enemies) {
          if (!op.dead) {
            window.VFX.spawnSkyThunder(op.x, op.y, '#fbbf24', 6);
            this.applyDamage(entity, op, entity.getEffectiveAtk() * 2.8, { knockup: 12.5, isSkill: true, element: 'fire' });
          }
        }
        return;
      }
      if (entity.charStates && entity.charStates[entity.charId]) {
        entity.charStates[entity.charId].hp = 0;
      }
      if (window.Telemetry) {
        window.Telemetry.recordDeathCause(
          killer ? killer.name : 'Sát Thương Chiến Trường',
          this.mode,
          window.Telemetry.captureContextSummary(this)
        );
      }
      this.clearMidRunSave();
      this.addScreenShake(14, 0.45);
      setTimeout(() => this.showResultModal(false), 750);
      return;
    }

    if (entity.team === 'enemy') {
      this.totalKills++;
      this.notifyBountyProgress('kills', 1);
      if (entity.enemyType === 'bomber') {
        window.VFX.spawnDamageText(entity.x, entity.y, 65, '💣 BÙA NỔ TỬ SĨ!', 'crit');
        entity.spawnTelegraph(this, entity.x, entity.y, 115, 0.9, 1.45, {
          color: '#f97316',
          knockup: 8.5,
          allowDead: true
        });
      }
      if (this.lockedTarget === entity) this.lockedTarget = null;
      this.addCombatCrystals(entity.isBoss ? 40 : 4);
      // Battlefield Weapon Drop on Boss / Elite Kill (Higher chance if player is currently Unarmed!)
      if (this.mode !== 'duel' && this.mode !== 'training') {
        const isElite = entity.enemyType === 'elite_samurai' || entity.enemyType === 'rogue_jonin';
        const dropChance = entity.isBoss ? 0.55 : (isElite ? (this.isUnarmed() ? 0.45 : 0.16) : 0);
        if (dropChance > 0 && Math.random() < dropChance && (this.fieldWeapons || []).filter(f => !f.picked).length < 3) {
          this.spawnFieldWeapon(entity.x, entity.y);
        }
      }
      if (entity.isBoss && this.mode !== 'duel') {
        this.unlockAchievement('boss_slayer');
        if (entity.bossType === 'madara_boss') this.unlockAchievement('void_sovereign');
        if (entity.bossType === 'astral_empress') this.unlockAchievement('astral_conqueror');
        if (entity.bossType === 'eclipse_overlord') this.unlockAchievement('eclipse_slayer');
        if (entity.bossType === 'crimson_valkyrie') this.unlockAchievement('valkyrie_slayer');
      }
      if (this.isCampaignOps()) {
        if (entity.isOpsHvt) {
          this.collectOpsLoot(this.rollOpsLoot(this.opsSector >= 3 ? 'red' : 'gold'), entity.x, entity.y);
          if (this.opsContract && this.opsContract.type === 'hvt' && !this.opsContract.done) {
            this.opsContract.done = true;
            this.unlockOpsVaultCrate('Đã tiêu diệt Mục Tiêu HVT');
          }
        }
        if (entity.isRogueOperator) {
          this.collectOpsLoot(this.rollOpsLoot(Math.random() < 0.35 ? 'red' : 'gold'), entity.x, entity.y);
          if (this.opsContract && this.opsContract.type === 'rogue_squad' && !this.opsContract.done) {
            const leftRogues = this.enemies.filter(e => !e.dead && e.isRogueOperator);
            if (leftRogues.length === 0) {
              this.opsContract.done = true;
              this.unlockOpsVaultCrate('Đã hạ gục Đội Đặc Vụ Địch');
            }
          }
        }
        if (entity.isBoss && !entity.isOpsHvt && !entity.isRogueOperator) {
          this.collectOpsLoot(this.rollOpsLoot('gold'), entity.x - 20, entity.y);
          this.collectOpsLoot(this.rollOpsLoot(this.opsSector >= 2 ? 'red' : 'gold'), entity.x + 20, entity.y);
          this.addCombatCrystals(20 + this.opsSector * 8);
        }
      }
      if (entity.isGlitchBounty) {
        this.addCrystals(45);
        this.unlockAchievement('shrine_breaker');
        if (this.player) {
          const glitches = window.GAME_DATA.upgrades.filter(u => u.rarity === 'glitch');
          const unowned = glitches.filter(g => !this.player.collectedUpgrades.some(c => c.id === g.id));
          const pool = unowned.length > 0 ? unowned : glitches;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (pick) {
            this.selectUpgradeCard(pick, true);
            this.showToast(pick.icon, 'PHẦN THƯỞNG CỔNG DỊ BIẾN', pick.name, `${pick.desc} (+45 💎)`);
          }
        }
      }
      window.VFX.spawnLootOrbs(entity.x, entity.y, entity.z, entity.isBoss ? 8 : 3);

      // Update 1.8: Crimson Gear Set Passive — Killing an enemy grants +10% maxHp Shield!
      if (this.player && !this.player.dead && this.equippedGearSet === 'set_crimson') {
        const kSh = Math.round(this.player.maxHp * 0.10);
        this.player.shield = Math.min(this.player.maxHp * 0.75, (this.player.shield || 0) + kSh);
      }

      if (this.player && this.player.mods.resetS1OnKill) {
        this.player.cooldowns.skill1 = 0;
        window.VFX.spawnDamageText(this.player.x, this.player.y, 60, '⚡ XÓA HỒI CHIÊU E!', 'glitch');
      }

      if (entity.burnTimer > 0 && this.player && this.player.pathCounts.fire >= 4) {
        window.SFX.playFire();
        this.dealAreaDamage(entity.x, entity.y, 120, this.player.getEffectiveAtk() * 1.4, this.player, {
          knockup: 7.5,
          fromBurnPop: true
        });
      }

      const aliveEnemies = this.enemies.filter(e => !e.dead);
      this.activeTargetEnemy = aliveEnemies[0] || null;

      if (aliveEnemies.length === 0) {
        if (this.mode === 'training') {
          setTimeout(() => {
            if (this.mode === 'training' && this.running && this.enemies.filter(e => !e.dead).length === 0) {
              this.spawnMob('elite_samurai', 1.0, 0);
              this.activeTargetEnemy = this.enemies[0] || null;
            }
          }, 1200);
        } else if (this.isCampaignOps()) {
          const sector = this.getOpsSectorConfig(this.opsSector);
          if (!this.opsBossSpawned && sector.bossType && !(this.opsExtraction && this.opsExtraction.active)) {
            this.opsBossSpawned = true;
            setTimeout(() => {
              if (!this.running || !this.player || this.player.dead || !this.isCampaignOps()) return;
              window.SFX.setBgmMode('boss');
              this.spawnBoss(sector.bossType, sector.scaleMult);
              this.spawnMob(this.opsSector >= 3 ? 'rogue_jonin' : 'bandit', sector.scaleMult, 0);
              this.spawnMob('archer', sector.scaleMult, 1);
              this.activeTargetEnemy = this.enemies.find(e => !e.dead && e.isBoss) || this.enemies[0] || null;
              const modeBadge = document.getElementById('hud-mode-badge');
              if (modeBadge) modeBadge.textContent = `CHƯƠNG ${sector.roman || this.opsSector} • BOSS!`;
              this.renderOpsHud();
            }, 550);
          } else if (!this.opsExtraction || !this.opsExtraction.active) {
            this.markCampaignChapterCleared(this.opsSector);
            this.openOpsExtractionPhase();
          }
        } else {
          setTimeout(() => this.onWaveOrRoundCleared(), 650);
        }
      }
    }
  }

  onWaveOrRoundCleared() {
    if (!this.running || this.player.dead) return;

    if (this.mode === 'bossrush') {
      const clearTime = Math.max(0.1, Number((this.runElapsedTime || 0.1).toFixed(1)));
      const tierCfg = this.getHologramTierConfig(this.hologramTier || 1);
      if (!this.metaSave.hologramRecords) this.metaSave.hologramRecords = {};
      const recKey = `${this.hologramBossId}_t${this.hologramTier}`;
      const prev = this.metaSave.hologramRecords[recKey];
      if (!prev) {
        const gained = this.addCombatCrystals(tierCfg.reward);
        this.showToast('🏆', 'HOLOGRAM CHINH PHỤC', 'Thưởng Lần Đầu!', `Đánh bại Hologram Bậc ${tierCfg.roman} trong ${clearTime}s (+${gained} 💎)!`);
      }
      if (!prev || clearTime < prev.bestTime) {
        this.metaSave.hologramRecords[recKey] = { bestTime: clearTime };
      }
      this.saveMetaProgression();
      if (this.hologramTier >= 3) this.unlockAchievement('hologram_tier3');
      if (this.hologramTier >= 5) this.unlockAchievement('hologram_tier5');
      this.showResultModal(true);
      return;
    }

    this.addCombatCrystals(15);
    if (this.roundTimer >= 60 && this.player) {
      const bonusSpeed = this.addCombatCrystals(10);
      window.VFX.spawnDamageText(this.player.x, this.player.y, 95, `⚡ THƯỞNG TỐC ĐỘ S-RANK (+${bonusSpeed} 💎)!`, 'glitch');
    }
    this.saveBestRecords();

    if (this.mode === 'campaign') {
      const stage = window.GAME_DATA.stages[this.stageIdx];
      this.waveIdx++;
      if (this.waveIdx >= stage.waves.length) {
        this.stageIdx++;
        this.waveIdx = 0;
      }
      if (this.stageIdx >= window.GAME_DATA.stages.length) {
        this.showResultModal(true);
        return;
      }
      this.openUpgradeModal('HOÀN THÀNH ĐỢT CHIẾN ĐẤU — CHỌN LỐI NÂNG CẤP');
    } else if (this.mode === 'duel') {
      this.duelRound++;
      if (this.duelRound >= window.GAME_DATA.duelOpponents.length) {
        this.showResultModal(true);
        return;
      }
      this.openUpgradeModal(`THẮNG HIỆP ${this.duelRound} — CƯỜNG HÓA ĐỘI HÌNH TRƯỚC HIỆP TIẾP THEO`);
    } else {
      this.endlessFloor++;
      this.saveBestRecords();
      if (this.endlessFloor - 1 >= 5) this.unlockAchievement('tower_5');
      if (this.endlessFloor - 1 >= 10) this.unlockAchievement('tower_10');
      this.openUpgradeModal(`VƯỢT QUA TẦNG ${this.endlessFloor - 1} — CHỌN ẤN CHÚ LEO THÁP NGHỊCH CẢNH`);
    }
  }

  // ==================== UPGRADE MODAL ====================
  openUpgradeModal(tagText, forceGlitchOnly = false) {
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    this.paused = true;
    document.getElementById('upgrade-modal-tag').textContent = tagText;
    this.populateUpgradeCards(forceGlitchOnly);
    document.getElementById('upgrade-modal').classList.remove('hidden');
  }

  populateUpgradeCards(forceGlitchOnly = false) {
    const container = document.getElementById('upgrade-cards-container');
    container.innerHTML = '';
    document.getElementById('reroll-count').textContent = this.rerollsLeft;
    document.getElementById('btn-reroll-upgrades').disabled = this.rerollsLeft <= 0;

    const synBar = document.getElementById('modal-synergy-bar');
    synBar.innerHTML = '';
    Object.values(window.GAME_DATA.paths).forEach((p) => {
      const count = this.player.pathCounts[p.id] || 0;
      const chip = document.createElement('div');
      chip.className = `synergy-progress-chip ${count >= 2 ? 'active' : ''}`;
      chip.innerHTML = `<span>${p.icon} ${p.name}:</span> <b style="color:${p.color}">${count}</b>`;
      synBar.appendChild(chip);
    });

    const ownedIds = new Set((this.player ? this.player.collectedUpgrades : []).map(c => c.id));
    const isRepeatableStatCard = (c) => {
      if (!c || c.rarity === 'glitch' || !c.effect) return false;
      const numericKeys = ['atkMult', 'skillDmgMult', 'ultDmgMult', 'atkSpeed', 'cdr', 'critChance', 'critDmg', 'airborneBonus', 'dmgReduction', 'chakraGainMult', 'startOrbs', 'bonusClones', 'chainLightning', 'critVamp', 'ultRefundOrbs', 'maxHpBonus'];
      const keys = Object.keys(c.effect);
      return keys.length > 0 && keys.every(k => numericKeys.includes(k));
    };
    let pool = forceGlitchOnly
      ? window.GAME_DATA.upgrades.filter(u => u.rarity === 'glitch' && !ownedIds.has(u.id))
      : window.GAME_DATA.upgrades.filter(u => !ownedIds.has(u.id));
    if (pool.length < 3) {
      const fallback = forceGlitchOnly
        ? window.GAME_DATA.upgrades.filter(u => u.rarity === 'glitch' && !pool.some(p => p.id === u.id))
        : window.GAME_DATA.upgrades.filter(u => !pool.some(p => p.id === u.id) && isRepeatableStatCard(u));
      pool = [...pool, ...fallback];
    }
    const picked = [];
    let drawPool = pool;
    if (!forceGlitchOnly && this.mode !== 'training' && this.chaosMods && this.chaosMods.glitchSurge) {
      drawPool = [];
      pool.forEach((c) => {
        const weight = c.rarity === 'glitch' ? 3 : 1;
        for (let w = 0; w < weight; w++) drawPool.push(c);
      });
    }
    for (let i = 0; i < 3 && drawPool.length > 0; i++) {
      const idx = Math.floor(Math.random() * drawPool.length);
      const chosen = drawPool[idx];
      picked.push(chosen);
      drawPool = drawPool.filter(c => c.id !== chosen.id);
    }
    this.currentDraftCards = picked;

    const rarityLabels = {
      rare: 'Ấn Chú Thượng Cấp',
      epic: 'Bí Truyền Tiên Nhân',
      legendary: 'Huyền Thoại Lục Đạo',
      glitch: '⚡ LỖI ĐỘT BIẾN HỆ THỐNG'
    };

    picked.forEach((card, i) => {
      const pathInfo = window.GAME_DATA.paths[card.path];
      const nextCount = (this.player.pathCounts[card.path] || 0) + 1;
      let synPreview = `Mốc hệ ${pathInfo.name}: ${nextCount} ấn chú`;
      if (pathInfo.synergies[nextCount]) {
        synPreview = `✨ KÍCH HOẠT NGAY: ${pathInfo.synergies[nextCount]}`;
      }

      const el = document.createElement('div');
      el.className = `upgrade-card rarity-${card.rarity}`;
      el.innerHTML = `
        <div class="card-top-badges">
          <span class="card-path-badge" style="color:${pathInfo.color}">${pathInfo.icon} ${pathInfo.name}</span>
          <span class="card-rarity-badge" style="color:${pathInfo.color}">${rarityLabels[card.rarity]}</span>
        </div>
        <div class="card-icon-huge">${card.icon}</div>
        <div class="card-title">${card.name}</div>
        <div class="card-desc">${card.desc}</div>
        <div class="card-synergy-preview">${synPreview}</div>
        <div class="card-hotkey-badge">[Phím ${i + 1}]</div>
      `;
      el.addEventListener('click', () => this.selectUpgradeCard(card));
      container.appendChild(el);
    });
  }

  selectUpgradeCard(card, keepArena = false, silent = false) {
    if (!this.player) return;
    if (!silent) window.SFX.playUpgradePick(card.rarity === 'glitch');

    this.player.collectedUpgrades.push(card);
    this.player.pathCounts[card.path] = (this.player.pathCounts[card.path] || 0) + 1;

    const ef = card.effect;
    const m = this.player.mods;
    if (ef.atkMult) m.atkMult += ef.atkMult;
    if (ef.skillDmgMult) m.skillDmgMult += ef.skillDmgMult;
    if (ef.ultDmgMult) m.ultDmgMult += ef.ultDmgMult;
    if (ef.atkSpeed) m.atkSpeed += ef.atkSpeed;
    if (ef.cdr) m.cdr = Math.min(0.70, m.cdr + ef.cdr);
    if (ef.critChance) m.critChance += ef.critChance;
    if (ef.critDmg) m.critDmg += ef.critDmg;
    if (ef.airborneBonus) m.airborneBonus += ef.airborneBonus;
    if (ef.dmgReduction) m.dmgReduction = Math.min(0.65, m.dmgReduction + ef.dmgReduction);
    if (ef.chakraGainMult) m.chakraGainMult += ef.chakraGainMult;
    if (ef.startOrbs) m.startOrbs += ef.startOrbs;
    if (ef.bonusClones) m.bonusClones += ef.bonusClones;
    if (ef.chainLightning) m.chainLightning += ef.chainLightning;
    if (ef.critVamp) m.critVamp += ef.critVamp;
    if (ef.ultRefundOrbs) m.ultRefundOrbs += ef.ultRefundOrbs;

    if (ef.maxHpBonus) {
      this.player.maxHp += ef.maxHpBonus;
      this.player.hp += ef.maxHpBonus;
      if (this.player.charStates) {
        for (const cid in this.player.charStates) {
          const st = this.player.charStates[cid];
          if (st && st.maxHp) {
            st.upgradeBonusHp = (st.upgradeBonusHp || 0) + ef.maxHpBonus;
            st.maxHp += ef.maxHpBonus;
            if (st.hp > 0) st.hp += ef.maxHpBonus;
          }
        }
      }
    }

    [
      'firePillarCombo', 'skillLavaZone', 'explosiveTagHit', 'fireDragonS1',
      'flashStrikeAfterSkill', 'airborneThunder', 'comboOverdrive',
      'cloneExplosion', 'cloneAirSlam', 'cloneLifesteal',
      'juggleExtend', 'slashWave', 'guaranteedAmbushCrit',
      'freeSubstitution', 'explodingLog', 'chakraShield',
      'glitchCloneSkillCast', 'glitchKamuiVortex', 'glitchTimeStopSub',
      'resetS1OnKill', 'glitchSusanooAura',
      'glitchAutoParry', 'glitchInfiniteConcerto', 'glitchMeteorPlunge',
      'glitchVoidExecute', 'glitchQuadPhantom',
      'glitchElementalStorm', 'glitchForteCascade', 'glitchEclipseRevive',
      'glitchCrimsonOverdrive', 'glitchArmorShred', 'glitchTacticalAirdrop'
    ].forEach((flag) => {
      if (ef[flag]) m[flag] = true;
    });

    document.getElementById('upgrade-count-badge').textContent = this.player.collectedUpgrades.length;
    if (this.player.collectedUpgrades.filter(c => c.rarity === 'glitch').length >= 3) {
      this.unlockAchievement('glitch_collector');
    }
    document.getElementById('player-level-badge').textContent = `Cấp ${this.player.collectedUpgrades.length + 1}`;
    if (!silent) {
      document.getElementById('upgrade-modal').classList.add('hidden');
      this.paused = false;
    }

    if (!keepArena) {
      if (this.mode === 'bossrush' && this.bossRushDraftsLeft > 0) {
        this.bossRushDraftsLeft--;
        if (this.bossRushDraftsLeft > 0) {
          const stepNum = 5 - this.bossRushDraftsLeft;
          const isGlitchPick = this.bossRushDraftsLeft === 1;
          this.openUpgradeModal(
            isGlitchPick
              ? 'ĐỘT KÍCH HOLOGRAM — CHỌN LỖI ĐỘT BIẾN (4/4)'
              : `ĐỘT KÍCH HOLOGRAM — CHỌN ẤN CHÚ (${stepNum}/4)`,
            isGlitchPick
          );
          return;
        }
        this.spawnBossRushTarget();
        return;
      }
      if (this.isCampaignOps()) {
        this.startOpsSector(false);
        this.saveMidRunState();
      } else if (this.mode === 'duel') {
        this.startDuelRound();
      } else if (this.mode === 'endless') {
        this.startEndlessFloor();
        this.saveMidRunState();
      }
    }
  }

  // ==================== UPDATE 1.8: DRIFT-FREE EQUIPMENT ENGINE & LIVE IN-MATCH CUSTOMIZATION ====================
  applyPlayerEquipmentState(isInitial = false) {
    if (!this.player || !this.player.mods) return;
    const next = this.computeLoadoutBonuses(this.equippedEcho, this.equippedWeapon, this.equippedGearSet, this.activeStance);
    const prev = (!isInitial && this.appliedEquipDelta) ? this.appliedEquipDelta : {
      atkMult: 0, skillDmgMult: 0, atkSpeed: 0, cdr: 0, critChance: 0, critDmg: 0,
      dmgReduction: 0, hpPct: 0, speedPct: 0, chainLightning: 0, vibrationBonus: 0, crystalBonus: 0, healBonus: 0
    };
    const modKeys = ['atkMult', 'skillDmgMult', 'atkSpeed', 'cdr', 'critChance', 'critDmg', 'dmgReduction', 'speedPct', 'chainLightning', 'vibrationBonus', 'crystalBonus', 'healBonus'];
    for (const k of modKeys) {
      const curVal = Number(this.player.mods[k] || 0);
      this.player.mods[k] = Number((curVal + (next[k] - prev[k])).toFixed(4));
    }

    // Drift-free squad MaxHP recalculation preserving current HP ratio
    if (this.player.charStates) {
      if (this.player.charStates[this.player.charId]) {
        this.player.charStates[this.player.charId].hp = Math.max(0, this.player.hp);
      }
      for (const cid in this.player.charStates) {
        const st = this.player.charStates[cid];
        if (!st) continue;
        const base = st.baseMaxHp || st.maxHp || 1100;
        const upg = st.upgradeBonusHp || 0;
        const oldMax = st.maxHp || base;
        const newMax = Math.max(100, Math.round((base + upg) * (1 + (next.hpPct || 0))));
        st.maxHp = newMax;
        if (st.hp !== null && st.hp > 0) {
          st.hp = isInitial ? newMax : Math.min(newMax, Math.max(1, Math.round((st.hp / Math.max(1, oldMax)) * newMax)));
        }
      }
      const curSt = this.player.charStates[this.player.charId];
      if (curSt && curSt.maxHp) {
        this.player.maxHp = curSt.maxHp;
        this.player.hp = Math.min(this.player.maxHp, curSt.hp !== null ? curSt.hp : this.player.maxHp);
      }
    }
    this.appliedEquipDelta = { ...next };
  }

  liveSwapEquipment(kind, id) {
    if (!this.player || !this.running) return false;
    if (kind === 'gearSet') {
      if (!(this.metaSave.unlockedGearSets || ['set_ronin']).includes(id)) return false;
      this.equippedGearSet = id;
      this.metaSave.equippedGearSet = id;
    } else if (kind === 'weapon') {
      if (id !== 'none' && !(this.metaSave.unlockedWeapons || ['wpn_katana_default']).includes(id)) return false;
      this.equippedWeapon = id;
      this.metaSave.equippedWeapon = id;
    } else if (kind === 'echo') {
      if (!(this.metaSave.unlockedEchoes || ['echo_samurai']).includes(id)) return false;
      this.equippedEcho = id;
      this.metaSave.equippedEcho = id;
    } else {
      return false;
    }
    this.applyPlayerEquipmentState(false);
    if (kind === 'weapon') {
      this.updateSkillWheelIcons();
      this.renderCharSelectGrid();
      if (this.player && this.player.cooldowns) {
        this.player.cooldowns.skill2 = Math.min(this.player.cooldowns.skill2 || 0, 1.5);
      }
      if (id === 'none') {
        if (window.SFX && window.SFX.playPunch) window.SFX.playPunch(false, false);
      } else if (window.SFX && window.SFX.playWeaponEquip) {
        window.SFX.playWeaponEquip();
      }
    }
    this.saveMetaProgression();
    this.unlockAchievement('live_tactician');
    if (window.Telemetry) {
      window.Telemetry.recordControl('liveTweaks');
      window.Telemetry.logEvent('LIVE_SWAP', `${kind} -> ${id}`);
    }
    if (kind !== 'weapon') window.SFX.playUpgradePick(false);
    this.renderLiveTweakPanel();
    this.updateHUD();
    return true;
  }

  liveSetStance(stanceId) {
    const valid = ((window.GAME_DATA && window.GAME_DATA.tacticalStances) || []).some(s => s.id === stanceId);
    if (!valid) return false;
    this.activeStance = stanceId;
    this.metaSave.activeStance = stanceId;
    if (this.running && this.player) {
      this.applyPlayerEquipmentState(false);
      this.unlockAchievement('live_tactician');
      if (window.Telemetry) {
        window.Telemetry.recordControl('liveTweaks');
        window.Telemetry.logEvent('LIVE_STANCE', stanceId);
      }
      this.renderLiveTweakPanel();
      this.updateHUD();
    }
    this.saveMetaProgression();
    window.SFX.playChakraOrb();
    return true;
  }

  liveReorderSquad(fromIdx, toIdx) {
    if (!this.running || !this.player) return false;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= this.squadOrder.length || toIdx >= this.squadOrder.length || fromIdx === toIdx) return false;
    const activeCharId = this.player.charId;
    const tmp = this.squadOrder[fromIdx];
    this.squadOrder[fromIdx] = this.squadOrder[toIdx];
    this.squadOrder[toIdx] = tmp;
    this.activeSlotIdx = Math.max(0, this.squadOrder.indexOf(activeCharId));
    this.selectedCharId = this.squadOrder[0];
    this.renderSquadSwitcher();
    this.unlockAchievement('live_tactician');
    window.SFX.playChakraOrb();
    this.renderLiveTweakPanel();
    this.updateHUD();
    return true;
  }

  renderLiveTweakPanel() {
    if (!this.running || !this.player || !window.GAME_DATA) return;

    // 1. Tactical Stances
    const stanceGrid = document.getElementById('live-stance-grid');
    if (stanceGrid) {
      stanceGrid.innerHTML = '';
      (window.GAME_DATA.tacticalStances || []).forEach((st) => {
        const active = (this.activeStance || 'balanced') === st.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `stance-card ${active ? 'active' : ''}`;
        btn.innerHTML = `
          <div style="font-weight:900; color:${st.color}; font-size:13px;">${st.icon} ${st.name}${active ? ' ✓' : ''}</div>
          <div style="font-size:11px; color:#94a3b8; margin-top:3px;">${st.desc}</div>
        `;
        btn.addEventListener('click', () => this.liveSetStance(st.id));
        stanceGrid.appendChild(btn);
      });
    }

    // 2. Live Equipment Dropdowns (Weapons include 'none' Bare-Handed option!)
    const fillLiveSel = (selId, list, unlocked, curVal, noneLabel = null) => {
      const sel = document.getElementById(selId);
      if (!sel) return;
      sel.innerHTML = '';
      if (noneLabel) {
        const noneOpt = document.createElement('option');
        noneOpt.value = 'none';
        noneOpt.textContent = noneLabel;
        if (curVal === 'none') noneOpt.selected = true;
        sel.appendChild(noneOpt);
      }
      list.forEach((it) => {
        const isTrial = it.id === curVal && !unlocked.includes(it.id);
        if (!unlocked.includes(it.id) && !isTrial) return;
        const opt = document.createElement('option');
        opt.value = it.id;
        opt.textContent = isTrial ? `${it.icon} ${it.name} [Nhặt Trận]` : `${it.icon} ${it.name}`;
        if (it.id === curVal) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.value = curVal;
    };
    fillLiveSel('live-select-gearset', window.GAME_DATA.gearSets || [], this.metaSave.unlockedGearSets || ['set_ronin'], this.equippedGearSet);
    fillLiveSel('live-select-weapon', window.GAME_DATA.weapons || [], this.metaSave.unlockedWeapons || ['wpn_katana_default'], this.equippedWeapon || 'none', '👊 Tay Không (Đánh Bằng Tay)');
    fillLiveSel('live-select-echo', window.GAME_DATA.echoes || [], this.metaSave.unlockedEchoes || ['echo_samurai'], this.equippedEcho);

    // Live Stats Strip
    const strip = document.getElementById('live-stats-strip');
    if (strip) {
      const effDr = Math.round(Math.max(-25, Math.min(75, (this.player.mods.dmgReduction || 0) * 100)));
      const spdPct = Math.round(((this.player.mods.speedPct || 0)) * 100);
      strip.innerHTML = `
        <span>❤️ HP: <b style="color:#4ade80;">${Math.round(this.player.hp)}/${this.player.maxHp}</b></span>
        <span>⚔️ ATK: <b style="color:#fbbf24;">${Math.round(this.player.getEffectiveAtk())}</b></span>
        <span>💥 Chí Mạng: <b style="color:#f472b6;">${Math.round((this.player.critChance + this.player.mods.critChance) * 100)}%</b></span>
        <span>⏱️ CDR: <b style="color:#38bdf8;">${Math.round((1 - this.player.getCooldownMult()) * 100)}%</b></span>
        <span>🛡️ Giảm ST: <b style="color:#c084fc;">${effDr}%</b></span>
        <span>💨 Tốc Chạy: <b style="color:#34d399;">+${spdPct}%</b></span>
      `;
    }

    // 3. Quick In-Match Weapon / Bare-Handed Switcher (Solo 1-Character Mode)
    const reorderEl = document.getElementById('live-squad-reorder');
    if (reorderEl) {
      reorderEl.innerHTML = '';
      const unlockedWpns = this.metaSave.unlockedWeapons || ['wpn_katana_default'];
      const curWpnId = this.equippedWeapon || 'none';
      const choices = [
        { id: 'none', icon: '👊', name: 'Tay Không', sub: 'Đánh bằng tay • Khóa KN2/KN3' },
        ...(window.GAME_DATA.weapons || []).filter(w => unlockedWpns.includes(w.id) || w.id === curWpnId).map(w => ({
          id: w.id,
          icon: w.icon,
          name: unlockedWpns.includes(w.id) ? w.name : `${w.name} [Nhặt Trận]`,
          sub: `${w.skills && w.skills.skill2 ? w.skills.skill2.shortName : ''} / ${w.skills && w.skills.skill3 ? w.skills.skill3.shortName : ''}`
        }))
      ];
      choices.forEach((item) => {
        const isActive = curWpnId === item.id;
        const card = document.createElement('div');
        card.className = `live-squad-card ${isActive ? 'active-slot' : ''}`;
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <div>
            <span>${item.icon} ${item.name}</span>
            <div style="font-size:10px; color:${isActive ? '#22d3ee' : '#94a3b8'};">${isActive ? '✓ Đang dùng' : item.sub}</div>
          </div>
        `;
        card.addEventListener('click', () => this.liveSwapEquipment('weapon', item.id));
        reorderEl.appendChild(card);
      });
    }

    // 4. Quick Control & UX Toggles
    const togglesEl = document.getElementById('live-quick-toggles');
    if (togglesEl) {
      const defs = [
        ['autoLockOn', '🎯 Tự Khóa Mục Tiêu'],
        ['attackAssist', '🧲 Hút Mục Tiêu'],
        ['inputBuffer', '⚡ Đệm Lệnh 0.22s'],
        ['compactHud', '✨ HUD Tối Giản'],
        ['hideJoystick', '🖥️ Ẩn Joystick PC'],
        ['showPerfOverlay', '📊 Thanh FPS (F3)'],
        ['graphicsQuality', '🎨 Đồ Họa Cao (Ultra)'],
        ['renderMode', '🌐 Chế Độ 3D WebGL']
      ];
      togglesEl.innerHTML = '';
      defs.forEach(([key, label]) => {
        const on = key === 'graphicsQuality'
          ? this.settings.graphicsQuality !== 'balanced'
          : (key === 'renderMode'
            ? this.is3DActive()
            : ((key === 'compactHud' || key === 'hideJoystick' || key === 'showPerfOverlay') ? !!this.settings[key] : this.settings[key] !== false));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `live-toggle-chip ${on ? 'active' : ''}`;
        btn.textContent = key === 'graphicsQuality'
          ? `🎨 Đồ Họa: ${on ? 'CAO' : 'VỪA (60FPS)'}`
          : (key === 'renderMode'
            ? `🌐 Engine: ${on ? '3D WEBGL' : '2.5D CỔ ĐIỂN'}`
            : `${label}: ${on ? 'BẬT' : 'TẮT'}`);
        btn.addEventListener('click', () => {
          if (key === 'graphicsQuality') {
            this.settings.graphicsQuality = on ? 'balanced' : 'ultra';
          } else if (key === 'renderMode') {
            this.settings.renderMode = on ? '2.5d' : '3d';
          } else {
            this.settings[key] = !on;
          }
          this.saveSettings();
          this.syncSettingsUI();
          this.renderLiveTweakPanel();
          window.SFX.playChakraOrb();
        });
        togglesEl.appendChild(btn);
      });
    }
  }

  togglePerfOverlay(forceState = null) {
    const next = forceState !== null ? !!forceState : !this.settings.showPerfOverlay;
    this.settings.showPerfOverlay = next;
    this.saveSettings();
    const perfChk = document.getElementById('setting-perf-overlay');
    if (perfChk) perfChk.checked = next;
    if (window.Telemetry) window.Telemetry.toggleOverlay(next, this);
    return next;
  }

  switchTelemetryTab(tabId) {
    const tab = tabId || 'perf';
    if (window.Telemetry) window.Telemetry.activeTab = tab;
    document.querySelectorAll('#telemetry-tabs [data-tel-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tel-tab') === tab);
    });
    document.querySelectorAll('[data-tel-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-tel-panel') !== tab);
    });
    if (window.Telemetry) window.Telemetry.renderDashboard(this);
  }

  openTelemetryModal(tabId = 'perf') {
    if (this.running) this.paused = true;
    const modal = document.getElementById('telemetry-modal');
    if (modal) modal.classList.remove('hidden');
    this.switchTelemetryTab(tabId);
  }

  closeTelemetryModal() {
    const modal = document.getElementById('telemetry-modal');
    if (modal) modal.classList.add('hidden');
    if (this.running) {
      const bm = document.getElementById('build-modal');
      const um = document.getElementById('upgrade-modal');
      const otherOpen = (bm && !bm.classList.contains('hidden')) || (um && !um.classList.contains('hidden'));
      if (!otherOpen) this.paused = false;
    }
  }

  // ==================== BUILD / PAUSE / SETTINGS MODAL (TABBED 1.8) ====================
  openBuildModal(initialTab = 'build') {
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    const inRun = !!(this.running && this.player);
    if (inRun) this.paused = true;

    const buildTabBtn = document.querySelector('#build-tabs [data-build-tab="build"]');
    if (buildTabBtn) buildTabBtn.classList.toggle('hidden', !inRun);
    const liveTabBtn = document.querySelector('#build-tabs [data-build-tab="live"]');
    if (liveTabBtn) liveTabBtn.classList.toggle('hidden', !inRun);
    const returnBtn = document.getElementById('btn-return-title');
    if (returnBtn) returnBtn.classList.toggle('hidden', !inRun);
    const resumeBtn = document.getElementById('btn-resume-game');
    if (resumeBtn) resumeBtn.textContent = inRun ? 'Tiếp Tục Chiến Đấu' : 'Đóng Tùy Chỉnh';
    const titleEl = document.getElementById('build-modal-title');
    if (titleEl) {
      titleEl.textContent = inRun
        ? '⚡ TÙY CHỈNH TRONG TRẬN & HỒ SƠ CHIẾN ĐẤU'
        : '🛠️ TÙY CHỈNH NGOÀI TRẬN — ĐIỀU KHIỂN & HIỂN THỊ';
    }

    if (inRun) {
      const statsGrid = document.getElementById('build-stats-grid');
      statsGrid.innerHTML = `
        <div class="stat-box"><div class="stat-label">Máu Tối Đa</div><div class="stat-val">${this.player.maxHp}</div></div>
        <div class="stat-box"><div class="stat-label">Tấn Công</div><div class="stat-val">${Math.round(this.player.getEffectiveAtk())}</div></div>
        <div class="stat-box"><div class="stat-label">Tỉ Lệ Chí Mạng</div><div class="stat-val">${Math.round((this.player.critChance + this.player.mods.critChance) * 100)}%</div></div>
        <div class="stat-box"><div class="stat-label">Giảm Hồi Chiêu</div><div class="stat-val">${Math.round((1 - this.player.getCooldownMult()) * 100)}%</div></div>
      `;

      const synList = document.getElementById('build-synergies-list');
      synList.innerHTML = '';
      Object.values(window.GAME_DATA.paths).forEach((p) => {
        const cnt = this.player.pathCounts[p.id] || 0;
        if (cnt > 0) {
          const div = document.createElement('div');
          div.className = 'synergy-detail-item';
          div.innerHTML = `<b style="color:${p.color}">${p.icon} ${p.name} (${cnt})</b>`;
          Object.entries(p.synergies).forEach(([tier, desc]) => {
            if (cnt >= Number(tier)) {
              div.innerHTML += `<div style="color:#fde68a; margin-top:3px;">✓ ${desc}</div>`;
            }
          });
          synList.appendChild(div);
        }
      });
      if (!synList.innerHTML) {
        synList.innerHTML = `<div class="synergy-detail-item">Chưa kích hoạt cộng hưởng hệ. Hãy hoàn thành đợt để chọn Ấn Chú!</div>`;
      }

      const cardsList = document.getElementById('build-cards-list');
      cardsList.innerHTML = '';
      this.player.collectedUpgrades.forEach((c) => {
        const item = document.createElement('div');
        item.className = 'mini-collected-card';
        item.textContent = `${c.icon} ${c.name}`;
        cardsList.appendChild(item);
      });
      if (!cardsList.innerHTML) {
        cardsList.innerHTML = `<span style="color:#94a3b8; font-size:13px;">Chưa thu thập Ấn Chú nào.</span>`;
      }
      this.renderLiveTweakPanel();
    }

    this.syncSettingsUI();
    this.switchBuildTab(inRun ? initialTab : 'settings');
    document.getElementById('build-modal').classList.remove('hidden');
  }

  closeBuildModal() {
    document.getElementById('build-modal').classList.add('hidden');
    if (this.openedBuildFromUpgrade) {
      this.openedBuildFromUpgrade = false;
      this.paused = true;
      return;
    }
    this.paused = false;
  }

  triggerUltimateCutin(entity) {
    const ch = window.GAME_DATA.characters[entity.charId];
    const wpn = this.getEquippedWeaponData();
    const sk3 = wpn && wpn.skills && wpn.skills.skill3;
    const banner = document.getElementById('ult-cutin');
    if (!banner || !ch) return;
    if (this.ultCutinTimer) {
      clearTimeout(this.ultCutinTimer);
      this.ultCutinTimer = null;
    }
    const artEl = document.getElementById('cutin-portrait-art');
    const nameEl = document.getElementById('cutin-char-name');
    const skillEl = document.getElementById('cutin-skill-name');
    if (artEl) artEl.textContent = (sk3 && sk3.icon) || (wpn && wpn.icon) || ch.avatar;
    if (nameEl) nameEl.textContent = wpn ? `VŨ KHÍ: ${wpn.name.toUpperCase()}` : ch.name.toUpperCase();
    if (skillEl) skillEl.textContent = sk3 ? sk3.name : ch.skills.ult.name;
    banner.classList.add('hidden');
    void banner.offsetWidth;
    banner.classList.remove('hidden');
    if (this.renderer3d && this.renderer3d.triggerFovKick) this.renderer3d.triggerFovKick(-6.5);
    this.ultCutinTimer = setTimeout(() => {
      banner.classList.add('hidden');
      this.ultCutinTimer = null;
    }, 700);
  }

  showBossWarning(name, title, rawHeadline = false) {
    window.SFX.playUltimateCutin();
    const warn = document.getElementById('boss-warning');
    if (!warn) return;
    if (this.bossWarningTimer) {
      clearTimeout(this.bossWarningTimer);
      this.bossWarningTimer = null;
    }
    const nameEl = document.getElementById('boss-warning-name');
    const titleEl = document.getElementById('boss-warning-title');
    if (nameEl) nameEl.textContent = rawHeadline ? name : `${name} XUẤT HIỆN!`;
    if (titleEl) titleEl.textContent = title;
    warn.classList.add('hidden');
    void warn.offsetWidth;
    warn.classList.remove('hidden');
    this.bossWarningTimer = setTimeout(() => {
      warn.classList.add('hidden');
      this.bossWarningTimer = null;
    }, 1920);
  }

  showWaveBanner(sub, title) {
    const wb = document.getElementById('wave-banner');
    if (!wb) return;
    if (this.waveBannerTimer) {
      clearTimeout(this.waveBannerTimer);
      this.waveBannerTimer = null;
    }
    const subEl = document.getElementById('wave-stage-sub');
    const titleEl = document.getElementById('wave-title');
    if (subEl) subEl.textContent = sub;
    if (titleEl) titleEl.textContent = title;
    wb.classList.add('hidden');
    void wb.offsetWidth;
    wb.classList.remove('hidden');
    this.waveBannerTimer = setTimeout(() => {
      wb.classList.add('hidden');
      this.waveBannerTimer = null;
    }, 1620);
  }

  showResultModal(victory) {
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    this.running = false;
    this.hideCommsDialogue();
    const bountyEl = document.getElementById('tactical-bounty-pill');
    if (bountyEl) bountyEl.classList.add('hidden');
    if (window.SFX) {
      if (victory && window.SFX.playChapterClear) window.SFX.playChapterClear();
      else if (!victory && window.SFX.playDefeatChime) window.SFX.playDefeatChime();
    }
    const lowHpVig = document.getElementById('low-hp-vignette');
    if (lowHpVig) lowHpVig.classList.add('hidden');
    this.clearMidRunSave();
    this.saveBestRecords();
    if (this.isCampaignOps() && !victory && !this.opsSettled) {
      this.settleOpsLoot(false);
    }
    if (victory && this.isCampaignOps() && this.opsSector >= 7) this.unlockAchievement('campaign_clear');
    if (victory && this.mode === 'duel') this.unlockAchievement('duel_champion');
    if (victory && this.mode !== 'training' && this.getActiveChaosCount() >= 2) {
      this.unlockAchievement('chaos_conqueror');
    }

    const dps = Math.round(this.totalDamageDealt / Math.max(1, this.runElapsedTime || 1));
    const techScore = (this.parryCount * 15) + (this.perfectDodgeCount * 12) + (this.finisherCount * 20) + (this.reactionCount * 10) + Math.min(100, this.maxComboReached) - Math.min(60, Math.floor(this.damageTaken / 120));
    let rank = 'B';
    if (victory) {
      if (techScore >= 110 || (this.parryCount >= 3 && this.perfectDodgeCount >= 2 && this.maxComboReached >= 40)) {
        rank = 'SSS';
      } else if (techScore >= 55 || this.maxComboReached >= 25) {
        rank = 'S';
      } else {
        rank = 'A';
      }
    } else {
      rank = techScore >= 40 ? 'A' : 'B';
    }

    const rankBadge = document.getElementById('result-rank-badge');
    if (rankBadge) {
      rankBadge.textContent = rank;
      rankBadge.className = `result-rank-badge rank-${rank.toLowerCase()}`;
    }

    let techBonusText = '';
    if (victory && this.mode !== 'training' && (rank === 'SSS' || rank === 'S')) {
      const bonusGem = rank === 'SSS' ? 35 : 15;
      const actualGem = this.addCombatCrystals(bonusGem);
      techBonusText = ` (+${actualGem} 💎 Thưởng Kỹ Thuật Hạng ${rank}!)`;
    }

    // Update 1.7: Apply Competitive Rank RP Delta & Record Run Telemetry
    this.lastRankDelta = this.applyMatchRankDelta(victory, rank);
    if (window.Telemetry) {
      window.Telemetry.recordRunEnd(this, victory, dps, rank);
    }

    if (this.mode !== 'training') {
      if (!this.metaSave.careerStats) {
        this.metaSave.careerStats = { totalRuns: 0, victories: 0, totalKills: 0, totalDamage: 0, totalParries: 0, totalReactions: 0, totalCrystals: 0, bestDps: 0 };
      }
      const cs = this.metaSave.careerStats;
      cs.totalRuns += 1;
      if (victory) cs.victories += 1;
      cs.totalKills += this.totalKills || 0;
      cs.totalDamage += this.totalDamageDealt || 0;
      cs.totalParries += this.parryCount || 0;
      cs.totalReactions += this.reactionCount || 0;
      cs.totalCrystals += this.runCrystalsEarned || 0;
      if (dps > (cs.bestDps || 0)) cs.bestDps = dps;

      if (!Array.isArray(this.metaSave.matchHistory)) this.metaSave.matchHistory = [];
      const squadLabel = this.squadOrder.map(id => {
        const ch = window.GAME_DATA.characters[id];
        return ch ? ch.avatar : id;
      }).join(' ');
      const now = new Date();
      const dateStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${now.getDate()}/${now.getMonth() + 1}`;
      this.metaSave.matchHistory.unshift({
        mode: this.mode,
        victory: !!victory,
        rank,
        dps,
        kills: this.totalKills || 0,
        crystals: this.runCrystalsEarned || 0,
        rpDelta: this.lastRankDelta ? this.lastRankDelta.delta : undefined,
        chaosCount: this.getActiveChaosCount(),
        squadLabel,
        date: dateStr
      });
      this.metaSave.matchHistory = this.metaSave.matchHistory.slice(0, 10);
      this.saveMetaProgression();
    }

    const modal = document.getElementById('result-modal');
    let resultBadge = victory ? 'HUYỀN THOẠI WUTHERING' : 'THẤT BẠI CHIẾN TRƯỜNG';
    let resultTitle = victory ? 'ĐẠI THẮNG VIÊN MÃN!' : 'BẠN ĐÃ GỤC NGÃ...';
    let resultSubtitle = victory
      ? `Bạn đã làm chủ hoàn toàn Đàn Đao, Né Hoàn Hảo, Trọng Kích Forte và Kỹ Năng Vũ Khí!${techBonusText}`
      : 'Mẹo: Canh Vòng Vàng để Đàn Đao (Parry), bấm Chuột Phải để Né Hoàn Hảo, giữ Chuột Trái tung Trọng Kích Forte và trang bị Vũ Khí để mở KN2 (E) / KN3 (R)!';

    let modeStat = `<div class="stat-box"><div class="stat-label">Hạ Gục & Ấn Chú</div><div class="stat-val">${this.totalKills} địch • ${this.player ? this.player.collectedUpgrades.length : 0} thẻ</div></div>`;
    if (this.isCampaignOps()) {
      const stl = this.opsLastSettlement || { keptCount: 0, keptValue: 0, lostCount: 0, lostValue: 0, insuranceRefund: 0 };
      const sec = this.getOpsSectorConfig(this.opsSector);
      const chTag = `Chương ${sec.roman || this.opsSector}`;
      if (victory) {
        resultBadge = `CHIẾN DỊCH — RÚT QUÂN THÀNH CÔNG (${chTag.toUpperCase()})`;
        resultTitle = '🚁 RÚT QUÂN THÀNH CÔNG (EXFIL)!';
        resultSubtitle = `Hoàn thành ${chTag} (${sec.shortName || ''})! Đã chuyển ${stl.keptCount} chiến lợi phẩm vào Kho Đồ Delta (💎 ${stl.keptValue.toLocaleString()})!${techBonusText}`;
      } else {
        resultBadge = `CHIẾN DỊCH — TỬ TRẬN TẠI ${chTag.toUpperCase()} (MIA)`;
        resultTitle = '💀 TỬ TRẬN (MIA) — MẤT ĐỒ BA LÔ!';
        resultSubtitle = `🔒 Két Sắt giữ ${stl.keptCount} món vào Kho (💎 ${stl.keptValue.toLocaleString()}). Mất ${stl.lostCount} món Ba Lô (-${stl.lostValue.toLocaleString()} 💎)${stl.insuranceRefund > 0 ? ` • 📑 Bảo Hiểm hoàn +${stl.insuranceRefund} 💎!` : '!'}`;
      }
      modeStat = `<div class="stat-box"><div class="stat-label">Chương & Kho Chiến Lợi Phẩm</div><div class="stat-val">${chTag} • Cất Kho ${stl.keptCount} món (💎 ${stl.keptValue})</div></div>`;
    } else if (this.mode === 'endless') {
      modeStat = `<div class="stat-box"><div class="stat-label">Tầng Tháp Đạt Được</div><div class="stat-val">TẦNG ${this.endlessFloor}</div></div>`;
    } else if (this.mode === 'bossrush') {
      const tierCfg = this.getHologramTierConfig(this.hologramTier || 1);
      modeStat = `<div class="stat-box"><div class="stat-label">Đột Kích Hologram</div><div class="stat-val">Bậc ${tierCfg.roman} (${(this.runElapsedTime || 0).toFixed(1)}s)</div></div>`;
    }

    const rankDeltaEl = document.getElementById('result-rank-delta-banner');
    if (rankDeltaEl) {
      if (this.lastRankDelta) {
        const rd = this.lastRankDelta;
        rankDeltaEl.classList.remove('hidden');
        rankDeltaEl.classList.toggle('negative', rd.delta < 0);
        if (rd.rookieProtected) {
          rankDeltaEl.textContent = `🛡️ Bảo Hộ Tân Thủ: Không trừ RP • ${rd.newTier.icon} ${rd.newTier.name} (${rd.newRp.toLocaleString()} RP)`;
        } else if (rd.delta >= 0) {
          rankDeltaEl.textContent = `${rd.newTier.icon} ${rd.newTier.name} (${rd.newRp.toLocaleString()} RP) • +${rd.delta} RP${rd.promoted ? ` 🎉 THĂNG HẠNG ${rd.newTier.name.toUpperCase()}!` : ''}${rd.exfilStreak >= 2 ? ` • 🔥 Chuỗi Rút Quân x${rd.exfilStreak}` : ''}`;
        } else {
          rankDeltaEl.textContent = `📉 ${rd.delta} RP • ${rd.newTier.icon} ${rd.newTier.name} (${rd.newRp.toLocaleString()} RP)`;
        }
      } else {
        rankDeltaEl.classList.add('hidden');
      }
    }

    const sellLastBtn = document.getElementById('btn-sell-last-loot');
    if (sellLastBtn) {
      const stl = this.opsLastSettlement || { keptCount: 0, keptValue: 0 };
      if (this.isCampaignOps() && this.lastOpsKeptUids.length > 0 && stl.keptValue > 0) {
        sellLastBtn.classList.remove('hidden');
        sellLastBtn.disabled = false;
        sellLastBtn.textContent = `💰 Bán Nhanh ${stl.keptCount} Món (+${stl.keptValue.toLocaleString()} 💎)`;
      } else {
        sellLastBtn.classList.add('hidden');
      }
    }

    document.getElementById('result-badge').textContent = resultBadge;
    document.getElementById('result-title').textContent = resultTitle;
    document.getElementById('result-subtitle').textContent = resultSubtitle;

    document.getElementById('result-stats-box').innerHTML = `
      <div class="stat-box"><div class="stat-label">Combo Cao Nhất</div><div class="stat-val">${this.maxComboReached} HITS</div></div>
      <div class="stat-box"><div class="stat-label">DPS / Tổng Sát Thương</div><div class="stat-val">${dps.toLocaleString()} DPS (${this.totalDamageDealt.toLocaleString()})</div></div>
      <div class="stat-box"><div class="stat-label">Đàn Đao (Parry)</div><div class="stat-val">${this.parryCount} lần</div></div>
      <div class="stat-box"><div class="stat-label">Né Hoàn Hảo</div><div class="stat-val">${this.perfectDodgeCount} lần</div></div>
      <div class="stat-box"><div class="stat-label">Hợp Kích & Phản Ứng</div><div class="stat-val">${this.finisherCount} Hợp Kích • ${this.reactionCount} Phản Ứng</div></div>
      ${modeStat}
    `;
    modal.classList.remove('hidden');
  }

  getOpponents(team) {
    if (team === 'player') {
      return this.enemies.filter(e => !e.dead);
    } else {
      const list = [];
      if (this.player && !this.player.dead) list.push(this.player);
      for (const c of this.clones) {
        if (!c.dead) list.push(c);
      }
      return list;
    }
  }

  findNearestOpponent(entity, maxDist = 9999) {
    const ops = this.getOpponents(entity.team);
    let best = null;
    let bestD = maxDist;
    for (const op of ops) {
      const d = Math.hypot(op.x - entity.x, op.y - entity.y);
      if (d < bestD) {
        bestD = d;
        best = op;
      }
    }
    return best;
  }

  incrementCombo() {
    this.comboCount++;
    if (this.comboCount > this.maxComboReached) {
      this.maxComboReached = this.comboCount;
    }
    if (this.comboCount === 30) this.unlockAchievement('combo_30');
    if (this.comboCount === 100) this.unlockAchievement('combo_100');
    this.comboTimer = 4.2;

    const comboBox = document.getElementById('combo-display');
    comboBox.classList.remove('hidden');
    comboBox.classList.add('pop');
    setTimeout(() => comboBox.classList.remove('pop'), 85);

    document.getElementById('combo-count').textContent = this.comboCount;
    const rankEl = document.getElementById('combo-rank-text');
    const buffEl = document.getElementById('combo-buff-pill');
    const style = this.getComboStyleBonus();
    if (this.comboCount >= 60) rankEl.textContent = '🔥 CỘNG HƯỞNG THẦN THÁNH (SSS)!!';
    else if (this.comboCount >= 40) rankEl.textContent = '⚡ BIẾN TẤU VÔ SONG (SS)!';
    else if (this.comboCount >= 25) rankEl.textContent = '🌪️ SIÊU CẤP ĐÀN ĐAO (S)!';
    else if (this.comboCount >= 15) rankEl.textContent = '✨ TUYỆT KỸ LIÊN HOÀN (A)!';
    else if (this.comboCount >= 8) rankEl.textContent = '⚔️ NHỊP CHIẾN SẮC BÉN (B)';
    else rankEl.textContent = '⚔️ LIÊN KÍCH NHẪN GIẢ!';
    rankEl.style.color = style.color || '#38bdf8';
    if (buffEl) {
      if (style.label) {
        buffEl.textContent = style.label;
        buffEl.style.borderColor = style.color;
        buffEl.style.color = style.color;
        buffEl.classList.remove('hidden');
      } else {
        buffEl.classList.add('hidden');
      }
    }
    this.notifyBountyProgress('combo', this.comboCount);
  }

  // ==================== LIVE ECHO RESONANCE COMBAT PROCS (7 SIGNATURE ECHO ABILITIES!) ====================
  triggerEchoResonance(reason = 'skill') {
    if (!this.running || !this.player || this.player.dead) return false;
    if ((this.player.echoResonanceCd || 0) > 0) return false;
    const echoId = this.equippedEcho || 'echo_samurai';
    const p = this.player;
    p.echoResonanceCd = 9.0;
    const atk = p.getEffectiveAtk();
    const tgt = (this.lockedTarget && !this.lockedTarget.dead) ? this.lockedTarget : this.findNearestOpponent(p, 520);
    const aim = p.getAimVector ? p.getAimVector(this, tgt) : { ang: p.dir >= 0 ? 0 : Math.PI, offset: (d) => ({ x: p.x + p.dir * d, y: p.y }), vel: (s) => ({ vx: p.dir * s, vy: 0 }) };

    if (echoId === 'echo_samurai') {
      const shAmt = Math.max(25, Math.round(p.maxHp * 0.12));
      p.shield = Math.min(p.maxHp * 0.75, (p.shield || 0) + shAmt);
      if (window.SFX) window.SFX.playChakraOrb();
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(p.x, p.y, 32, '#38bdf8', 5.4, this);
      window.VFX.spawnShockwave(p.x, p.y, 150, '#38bdf8', 0.32);
      window.VFX.spawnDamageText(p.x, p.y, p.z + 82, `👹 DƯ ÂM THIẾT GIÁP (+${shAmt} KHIÊN)!`, 'status');
      this.dealAreaDamage(p.x, p.y, 150, atk * 0.85, p, { knockup: 5.5, vibrationDmg: 16, noStagger: true });
    } else if (echoId === 'echo_kirigami') {
      const sp = aim.offset(38);
      const sv = aim.vel(15.5);
      if (window.SFX) window.SFX.playFire();
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(sp.x, sp.y, 34, '#f43f5e', 5.8, this);
      window.VFX.spawnSlashArc(sp.x, sp.y, 34, p.dir, '#f43f5e', 148, -0.35, 1, aim.ang);
      window.VFX.spawnDamageText(p.x, p.y, p.z + 82, '🗡️ DƯ ÂM: HUYẾT VỤ TRẢM!', 'crit');
      this.projectiles.push(new window.Projectile({
        x: sp.x, y: sp.y, z: 34, vx: sv.vx, vy: sv.vy,
        radius: 46, dmg: atk * 1.35, owner: p, type: 'slash_wave', color: '#f43f5e',
        life: 0.75, pierce: true, knockup: 7.0, element: 'fire'
      }));
    } else if (echoId === 'echo_jakuryu') {
      p.echoCritBuffTimer = 3.5;
      if (window.SFX) window.SFX.playLightning();
      const tx = tgt ? tgt.x : aim.offset(140).x;
      const ty = tgt ? tgt.y : aim.offset(140).y;
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(tx, ty, 34, '#a855f7', 5.8, this);
      window.VFX.spawnLightningBolt(p.x, p.y, 38, tx, ty, 34, '#a855f7', 5);
      window.VFX.spawnShockwave(tx, ty, 130, '#a855f7', 0.28);
      window.VFX.spawnDamageText(p.x, p.y, p.z + 82, '🐍 DƯ ÂM XÀ MA (+20% CHÍ MẠNG 3.5s)!', 'glitch');
      this.dealAreaDamage(tx, ty, 130, atk * 1.2, p, { element: 'lightning', vibrationDmg: 18, noStagger: true });
    } else if (echoId === 'echo_mukuro') {
      const tx = tgt ? tgt.x : aim.offset(130).x;
      const ty = tgt ? tgt.y : aim.offset(130).y;
      if (window.SFX) window.SFX.playFire();
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(tx, ty, 38, '#d946ef', 6.5, this);
      window.VFX.spawnSkyThunder(tx, ty, '#d946ef', 6);
      window.VFX.spawnShockwave(tx, ty, 175, '#c084fc', 0.36);
      window.VFX.spawnDamageText(tx, ty, 88, '☄️ DƯ ÂM: THIÊN THẠCH HƯ KHÔNG!', 'glitch');
      this.dealAreaDamage(tx, ty, 175, atk * 1.65, p, { knockup: 9.5, element: 'glitch', vibrationDmg: 24 });
      this.addScreenShake(9, 0.22);
    } else if (echoId === 'echo_tsukuyomi') {
      p.cooldowns.skill1 = Math.max(0, (p.cooldowns.skill1 || 0) - 1.2);
      p.cooldowns.skill2 = Math.max(0, (p.cooldowns.skill2 || 0) - 1.2);
      if (window.SFX) window.SFX.playIce();
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(p.x, p.y, 36, '#c084fc', 6.0, this);
      window.VFX.spawnShockwave(p.x, p.y, 210, '#c084fc', 0.36);
      window.VFX.spawnDamageText(p.x, p.y, p.z + 82, '🌌 DƯ ÂM TINH NGUYỆT (BĂNG & -1.2s CD)!', 'status');
      for (const op of this.getOpponents(p.team)) {
        if (!op.dead && Math.hypot(op.x - p.x, op.y - p.y) <= 220) {
          op.freezeTimer = Math.max(op.freezeTimer || 0, 1.4);
          this.applyDamage(p, op, atk * 1.05, { element: 'ice', noStagger: true });
        }
      }
    } else if (echoId === 'echo_kagutsuchi') {
      const tx = tgt ? tgt.x : aim.offset(110).x;
      const ty = tgt ? tgt.y : aim.offset(110).y;
      if (window.SFX) { window.SFX.playFire(); window.SFX.playLightning(); }
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(tx, ty, 38, '#fbbf24', 6.8, this);
      window.VFX.spawnShockwave(tx, ty, 185, '#fbbf24', 0.36);
      window.VFX.spawnSkyThunder(tx, ty, '#f97316', 5);
      window.VFX.spawnDamageText(tx, ty, 88, '🌑 DƯ ÂM: BÃO NHẬT THỰC QUÁ TẢI!', 'crit');
      this.dealAreaDamage(tx, ty, 185, atk * 0.85, p, { element: 'fire', noStagger: true });
      this.dealAreaDamage(tx, ty, 185, atk * 0.90, p, { knockup: 8.5, element: 'lightning', vibrationDmg: 24 });
      this.addScreenShake(10, 0.24);
    } else if (echoId === 'echo_valkyrie') {
      const tx = tgt ? tgt.x : aim.offset(120).x;
      const ty = tgt ? tgt.y : aim.offset(120).y;
      if (window.SFX && window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
      if (this.renderer3d && this.renderer3d.triggerImpactLight) this.renderer3d.triggerImpactLight(tx, ty, 40, '#ef4444', 7.0, this);
      window.VFX.spawnSkyThunder(tx, ty, '#ef4444', 7);
      window.VFX.spawnShockwave(tx, ty, 190, '#ef4444', 0.38);
      window.VFX.spawnDamageText(tx, ty, 88, '🛡️ DƯ ÂM: HỎA LỰC QUỸ ĐẠO!', 'crit');
      this.dealAreaDamage(tx, ty, 190, atk * 1.90, p, { knockup: 10.0, element: 'fire', vibrationDmg: 32 });
      this.addScreenShake(11, 0.25);
    }
    return true;
  }

  // ==================== LIVE TACTICAL BOUNTIES (THƯỞNG NÓNG CHIẾN TRƯỜNG) ====================
  rollTacticalBounty(isFirst = false) {
    if (this.mode === 'training' || this.mode === 'duel') {
      this.activeBounty = null;
      this.renderBountyPill();
      return;
    }
    const streak = this.bountyStreak || 0;
    const pool = [
      { kind: 'combo', label: 'Đạt chuỗi Liên Kích', target: 15 + streak * 5, reward: 40 + streak * 10 },
      { kind: 'kills', label: 'Hạ gục Kẻ Địch', target: 4 + streak * 2, reward: 40 + streak * 10 },
      { kind: 'perfect_dodge', label: 'Né Hoàn Hảo', target: 1 + Math.floor(streak / 2), reward: 55 + streak * 12 },
      { kind: 'parry_break', label: 'Đàn Đao / Phá Độ Bền', target: 1 + Math.floor(streak / 2), reward: 55 + streak * 12 }
    ];
    if (this.isCampaignOps()) {
      pool.push({ kind: 'crates', label: 'Mở Hòm Kho Báu', target: 2, reward: 45 + streak * 10 });
    }
    const prevKind = this.activeBounty ? this.activeBounty.kind : null;
    const choices = pool.filter(b => b.kind !== prevKind);
    const pick = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    this.activeBounty = { ...pick, progress: 0 };
    this.renderBountyPill();
    if (!isFirst) {
      this.showToast('🎯', 'THƯỞNG NÓNG MỚI', `${pick.label} (${pick.target})`, `Hoàn thành nhận ngay +💎 ${pick.reward} & +12% HP!`, 'tip');
    }
  }

  notifyBountyProgress(kind, val = 1) {
    if (!this.running || !this.activeBounty || this.activeBounty.kind !== kind) return;
    if (kind === 'combo') {
      this.activeBounty.progress = Math.max(this.activeBounty.progress, val);
    } else {
      this.activeBounty.progress += val;
    }
    if (this.activeBounty.progress >= this.activeBounty.target) {
      const done = this.activeBounty;
      this.bountyStreak = (this.bountyStreak || 0) + 1;
      this.addCombatCrystals(done.reward);
      if (this.player && !this.player.dead) {
        this.player.teamHeal(0.12, this, false);
        window.VFX.spawnShockwave(this.player.x, this.player.y, 145, '#fde047', 0.34);
        window.VFX.spawnDamageText(this.player.x, this.player.y, 92, `🎯 HOÀN THÀNH THƯỞNG NÓNG (+💎 ${done.reward})!`, 'crit');
      }
      if (window.SFX) window.SFX.playUpgradePick(true);
      this.showToast('🎯', 'THƯỞNG NÓNG HOÀN THÀNH!', `${done.label} ✓`, `Nhận ngay +💎 ${done.reward} Tinh Thể & +12% HP!`);
      this.rollTacticalBounty(false);
    } else {
      this.renderBountyPill();
    }
  }

  renderBountyPill() {
    const el = document.getElementById('tactical-bounty-pill');
    if (!el) return;
    if (!this.activeBounty || !this.running) {
      el.classList.add('hidden');
      return;
    }
    const b = this.activeBounty;
    el.classList.remove('hidden');
    el.textContent = `🎯 Thưởng Nóng: ${b.label} (${Math.min(b.progress, b.target)}/${b.target}) • +${b.reward} 💎`;
  }

  // ==================== NON-BLOCKING ANIME TACTICAL COMMS & BOSS DIALOGUE ====================
  showCommsDialogue(avatar, speaker, line, tag = 'LIÊN LẠC', isBoss = false, duration = 4200) {
    const bar = document.getElementById('comms-dialogue-bar');
    if (!bar || !line) return;
    const avEl = document.getElementById('comms-avatar');
    const spEl = document.getElementById('comms-speaker');
    const tagEl = document.getElementById('comms-tag');
    const lineEl = document.getElementById('comms-line');
    if (avEl) avEl.textContent = avatar || (isBoss ? '👹' : '⚡');
    if (spEl) spEl.textContent = speaker || 'Chiến Binh';
    if (tagEl) tagEl.textContent = tag || (isBoss ? 'CẢNH BÁO BOSS' : 'CHIẾN DỊCH');
    if (lineEl) lineEl.textContent = `“${line}”`;
    bar.classList.toggle('boss-voice', !!isBoss);
    bar.classList.remove('hidden');
    if (window.SFX && window.SFX.playCommChime) window.SFX.playCommChime(isBoss);
    if (this._commsTimer) clearTimeout(this._commsTimer);
    this._commsTimer = setTimeout(() => this.hideCommsDialogue(), duration);
  }

  hideCommsDialogue() {
    if (this._commsTimer) {
      clearTimeout(this._commsTimer);
      this._commsTimer = null;
    }
    const bar = document.getElementById('comms-dialogue-bar');
    if (bar) bar.classList.add('hidden');
  }

  addScreenShake(intensity, duration) {
    if (this.settings && (!this.settings.screenShake || this.settings.shakePower === 0)) return;
    const mult = (this.settings && typeof this.settings.shakePower === 'number') ? this.settings.shakePower : 1.0;
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity * mult);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  // ==================== GAMEPAD CONTROLLER SUPPORT (XBOX / PLAYSTATION) ====================
  pollGamepad() {
    if (!navigator.getGamepads) return { gx: 0, gy: 0 };
    const pads = navigator.getGamepads();
    const gp = pads && (pads[0] || pads[1] || pads[2] || pads[3]);
    if (!gp) return { gx: 0, gy: 0 };

    const axX = Math.abs(gp.axes[0] || 0) > 0.18 ? gp.axes[0] : 0;
    const axY = Math.abs(gp.axes[1] || 0) > 0.18 ? gp.axes[1] : 0;

    const justPressed = (idx) => {
      const cur = !!(gp.buttons[idx] && gp.buttons[idx].pressed);
      const prev = !!this.gamepadPrevBtns[idx];
      this.gamepadPrevBtns[idx] = cur;
      return cur && !prev;
    };

    if (justPressed(2)) this.triggerAction('attack');     // X / Square: Attack
    if (justPressed(3)) this.triggerAction('skill1');     // Y / Triangle: KN1 Nhân Vật (Q)
    if (justPressed(4)) this.triggerAction('skill2');     // LB / L1: KN2 Vũ Khí (E)
    if (justPressed(5)) this.triggerAction('ult');        // RB / R1: KN3 Tuyệt Kỹ Vũ Khí (R)
    if (justPressed(7)) this.triggerAction('sub');        // RT / R2: Dodge (Shift/RMB)

    // Right Stick 3D Third-Person Camera Orbit
    if (this.isThirdPerson() && this.renderer3d && gp.axes && gp.axes.length >= 4) {
      const rx = Math.abs(gp.axes[2] || 0) > 0.18 ? gp.axes[2] : 0;
      const ry = Math.abs(gp.axes[3] || 0) > 0.18 ? gp.axes[3] : 0;
      if (rx !== 0 || ry !== 0) this.renderer3d.orbitCamera(rx * 0.045, ry * 0.025);
    }

    return { gx: axX, gy: axY };
  }

  // ==================== MAIN GAME UPDATE & HUD SYNC ====================
  loop(now) {
    const frameDeltaMs = Math.max(1, now - this.lastFrameTime);
    const rawDt = Math.min(0.05, frameDeltaMs / 1000);
    this.lastFrameTime = now;

    if (this.running && !this.paused) {
      this.update(rawDt);
    }

    if (this.is3DActive()) {
      this.renderer3d.render(this);
    } else {
      this.renderer2d.render(this);
    }
    if (window.Telemetry) {
      window.Telemetry.sampleFrame(frameDeltaMs, this);
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  update(rawDt) {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDt;
      return;
    }

    // Bullet Time Slow-Motion (Perfect Dodge / Parry)
    if (this.bulletTimeTimer > 0) {
      this.bulletTimeTimer -= rawDt;
      if (this.bulletTimeTimer <= 0) {
        this.timeScale = 1.0;
        document.getElementById('fx-overlay').classList.add('hidden');
      }
    }

    if (this.swapCooldown > 0) this.swapCooldown = Math.max(0, this.swapCooldown - rawDt);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= rawDt;
      if (this.shakeTimer <= 0) this.shakeIntensity = 0;
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= rawDt;
      document.getElementById('combo-timer-fill').style.width = `${(this.comboTimer / 4.2) * 100}%`;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        document.getElementById('combo-display').classList.add('hidden');
        const cb = document.getElementById('combo-buff-pill');
        if (cb) cb.classList.add('hidden');
      }
    }

    this.roundTimer = Math.max(0, this.roundTimer - rawDt);
    this.runElapsedTime = (this.runElapsedTime || 0) + rawDt;

    if (this.mode !== 'training' && this.roundTimer <= 0 && !this.overtimeTriggered && this.enemies.some(e => !e.dead)) {
      this.overtimeTriggered = true;
      for (const e of this.enemies) {
        if (!e.dead) {
          e.atk = Math.round(e.atk * 1.25);
          e.speed *= 1.22;
        }
      }
      window.SFX.playUltimateCutin();
      this.showToast('⏰', 'HẾT GIỜ — CUỒNG BẠO', 'Kẻ địch tăng +25% Công & +22% Tốc Độ!', 'Hạ gục mục tiêu nhanh để nhận thưởng S-Rank!', 'tip');
    }

    // Player updates at normal speed even during Bullet Time so you move fast while enemies are slow!
    if (this.player && !this.player.dead) {
      // Update 1.8: Smart Auto Lock-On (locks nearest Boss or threat across viewport when current target dies)
      if (this.settings && this.settings.autoLockOn !== false) {
        if (!this.lockedTarget || this.lockedTarget.dead) {
          const aliveBoss = this.enemies.find(e => !e.dead && e.isBoss && Math.hypot(e.x - this.player.x, e.y - this.player.y) <= 1300);
          this.lockedTarget = aliveBoss || this.findNearestOpponent(this.player, 1200);
        }
      }

      // Hold LMB / J Detection -> Trigger Wuthering Waves Heavy Attack / Forte Circuit Burst with Visual Charge Ring!
      const holdThreshold = (this.settings && this.settings.heavyHoldSec) || 0.25;
      const chargeRing = document.getElementById('heavy-charge-ring');
      if (this.lmbDown) {
        this.lmbHoldTime += rawDt;
        if (chargeRing) {
          const pct = Math.min(100, Math.round((this.lmbHoldTime / holdThreshold) * 100));
          chargeRing.classList.add('charging');
          if (chargeRing.style && chargeRing.style.setProperty) {
            chargeRing.style.setProperty('--hold-pct', `${pct}%`);
          }
        }
        if (this.lmbHoldTime >= holdThreshold && !this.lmbHeavyTriggered) {
          this.lmbHeavyTriggered = true;
          this.player.performHeavyAttack(this);
        } else if (this.lmbHoldTime > holdThreshold + 0.30) {
          this.player.performNormalAttack(this);
        }
      } else if (chargeRing) {
        chargeRing.classList.remove('charging');
      }

      const kbVec = this.getMovementInputVector();
      const gpVec = this.pollGamepad();
      const mx = Math.abs(gpVec.gx) > 0.05 ? gpVec.gx : kbVec.mx;
      const my = Math.abs(gpVec.gy) > 0.05 ? gpVec.gy : kbVec.my;

      if (!this.joyActive) {
        const joyStick = document.getElementById('joystick-stick');
        if (joyStick) {
          joyStick.style.transform = `translate(${Math.max(-1, Math.min(1, mx)) * 28}px, ${Math.max(-1, Math.min(1, my)) * 28}px)`;
        }
      }

      if (this.player.hitStunTimer <= 0 && !['dash', 'skill', 'ult', 'plunge'].includes(this.player.state)) {
        const len = Math.hypot(mx, my);
        // Responsive Late-Recovery Run-Cancel (Wuthering Waves feel: never feel glued after finishing a swing!)
        const canCancelAtkToRun = this.player.state === 'attack'
          && this.player.stateTimer < Math.max(0.08, (this.player.stateMaxTimer || 0.28) * 0.38);
        const canSteer = (this.player.state !== 'attack' && this.player.state !== 'heavy') || canCancelAtkToRun;

        const gearSpdMult = 1 + ((this.player.mods && this.player.mods.speedPct) || 0);
        const unarmedSpdMult = this.isUnarmed() ? 1.10 : 1.0;
        const baseSpd = this.player.speed * (this.player.pathCounts.lightning >= 4 ? 1.28 : 1.08) * gearSpdMult * unarmedSpdMult;
        const yAspect = this.is3DActive() ? (0.055 / 0.095) : 0.72;

        if (len > 0.08 && canSteer) {
          const { wx, wy } = this.getWorldMoveVector(mx, my);
          const wLen = Math.hypot(wx, wy) || 1;
          const nx = wx / wLen;
          const ny = wy / wLen;

          // Smooth Sprint Ramp (builds smoothly over 0.45s or carries straight out of a Dash!)
          this.player.sprintTimer = Math.min(1.0, (this.player.sprintTimer || 0) + rawDt * (this.player.dashSprintCarry > 0 ? 3.5 : 1.8));
          const sprintBoost = this.player.sprintTimer > 0.45 ? (1 + Math.min(1, (this.player.sprintTimer - 0.45) / 0.45) * 0.18) : 1.0;
          this.player.isSprinting = sprintBoost > 1.08;
          const effSpd = baseSpd * sprintBoost * Math.min(1, len);

          const targetVx = nx * effSpd;
          const targetVy = ny * effSpd * yAspect;
          const accelAlpha = Math.min(1, rawDt * 16.5);
          this.player.vx += (targetVx - this.player.vx) * accelAlpha;
          this.player.vy += (targetVy - this.player.vy) * accelAlpha;

          // Smooth shortest-arc 360° facing alignment with true isotropic 3D direction (zero crab-walking!)
          const desiredAngle = Math.atan2(ny, nx);
          let aDiff = desiredAngle - (typeof this.player.facingAngle === 'number' ? this.player.facingAngle : 0);
          while (aDiff > Math.PI) aDiff -= Math.PI * 2;
          while (aDiff < -Math.PI) aDiff += Math.PI * 2;
          this.player.facingAngle = (typeof this.player.facingAngle === 'number' ? this.player.facingAngle : desiredAngle) + aDiff * Math.min(1, rawDt * 18);
          if (Math.abs(nx) > 0.12) this.player.dir = nx >= 0 ? 1 : -1;
          this.player.state = 'run';
          if (canCancelAtkToRun) this.player.stateTimer = 0;
        } else if (this.player.state === 'run' || this.player.state === 'idle') {
          // Smooth athletic deceleration plant instead of jarring instant stop
          this.player.sprintTimer = Math.max(0, (this.player.sprintTimer || 0) - rawDt * 4.0);
          this.player.isSprinting = false;
          const decel = Math.pow(0.74, rawDt * 60);
          this.player.vx *= decel;
          this.player.vy *= decel;
          const curWorldSpd = Math.hypot(this.player.vx, this.player.vy / yAspect);
          if (curWorldSpd < 0.35) {
            this.player.vx = 0;
            this.player.vy = 0;
            this.player.state = 'idle';
          }
        }
        const realWorldSpd = Math.hypot(this.player.vx, this.player.vy / yAspect);
        this.player.moveSpeedRatio = Math.min(1.35, realWorldSpd / Math.max(1, baseSpd));
      } else if (this.player.state === 'dash') {
        this.player.moveSpeedRatio = 1.35;
      } else {
        this.player.moveSpeedRatio *= 0.85;
      }

      this.player.update(rawDt, this);

      // Update 1.8: Zero-latency Input Buffer execution right after cooldowns tick!
      this.processBufferedInput(rawDt);
    }

    // World & Enemies update with timeScale (slowed during Bullet Time!)
    const worldDt = rawDt * this.timeScale;

    this.cloneSpawnTimer += worldDt;
    if (this.cloneSpawnTimer >= 4.0) {
      this.cloneSpawnTimer = 0;
      this.clones = this.clones.filter(c => !c.dead);
      this.syncShadowClones();
    }

    for (let i = this.clones.length - 1; i >= 0; i--) {
      this.clones[i].update(rawDt, this);
      if (this.clones[i].dead) this.clones.splice(i, 1);
    }

    for (const e of this.enemies) {
      if (!e.dead) e.update(worldDt, this);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(worldDt, this);
      if (p.life <= 0) this.projectiles.splice(i, 1);
    }

    if (this.isCampaignOps()) {
      this.updateOpsSystems(rawDt);
    }

    if (this.damageIndicators && this.damageIndicators.length > 0) {
      for (let i = this.damageIndicators.length - 1; i >= 0; i--) {
        this.damageIndicators[i].life -= rawDt;
        if (this.damageIndicators[i].life <= 0) this.damageIndicators.splice(i, 1);
      }
    }

    window.VFX.update(rawDt, this);
    this.updateHUD();
  }

  // ==================== DELTA OPS TACTICAL EXTRACTION MODE ====================
  getSafeBoxCapacity() {
    const lv = (this.metaSave && this.metaSave.blackSite && this.metaSave.blackSite.safeBox) || 0;
    return 2 + lv;
  }

  getSafeBoxSplit() {
    const cap = this.getSafeBoxCapacity();
    const sorted = [...(this.opsBag || [])].sort((a, b) => (b.value || 0) - (a.value || 0));
    const protectedItems = sorted.slice(0, cap);
    const protectedIds = new Set(protectedItems.map(i => i.uid));
    const atRiskItems = (this.opsBag || []).filter(i => !protectedIds.has(i.uid));
    return { protectedItems, atRiskItems, protectedIds };
  }

  getOpsSectorConfig(sectorNum) {
    const list = (window.GAME_DATA && window.GAME_DATA.opsSectors) || [];
    const idx = Math.max(0, Math.min(list.length - 1, (sectorNum || 1) - 1));
    const base = list[idx] || { sector: 1, name: 'KHU VỰC 1 • VÙNG XANH', badgeColor: '#34d399', bgTheme: 'konoha', scaleMult: 1.0, lootMult: 1.0, redChance: 0.05, goldChance: 0.20, crateCount: 3, bossType: null };
    if (sectorNum > list.length) {
      const extra = sectorNum - list.length;
      return {
        ...base,
        sector: sectorNum,
        roman: String(sectorNum),
        shortName: `Cực Hạn +${extra}`,
        name: `CHƯƠNG ${sectorNum} • VÙNG CỰC HẠN +${extra}`,
        scaleMult: Number((base.scaleMult + extra * 0.65).toFixed(2)),
        lootMult: Number((base.lootMult + extra * 0.75).toFixed(2)),
        redChance: Math.min(0.75, base.redChance + extra * 0.04)
      };
    }
    return base;
  }

  rollOpsLoot(tierOverride = null) {
    const sector = this.getOpsSectorConfig(this.opsSector);
    const scannerLv = (this.metaSave && this.metaSave.blackSite && this.metaSave.blackSite.lootScanner) || 0;
    let tier = tierOverride;
    if (!tier) {
      const r = Math.random();
      const redP = Math.min(0.75, sector.redChance + scannerLv * 0.06);
      const goldP = Math.min(0.95, redP + sector.goldChance + scannerLv * 0.06);
      if (r < redP) tier = 'red';
      else if (r < goldP) tier = 'gold';
      else if (r < 0.85) tier = 'purple';
      else tier = 'blue';
    }
    const table = (window.GAME_DATA && window.GAME_DATA.opsLootTable) || [];
    const candidates = table.filter(i => i.rarity === tier);
    const pool = candidates.length > 0 ? candidates : table;
    const base = pool[Math.floor(Math.random() * pool.length)];
    const val = Math.max(10, Math.round(base.value * sector.lootMult * (1 + scannerLv * 0.15) * this.getChaosRewardMult()));
    return { ...base, value: val };
  }

  collectOpsLoot(item, x, y) {
    if (!item) return;
    const entry = {
      ...item,
      uid: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    };
    this.opsBag.push(entry);
    if (window.SFX.playLootPickup) {
      window.SFX.playLootPickup(item.rarity);
    } else {
      window.SFX.playUpgradePick(item.rarity === 'red' || item.rarity === 'gold');
    }
    if (window.VFX) {
      const style = item.rarity === 'red' ? 'crit' : (item.rarity === 'gold' ? 'glitch' : 'heal');
      window.VFX.spawnDamageText(x || this.player.x, y || this.player.y, 78, `${item.icon} +${item.name} (💎 ${item.value})`, style);
    }
    this.renderOpsHud();
  }

  renderOpsHud() {
    if (!this.isCampaignOps()) return;
    const sector = this.getOpsSectorConfig(this.opsSector);
    const badgeEl = document.getElementById('ops-sector-badge');
    if (badgeEl) {
      badgeEl.textContent = sector.name;
      badgeEl.style.borderColor = sector.badgeColor;
      badgeEl.style.color = sector.badgeColor;
    }
    const contractEl = document.getElementById('ops-contract-pill');
    if (contractEl) {
      if (this.opsExtraction && this.opsExtraction.active) {
        contractEl.textContent = '🚁 HOÀN THÀNH! Phải/Giữa [G]: Rút Quân • Trái [G]: Chương Kế!';
      } else if (this.opsBossSpawned) {
        const extraContract = (this.opsContract && !this.opsContract.done && this.opsContract.type === 'signal')
          ? ` • 📡 ${Math.min(100, Math.round((this.opsContract.progress / Math.max(0.1, this.opsContract.target)) * 100))}%`
          : '';
        contractEl.textContent = `👹 Pha 2/2: HẠ BOSS — ${sector.bossName || 'Boss Chương'}!${extraContract}`;
      } else if (this.opsContract) {
        if (this.opsContract.done) {
          contractEl.textContent = '⚔️ Pha 1/2: Két Đỏ đã mở! Dọn Tiền Đồn để gọi Boss Chương!';
        } else if (this.opsContract.type === 'signal') {
          const pct = Math.min(100, Math.round((this.opsContract.progress / Math.max(0.1, this.opsContract.target)) * 100));
          contractEl.textContent = `⚔️ Pha 1/2 • 📡 Giải Mã Tín Hiệu: ${pct}%`;
        } else {
          contractEl.textContent = `⚔️ Pha 1/2 • 🎯 ${this.opsContract.label}`;
        }
      }
    }
    const { protectedIds } = this.getSafeBoxSplit();
    const totalVal = this.opsBag.reduce((s, i) => s + (i.value || 0), 0);
    const cap = this.getSafeBoxCapacity();
    const bagEl = document.getElementById('ops-bag-summary');
    if (bagEl) {
      bagEl.textContent = `🎒 Ba Lô: ${this.opsBag.length} món (💎 ${totalVal}) • 🔒 Két: ${Math.min(cap, this.opsBag.length)}/${cap}`;
    }
    const stripEl = document.getElementById('ops-loot-strip');
    if (stripEl) {
      stripEl.innerHTML = this.opsBag.slice(-10).map((item) => {
        const isSafe = protectedIds.has(item.uid);
        return `<span class="ops-loot-chip rarity-${item.rarity} ${isSafe ? 'safe-locked' : ''}">${isSafe ? '🔒' : ''}${item.icon} ${item.name} (${item.value})</span>`;
      }).join('');
    }
    const medBtn = document.getElementById('btn-ops-medkit');
    if (medBtn) {
      const medKey = this.formatKeyCode((this.settings && this.settings.keybinds && this.settings.keybinds.medkit) || 'KeyH');
      medBtn.classList.toggle('hidden', (this.opsMedCharges || 0) <= 0);
      medBtn.textContent = `💉 Tiêm Cấp Tốc [${medKey}] (x${this.opsMedCharges || 0})`;
    }
  }

  useOpsMedkit(autoTriggered = false) {
    if (!this.isCampaignOps() || !this.player || this.player.dead || (this.opsMedCharges || 0) <= 0) return false;
    this.opsMedCharges--;
    if (window.Telemetry) window.Telemetry.recordControl(autoTriggered ? 'medAuto' : 'medManual');
    this.player.teamHeal(0.40, this, false);
    const shieldGain = Math.round(this.player.maxHp * 0.25);
    this.player.shield = Math.min(this.player.maxHp * 0.75, (this.player.shield || 0) + shieldGain);
    this.player.invulnTimer = Math.max(this.player.invulnTimer || 0, 1.5);
    window.SFX.playUpgradePick(true);
    if (window.VFX) {
      window.VFX.spawnShockwave(this.player.x, this.player.y, 145, '#34d399', 0.35);
      window.VFX.spawnDamageText(
        this.player.x,
        this.player.y,
        92,
        autoTriggered ? '💉 TỰ TIÊM CẤP CỨU (+40% HP & GIÁP)!' : '💉 TIÊM CẤP TỐC (+40% HP & GIÁP)!',
        'heal'
      );
    }
    this.renderOpsHud();
    return true;
  }

  startOpsSector(fromResume = false) {
    const sector = this.getOpsSectorConfig(this.opsSector);
    this.stageIdx = Math.max(0, this.opsSector - 1);
    this.bgTheme = sector.bgTheme || 'konoha';
    this.roundTimer = 150;
    this.overtimeTriggered = false;
    this.enemies = [];
    this.projectiles = [];
    this.lockedTarget = null;
    this.glitchShrine = null;
    this.opsBossSpawned = false;
    this.opsExtraction = null;
    this.opsPaidExfil = null;
    this.opsAdvanceGate = null;
    this.opsAirdropTimer = 0;
    this.opsAirdropSpawned = false;
    this.fieldWeapons = [];
    window.SFX.setBgmMode('battle');

    this.player.x = 240;
    this.player.y = Math.round((this.groundMinY + this.groundMaxY) / 2);
    this.player.z = 0;
    this.player.dir = 1;
    const medBayLv = (this.metaSave && this.metaSave.blackSite && this.metaSave.blackSite.medBay) || 0;
    if (this.isUnarmed() && this.player && window.VFX) {
      window.VFX.spawnDamageText(this.player.x, this.player.y, 75, '👊 CHẾ ĐỘ TAY KHÔNG! (Đánh Bằng Tay)', 'status');
    }
    if (!fromResume && window.GAME_DATA && window.GAME_DATA.campaignDialogues && this.player) {
      const chLine = window.GAME_DATA.campaignDialogues.chapters[this.opsSector]
        || `Tiến sâu vào Vùng Cực Hạn Chương ${this.opsSector}! Giữ tập trung và săn cổ vật cấp cao!`;
      this.showCommsDialogue(this.player.avatar, this.player.name, chLine, `CHƯƠNG ${sector.roman || this.opsSector}`, false, 4400);
    }
    if (!fromResume) {
      this.healSquadBetweenWaves(this.opsSector === (this.selectedCampaignChapter || 1) ? 1.0 : (0.30 + medBayLv * 0.12), true);
    }
    if (this.activeOpsLoadout && this.activeOpsLoadout.armor_vest) {
      this.player.shield = Math.min(this.player.maxHp * 0.75, (this.player.shield || 0) + Math.round(this.player.maxHp * 0.30));
    }
    this.player.chakraOrbs = Math.min(4, 2 + (this.player.mods.startOrbs || 0));

    // Spawn Tactical Crates (Last one is High-Tier Locked Vault Crate unless Keycard Red is equipped)
    const hasKeycard = !!(this.activeOpsLoadout && this.activeOpsLoadout.keycard_red);
    this.opsCrates = [];
    const crateCount = sector.crateCount || 3;
    for (let i = 0; i < crateCount; i++) {
      const isVault = i === crateCount - 1;
      const tier = isVault
        ? (this.opsSector >= 2 ? 'red' : 'gold')
        : (Math.random() < 0.38 ? 'purple' : 'blue');
      this.opsCrates.push({
        x: Math.round(430 + (i * (this.arenaWidth - 650)) / Math.max(1, crateCount - 1)),
        y: Math.round(this.groundMinY + 45 + (i % 2) * ((this.groundMaxY - this.groundMinY) * 0.45)),
        tier,
        opened: false,
        locked: isVault && !hasKeycard
      });
    }
    if (hasKeycard && this.opsSector === (this.selectedCampaignChapter || 1)) {
      this.opsCrates.push({
        x: 680,
        y: Math.round(this.groundMinY + 75),
        tier: 'red',
        opened: false,
        locked: false
      });
    }

    // Spawn Glitch Shrine from Chapter 2+ for Glitch Card hunting!
    if (this.opsSector >= 2) {
      this.spawnGlitchShrine();
    }

    // Zero-to-Hero Field Weapon Cache: If entering Campaign Unarmed, drop a tactical weapon mid-arena!
    if (this.isUnarmed()) {
      const midY = Math.round((this.groundMinY + this.groundMaxY) * 0.5);
      this.spawnFieldWeapon(620, midY);
    }

    // Spawn Phase 1 Vanguard Patrol Squad (Chapter Boss arrives right after clearing Patrol!)
    const patrolTypes = Array.isArray(sector.patrol) && sector.patrol.length
      ? sector.patrol
      : ['bandit', 'archer', 'elite_samurai', 'bomber', 'rogue_jonin'];
    patrolTypes.forEach((pType, i) => {
      this.spawnMob(pType, sector.scaleMult, i);
    });

    // Assign Tactical Contract
    const contractTypes = ['hvt', 'signal', 'rogue_squad'];
    const cType = contractTypes[(this.opsSector - 1) % contractTypes.length];
    if (cType === 'hvt') {
      this.spawnMob('elite_samurai', sector.scaleMult * 1.35, 2);
      const hvt = this.enemies[this.enemies.length - 1];
      hvt.name = `🎯 CHỈ HUY TIỀN ĐỒN CH.${sector.roman || this.opsSector}`;
      hvt.avatar = '🎖️';
      hvt.isOpsHvt = true;
      hvt.isBoss = true;
      hvt.hpBars = 2;
      hvt.maxHp = Math.round(hvt.maxHp * 1.45);
      hvt.hp = hvt.maxHp;
      this.opsContract = { type: 'hvt', label: 'Tiêu Diệt Chỉ Huy Tiền Đồn', done: false };
    } else if (cType === 'signal') {
      this.opsContract = {
        type: 'signal',
        x: 920,
        y: Math.round((this.groundMinY + this.groundMaxY) / 2),
        radius: 135,
        progress: 0,
        target: this.equippedGearSet === 'set_delta_ghost' ? 4.0 : 5.0,
        done: false,
        label: 'Đứng giải mã Vòng Tín Hiệu'
      };
    } else {
      const charIds = Object.keys(window.GAME_DATA.characters);
      for (let i = 0; i < 2; i++) {
        const cid = charIds[(this.opsSector + i) % charIds.length];
        const chT = window.GAME_DATA.characters[cid];
        const rival = new window.ShinobiEntity({
          name: `ĐẶC VỤ ĐỐI ĐỊCH: ${chT.name}`,
          avatar: chT.avatar,
          charId: cid,
          team: 'enemy',
          isBoss: true,
          x: 960 + i * 150,
          y: Math.round(this.groundMinY + 55 + i * 75),
          dir: -1,
          maxHp: Math.round(860 * sector.scaleMult),
          hpBars: 2,
          atk: Math.round(36 * sector.scaleMult),
          speed: 4.9,
          aiLevel: Math.min(7, 2 + this.opsSector),
          startOrbs: 1
        });
        rival.isRogueOperator = true;
        this.enemies.push(rival);
      }
      this.opsContract = { type: 'rogue_squad', label: 'Hạ Đội Đặc Vụ Đối Địch (2)', done: false };
    }

    document.getElementById('hud-mode-badge').textContent = `CHIẾN DỊCH • CH.${sector.roman || this.opsSector}`;
    this.showWaveBanner(sector.name, `HỢP ĐỒNG: ${this.opsContract.label.toUpperCase()} • MỞ HÒM [G]`);
    this.activeTargetEnemy = this.enemies[0] || null;
    this.syncShadowClones();
    this.renderOpsHud();
    if (!fromResume) this.saveMidRunState();
  }

  unlockOpsVaultCrate(reason) {
    let unlockedAny = false;
    for (const c of (this.opsCrates || [])) {
      if (c.locked) {
        c.locked = false;
        unlockedAny = true;
      }
    }
    if (unlockedAny) {
      window.SFX.playUpgradePick(true);
      this.showToast('🔓', 'KÉT ĐỎ ĐÃ MỞ KHÓA', reason, 'Lại gần Két Đỏ hoặc Két Vàng và bấm [G] để thu thập Cổ Vật!');
      window.VFX.spawnDamageText(this.player.x, this.player.y, 92, '🔓 KÉT ĐỎ ĐÃ MỞ KHÓA! LẠI GẦN BẤM [G]!', 'glitch');
    }
    this.renderOpsHud();
  }

  openOpsExtractionPhase() {
    if (this.opsExtraction && this.opsExtraction.active) return;
    const beaconLv = (this.metaSave && this.metaSave.blackSite && this.metaSave.blackSite.exfilBeacon) || 0;
    const durations = [6.0, 4.5, 3.5];
    const ghostExfilMult = this.equippedGearSet === 'set_delta_ghost' ? 0.80 : 1.0;
    const dur = Number((durations[Math.min(durations.length - 1, beaconLv)] * ghostExfilMult).toFixed(1));
    const midY = Math.round((this.groundMinY + this.groundMaxY) / 2);

    this.opsExtraction = {
      x: this.arenaWidth - 220,
      y: midY,
      radius: 145,
      active: true,
      extracting: false,
      timer: dur,
      duration: dur
    };
    this.opsPaidExfil = {
      x: 1220,
      y: midY,
      radius: 115,
      active: true,
      extracting: false,
      timer: 2.0,
      duration: 2.0,
      cost: 40
    };
    this.opsAdvanceGate = {
      x: 280,
      y: midY,
      radius: 130,
      active: true
    };
    window.SFX.playChakraOrb();
    if (this.player && !this.player.dead) {
      this.healSquadBetweenWaves(0.18, false);
    }
    const curSec = this.getOpsSectorConfig(this.opsSector);
    const nextSec = this.getOpsSectorConfig(this.opsSector + 1);
    this.renderOpsHud();
    this.showToast(
      '🚁',
      `HOÀN THÀNH CHƯƠNG ${curSec.roman || this.opsSector} — CHỌN RÚT QUÂN HOẶC TIẾN SÂU!`,
      'Đã mở 2 Điểm Rút Quân & Cổng Chương Kế Tiếp!',
      `PHẢI [G]: Rút Quân Miễn Phí • GIỮA [G]: Rút Siêu Tốc 2.0s (40 💎/Thẻ Đỏ) • TRÁI [G]: Chọn Ấn Chú & sang ${nextSec.name}!`
    );
  }

  spawnFieldWeapon(x, y, weaponId = null) {
    const allWpns = (window.GAME_DATA && window.GAME_DATA.weapons) || [];
    if (!allWpns.length) return null;
    if (!Array.isArray(this.fieldWeapons)) this.fieldWeapons = [];
    let chosen = weaponId ? allWpns.find(w => w.id === weaponId) : null;
    if (!chosen) {
      const pool = allWpns.filter(w => w.id !== this.equippedWeapon);
      const src = pool.length ? pool : allWpns;
      chosen = src[Math.floor(Math.random() * src.length)];
    }
    const fw = {
      id: `fw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      weaponId: chosen.id,
      x: Math.max(95, Math.min((this.arenaWidth || 1750) - 95, Math.round(x))),
      y: Math.max(this.groundMinY || 360, Math.min(this.groundMaxY || 640, Math.round(y))),
      picked: false
    };
    this.fieldWeapons.push(fw);
    if (window.VFX) {
      window.VFX.spawnShockwave(fw.x, fw.y, 125, chosen.glowColor || '#fde047', 0.32);
      window.VFX.spawnDamageText(fw.x, fw.y, 72, `${chosen.icon} RƠI VŨ KHÍ: ${chosen.name}! ([G] Nhặt)`, 'glitch');
    }
    if (window.SFX && window.SFX.playLootPickup) window.SFX.playLootPickup('gold');
    return fw;
  }

  pickupFieldWeapon(fw) {
    if (!fw || fw.picked || !this.player) return false;
    const allWpns = (window.GAME_DATA && window.GAME_DATA.weapons) || [];
    const wpn = allWpns.find(w => w.id === fw.weaponId);
    if (!wpn) return false;
    fw.picked = true;
    this.equippedWeapon = wpn.id;
    // Only persist to metaSave if permanently unlocked; otherwise it's a tactical in-match field pickup!
    if ((this.metaSave && this.metaSave.unlockedWeapons || []).includes(wpn.id)) {
      this.metaSave.equippedWeapon = wpn.id;
      this.saveMetaProgression();
    }
    this.applyPlayerEquipmentState(false);
    this.updateSkillWheelIcons();
    if (this.player.cooldowns) this.player.cooldowns.skill2 = 0;
    if (window.SFX && window.SFX.playWeaponEquip) window.SFX.playWeaponEquip();
    else if (window.SFX) window.SFX.playUpgradePick(true);
    if (window.VFX) {
      window.VFX.spawnShockwave(this.player.x, this.player.y, 165, wpn.glowColor || '#fde047', 0.34);
      window.VFX.spawnDamageText(this.player.x, this.player.y, 88, `${wpn.icon} TRANG BỊ: ${wpn.name.toUpperCase()}! (MỞ KN2 & KN3)`, 'glitch');
    }
    this.renderLiveTweakPanel();
    this.updateHUD();
    return true;
  }

  handleInteractKey() {
    // 0. Check Battlefield Dropped Weapon Pickup FIRST (Works in Campaign, Endless & Dojo!)
    if (this.player && !this.player.dead && Array.isArray(this.fieldWeapons) && this.fieldWeapons.length > 0) {
      let nearFw = null;
      let nearFwDist = 155;
      for (const fw of this.fieldWeapons) {
        if (fw.picked) continue;
        const d = Math.hypot(this.player.x - fw.x, this.player.y - fw.y);
        if (d <= nearFwDist) {
          nearFwDist = d;
          nearFw = fw;
        }
      }
      if (nearFw) {
        this.pickupFieldWeapon(nearFw);
        return;
      }
    }

    if (this.isCampaignOps() && this.player && !this.player.dead) {
      // 1. Check nearest UNLOCKED unopened crate within 150px (so locked crates never block Exfil pads)
      let nearCrate = null;
      let nearLockedCrate = null;
      let nearDist = 150;
      let nearLockedDist = 150;
      for (const c of (this.opsCrates || [])) {
        if (c.opened) continue;
        const d = Math.hypot(this.player.x - c.x, this.player.y - c.y);
        if (!c.locked && d <= nearDist) {
          nearDist = d;
          nearCrate = c;
        } else if (c.locked && d <= nearLockedDist) {
          nearLockedDist = d;
          nearLockedCrate = c;
        }
      }
      if (nearCrate) {
        nearCrate.opened = true;
        if (nearCrate.isAirdrop) {
          this.unlockAchievement('ops_airdrop_heist');
          if (window.Telemetry) window.Telemetry.recordControl('airdropsOpened');
        }
        const count = (nearCrate.tier === 'red' || nearCrate.tier === 'gold') ? 2 : 1;
        for (let i = 0; i < count; i++) {
          this.collectOpsLoot(this.rollOpsLoot(i === 0 ? nearCrate.tier : null), nearCrate.x, nearCrate.y);
        }
        if (nearCrate.tier === 'blue') {
          const medBayLv = (this.metaSave && this.metaSave.blackSite && this.metaSave.blackSite.medBay) || 0;
          this.player.teamHeal(0.10 + medBayLv * 0.05, this, false);
        }
        window.VFX.spawnShockwave(nearCrate.x, nearCrate.y, 120, nearCrate.isAirdrop ? '#ef4444' : '#fbbf24', 0.3);
        this.notifyBountyProgress('crates', 1);
        return;
      }

      // 2. Check Extraction Beacon within 175px
      if (this.opsExtraction && this.opsExtraction.active && !this.opsExtraction.extracting) {
        const distEx = Math.hypot(this.player.x - this.opsExtraction.x, this.player.y - this.opsExtraction.y);
        if (distEx <= 175) {
          this.opsExtraction.extracting = true;
          this.opsExtraction.timer = this.opsExtraction.duration;
          if (window.Telemetry) window.Telemetry.recordControl('freeExfils');
          if (this.opsAdvanceGate) this.opsAdvanceGate.active = false;
          if (this.opsPaidExfil) this.opsPaidExfil.active = false;
          const beaconLv = (this.metaSave && this.metaSave.blackSite && this.metaSave.blackSite.exfilBeacon) || 0;
          if (beaconLv > 0) {
            const shieldAmt = Math.round(this.player.maxHp * (0.15 * beaconLv));
            this.player.shield = Math.min(this.player.maxHp * 0.65, this.player.shield + shieldAmt);
          }
          this.showBossWarning('🚁 PHÁO SÁNG RÚT QUÂN ĐÃ KÍCH HOẠT!', `Giữ trụ trong Vòng Xanh ${this.opsExtraction.duration.toFixed(1)}s để trực thăng bốc bạn rời chiến trường!`, true);
          const sector = this.getOpsSectorConfig(this.opsSector);
          const ambushCount = this.opsSector >= 3 ? 3 : 2;
          for (let i = 0; i < ambushCount; i++) {
            this.spawnMob(i % 2 === 0 ? 'rogue_jonin' : 'elite_samurai', sector.scaleMult, i);
          }
          return;
        }
      }

      // 2b. Update 1.7: Check Fast Paid Emergency Exfil within 140px (2.0s, No Ambush, 40 💎 or Red Keycard)
      if (this.opsPaidExfil && this.opsPaidExfil.active && !this.opsPaidExfil.extracting) {
        const distPex = Math.hypot(this.player.x - this.opsPaidExfil.x, this.player.y - this.opsPaidExfil.y);
        if (distPex <= 140) {
          const hasKeycard = (this.opsBag || []).some((it) => it.id === 'loot_red_keycard_master');
          const cost = hasKeycard ? 0 : (this.opsPaidExfil.cost || 40);
          if (cost > 0 && this.metaSave.crystals < cost) {
            this.showToast('⚠️', 'RÚT QUÂN SIÊU TỐC', `Cần ${cost} 💎 (hoặc Chìa Khóa Két Đỏ)!`, 'Hãy dùng Điểm Rút Quân Trực Thăng miễn phí ở bên phải.', 'tip');
            return;
          }
          if (cost > 0) {
            this.metaSave.crystals -= cost;
            this.saveMetaProgression();
            this.syncCrystalDisplays();
          }
          this.opsPaidExfil.extracting = true;
          this.opsPaidExfil.timer = this.opsPaidExfil.duration;
          if (window.Telemetry) window.Telemetry.recordControl('paidExfils');
          if (this.opsExtraction) this.opsExtraction.active = false;
          if (this.opsAdvanceGate) this.opsAdvanceGate.active = false;
          window.SFX.playUpgradePick(true);
          this.showBossWarning(
            '🚀 RÚT QUÂN KHẨN CẤP SIÊU TỐC!',
            hasKeycard
              ? 'Miễn phí nhờ Chìa Khóa Két Đỏ! Giữ 2.0s trong vòng Lam (Không bị phục kích)!'
              : `Đã trả ${cost} 💎! Giữ 2.0s trong vòng Lam để rút quân an toàn (Không phục kích)!`,
            true
          );
          return;
        }
      }

      // 3. Check Advance Sector Gate within 165px
      if (this.opsAdvanceGate && this.opsAdvanceGate.active) {
        const distGate = Math.hypot(this.player.x - this.opsAdvanceGate.x, this.player.y - this.opsAdvanceGate.y);
        if (distGate <= 165) {
          this.opsExtraction = null;
          this.opsPaidExfil = null;
          this.opsAdvanceGate = null;
          this.opsSector++;
          this.stageIdx = Math.max(0, this.opsSector - 1);
          const nextSec = this.getOpsSectorConfig(this.opsSector);
          this.openUpgradeModal(`TIẾN SANG ${nextSec.name} — CHỌN ẤN CHÚ CHIẾN THUẬT`);
          return;
        }
      }

      // 4. Fallback: locked crate reminder
      if (nearLockedCrate) {
        window.VFX.spawnDamageText(nearLockedCrate.x, nearLockedCrate.y, 65, '🔒 HOÀN THÀNH HỢP ĐỒNG TRƯỚC!', 'crit');
        return;
      }
    }

    this.activateGlitchShrine();
  }

  updateOpsSystems(rawDt) {
    if (!this.player || this.player.dead) return;

    // Update 1.7: Mid-Raid Red Smoke Airdrop after 18s in sector
    if (!this.opsAirdropSpawned && !(this.opsExtraction && this.opsExtraction.extracting) && !(this.opsPaidExfil && this.opsPaidExfil.extracting)) {
      this.opsAirdropTimer = (this.opsAirdropTimer || 0) + rawDt;
      if (this.opsAirdropTimer >= 18.0) {
        this.opsAirdropSpawned = true;
        const dropX = 880;
        const dropY = Math.round((this.groundMinY + this.groundMaxY) / 2);
        this.opsCrates.push({
          x: dropX,
          y: dropY,
          tier: this.opsSector >= 2 ? 'red' : 'gold',
          opened: false,
          locked: false,
          isAirdrop: true
        });
        const sector = this.getOpsSectorConfig(this.opsSector);
        this.spawnMob('rogue_jonin', sector.scaleMult, 0);
        this.spawnMob('elite_samurai', sector.scaleMult, 1);
        window.SFX.playUltimateCutin();
        if (window.VFX) window.VFX.spawnShockwave(dropX, dropY, 175, '#ef4444', 0.45);
        this.showToast('🪂', 'KHÔNG VẬN KHÓI ĐỎ DELTA OPS!', 'Hòm Tiếp Tế Đỏ vừa rơi giữa chiến trường!', 'Chạy tới cột khói đỏ bấm [G] để chiếm Cổ Vật cao cấp (2 vệ binh chặn đường)!');
      }
    }

    if (this.opsContract && !this.opsContract.done && this.opsContract.type === 'signal') {
      const sg = this.opsContract;
      const dist = Math.hypot(this.player.x - sg.x, this.player.y - sg.y);
      if (dist <= sg.radius + 15) {
        sg.progress += rawDt;
        if (sg.progress >= sg.target) {
          sg.progress = sg.target;
          sg.done = true;
          this.unlockOpsVaultCrate('Đã giải mã xong Tín Hiệu Tình Báo');
          this.collectOpsLoot(this.rollOpsLoot('gold'), sg.x, sg.y);
          const sector = this.getOpsSectorConfig(this.opsSector);
          this.spawnMob('rogue_jonin', sector.scaleMult, 0);
          this.spawnMob('archer', sector.scaleMult, 1);
        }
        this.renderOpsHud();
      }
    }

    if (this.opsExtraction && this.opsExtraction.active && this.opsExtraction.extracting) {
      const ex = this.opsExtraction;
      const dist = Math.hypot(this.player.x - ex.x, this.player.y - ex.y);
      if (dist <= ex.radius + 25) {
        ex.timer -= rawDt;
        if (ex.timer <= 0) {
          ex.timer = 0;
          this.completeOpsExtraction();
        }
      }
    }

    if (this.opsPaidExfil && this.opsPaidExfil.active && this.opsPaidExfil.extracting) {
      const pex = this.opsPaidExfil;
      const dist = Math.hypot(this.player.x - pex.x, this.player.y - pex.y);
      if (dist <= pex.radius + 25) {
        pex.timer -= rawDt;
        if (pex.timer <= 0) {
          pex.timer = 0;
          this.completeOpsExtraction();
        }
      }
    }
  }

  settleOpsLoot(extracted) {
    if (this.opsSettled) return null;
    this.opsSettled = true;
    const { protectedItems, atRiskItems } = this.getSafeBoxSplit();
    const keptItems = extracted ? [...this.opsBag] : protectedItems;
    const lostItems = extracted ? [] : atRiskItems;

    const keptValue = keptItems.reduce((s, i) => s + (i.value || 0), 0);
    const lostValue = lostItems.reduce((s, i) => s + (i.value || 0), 0);

    // Update 1.7: Deposit kept items into Black Site Stash (capped at 60; overflow auto-converts to crystals)
    if (!Array.isArray(this.metaSave.opsStash)) this.metaSave.opsStash = [];
    const depositedUids = [];
    for (const item of keptItems) {
      const uid = item.uid || `stash_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const entry = {
        id: item.id,
        name: item.name,
        icon: item.icon,
        rarity: item.rarity,
        value: item.value || 0,
        uid
      };
      this.metaSave.opsStash.unshift(entry);
      depositedUids.push(uid);
    }
    let overflowCrystals = 0;
    while (this.metaSave.opsStash.length > 60) {
      const removed = this.metaSave.opsStash.pop();
      if (removed && removed.value > 0) overflowCrystals += removed.value;
    }
    if (overflowCrystals > 0) {
      this.runCrystalsEarned = (this.runCrystalsEarned || 0) + overflowCrystals;
      this.addCrystals(overflowCrystals);
    }
    this.lastOpsKeptUids = depositedUids.filter(uid => this.metaSave.opsStash.some(s => s.uid === uid));

    // Update 1.7: Black Market Gear Insurance (50% refund of loadout cost on MIA defeat)
    let insuranceRefund = 0;
    if (!extracted && this.activeOpsLoadout && this.activeOpsLoadout.gear_insurance && (this.opsLoadoutPaidCost || 0) > 0) {
      insuranceRefund = Math.round(this.opsLoadoutPaidCost * 0.5);
      if (insuranceRefund > 0) {
        this.runCrystalsEarned = (this.runCrystalsEarned || 0) + insuranceRefund;
        this.addCrystals(insuranceRefund);
      }
    }

    if (!this.metaSave.redRelicsCollected) this.metaSave.redRelicsCollected = {};
    let hasRed = false;
    for (const item of keptItems) {
      if (item.rarity === 'red') {
        hasRed = true;
        this.metaSave.redRelicsCollected[item.id] = (this.metaSave.redRelicsCollected[item.id] || 0) + 1;
      }
    }

    if (!this.metaSave.opsStats) this.metaSave.opsStats = { raids: 0, exfils: 0, totalLootValue: 0, deepestSector: 0 };
    this.metaSave.opsStats.raids += 1;
    if (extracted) this.metaSave.opsStats.exfils += 1;
    this.metaSave.opsStats.totalLootValue += keptValue;
    if (this.opsSector > (this.metaSave.opsStats.deepestSector || 0)) {
      this.metaSave.opsStats.deepestSector = this.opsSector;
    }

    if (extracted) {
      this.unlockAchievement('ops_first_exfil');
      if (hasRed) this.unlockAchievement('ops_red_relic');
      if (this.opsSector >= 3) this.unlockAchievement('ops_deep_raid');
      if (this.opsSector >= 5) this.unlockAchievement('ops_sector5');
      const loadoutCnt = Object.values(this.activeOpsLoadout || {}).filter(Boolean).length;
      if (loadoutCnt >= 2) this.unlockAchievement('high_roller_exfil');
    }
    this.saveMetaProgression();

    this.opsLastSettlement = {
      extracted: !!extracted,
      keptCount: keptItems.length,
      keptValue,
      lostCount: lostItems.length,
      lostValue,
      insuranceRefund
    };
    return this.opsLastSettlement;
  }

  completeOpsExtraction() {
    if (this.opsExfilSuccess || this.opsSettled) return;
    this.opsExfilSuccess = true;
    if (window.SFX.playChapterClear) window.SFX.playChapterClear();
    else window.SFX.playUltimateCutin();
    this.settleOpsLoot(true);
    this.showResultModal(true);
  }

  updateHUD() {
    if (!this.player) return;

    // 1. Player HP & Shield
    const hpPct = Math.max(0, Math.min(100, (this.player.hp / this.player.maxHp) * 100));
    const shPct = Math.max(0, Math.min(100, (this.player.shield / this.player.maxHp) * 100));
    document.getElementById('player-hp-fill').style.width = `${hpPct}%`;
    document.getElementById('player-hp-delay').style.width = `${hpPct}%`;
    document.getElementById('player-shield-fill').style.width = `${shPct}%`;
    document.getElementById('hud-player-hp-text').textContent = `${Math.max(0, Math.round(this.player.hp))} / ${this.player.maxHp}`;
    const lowHpVig = document.getElementById('low-hp-vignette');
    if (lowHpVig) {
      lowHpVig.classList.toggle('hidden', !(this.running && !this.player.dead && hpPct > 0 && hpPct <= 30));
    }

    // 2. Wuthering Waves Forte Circuit Bar
    const fortePct = Math.max(0, Math.min(100, this.player.forteGauge));
    document.getElementById('forte-bar-fill').style.width = `${fortePct}%`;
    const forteOuter = document.getElementById('forte-bar-outer');
    const forteHint = document.getElementById('forte-ready-hint');
    const atkBtn = document.getElementById('btn-skill-atk');

    if (fortePct >= 100) {
      forteOuter.classList.add('forte-max');
      atkBtn.classList.add('forte-glow');
      forteHint.textContent = '🔥 GIỮ CHUỘT TRÁI: BÙNG NỔ FORTE!';
    } else if (this.player.dodgeCounterTimer > 0) {
      forteOuter.classList.remove('forte-max');
      atkBtn.classList.add('forte-glow');
      forteHint.textContent = '⚡ NHẤP CHUỘT TRÁI: PHẢN KÍCH NÉ!';
    } else {
      forteOuter.classList.remove('forte-max');
      atkBtn.classList.remove('forte-glow');
      forteHint.textContent = 'Giữ Chuột Trái: Trọng Kích';
    }

    // 3. Concerto Energy Circular Ring (Solo Mode: Auto-triggers Solo Resonance Surge at 100%)
    const concertoPct = Math.max(0, Math.min(100, this.player.concertoEnergy));
    const dashOffset = 120 - (120 * concertoPct) / 100;
    document.getElementById('concerto-circle-fill').style.strokeDashoffset = dashOffset;
    const readyTag = document.getElementById('concerto-ready-tag');
    if (readyTag) readyTag.classList.add('hidden');

    // 3b. Dynamic Wuthering Waves Action Prompt Banner
    const promptEl = document.getElementById('wuwa-action-prompt');
    const promptIcon = document.getElementById('wuwa-prompt-icon');
    const promptText = document.getElementById('wuwa-prompt-text');
    const anyParryEnemy = this.enemies.find(e => !e.dead && e.parryWindowTimer > 0);
    const anyExecEnemy = this.enemies.find(e => !e.dead && e.brokenTimer > 0 && e.executionReady);
    const hasShrine = this.glitchShrine && this.glitchShrine.active;
    let opsPromptMsg = null;
    // Check nearby Battlefield Dropped Weapon first
    if (this.player && !this.player.dead && Array.isArray(this.fieldWeapons)) {
      const nearFw = this.fieldWeapons.find(fw => !fw.picked && Math.hypot(this.player.x - fw.x, this.player.y - fw.y) <= 155);
      if (nearFw) {
        const wData = (window.GAME_DATA && window.GAME_DATA.weapons || []).find(w => w.id === nearFw.weaponId);
        const skPreview = wData && wData.skills
          ? ` • E:${wData.skills.skill2.shortName} • R:${wData.skills.skill3.shortName}`
          : '';
        opsPromptMsg = {
          icon: (wData && wData.icon) || '🗡️',
          text: `[G] NHẶT ${wData ? `${wData.name.toUpperCase()} (${wData.rarity})${skPreview}` : 'VŨ KHÍ'}!`
        };
      }
    }
    if (!opsPromptMsg && this.isCampaignOps() && this.player && !this.player.dead) {
      const nearCrate = (this.opsCrates || []).find(c => !c.opened && Math.hypot(this.player.x - c.x, this.player.y - c.y) <= 150);
      if (nearCrate) {
        opsPromptMsg = nearCrate.locked
          ? { icon: '🔒', text: 'KÉT ĐANG KHÓA! HOÀN THÀNH HỢP ĐỒNG ĐỂ MỞ!' }
          : (nearCrate.isAirdrop
            ? { icon: '🪂', text: 'BẤM [G] ĐỂ MỞ HÒM KHÔNG VẬN KHÓI ĐỎ!' }
            : { icon: '📦', text: 'BẤM [G] ĐỂ MỞ HÒM KHO BÁU CHIẾN DỊCH!' });
      } else if (this.opsPaidExfil && this.opsPaidExfil.active && this.opsPaidExfil.extracting) {
        opsPromptMsg = { icon: '🚀', text: `ĐANG RÚT SIÊU TỐC: ${this.opsPaidExfil.timer.toFixed(1)}s — KHÔNG PHỤC KÍCH!` };
      } else if (this.opsExtraction && this.opsExtraction.active) {
        if (this.opsExtraction.extracting) {
          opsPromptMsg = { icon: '🚁', text: `ĐANG RÚT QUÂN: ${this.opsExtraction.timer.toFixed(1)}s — ĐỨNG TRONG VÒNG XANH!` };
        } else if (Math.hypot(this.player.x - this.opsExtraction.x, this.player.y - this.opsExtraction.y) <= 175) {
          opsPromptMsg = { icon: '🚁', text: 'BẤM [G] ĐỂ PHÁT PHÁO SÁNG RÚT QUÂN (MIỄN PHÍ)!' };
        }
      }
      if (!opsPromptMsg && this.opsPaidExfil && this.opsPaidExfil.active && !this.opsPaidExfil.extracting && Math.hypot(this.player.x - this.opsPaidExfil.x, this.player.y - this.opsPaidExfil.y) <= 140) {
        const hasKey = (this.opsBag || []).some((it) => it.id === 'loot_red_keycard_master');
        opsPromptMsg = { icon: '🚀', text: `BẤM [G] RÚT KHẨN CẤP (${hasKey ? 'MIỄN PHÍ THẺ ĐỎ' : '40 💎'} • 2.0s)!` };
      }
      if (!opsPromptMsg && this.opsAdvanceGate && this.opsAdvanceGate.active && Math.hypot(this.player.x - this.opsAdvanceGate.x, this.player.y - this.opsAdvanceGate.y) <= 165) {
        const nextSec = this.getOpsSectorConfig(this.opsSector + 1);
        opsPromptMsg = { icon: '🚪', text: `BẤM [G] ĐỂ TIẾN SANG CHƯƠNG ${nextSec.roman || (this.opsSector + 1)} (+CHỌN ẤN CHÚ)!` };
      }
    }
    if (promptEl && promptIcon && promptText) {
      let isInteractive = false;
      if (anyExecEnemy) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = '💥';
        promptText.textContent = 'ĐỘ BỀN VỠ! DÙNG KN1 (Q), KN2 (E) HOẶC TRỌNG KÍCH ĐỂ TUNG TUYỆT KỸ KẾT LIỄU!';
      } else if (anyParryEnemy) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = '⭕';
        promptText.textContent = 'VÒNG VÀNG! NHẤP CHUỘT TRÁI ĐỂ ĐÀN ĐAO (PARRY)!';
      } else if (this.player.dodgeCounterTimer > 0) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = '⚡';
        promptText.textContent = 'NÉ HOÀN HẢO! NHẤP CHUỘT TRÁI ĐỂ PHẢN KÍCH!';
      } else if (opsPromptMsg) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = opsPromptMsg.icon;
        promptText.textContent = opsPromptMsg.text;
        isInteractive = opsPromptMsg.icon !== '🔒' && !(this.opsExtraction && this.opsExtraction.extracting) && !(this.opsPaidExfil && this.opsPaidExfil.extracting);
      } else if (!this.isUnarmed() && this.player.chakraOrbs >= 4) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = '🐉';
        const ultKey = this.formatKeyCode((this.settings && this.settings.keybinds && this.settings.keybinds.ult) || 'KeyR');
        promptText.textContent = `TUYỆT KỸ VŨ KHÍ SẴN SÀNG! BẤM PHÍM [${ultKey}] TUNG BÍ THUẬT!`;
      } else if (fortePct >= 100) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = '🔥';
        promptText.textContent = 'FORTE ĐẦY 100%! GIỮ CHUỘT TRÁI ĐỂ BÙNG NỔ TRỌNG KÍCH!';
      } else if (hasShrine) {
        promptEl.classList.remove('hidden');
        promptIcon.textContent = '🌀';
        promptText.textContent = 'CỔNG DỊ BIẾN ĐÃ MỞ! BẤM [G] HOẶC NHẤP VÀO ĐÂY (+45 💎 & GLITCH)!';
        isInteractive = true;
      } else {
        promptEl.classList.add('hidden');
      }
      promptEl.classList.toggle('clickable', isInteractive);
    }

    // 3c. Active Outro Buff Countdown Pill (Update 1.2)
    const outroPill = document.getElementById('outro-buff-pill');
    const outroText = document.getElementById('outro-buff-text');
    if (outroPill && outroText) {
      if (this.player.outroBuffTimer > 0 && this.player.outroBuffType) {
        const buffNames = {
          solo_surge: '🎵 Cộng Hưởng Độc Tôn: +20% ATK, +15% Tốc & +15% CM',
          kaito: '⚡ Hoạt Tấu Kaito: +30% ST Kỹ Năng',
          ren: '🔥 Hoạt Tấu Ren: +35% Tấn Công',
          sora: '❄️ Hoạt Tấu Sora: Khiên Băng & Hồi Phục',
          yami: '🌙 Hoạt Tấu Yami: +25% Chí Mạng & +40% ST CM',
          raika: '🔱 Hoạt Tấu Raika: +25% ATK & +20% CDR',
          akane: '🔥 Hoạt Tấu Akane: +20% ATK & +40% Phá Độ Bền'
        };
        outroPill.classList.remove('hidden');
        outroText.textContent = `${buffNames[this.player.outroBuffType] || '🎵 Hoạt Tấu'} (${this.player.outroBuffTimer.toFixed(1)}s)`;
      } else {
        outroPill.classList.add('hidden');
      }
    }

    // 4. 4 Chakra/Energy Orbs
    const orbs = document.querySelectorAll('#player-chakra-orbs .chakra-orb');
    orbs.forEach((orb, idx) => {
      orb.classList.toggle('active', idx < this.player.chakraOrbs);
    });

    // 5. Dodge / Escape Status
    const subBtn = document.getElementById('btn-skill-sub');
    const subHint = document.getElementById('sub-status-text');
    const canSub = this.player.cooldowns.sub <= 0;
    if (this.player.hitStunTimer > 0 && (this.player.chakraOrbs >= 1 || this.player.mods.freeSubstitution)) {
      subBtn.classList.add('counter-ready');
      subHint.textContent = 'THOÁT CHOÁNG!';
    } else {
      subBtn.classList.remove('counter-ready');
      subHint.textContent = canSub ? 'Lướt Né' : 'Đang hồi';
    }

    // 6. Ultimate (R), Weapon Skill 2 (E), Passive Stack Pips & Live Weapon Pill!
    const unarmedNow = this.isUnarmed();
    const curWpnData = this.getEquippedWeaponData();
    const hudWpnPill = document.getElementById('hud-weapon-pill');
    if (hudWpnPill) {
      hudWpnPill.classList.toggle('unarmed', unarmedNow);
      hudWpnPill.classList.toggle('armed', !unarmedNow);
      const fLv = unarmedNow ? 0 : this.getWeaponForgeLevel(curWpnData.id);
      hudWpnPill.textContent = unarmedNow ? '👊 Tay Không • Đổi' : `${curWpnData.icon} ${curWpnData.name}${fLv > 0 ? ` +${fLv}` : ''}`;
    }
    const hudEchoPill = document.getElementById('hud-echo-pill');
    if (hudEchoPill) {
      const echoObj = (window.GAME_DATA && window.GAME_DATA.echoes || []).find(e => e.id === this.equippedEcho);
      const eIcon = (echoObj && echoObj.icon) || '👹';
      const eCd = this.player.echoResonanceCd || 0;
      const isReady = eCd <= 0.05;
      hudEchoPill.classList.toggle('ready', isReady);
      hudEchoPill.classList.toggle('cooling', !isReady);
      hudEchoPill.textContent = isReady ? `${eIcon} Echo` : `${eIcon} ${eCd.toFixed(1)}s`;
    }
    const pBadge = document.getElementById('hud-passive-badge');
    const pNameEl = document.getElementById('hud-passive-name');
    if (pBadge && pNameEl) {
      const chInfo = window.GAME_DATA.characters[this.player.charId];
      const bp = chInfo && chInfo.basicPassive;
      const stack = (this.player.basicHitCounter || 0) % 3;
      pNameEl.textContent = bp ? `${bp.icon} ${bp.name}` : '⚡ Nội Tại';
      pBadge.classList.toggle('armed-next', stack === 2);
      const pips = document.querySelectorAll('#hud-passive-pips .p-pip');
      pips.forEach((pip, idx) => {
        pip.classList.toggle('lit', idx < stack);
      });
    }
    const btnSk2 = document.getElementById('btn-skill-2');
    if (btnSk2) btnSk2.classList.toggle('unarmed-locked', unarmedNow);
    const ultBtn = document.getElementById('btn-skill-ult');
    const ultReady = !unarmedNow && this.player.chakraOrbs >= 4;
    if (ultBtn) {
      ultBtn.classList.toggle('unarmed-locked', unarmedNow);
      ultBtn.classList.toggle('ready', ultReady);
    }
    const ultRing = document.getElementById('ult-progress-ring');
    if (ultRing && ultRing.style && ultRing.style.setProperty) {
      const totalUltPct = unarmedNow ? 0 : Math.min(100, Math.round(((this.player.chakraOrbs * 100 + (this.player.chakraProgress || 0)) / 400) * 100));
      ultRing.style.setProperty('--ult-pct', `${totalUltPct}%`);
    }
    const ultCostEl = document.getElementById('ult-energy-count');
    if (ultCostEl) {
      ultCostEl.textContent = unarmedNow ? 'Chưa có VK' : (ultReady ? 'ĐẦY 4/4 ●' : `${this.player.chakraOrbs}/4 ●`);
    }
    const ultReadyPill = document.getElementById('ult-ready-pill');
    if (ultReadyPill) {
      ultReadyPill.classList.toggle('hidden', !ultReady);
    }

    // 7. Cooldown Overlays (KN1 Nhân Vật + KN2 Vũ Khí + Lướt Né)
    ['skill1', 'skill2', 'sub'].forEach((k) => {
      const cdVal = this.player.cooldowns[k];
      const el = document.getElementById(`cd-${k}`);
      if (el) {
        if (cdVal > 0.08) {
          el.classList.remove('hidden');
          el.querySelector('span').textContent = cdVal.toFixed(1);
        } else {
          el.classList.add('hidden');
        }
      }
    });

    // 8. Synergy Pills
    const synBox = document.getElementById('hud-synergy-pills');
    let synHTML = '';
    Object.values(window.GAME_DATA.paths).forEach((p) => {
      const cnt = this.player.pathCounts[p.id] || 0;
      if (cnt > 0) {
        synHTML += `<span class="synergy-pill ${cnt >= 2 ? 'tier-active' : ''}">${p.icon} ${cnt}</span>`;
      }
    });
    synBox.innerHTML = synHTML;

    // 9. Stage Timer, Enemies & Real-time DPS
    document.getElementById('hud-timer').textContent = `${Math.ceil(this.roundTimer)}s`;
    const aliveCount = this.enemies.filter(e => !e.dead).length;
    document.getElementById('hud-enemies-left').textContent = `Kẻ địch: ${aliveCount}`;
    const dpsEl = document.getElementById('hud-dps-pill');
    if (dpsEl) {
      const dpsVal = Math.round(this.totalDamageDealt / Math.max(1, this.runElapsedTime || 1));
      dpsEl.textContent = `DPS: ${dpsVal.toLocaleString()}`;
    }

    // 10. Boss / Target Top-Center HUD & Vibration Strength Bar
    const enemyHud = document.getElementById('enemy-hud-box');
    const target = (this.lockedTarget && !this.lockedTarget.dead)
      ? this.lockedTarget
      : ((this.activeTargetEnemy && !this.activeTargetEnemy.dead)
        ? this.activeTargetEnemy
        : this.enemies.find(e => !e.dead));

    if (target) {
      enemyHud.style.opacity = '1';
      document.getElementById('hud-enemy-name').textContent = target.brokenTimer > 0
        ? `${target.name} [BỊ TÊ LIỆT!]`
        : (target.enraged ? `${target.name} [CUỒNG NỘ]` : target.name);
      document.getElementById('enemy-avatar-art').textContent = target.avatar || '👹';
      const ePct = Math.max(0, Math.min(100, (target.hp / target.maxHp) * 100));
      document.getElementById('enemy-hp-fill').style.width = `${ePct}%`;
      document.getElementById('enemy-hp-delay').style.width = `${ePct}%`;
      document.getElementById('enemy-protect-fill').style.width = `${target.vibrationGauge}%`;

      const barsLeft = Math.max(1, Math.ceil((target.hp / target.maxHp) * target.hpBars));
      document.getElementById('enemy-hp-mult').textContent = `x${barsLeft}`;
    } else {
      enemyHud.style.opacity = '0.25';
    }

    // 11. Live Tactical Battlefield Radar (throttled to every 2nd frame for near-zero CPU overhead)
    this._radarFrameTick = ((this._radarFrameTick || 0) + 1) % 2;
    if (this._radarFrameTick === 0) {
      this.renderTacticalRadar();
    }
  }

  renderTacticalRadar() {
    const cv = document.getElementById('tactical-radar-canvas');
    if (!cv || !this.player) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const w = cv.width;
    const h = cv.height;
    const now = performance.now() * 0.006;
    const arenaW = Math.max(100, this.arenaWidth || 1750);
    const minY = this.groundMinY || 360;
    const maxY = Math.max(minY + 40, this.groundMaxY || 640);
    const mapX = (x) => 6 + Math.max(0, Math.min(1, x / arenaW)) * (w - 12);
    const mapY = (y) => 5 + Math.max(0, Math.min(1, (y - minY) / (maxY - minY))) * (h - 10);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(8, 15, 30, 0.92)';
    ctx.fillRect(0, 0, w, h);

    // Subtle tactical grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 1; gx < 6; gx++) {
      const lx = Math.round((w * gx) / 6) + 0.5;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, Math.round(h * 0.5) + 0.5); ctx.lineTo(w, Math.round(h * 0.5) + 0.5); ctx.stroke();

    // Active camera view window around player
    const px = mapX(this.player.x);
    const viewW = Math.max(36, (w - 12) * 0.42);
    ctx.fillStyle = 'rgba(34, 229, 255, 0.08)';
    ctx.fillRect(Math.max(2, px - viewW * 0.5), 2, Math.min(w - 4, viewW), h - 4);

    // Glitch Shrine
    if (this.glitchShrine && this.glitchShrine.active) {
      const sx = mapX(this.glitchShrine.x);
      const sy = mapY(this.glitchShrine.y);
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 4); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx - 4, sy);
      ctx.closePath();
      ctx.fill();
    }

    // Battlefield Dropped Weapons on Radar (Pulsing Cyan-Gold Diamond!)
    for (const fw of (this.fieldWeapons || [])) {
      if (fw.picked) continue;
      const fx = mapX(fw.x);
      const fy = mapY(fw.y);
      const r = 3.8 + Math.sin(now * 2.2) * 0.7;
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fx, fy - r); ctx.lineTo(fx + r, fy); ctx.lineTo(fx, fy + r); ctx.lineTo(fx - r, fy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Campaign / Delta Ops interactive beacons & crates
    if (this.isCampaignOps()) {
      if (this.opsContract && !this.opsContract.done && this.opsContract.type === 'signal') {
        const cx = mapX(this.opsContract.x);
        const cy = mapY(this.opsContract.y);
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5 + Math.sin(now * 1.4) * 1.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      const crateColors = { blue: '#38bdf8', purple: '#c084fc', gold: '#fbbf24', red: '#ef4444' };
      for (const c of (this.opsCrates || [])) {
        if (c.opened) continue;
        const cx = mapX(c.x);
        const cy = mapY(c.y);
        ctx.fillStyle = crateColors[c.tier] || '#fbbf24';
        ctx.fillRect(cx - 2.5, cy - 2.5, 5, 5);
        if (c.isAirdrop) {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5 + Math.sin(now * 2) * 1.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (this.opsExtraction && this.opsExtraction.active) {
        const ex = mapX(this.opsExtraction.x);
        const ey = mapY(this.opsExtraction.y);
        ctx.fillStyle = '#34d399';
        ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      if (this.opsPaidExfil && this.opsPaidExfil.active) {
        const ex = mapX(this.opsPaidExfil.x);
        const ey = mapY(this.opsPaidExfil.y);
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath(); ctx.arc(ex, ey, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      if (this.opsAdvanceGate && this.opsAdvanceGate.active) {
        const gx = mapX(this.opsAdvanceGate.x);
        const gy = mapY(this.opsAdvanceGate.y);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(gx - 3.5, gy - 4); ctx.lineTo(gx + 4, gy); ctx.lineTo(gx - 3.5, gy + 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Enemies & Bosses
    for (const e of (this.enemies || [])) {
      if (e.dead) continue;
      const ex = mapX(e.x);
      const ey = mapY(e.y);
      if (e.isBoss) {
        const r = 4.6 + Math.sin(now * 1.8) * 0.8;
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ex, ey - r); ctx.lineTo(ex + r, ey); ctx.lineTo(ex, ey + r); ctx.lineTo(ex - r, ey);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(ex, ey, 2.3, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Player directional chevron
    const py = mapY(this.player.y);
    const dir = this.player.dir >= 0 ? 1 : -1;
    ctx.fillStyle = '#22e5ff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(px + dir * 5.2, py);
    ctx.lineTo(px - dir * 3.8, py - 3.6);
    ctx.lineTo(px - dir * 2.0, py);
    ctx.lineTo(px - dir * 3.8, py + 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.Game = new ShinobiGame();
});

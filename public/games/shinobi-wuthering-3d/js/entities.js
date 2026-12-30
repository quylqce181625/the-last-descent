// ==================== 2.5D ENTITIES: WUTHERING WAVES COMBAT, FORTE CIRCUIT, PARRY & AI ====================

class Projectile {
  constructor(opts) {
    this.x = opts.x;
    this.y = opts.y;
    this.z = opts.z !== undefined ? opts.z : 32;
    this.vx = opts.vx || 0;
    this.vy = opts.vy || 0;
    this.vz = opts.vz || 0;
    this.radius = opts.radius || 32;
    this.dmg = opts.dmg || 40;
    this.owner = opts.owner;
    this.team = opts.team || (opts.owner ? opts.owner.team : 'player');
    this.type = opts.type || 'slash_wave';
    this.color = opts.color || '#38bdf8';
    this.life = opts.life || 1.4;
    this.maxLife = this.life;
    this.pierce = opts.pierce !== undefined ? opts.pierce : true;
    this.knockup = opts.knockup || 0;
    this.knockback = opts.knockback || 4;
    this.element = opts.element || 'neutral';
    this.hitEntities = new Set();
    this.tickTimer = 0;
  }

  update(dt, game) {
    this.x += this.vx * (dt * 60);
    this.y += this.vy * (dt * 60);
    this.z += this.vz * (dt * 60);
    this.life -= dt;
    this.tickTimer += dt;

    if (this.type === 'fireball' || this.type === 'fire_dragon') {
      if (Math.random() < 0.7) {
        window.VFX.spawnHitSpark(this.x, this.y, this.z - 15, '#fb923c', 2, 0.9);
      }
    } else if (this.type === 'rasen_orb') {
      const targets = game.getOpponents(this.team);
      for (const t of targets) {
        const dx = this.x - t.x;
        const dy = this.y - t.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 155 && dist > 10) {
          t.x += (dx / dist) * 4.5;
          t.y += (dy / dist) * 2.5;
        }
      }
      if (this.tickTimer >= 0.16) {
        this.tickTimer = 0;
        this.hitEntities.clear();
      }
    }

    const targets = game.getOpponents(this.team);
    for (const t of targets) {
      if (t.dead || t.invulnTimer > 0) continue;
      if (this.hitEntities.has(t)) continue;

      const dx = this.x - t.x;
      const dy = this.y - t.y;
      const dz = Math.abs(this.z - (t.z + 35));
      const hitDist = Math.hypot(dx, dy * 1.45);

      if (hitDist < this.radius + t.radius + 10 && dz < 78) {
        this.hitEntities.add(t);
        const kbSign = Math.abs(this.vx) > 0.25 ? Math.sign(this.vx) : (t.x >= this.x ? 1 : -1);
        game.applyDamage(this.owner, t, this.dmg, {
          knockup: this.knockup,
          knockback: kbSign * this.knockback,
          element: this.element,
          isSkill: this.type !== 'slash_wave' && this.type !== 'kunai'
        });

        if (this.type === 'fireball') {
          window.VFX.spawnSmokePuff(this.x, this.y, this.z, 12, '#f97316');
          if (this.owner && this.owner.mods && this.owner.mods.skillLavaZone) {
            window.VFX.spawnGroundZone({
              x: t.x,
              y: t.y,
              radius: 95,
              type: 'lava',
              color: '#ea580c',
              duration: 4.0,
              dmg: this.dmg * 0.28,
              owner: this.owner
            });
          }
        }

        if (!this.pierce) {
          this.life = 0;
          break;
        }
      }
    }

    if (this.life <= 0 && this.type === 'rasen_orb') {
      window.SFX.playHit(true, true);
      window.VFX.spawnSmokePuff(this.x, this.y, this.z, 18, '#38bdf8');
      window.VFX.spawnHitSpark(this.x, this.y, this.z, '#38bdf8', 22, 1.5);
      game.addScreenShake(8, 0.2);
      game.dealAreaDamage(this.x, this.y, 125, this.dmg * 1.6, this.owner, {
        knockup: 9.2,
        element: 'wind',
        isSkill: true
      });
    }
  }
}

class ShinobiEntity {
  constructor(opts) {
    this.id = opts.id || Math.random().toString(36).slice(2);
    this.name = opts.name || 'Shinobi';
    this.title = opts.title || '';
    this.charId = opts.charId || 'kaito';
    this.team = opts.team || 'player';
    this.isPlayer = !!opts.isPlayer;
    this.isClone = !!opts.isClone;
    this.isBoss = !!opts.isBoss;
    this.isOutroPhantom = !!opts.isOutroPhantom;
    this.enemyType = opts.enemyType || null;
    this.aiLevel = opts.aiLevel || 1;

    // 2.5D Position & Velocity
    this.x = opts.x || 300;
    this.y = opts.y || 480;
    this.z = opts.z || 0;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.dir = opts.dir || 1;
    this.facingAngle = this.dir >= 0 ? 0 : Math.PI;
    this.moveSpeedRatio = 0;
    this.sprintTimer = 0;
    this.isSprinting = false;
    this.dashSprintCarry = 0;
    this.attackWindupTimer = 0;
    this.attackWindupMax = 0.36;
    this.echoResonanceCd = 0;
    this.echoCritBuffTimer = 0;
    this.radius = opts.radius || (this.isBoss ? 38 : 26);

    const charTemplate = window.GAME_DATA.characters[this.charId] || window.GAME_DATA.characters.kaito;
    this.avatar = opts.avatar || charTemplate.avatar;
    this.primaryColor = opts.primaryColor || charTemplate.primaryColor;
    this.secondaryColor = opts.secondaryColor || charTemplate.secondaryColor;
    this.hairColor = opts.hairColor || charTemplate.hairColor;
    this.outfitColor = opts.outfitColor || charTemplate.outfitColor;
    this.scarfColor = opts.scarfColor || charTemplate.scarfColor;
    this.weaponType = opts.weaponType || charTemplate.weaponType;

    this.maxHp = opts.maxHp || charTemplate.stats.maxHp;
    this.hp = this.maxHp;
    this.hpBars = opts.hpBars || (this.isBoss ? 3 : 1);
    this.shield = 0;
    this.atk = opts.atk || charTemplate.stats.atk;
    this.speed = opts.speed || charTemplate.stats.speed;
    this.critChance = opts.critChance !== undefined ? opts.critChance : charTemplate.stats.critChance;
    this.critDmg = 1.65;

    // Wuthering Waves Forte Circuit, Concerto Energy & 4 Chakra Orbs
    this.forteGauge = 0; // 0..100 (Forte Circuit Bar)
    this.maxForteGauge = 100;
    this.concertoEnergy = 0; // 0..100 (Intro/Outro Swap Gauge)
    this.chakraOrbs = opts.startOrbs !== undefined ? opts.startOrbs : (this.isPlayer ? 2 : 1);
    this.maxChakraOrbs = 4;
    this.chakraProgress = 0;

    // Cooldowns (skill1 = Character Q, skill2 = Weapon E, sub = Dodge, ult = Weapon Skill 3 R)
    this.cooldowns = {
      skill1: 0,
      skill2: 0,
      sub: 0,
      ult: 0
    };
    this.maxCooldowns = {
      skill1: charTemplate.skills.skill1.cooldown,
      skill2: 5.5,
      sub: 0.65,
      ult: 2.0
    };

    // Combat & Animation State
    this.state = 'idle'; // 'idle' | 'run' | 'dash' | 'attack' | 'heavy' | 'plunge' | 'skill' | 'hit' | 'ult'
    this.stateTimer = 0;
    this.stateMaxTimer = 0.25;
    this.animTime = Math.random() * 10;
    this.comboStep = 0;
    this.comboResetTimer = 0;
    this.attackCooldown = 0;
    this.hitCountTracker = 0;
    this.basicHitCounter = 0;
    this.postDodgeCritTimer = 0;

    // Wuthering Waves Dodge Counter, Parry Window & Vibration Strength
    this.dodgeCounterTimer = 0; // Window to press LMB after Perfect Dodge
    this.parryWindowTimer = 0; // Golden Circle Parry Window on enemies!
    this.parryMaxDuration = 0.72;
    this.vibrationGauge = 100; // 100 -> 0 breaks Boss/Elite posture!
    this.brokenTimer = 0; // Staggered / Paralyzed state when Vibration reaches 0

    // Stagger / Air Juggle / Gravity Protection / Hit-Flash
    this.hitStunTimer = 0;
    this.hitFlashTimer = 0;
    this.hitFlashColor = 'white';
    this.invulnTimer = 0;
    this.protectGauge = 0;
    this.juggleCount = 0;

    // Status Effects
    this.burnTimer = 0;
    this.burnTick = 0;
    this.freezeTimer = 0;
    this.timeStopTimer = 0;
    this.ambushCritReady = false;
    this.flashStrikeReady = false;

    // Roguelite Upgrade Modifiers
    this.mods = opts.mods || {
      atkMult: 0,
      skillDmgMult: 0,
      ultDmgMult: 0,
      atkSpeed: 0,
      cdr: 0,
      critChance: 0,
      critDmg: 0,
      airborneBonus: 0,
      dmgReduction: 0,
      chakraGainMult: 0,
      startOrbs: 0,
      bonusClones: 0,
      firePillarCombo: false,
      skillLavaZone: false,
      explosiveTagHit: false,
      fireDragonS1: false,
      chainLightning: 0,
      flashStrikeAfterSkill: false,
      airborneThunder: false,
      comboOverdrive: false,
      cloneExplosion: false,
      cloneAirSlam: false,
      cloneLifesteal: false,
      juggleExtend: false,
      slashWave: false,
      critVamp: 0,
      guaranteedAmbushCrit: false,
      freeSubstitution: false,
      explodingLog: false,
      chakraShield: false,
      ultRefundOrbs: 0,
      glitchCloneSkillCast: false,
      glitchKamuiVortex: false,
      glitchTimeStopSub: false,
      resetS1OnKill: false,
      glitchSusanooAura: false,
      glitchAutoParry: false,
      glitchInfiniteConcerto: false,
      glitchMeteorPlunge: false,
      glitchVoidExecute: false,
      glitchQuadPhantom: false,
      glitchElementalStorm: false,
      glitchForteCascade: false,
      glitchEclipseRevive: false,
      glitchCrimsonOverdrive: false,
      glitchArmorShred: false,
      glitchTacticalAirdrop: false
    };

    // Individual Resonator State Persistence (Wuthering Waves 3-Resonator Squad!)
    this.charStates = {
      kaito: { forte: 0, cd1: 0, hp: null, maxHp: null },
      ren: { forte: 0, cd1: 0, hp: null, maxHp: null },
      sora: { forte: 0, cd1: 0, hp: null, maxHp: null },
      yami: { forte: 0, cd1: 0, hp: null, maxHp: null },
      raika: { forte: 0, cd1: 0, hp: null, maxHp: null },
      akane: { forte: 0, cd1: 0, hp: null, maxHp: null }
    };
    this.elementAura = null; // 'fire' | 'lightning' | 'ice' | 'glitch'
    this.elementAuraTimer = 0;
    this.superconductTimer = 0;
    this.voidScytheCd = 0;
    this.outroBuffTimer = 0;
    this.outroBuffType = null; // 'kaito' | 'ren' | 'sora' | 'yami' | 'raika' | 'akane'

    this.pathCounts = { fire: 0, lightning: 0, clone: 0, blade: 0, chakra: 0, glitch: 0 };
    this.collectedUpgrades = [];
    this.susanooAutoTimer = 0;
    this.airdropAutoTimer = 0;
    this.meteorTimer = 0;
    this.electricFieldTimer = 0;
    this.cloneLife = opts.cloneLife || 999;

    // AI timers
    this.aiThinkTimer = 0;
    this.aiSpecialTimer = 3.0;
    this.aiParryStrikePending = false;
    this.guardTimer = 0;
    this.aiGuardCd = 5.0 + Math.random() * 2.5;
    this.aiSubCd = 6.0;
    this.aiDuelSkillCd = 2.8;
    this.aiBlinkCd = 4.2 + Math.random() * 2.0;
    this.dead = false;
  }

  initSquadVitals(bonusHp = 0) {
    for (const cid in this.charStates) {
      const ch = window.GAME_DATA.characters[cid];
      const mHp = (ch ? ch.stats.maxHp : 1100) + bonusHp;
      this.charStates[cid] = { forte: 0, cd1: 0, hp: mHp, maxHp: mHp, baseMaxHp: mHp, upgradeBonusHp: 0 };
    }
    if (this.charStates[this.charId]) {
      this.maxHp = this.charStates[this.charId].maxHp;
      this.hp = this.charStates[this.charId].hp;
    }
  }

  // Switch active character template dynamically & persist per-character HP, cooldowns & Forte!
  morphToCharacter(charId) {
    const ch = window.GAME_DATA.characters[charId];
    if (!ch) return;

    // Save current character's Forte, Cooldowns & HP
    if (this.charStates && this.charStates[this.charId]) {
      this.charStates[this.charId].forte = this.forteGauge;
      this.charStates[this.charId].cd1 = this.cooldowns.skill1;
      this.charStates[this.charId].hp = Math.max(0, this.hp);
      this.charStates[this.charId].maxHp = this.maxHp;
    }

    this.charId = ch.id;
    this.name = ch.name;
    this.title = ch.title;
    this.avatar = ch.avatar;
    this.primaryColor = ch.primaryColor;
    this.secondaryColor = ch.secondaryColor;
    this.hairColor = ch.hairColor;
    this.outfitColor = ch.outfitColor;
    this.scarfColor = ch.scarfColor;
    this.weaponType = ch.weaponType;
    this.atk = ch.stats.atk;
    this.speed = ch.stats.speed;
    this.critChance = ch.stats.critChance;
    this.maxCooldowns.skill1 = ch.skills.skill1.cooldown;

    // Restore target character's independent Forte, Cooldowns & HP!
    if (this.charStates && this.charStates[charId]) {
      const st = this.charStates[charId];
      this.forteGauge = st.forte;
      this.cooldowns.skill1 = st.cd1;
      if (st.maxHp) {
        this.maxHp = st.maxHp;
        this.hp = Math.min(this.maxHp, st.hp !== null ? st.hp : this.maxHp);
      }
    }
  }

  isUnarmed(game) {
    const g = game || window.Game;
    return !!(this.isPlayer && (!g || !g.equippedWeapon || g.equippedWeapon === 'none'));
  }

  getEffectiveAtk() {
    let mult = 1 + this.mods.atkMult;
    if (this.mods.comboOverdrive && window.Game && window.Game.comboCount >= 15) {
      mult += 0.25;
    }
    if (this.outroBuffTimer > 0 && this.outroBuffType === 'solo_surge') {
      mult += 0.20; // Solo Concerto Surge: +20% ATK!
    }
    if (this.outroBuffTimer > 0 && this.outroBuffType === 'ren') {
      mult += 0.35; // Ren Outro Skill Buff: +35% Attack!
    }
    if (this.outroBuffTimer > 0 && this.outroBuffType === 'raika') {
      mult += 0.25; // Raika Outro Skill Buff: +25% Attack!
    }
    if (this.outroBuffTimer > 0 && this.outroBuffType === 'akane') {
      mult += 0.20; // Akane Outro Skill Buff: +20% Attack!
    }
    if (this.mods.glitchCrimsonOverdrive && (this.hp < this.maxHp * 0.5 || this.shield > 0)) {
      mult += 0.40;
    }
    if (this.isPlayer && window.VFX && window.VFX.groundZones) {
      const inSanctuary = window.VFX.groundZones.some(gz =>
        gz.type === 'sanctuary' && Math.hypot(this.x - gz.x, this.y - gz.y) <= gz.radius + 35
      );
      if (inSanctuary) mult += 0.25;
    }
    if (this.isPlayer && window.Game && window.Game.getComboStyleBonus) {
      mult += window.Game.getComboStyleBonus().atkMult || 0;
    }
    return this.atk * mult;
  }

  getAttackSpeedMult() {
    let spd = 1.15 + this.mods.atkSpeed;
    if (this.isUnarmed(window.Game)) spd += 0.18; // Agile Bare-Handed Martial Artist!
    if (this.outroBuffTimer > 0 && this.outroBuffType === 'solo_surge') spd += 0.15;
    if (this.pathCounts.lightning >= 4) spd += 0.30;
    if (this.mods.comboOverdrive && window.Game && window.Game.comboCount >= 15) spd += 0.35;
    if (this.mods.glitchCrimsonOverdrive && (this.hp < this.maxHp * 0.5 || this.shield > 0)) spd += 0.25;
    if (this.isPlayer && window.Game && window.Game.getComboStyleBonus) {
      spd += window.Game.getComboStyleBonus().atkSpeed || 0;
    }
    return spd;
  }

  getCooldownMult() {
    let cdr = this.mods.cdr;
    if (this.outroBuffTimer > 0 && this.outroBuffType === 'raika') {
      cdr += 0.20;
    }
    return Math.max(0.25, 1 - cdr);
  }

  heal(amount) {
    if (this.dead || amount <= 0) return 0;
    const stanceHealMult = 1 + ((this.mods && this.mods.healBonus) || 0);
    let effective = Math.round(amount * stanceHealMult);
    if (this.isPlayer && window.Game && window.Game.mode !== 'training' && window.Game.chaosMods && window.Game.chaosMods.hardcoreHeal) {
      effective = Math.max(1, Math.round(effective * 0.5));
    }
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + effective);
    const gained = Math.round(this.hp - before);
    if (this.isPlayer && this.charStates && this.charStates[this.charId]) {
      this.charStates[this.charId].hp = this.hp;
    }
    if (gained > 0 && window.VFX) {
      window.VFX.spawnDamageText(this.x, this.y, this.z + 42, `+${gained} HP`, 'heal');
    }
    return gained;
  }

  teamHeal(pct, game, includeRevive = false) {
    this.heal(this.maxHp * pct);
    if (!this.isPlayer || !this.charStates) return 0;
    const healRatio = (game && game.mode !== 'training' && game.chaosMods && game.chaosMods.hardcoreHeal) ? pct * 0.5 : pct;
    let revivedCount = 0;
    const squad = (game && game.squadOrder) ? game.squadOrder : Object.keys(this.charStates);
    for (const cid of squad) {
      if (cid === this.charId) continue;
      const st = this.charStates[cid];
      if (!st) continue;
      if (!st.maxHp) {
        const tmpl = window.GAME_DATA && window.GAME_DATA.characters[cid];
        st.maxHp = tmpl ? Math.round(tmpl.stats.maxHp * (1 + (this.mods.hpMult || 0))) : this.maxHp;
        st.hp = st.maxHp;
      }
      if (st.hp <= 0) {
        if (includeRevive) {
          st.hp = Math.round(st.maxHp * 0.50);
          revivedCount++;
        }
      } else {
        st.hp = Math.min(st.maxHp, Math.round(st.hp + st.maxHp * healRatio));
      }
    }
    if (revivedCount > 0 && window.VFX) {
      window.VFX.spawnDamageText(this.x, this.y, this.z + 82, `✨ HỒI SINH ${revivedCount} ĐỒNG ĐỘI!`, 'crit');
      if (game && game.unlockAchievement) game.unlockAchievement('raika_savior');
      if (game && game.renderSquadSwitcher) game.renderSquadSwitcher();
    }
    return revivedCount;
  }

  addForteAndConcerto(forteAmt, concertoAmt) {
    const comboForte = (this.isPlayer && window.Game && window.Game.getComboStyleBonus) ? (window.Game.getComboStyleBonus().forteMult || 0) : 0;
    const baseMult = 1 + (this.mods.forteGainMult || 0) + comboForte;
    const mult = baseMult * (this.mods.glitchInfiniteConcerto ? 1.75 : 1.0);
    this.forteGauge = Math.min(100, this.forteGauge + forteAmt * mult);
    this.concertoEnergy = Math.min(100, this.concertoEnergy + concertoAmt * mult);
    if (this.charStates && this.charStates[this.charId]) {
      this.charStates[this.charId].forte = this.forteGauge;
    }
    // Solo 1-Character Mode: Full Concerto Energy auto-triggers Solo Resonance Surge!
    if (this.isPlayer && this.concertoEnergy >= 100 && window.Game && window.Game.running) {
      const g = window.Game;
      this.concertoEnergy = 0;
      this.outroBuffTimer = 8.0;
      this.outroBuffType = 'solo_surge';
      this.forteGauge = Math.min(100, this.forteGauge + 20);
      g.introSwapCount = (g.introSwapCount || 0) + 1;
      if (g.introSwapCount >= 10 && g.unlockAchievement) g.unlockAchievement('concerto_10');
      if (window.SFX && window.SFX.playIntroSwap) window.SFX.playIntroSwap(true);
      if (window.VFX) {
        window.VFX.spawnShockwave(this.x, this.y, 175, this.primaryColor || '#fde047', 0.34);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 78, '🎵 CỘNG HƯỞNG ĐỘC TÔN! (+20% ATK & +15% TỐC)', 'glitch');
      }
      if (this.mods && this.mods.glitchQuadPhantom) {
        this.heal(this.maxHp * 0.10);
        const echoClone = new window.ShinobiEntity({
          name: `${this.name} (Tàn Ảnh)`,
          charId: this.charId,
          team: 'player',
          isClone: true,
          isOutroPhantom: true,
          x: this.x - this.dir * 38,
          y: this.y,
          dir: this.dir,
          maxHp: 9999,
          atk: Math.round(this.getEffectiveAtk() * 1.45),
          speed: this.speed,
          mods: this.mods,
          cloneLife: 4.5
        });
        echoClone.invulnTimer = 4.5;
        g.clones.push(echoClone);
      }
    }
  }

  addChakraProgress(amount) {
    const mult = 1 + this.mods.chakraGainMult + (this.pathCounts.chakra >= 2 ? 0.45 : 0);
    this.chakraProgress += amount * mult;
    while (this.chakraProgress >= 100 && this.chakraOrbs < this.maxChakraOrbs) {
      this.chakraProgress -= 100;
      this.chakraOrbs++;
      if (this.isPlayer) {
        window.SFX.playChakraOrb();
        window.VFX.spawnDamageText(this.x, this.y, this.z + 30, '+1 NĂNG LƯỢNG ●', 'status');
      }
      if (this.mods.chakraShield) {
        this.shield = Math.min(this.maxHp * 0.5, this.shield + this.maxHp * 0.12);
      }
    }
    if (this.chakraOrbs >= this.maxChakraOrbs) {
      this.chakraProgress = 0;
    }
  }

  // ==================== TRUE 360° 3D AIM HELPER ====================
  getAimVector(game, target = null) {
    const is3D = !!(game && game.is3DActive && game.is3DActive());
    const yAspect = is3D ? (0.055 / 0.095) : 0.72;
    if (target) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      if (Math.hypot(dx, dy) > 2) {
        this.facingAngle = Math.atan2(dy / yAspect, dx);
        if (Math.abs(dx) > 4) this.dir = dx >= 0 ? 1 : -1;
      }
    }
    const ang = (typeof this.facingAngle === 'number' && !Number.isNaN(this.facingAngle))
      ? this.facingAngle
      : (this.dir >= 0 ? 0 : Math.PI);
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    return {
      ang,
      cos,
      sin,
      yAspect,
      offset: (dist) => ({
        x: Math.max(60, Math.min((game && game.arenaWidth ? game.arenaWidth : 1500) - 60, this.x + cos * dist)),
        y: Math.max((game && game.groundMinY) || 260, Math.min((game && game.groundMaxY) || 640, this.y + sin * dist * yAspect))
      }),
      vel: (spd, spreadRad = 0) => ({
        vx: Math.cos(ang + spreadRad) * spd,
        vy: Math.sin(ang + spreadRad) * spd * yAspect
      })
    };
  }

  // ==================== WUTHERING WAVES BASIC ATTACK + DODGE COUNTER + PLUNGE ATTACK (LMB) ====================
  performNormalAttack(game) {
    if (this.dead || this.hitStunTimer > 0 || this.freezeTimer > 0 || this.timeStopTimer > 0) return false;

    // 1. Check if Dodge Counter Window is active -> Execute EXTREME EVASION DODGE COUNTER!
    if (this.dodgeCounterTimer > 0) {
      return this.performDodgeCounter(game);
    }

    if (this.attackCooldown > 0 || this.state === 'skill' || this.state === 'ult' || this.state === 'plunge') return false;

    const atkSpd = this.getAttackSpeedMult();
    this.comboStep = (this.comboStep % 5) + 1;
    this.comboResetTimer = 1.45;
    this.state = 'attack';
    this.stateTimer = (this.comboStep === 5 ? 0.36 : 0.29) / Math.min(1.5, atkSpd);
    this.stateMaxTimer = this.stateTimer;
    this.attackCooldown = (this.comboStep === 5 ? 0.30 : 0.15) / atkSpd;

    // Soft-Lock Target Tracking (Update 1.8: Respects Attack Assist setting!)
    const assistOn = !this.isPlayer || !game.settings || game.settings.attackAssist !== false;
    const nearest = assistOn
      ? (game.lockedTarget && !game.lockedTarget.dead ? game.lockedTarget : game.findNearestOpponent(this, 360))
      : null;

    const yAspectAtk = (game && game.is3DActive && game.is3DActive()) ? (0.055 / 0.095) : 0.72;
    if (this.flashStrikeReady && nearest) {
      this.flashStrikeReady = false;
      window.VFX.spawnAfterimage(this, 'rgba(250, 204, 21, 0.65)');
      const aimF = this.getAimVector(game, nearest);
      this.x = Math.max(70, Math.min(game.arenaWidth - 70, nearest.x - aimF.cos * 52));
      this.y = Math.max(game.groundMinY, Math.min(game.groundMaxY, nearest.y - aimF.sin * 52 * yAspectAtk));
      window.SFX.playLightning();
    } else if (nearest) {
      const dxN = nearest.x - this.x;
      const dyN = nearest.y - this.y;
      const dist = Math.hypot(dxN, dyN);
      if (dist < 360) {
        this.getAimVector(game, nearest);
        // Magnetic gap-close lunge on attacks
        if (dist > 60) {
          this.vx = (dxN / Math.max(1, dist)) * Math.min(11.5, dist * 0.088);
          this.vy = (dyN / Math.max(1, dist)) * Math.min(6.2, dist * 0.085);
        }
      }
    } else {
      const aimIdle = this.getAimVector(game, null);
      const lunge = this.comboStep === 3 ? 7.5 : 4.5;
      const lv = aimIdle.vel(lunge);
      this.vx = lv.vx;
      this.vy = lv.vy;
    }

    const aim = this.getAimVector(game, null);

    // Sound & Attack VFX (Unarmed Bare-Handed Martial Arts vs Equipped Weapon — True 360° 3D Orientation!)
    const unarmed = this.isUnarmed(game);
    const arcColor = this.comboStep >= 4 ? this.secondaryColor : this.primaryColor;
    if (unarmed) {
      // Bare-Handed Martial Arts Strike: Crisp punch whoosh/thud + Qi shockwave & knuckle burst!
      if (window.SFX && window.SFX.playPunch) window.SFX.playPunch(this.comboStep >= 4, this.comboStep === 5);
      else window.SFX.playHit(this.comboStep >= 4, this.comboStep === 5);
      const fistPos = aim.offset(30 + this.comboStep * 4);
      window.VFX.spawnShockwave(fistPos.x, fistPos.y, 44 + this.comboStep * 9, arcColor, 0.18);
      window.VFX.spawnHitSpark(fistPos.x, fistPos.y, this.z + 28, arcColor, 6 + this.comboStep * 2, this.comboStep >= 4 ? 1.15 : 0.85);
      if (this.comboStep === 5) {
        const finPos = aim.offset(52);
        window.VFX.spawnShockwave(finPos.x, finPos.y, 118, '#fde047', 0.24);
        window.VFX.spawnDamageText(finPos.x, finPos.y, this.z + 62, '👊 PHÁ KHÔNG CHƯỞNG!', 'status');
        game.hitstopTimer = Math.max(game.hitstopTimer || 0, 0.026);
      }
    } else {
      const wData = this.isPlayer && game && window.GAME_DATA && window.GAME_DATA.weapons
        ? window.GAME_DATA.weapons.find(w => w.id === game.equippedWeapon)
        : null;
      const wStyle = (wData && wData.style) || 'katana';
      if (window.SFX && window.SFX.playWeaponSwing) {
        window.SFX.playWeaponSwing(wStyle, this.comboStep);
      } else {
        window.SFX.playSlash(0.92 + this.comboStep * 0.1);
      }
      const tilt = this.comboStep === 4 ? -0.65 : (this.comboStep === 5 ? 0.7 : (this.comboStep % 2 === 0 ? 0.22 : -0.22));
      const slashPos = aim.offset(36);
      window.VFX.spawnSlashArc(slashPos.x, slashPos.y, this.z, this.dir, arcColor, 65 + this.comboStep * 8, tilt, 1, aim.ang);
    }

    // Blade Path (4) or Upgrade: Fire long-range vacuum slash wave in true 360° (only when holding a weapon!)
    if (!unarmed && (this.mods.slashWave || this.pathCounts.blade >= 4) && !this.isClone) {
      const sp = aim.offset(40);
      const sv = aim.vel(13.5);
      game.projectiles.push(new Projectile({
        x: sp.x,
        y: sp.y,
        z: this.z + 30,
        vx: sv.vx,
        vy: sv.vy,
        radius: 32,
        dmg: this.getEffectiveAtk() * 0.62,
        owner: this,
        type: 'slash_wave',
        color: '#f43f5e',
        life: 0.55,
        pierce: true
      }));
    }

    let rangeX = unarmed ? 84 : 105;
    let rangeY = unarmed ? 44 : 52;
    let dmgMult = unarmed ? 0.82 : 1.0;
    let knockup = 0;
    let knockback = 3.0;

    if (this.comboStep === 3) {
      rangeX = unarmed ? 94 : 120;
      dmgMult = unarmed ? 1.04 : 1.25;
      knockback = -2.5;
    } else if (this.comboStep === 4) {
      rangeX = unarmed ? 92 : 115;
      dmgMult = unarmed ? 1.22 : 1.45;
      knockup = this.mods.firePillarCombo ? 12.2 : 9.6;
      if (this.mods.firePillarCombo) {
        window.SFX.playFire();
        window.VFX.spawnHitSpark(this.x + this.dir * 50, this.y, 10, '#f97316', 18, 1.4);
      }
    } else if (this.comboStep === 5) {
      rangeX = unarmed ? 110 : 140;
      rangeY = unarmed ? 56 : 66;
      dmgMult = unarmed ? 1.56 : 1.9;
      knockup = 7.8;
      knockback = 8.0;
      game.addScreenShake(unarmed ? 5 : 6, 0.16);

      if (this.mods.glitchKamuiVortex && !this.isClone) {
        window.VFX.spawnGroundZone({
          x: this.x + this.dir * 95,
          y: this.y,
          radius: 120,
          type: 'kamui',
          color: '#d946ef',
          duration: 2.2,
          dmg: this.getEffectiveAtk() * 0.45,
          owner: this
        });
        window.VFX.spawnDamageText(this.x + this.dir * 95, this.y, 60, 'THẦN UY: HỐ ĐEN HƯ KHÔNG!', 'glitch');
      }
    }

    const targets = game.getOpponents(this.team);
    let hitAny = false;
    let primaryTarget = null;
    const atkAng = typeof this.facingAngle === 'number' ? this.facingAngle : (this.dir >= 0 ? 0 : Math.PI);
    const cosA = Math.cos(atkAng);
    const sinA = Math.sin(atkAng);
    const isTpsMode = !!(game && game.isThirdPerson && game.isThirdPerson());
    for (const t of targets) {
      if (t.dead || t.invulnTimer > 0) continue;
      const relX = t.x - this.x;
      const relY = (t.y - this.y) / (isTpsMode ? yAspectAtk : 1);
      // In Third-Person 3D, project along true 360° world-aspect facingAngle so forward/side/diagonal swings hit accurately!
      const fwdDist = isTpsMode ? (relX * cosA + relY * sinA) : (relX * this.dir);
      const sideDist = isTpsMode ? Math.abs(-relX * sinA + relY * cosA) : Math.abs(t.y - this.y);
      const dz = Math.abs((t.z || 0) - this.z);

      if (fwdDist >= -28 && fwdDist <= rangeX && sideDist <= (isTpsMode ? Math.max(rangeY, 64) : rangeY) && dz <= 92) {
        hitAny = true;
        if (!primaryTarget) primaryTarget = t;
        const charElem = (this.charId === 'ren' || this.charId === 'akane') ? 'fire' : (this.charId === 'sora' ? 'ice' : (this.charId === 'yami' ? 'glitch' : 'lightning'));
        let extraVib = (this.isPlayer && this.charId === 'akane') ? 10 : undefined;
        if (unarmed && this.comboStep === 5) extraVib = (extraVib || 10) + 18;
        const yamiBonusCrit = (this.isPlayer && this.charId === 'yami' && this.postDodgeCritTimer > 0);
        game.applyDamage(this, t, this.getEffectiveAtk() * dmgMult, {
          knockup,
          knockback: this.dir * knockback,
          isNormal: true,
          element: this.comboStep >= 4 ? charElem : undefined,
          canParry: true,
          vibrationDmg: extraVib,
          bonusCritChance: yamiBonusCrit ? 0.15 : 0
        });

        // Ren Basic Passive: Every normal hit inflicts Black Flame Burn!
        if (this.isPlayer && this.charId === 'ren' && !t.dead) {
          t.burnTimer = Math.max(t.burnTimer || 0, 2.6);
        }

        if (this.comboStep === 4 && this.mods.cloneAirSlam && !this.isClone) {
          window.VFX.spawnSmokePuff(t.x, t.y, t.z + 65, 10, '#a855f7');
          window.VFX.spawnSlashArc(t.x, t.y, t.z + 50, this.dir, '#a855f7', 75, 0.8);
          game.applyDamage(this, t, this.getEffectiveAtk() * 1.1, { knockup: 6, element: 'clone' });
        }
      }
    }

    // ==================== CHARACTER-EXCLUSIVE BASIC ATTACK PASSIVES (NỘI TẠI ĐÁNH THƯỜNG) ====================
    if (hitAny && this.isPlayer && primaryTarget) {
      this.basicHitCounter = (this.basicHitCounter || 0) + 1;
      if (this.basicHitCounter % 3 === 0) {
        const atk = this.getEffectiveAtk();
        game.hitstopTimer = Math.max(game.hitstopTimer || 0, 0.024);
        const passiveLabels = {
          kaito: '⚡ XÍCH ĐIỆN!',
          ren: '🔥 HẮC VIÊM NỔ!',
          sora: '❄️ HÀN SƯƠNG!',
          yami: '🌙 NGUYỆT TRUY!',
          raika: '🔱 THÁNH LÔI!',
          akane: '🌋 CHẤN ĐỊA!'
        };
        if (passiveLabels[this.charId]) {
          window.VFX.spawnDamageText(primaryTarget.x, primaryTarget.y, primaryTarget.z + 68, passiveLabels[this.charId], 'status');
        }
        if (this.charId === 'kaito') {
          // Lôi Ấn Xích Điện: Chain Lightning jumps to up to 2 enemies + +8% Forte!
          this.addForteAndConcerto(8, 0);
          const nearList = game.getOpponents(this.team)
            .filter(op => !op.dead && Math.hypot(op.x - primaryTarget.x, op.y - primaryTarget.y) <= 240)
            .slice(0, 2);
          window.SFX.playLightning();
          nearList.forEach((op) => {
            window.VFX.spawnLightningBolt(this.x, this.y, this.z + 32, op.x, op.y, op.z + 32, '#38bdf8');
            game.applyDamage(this, op, atk * 0.52, { element: 'lightning', noStagger: true });
          });
        } else if (this.charId === 'ren') {
          // Hắc Viêm Đốt Cháy: 3rd hit detonates Black Flame AoE!
          window.SFX.playFire();
          window.VFX.spawnShockwave(primaryTarget.x, primaryTarget.y, 125, '#f43f5e', 0.25);
          window.VFX.spawnHitSpark(primaryTarget.x, primaryTarget.y, 24, '#f97316', 12, 1.2);
          game.dealAreaDamage(primaryTarget.x, primaryTarget.y, 125, atk * 0.72, this, { element: 'fire', noStagger: true });
        } else if (this.charId === 'sora') {
          // Hàn Sương Hộ Thể: +4% Max HP Frost Shield + piercing Frost Needle + chill!
          const sh = Math.max(8, Math.round(this.maxHp * 0.04));
          this.shield = Math.min(this.maxHp * 0.65, (this.shield || 0) + sh);
          if (!primaryTarget.dead) primaryTarget.freezeTimer = Math.max(primaryTarget.freezeTimer || 0, 0.45);
          window.SFX.playIce();
          game.projectiles.push(new Projectile({
            x: this.x + this.dir * 34, y: this.y, z: this.z + 32, vx: this.dir * 15,
            radius: 28, dmg: atk * 0.58, owner: this, type: 'slash_wave', color: '#22d3ee',
            life: 0.55, pierce: true, element: 'ice'
          }));
        } else if (this.charId === 'yami') {
          // Nguyệt Ảnh Truy Kích: Void Shadow follow-up slash behind target!
          window.SFX.playSlash(1.45);
          window.VFX.spawnAfterimage(this, '#c084fc');
          window.VFX.spawnSlashArc(primaryTarget.x, primaryTarget.y, 34, -this.dir, '#e879f9', 96, -0.45);
          game.applyDamage(this, primaryTarget, atk * 0.68, { element: 'glitch', noStagger: true });
        } else if (this.charId === 'raika') {
          // Thánh Lôi Phán Quyết: Sky Thunder Smite + 3% Team Heal!
          window.SFX.playLightning();
          window.VFX.spawnSkyThunder(primaryTarget.x, primaryTarget.y, '#34d399', 4);
          game.applyDamage(this, primaryTarget, atk * 0.62, { element: 'lightning', noStagger: true });
          this.teamHeal(0.03, game, false);
        } else if (this.charId === 'akane') {
          // Huyết Long Chấn Địa: Flame Seismic Shockwave + 4% Flame Shield!
          const sh = Math.max(8, Math.round(this.maxHp * 0.04));
          this.shield = Math.min(this.maxHp * 0.65, (this.shield || 0) + sh);
          window.SFX.playFire();
          window.VFX.spawnShockwave(primaryTarget.x, primaryTarget.y, 138, '#ef4444', 0.28);
          game.dealAreaDamage(primaryTarget.x, primaryTarget.y, 138, atk * 0.75, this, {
            element: 'fire', vibrationDmg: 14, noStagger: true
          });
        }
      }
    }

    if (hitAny && this.isPlayer) {
      this.addChakraProgress(9);
      this.addForteAndConcerto(11, 8);
    }

    return true;
  }

  // ==================== WUTHERING WAVES HEAVY ATTACK & SIGNATURE FORTE BURST (HOLD LMB) ====================
  performHeavyAttack(game) {
    if (this.dead || this.hitStunTimer > 0 || this.freezeTimer > 0 || this.timeStopTimer > 0) return false;

    const isForteFull = this.forteGauge >= 100;
    if (isForteFull) {
      this.forteGauge = 0;
      this.addForteAndConcerto(0, 28); // Consuming Forte grants huge Concerto Energy!
    }

    this.state = 'heavy';
    this.stateTimer = isForteFull ? 0.45 : 0.34;
    this.stateMaxTimer = this.stateTimer;
    this.attackCooldown = 0.25;
    this.invulnTimer = Math.max(this.invulnTimer, isForteFull ? 0.55 : 0.2);

    const assistOn = !this.isPlayer || !game.settings || game.settings.attackAssist !== false;
    const nearest = assistOn
      ? (game.lockedTarget && !game.lockedTarget.dead ? game.lockedTarget : game.findNearestOpponent(this, 420))
      : null;
    const heavyAim = this.getAimVector(game, nearest);
    if (nearest) {
      const dist = Math.hypot(nearest.x - this.x, (nearest.y - this.y) / heavyAim.yAspect);
      if (dist > 55) {
        const hv = heavyAim.vel(Math.min(13, dist * 0.12));
        this.vx = hv.vx;
        this.vy = hv.vy;
      }
    } else {
      const hv = heavyAim.vel(9.5);
      this.vx = hv.vx;
      this.vy = hv.vy;
    }

    if (isForteFull) {
      if (this.isPlayer) {
        if (game.forteBurstCount !== undefined) {
          game.forteBurstCount++;
          if (game.forteBurstCount >= 8 && game.unlockAchievement) {
            game.unlockAchievement('forte_virtuoso');
          }
        }
        if (game.renderer3d && game.renderer3d.triggerFovKick) game.renderer3d.triggerFovKick(-4.0);
        if (window.SFX && window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
        if (window.VFX && window.VFX.triggerScreenFlash) window.VFX.triggerScreenFlash(this.primaryColor || '#22d3ee', 0.16, 4.2);
        if (game.triggerEchoResonance) game.triggerEchoResonance('forte');
      }
      // CHARACTER-EXCLUSIVE FORTE CIRCUIT MAX BURST (Update 1.3!)
      const burstAtk = this.getEffectiveAtk();
      if (this.charId === 'kaito') {
        window.SFX.playLightning();
        window.SFX.playParryClang();
        game.addScreenShake(11, 0.28);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, '⚡ FORTE: PHONG LÔI TOÀN HOÀN!', 'glitch');
        window.VFX.spawnSlashArc(this.x + this.dir * 45, this.y, 35, this.dir, '#38bdf8', 135, 0.35);
        window.VFX.spawnSkyThunder(this.x + this.dir * 90, this.y, '#fde047', 6);
        game.projectiles.push(new Projectile({
          x: this.x + this.dir * 55,
          y: this.y,
          z: 35,
          vx: this.dir * 5.8,
          radius: 74,
          dmg: burstAtk * 0.55,
          owner: this,
          type: 'rasen_orb',
          color: '#38bdf8',
          life: 1.25,
          pierce: true,
          knockup: 6.5,
          element: 'lightning'
        }));
        game.dealAreaDamage(this.x + this.dir * 75, this.y, 170, burstAtk * 2.15, this, {
          knockup: 11.0,
          knockback: this.dir * 6,
          element: 'lightning',
          isSkill: true,
          canParry: true,
          vibrationDmg: 35
        });
      } else if (this.charId === 'ren') {
        window.SFX.playFire();
        window.SFX.playParryClang();
        window.VFX.spawnSmokePuff(this.x, this.y, 20, 14, '#1e1b4b');
        if (nearest) {
          this.x = Math.max(70, Math.min(game.arenaWidth - 70, nearest.x));
          this.y = nearest.y;
        }
        game.addScreenShake(12, 0.3);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, '🔥 FORTE: ẢO ẢNH HẮC VIÊM!', 'glitch');
        window.VFX.spawnSlashArc(this.x, this.y, 32, 1, '#f43f5e', 135, 0.55);
        window.VFX.spawnSlashArc(this.x, this.y, 32, -1, '#a855f7', 135, -0.55);
        window.VFX.spawnGroundZone({
          x: this.x,
          y: this.y,
          radius: 130,
          type: 'lava',
          color: '#a855f7',
          duration: 4.5,
          dmg: burstAtk * 0.5,
          owner: this
        });
        game.dealAreaDamage(this.x, this.y, 185, burstAtk * 3.4, this, {
          knockup: 11.5,
          knockback: this.dir * 7,
          element: 'fire',
          isSkill: true,
          canParry: true,
          vibrationDmg: 35
        });
      } else if (this.charId === 'sora') {
        window.SFX.playIce();
        window.SFX.playParryClang();
        this.invulnTimer = 0.95;
        const frostShield = Math.round(this.maxHp * 0.15);
        this.shield = Math.min(this.maxHp * 0.6, this.shield + frostShield);
        game.addScreenShake(11, 0.28);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, `❄️ FORTE: HỒI THIÊN BĂNG LIÊN! (+${frostShield} Khiên)`, 'glitch');
        window.VFX.spawnSlashArc(this.x, this.y, 25, 1, '#22d3ee', 140, 0.22);
        window.VFX.spawnSlashArc(this.x, this.y, 45, -1, '#818cf8', 140, -0.22);
        window.VFX.spawnShockwave(this.x, this.y, 195, '#22d3ee', 0.36);
        for (const op of game.getOpponents(this.team)) {
          if (!op.dead && Math.hypot(op.x - this.x, op.y - this.y) <= 210) {
            op.freezeTimer = Math.max(op.freezeTimer, 1.5);
          }
        }
        game.dealAreaDamage(this.x, this.y, 190, burstAtk * 3.0, this, {
          knockup: 11.2,
          element: 'ice',
          isSkill: true,
          canParry: true,
          vibrationDmg: 35
        });
      } else if (this.charId === 'yami') {
        // yami
        window.SFX.playSlash(1.45);
        window.SFX.playParryClang();
        const riftX = Math.max(80, Math.min(game.arenaWidth - 80, this.x + this.dir * 115));
        game.addScreenShake(12, 0.3);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, '🌌 FORTE: KHÔNG GIAN ĐOẠN TRẢM!', 'glitch');
        window.VFX.spawnGroundZone({
          x: riftX,
          y: this.y,
          radius: 145,
          type: 'kamui',
          color: '#c084fc',
          duration: 2.5,
          dmg: burstAtk * 0.52,
          owner: this
        });
        game.pullEnemiesToward(riftX, this.y, 340, 46);
        window.VFX.spawnSlashArc(riftX, this.y, 34, this.dir, '#f472b6', 145, -0.35);
        window.VFX.spawnShockwave(riftX, this.y, 185, '#c084fc', 0.36);
        game.dealAreaDamage(riftX, this.y, 185, burstAtk * 3.55, this, {
          knockup: 11.5,
          knockback: this.dir * 7,
          element: 'glitch',
          isSkill: true,
          canParry: true,
          vibrationDmg: 38
        });
      } else if (this.charId === 'raika') {
        // raika: Divine Sanctuary Forte Burst!
        window.SFX.playLightning();
        window.SFX.playParryClang();
        game.addScreenShake(11, 0.28);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, '🔱 FORTE: THÁNH VỰC THIÊN LÔI! (+25% ATK)', 'heal');
        window.VFX.spawnGroundZone({
          x: this.x,
          y: this.y,
          radius: 190,
          type: 'sanctuary',
          color: '#34d399',
          duration: 6.0,
          dmg: burstAtk * 0.45,
          owner: this
        });
        this.teamHeal(0.15, game, false);
        window.VFX.spawnShockwave(this.x, this.y, 200, '#34d399', 0.4);
        window.VFX.spawnSkyThunder(this.x + this.dir * 85, this.y, '#fde047', 6);
        game.dealAreaDamage(this.x, this.y, 205, burstAtk * 3.1, this, {
          knockup: 11.0,
          knockback: this.dir * 6,
          element: 'lightning',
          isSkill: true,
          canParry: true,
          vibrationDmg: 36
        });
        if (this.isPlayer && game.unlockAchievement) game.unlockAchievement('raika_savior');
      } else {
        // akane: HUYẾT LONG PHÁ THIÊN TRẢM!
        window.SFX.playFire();
        window.SFX.playParryClang();
        game.addScreenShake(13, 0.34);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, '🔥 FORTE: HUYẾT LONG PHÁ THIÊN TRẢM!', 'crit');
        window.VFX.spawnSlashArc(this.x + this.dir * 55, this.y, 35, this.dir, '#ef4444', 165, 0.45);
        window.VFX.spawnSlashArc(this.x + this.dir * 55, this.y, 40, -this.dir, '#f97316', 155, -0.45);
        window.VFX.spawnShockwave(this.x + this.dir * 65, this.y, 210, '#ef4444', 0.42);
        window.VFX.spawnGroundZone({
          x: this.x + this.dir * 65,
          y: this.y,
          radius: 175,
          type: 'lava',
          color: '#ef4444',
          duration: 5.0,
          dmg: burstAtk * 0.55,
          owner: this
        });
        this.heal(this.maxHp * 0.10);
        game.dealAreaDamage(this.x + this.dir * 65, this.y, 210, burstAtk * 3.85, this, {
          knockup: 12.0,
          knockback: this.dir * 8,
          element: 'fire',
          isSkill: true,
          canParry: true,
          vibrationDmg: 52
        });
        if (this.isPlayer && game.unlockAchievement) game.unlockAchievement('akane_vanguard');
      }

      // Weapon 5★ Passive: Huyết Nguyệt Đoạt Hồn Đao (Crimson Scythe Blood Burst & 6% HP Lifesteal)
      if (this.isPlayer && game.equippedWeapon === 'wpn_crimson_scythe') {
        const healAmt = Math.max(10, Math.round(this.maxHp * 0.06));
        this.hp = Math.min(this.maxHp, this.hp + healAmt);
        window.VFX.spawnShockwave(this.x + this.dir * 75, this.y, 200, '#f43f5e', 0.36);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 45, `🩸 +${healAmt} HP (HUYẾT ẤN)`, 'heal');
        game.dealAreaDamage(this.x + this.dir * 75, this.y, 195, burstAtk * 1.4, this, {
          knockup: 7.5,
          element: 'fire',
          noStagger: true
        });
      }

      this.addChakraProgress(45);
    } else {
      // Standard Heavy Attack (Trọng Kích Hất Tung & Phá Độ Bền — True 360° 3D Aiming + Unarmed Shockwave Punch!)
      const unarmed = this.isUnarmed(game);
      const isMeteor = !!(this.mods && this.mods.glitchMeteorPlunge);
      const impactPos = heavyAim.offset(unarmed ? 48 : 60);
      const impactX = impactPos.x;
      const impactY = impactPos.y;
      if (unarmed) {
        if (window.SFX && window.SFX.playPunch) window.SFX.playPunch(true, true);
        else if (window.SFX && window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
        else window.SFX.playHit(true, true);
        game.hitstopTimer = Math.max(game.hitstopTimer || 0, 0.032);
        window.VFX.spawnShockwave(impactX, impactY, isMeteor ? 195 : 108, '#fde047', 0.28);
        window.VFX.spawnHitSpark(impactX, impactY, 26, '#fb923c', 16, 1.35);
      } else {
        if (window.SFX && window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
        window.SFX.playSlash(0.72);
        game.hitstopTimer = Math.max(game.hitstopTimer || 0, 0.028);
        const sPos = heavyAim.offset(42);
        window.VFX.spawnSlashArc(sPos.x, sPos.y, 28, this.dir, '#fde047', 96, -0.55, 1, heavyAim.ang);
      }
      if (isMeteor) {
        game.pullEnemiesToward(impactX, impactY, 320, 20);
        window.VFX.spawnGroundZone({
          x: impactX,
          y: impactY,
          radius: 135,
          type: 'lava',
          color: '#f43f5e',
          duration: 4.0,
          dmg: this.getEffectiveAtk() * 0.48,
          owner: this
        });
        window.VFX.spawnDamageText(impactX, impactY, 68, '☄️ LỖI: THIÊN THẠCH TRỌNG KÍCH!', 'glitch');
      }
      game.addScreenShake(isMeteor ? 11 : 6, 0.18);

      const heavyRadius = isMeteor ? 195 : (unarmed ? 98 : 118);
      const heavyMult = (unarmed ? 1.5 : 1.75) * (isMeteor ? 2.0 : 1.0);
      const hitCount = game.dealAreaDamage(impactX, impactY, heavyRadius, this.getEffectiveAtk() * heavyMult, this, {
        knockup: 10.2,
        knockback: this.dir * 5,
        isSkill: false,
        canParry: true,
        vibrationDmg: isMeteor ? 34 : 18
      });
      if (hitCount > 0) {
        this.addForteAndConcerto(18, 12);
        this.addChakraProgress(15);
      }
    }

    return true;
  }

  // ==================== EXTREME EVASION DODGE COUNTER (PHẢN KÍCH NÉ HOÀN HẢO) ====================
  performDodgeCounter(game) {
    this.dodgeCounterTimer = 0;
    this.state = 'skill';
    this.stateTimer = 0.35;
    this.stateMaxTimer = 0.35;
    this.invulnTimer = 0.55;

    const target = game.findNearestOpponent(this, 550);
    if (target) {
      window.VFX.spawnAfterimage(this, '#22d3ee');
      const dAim = this.getAimVector(game, target);
      this.x = Math.max(65, Math.min(game.arenaWidth - 65, target.x - dAim.cos * 58));
      this.y = Math.max(game.groundMinY, Math.min(game.groundMaxY, target.y - dAim.sin * 58 * dAim.yAspect));
      this.getAimVector(game, target);
    }
    const counterAim = this.getAimVector(game, null);
    const hitPos = counterAim.offset(34);

    const unarmed = this.isUnarmed(game);
    if (unarmed) {
      if (window.SFX && window.SFX.playPunch) window.SFX.playPunch(true, true);
      else if (window.SFX && window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
      else window.SFX.playHit(true, true);
      game.hitstopTimer = Math.max(game.hitstopTimer || 0, 0.042);
      game.addScreenShake(9, 0.22);
      window.VFX.spawnDamageText(this.x, this.y, 65, '👊 PHẢN KÍCH THIẾT QUYỀN!', 'crit');
      window.VFX.spawnShockwave(hitPos.x, hitPos.y, 140, '#22d3ee', 0.28);
      window.VFX.spawnHitSpark(hitPos.x, hitPos.y, 32, '#fde047', 18, 1.4);
    } else {
      window.SFX.playParryClang();
      game.addScreenShake(9, 0.22);
      window.VFX.spawnDamageText(this.x, this.y, 65, '⚡ PHẢN KÍCH NÉ HOÀN HẢO!', 'crit');
      window.VFX.spawnSlashArc(hitPos.x, hitPos.y, 35, this.dir, '#22d3ee', 115, 0.4, 1, counterAim.ang);
      window.VFX.spawnSlashArc(hitPos.x, hitPos.y, 35, this.dir, '#fde047', 115, -0.4, 1, counterAim.ang);
    }

    game.dealAreaDamage(hitPos.x, hitPos.y, unarmed ? 122 : 145, this.getEffectiveAtk() * (unarmed ? 2.25 : 2.65), this, {
      knockup: 9.8,
      element: 'lightning',
      isSkill: true,
      canParry: true,
      vibrationDmg: 28
    });

    this.addForteAndConcerto(25, 20);
    this.addChakraProgress(35);
    return true;
  }

  // ==================== WUTHERING WAVES DASH / EXTREME EVASION / SUBSTITUTION (RMB / SHIFT) ====================
  useSubstitution(game, inputDirX = 0, inputDirY = 0) {
    if (this.dead) return false;

    const isStaggeredEscape = this.hitStunTimer > 0 || this.freezeTimer > 0;
    if (this.cooldowns.sub > 0 && !isStaggeredEscape) return false;

    // If staggered/being hit, triggers Naruto Substitution Escape (costs 1 Orb unless freeSub)
    if (isStaggeredEscape) {
      if (!this.mods.freeSubstitution && this.chakraOrbs < 1) {
        if (this.isPlayer) {
          window.VFX.spawnDamageText(this.x, this.y, this.z + 40, 'Cần 1 Điểm Năng Lượng ● để Thoát Khống Chế!', 'status');
        }
        return false;
      }
      if (!this.mods.freeSubstitution) this.chakraOrbs--;
      const explodingLog = this.mods.explodingLog || this.pathCounts.chakra >= 4;
      window.SFX.playSubstitution();
      window.VFX.spawnSubstitutionLog(this.x, this.y, this.z, explodingLog, this);
    } else {
      if (window.SFX && window.SFX.playDash) window.SFX.playDash();
      else window.SFX.playSlash(1.45);
    }

    // Instant Animation Cancel (Wuthering Waves signature feel!)
    this.hitStunTimer = 0;
    this.freezeTimer = 0;
    this.state = 'dash';
    this.stateTimer = 0.22;
    this.stateMaxTimer = 0.22;
    this.attackCooldown = 0;
    this.invulnTimer = 0.48;
    this.cooldowns.sub = 0.42;
    this.postDodgeCritTimer = 3.0;
    this.ambushCritReady = this.mods.guaranteedAmbushCrit;

    // Leave 3 crisp dash afterimages
    for (let i = 0; i < 3; i++) {
      window.VFX.spawnAfterimage(this, this.primaryColor);
    }

    // Dash velocity & direction (supports full 360° isotropic 3D camera-relative dash vector + Sprint Carry-Over!)
    const hasDir = Math.hypot(inputDirX, inputDirY) > 0.05;
    let dashCos = this.dir >= 0 ? 1 : -1;
    let dashSin = 0;
    if (hasDir) {
      const len = Math.hypot(inputDirX, inputDirY);
      dashCos = inputDirX / len;
      dashSin = inputDirY / len;
      this.facingAngle = Math.atan2(dashSin, dashCos);
      if (Math.abs(dashCos) > 0.12) this.dir = dashCos >= 0 ? 1 : -1;
    } else if (typeof this.facingAngle === 'number') {
      dashCos = Math.cos(this.facingAngle);
      dashSin = Math.sin(this.facingAngle);
    }
    const is3d = !!(game && game.is3DActive && game.is3DActive());
    this.vx = dashCos * 16.5;
    this.vy = dashSin * (is3d ? 16.5 * 0.579 : 11.5);
    this.dashSprintCarry = 0.9;
    this.sprintTimer = 0.6;
    if (window.VFX) {
      window.VFX.spawnSmokePuff(this.x, this.y, 4, 8, this.primaryColor || '#38bdf8');
    }

    // Check for EXTREME EVASION (NÉ HOÀN HẢO - Perfect Dodge!)
    // Triggers if an enemy nearby is attacking, in a Golden Parry windup, a projectile is close, or inside a Boss red danger zone!
    if (this.isPlayer) {
      let perfectDodge = isStaggeredEscape;
      for (const e of game.enemies) {
        if (e.dead) continue;
        const dist = Math.hypot(e.x - this.x, e.y - this.y);
        if (dist < 260 && (e.state === 'attack' || e.attackWindupTimer > 0 || e.parryWindowTimer > 0)) {
          perfectDodge = true;
          break;
        }
      }
      if (!perfectDodge) {
        for (const p of game.projectiles) {
          if (p.team === 'enemy' && Math.hypot(p.x - this.x, p.y - this.y) < 150) {
            perfectDodge = true;
            break;
          }
        }
      }
      if (!perfectDodge) {
        for (const gz of window.VFX.groundZones) {
          if (gz.type === 'danger_telegraph' && Math.hypot(gz.x - this.x, gz.y - this.y) <= gz.radius + 20) {
            perfectDodge = true;
            break;
          }
        }
      }

      if (perfectDodge) {
        window.SFX.playPerfectDodge();
        if (game.perfectDodgeCount !== undefined) game.perfectDodgeCount++;
        if (game.notifyBountyProgress) game.notifyBountyProgress('perfect_dodge', 1);
        if (game.triggerEchoResonance) game.triggerEchoResonance('dodge');
        if (game.unlockAchievement) game.unlockAchievement('first_dodge');
        if (game.equippedWeapon === 'wpn_thunder_edge' && game.fireThunderEdgeWaves) {
          game.fireThunderEdgeWaves(this);
        }
        // Update 1.8: Gear Set Ronin Passive — Perfect Dodge heals entire squad +8% HP!
        if (game.equippedGearSet === 'set_ronin') {
          this.teamHeal(0.08, game, false);
          window.VFX.spawnDamageText(this.x, this.y, this.z + 96, '🥷 LÃNG KHÁCH HỒI PHỤC (+8% HP)', 'heal');
        }
        this.dodgeCounterTimer = 2.0;
        this.invulnTimer = 0.95;
        this.addForteAndConcerto(30, 22);
        if (this.mods.glitchForteCascade) {
          this.addForteAndConcerto(45, 0);
          this.cooldowns.skill1 = Math.max(0, this.cooldowns.skill1 - 1.5);
          window.VFX.spawnDamageText(this.x, this.y, this.z + 82, '🌊 DÒNG CHẢY FORTE! (+45%)', 'glitch');
        }
        this.addChakraProgress(45);
        game.triggerBulletTime(0.65);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 55, '✨ NÉ HOÀN HẢO! (Nhấp Chuột Trái Phản Kích)', 'crit');
      }
    }

    // Heal if Chakra Synergy (2) active
    if (this.pathCounts.chakra >= 2 && isStaggeredEscape) {
      const healAmt = Math.round(this.maxHp * 0.08);
      this.hp = Math.min(this.maxHp, this.hp + healAmt);
      window.VFX.spawnDamageText(this.x, this.y, 40, `+${healAmt} HP`, 'heal');
    }

    // Lightning Path (4): Dash calls down thunder
    if (this.pathCounts.lightning >= 4) {
      const target = game.findNearestOpponent(this, 360);
      if (target) {
        window.SFX.playLightning();
        window.VFX.spawnSkyThunder(target.x, target.y, '#38bdf8', 5);
        game.applyDamage(this, target, this.getEffectiveAtk() * 1.35, { knockup: 6, element: 'lightning' });
      }
    }

    // GLITCH: Time-Stop Substitution
    if (this.mods.glitchTimeStopSub && isStaggeredEscape) {
      window.SFX.playUltimateCutin();
      game.addScreenShake(10, 0.25);
      window.VFX.spawnDamageText(this.x, this.y, 75, '⏳ LỖI: NGƯNG ĐỌNG THỜI GIAN!', 'glitch');
      for (const op of game.getOpponents(this.team)) {
        op.timeStopTimer = 2.5;
        window.VFX.spawnSlashArc(op.x, op.y, op.z, 1, '#e879f9', 80, 0.4);
        game.applyDamage(this, op, this.getEffectiveAtk() * 1.65, { knockup: 8, element: 'glitch' });
      }
    }

    return true;
  }

  // ==================== RESONANCE SKILL 1 (E) ====================
  useSkill1(game, isCloneCast = false) {
    if (this.dead || this.hitStunTimer > 0 || this.freezeTimer > 0 || this.timeStopTimer > 0) return false;
    if (!isCloneCast && this.cooldowns.skill1 > 0) return false;

    if (!isCloneCast && this.isPlayer && (!game.settings || game.settings.attackAssist !== false)) {
      const target = (game.lockedTarget && !game.lockedTarget.dead) ? game.lockedTarget : game.findNearestOpponent(this, 420);
      if (target) this.dir = target.x >= this.x ? 1 : -1;
    }

    if (!isCloneCast) {
      let cd = this.maxCooldowns.skill1 * this.getCooldownMult();
      if (this.mods.glitchForteCascade) {
        cd = Math.max(0.8, cd - 1.5);
      }
      this.cooldowns.skill1 = cd;
    }
    this.state = 'skill';
    this.stateTimer = 0.36;
    this.stateMaxTimer = 0.36;
    this.invulnTimer = Math.max(this.invulnTimer, 0.38);
    this.flashStrikeReady = this.mods.flashStrikeAfterSkill;
    this.ambushCritReady = this.mods.guaranteedAmbushCrit;

    const skillDmg = this.getEffectiveAtk() * (2.4 + this.mods.skillDmgMult);
    const lockedOrNearest = (!isCloneCast && this.isPlayer && game.lockedTarget && !game.lockedTarget.dead)
      ? game.lockedTarget
      : game.findNearestOpponent(this, 520);
    const s1Aim = this.getAimVector(game, lockedOrNearest);

    if (this.charId === 'kaito') {
      window.SFX.playLightning();
      const startX = this.x;
      const startY = this.y;
      const endPos = s1Aim.offset(270);
      const endX = endPos.x;
      const endY = endPos.y;
      for (let i = 0; i < 4; i++) {
        const frac = i / 4;
        window.VFX.spawnAfterimage({
          x: startX + (endX - startX) * frac,
          y: startY + (endY - startY) * frac,
          z: this.z,
          dir: this.dir,
          facingAngle: s1Aim.ang,
          charId: this.charId
        }, 'rgba(56, 189, 248, 0.55)');
      }
      window.VFX.spawnLightningBolt(startX, startY, 35, endX, endY, 35, '#38bdf8', 5);
      this.x = endX;
      this.y = endY;
      game.addScreenShake(7, 0.18);

      // True 360° Line-Segment Dash Hitbox (works in every 3rd-person direction!)
      const segDx = endX - startX;
      const segDy = (endY - startY) / s1Aim.yAspect;
      const segLenSq = Math.max(1, segDx * segDx + segDy * segDy);
      for (const op of game.getOpponents(this.team)) {
        if (op.dead) continue;
        const px = op.x - startX;
        const py = (op.y - startY) / s1Aim.yAspect;
        const tProj = Math.max(0, Math.min(1, (px * segDx + py * segDy) / segLenSq));
        const perpDist = Math.hypot(px - segDx * tProj, py - segDy * tProj);
        if (perpDist <= 78) {
          game.applyDamage(this, op, skillDmg, {
            knockup: 9.2,
            knockback: this.dir * 6,
            element: 'lightning',
            isSkill: true,
            canParry: true,
            vibrationDmg: 22
          });
        }
      }
    } else if (this.charId === 'ren') {
      window.SFX.playFire();
      game.addScreenShake(7, 0.2);
      const fp = s1Aim.offset(45);
      const fv = s1Aim.vel(11.5);
      game.projectiles.push(new Projectile({
        x: fp.x,
        y: fp.y,
        z: 38,
        vx: fv.vx,
        vy: fv.vy,
        radius: 58,
        dmg: skillDmg,
        owner: this,
        type: 'fireball',
        color: '#f97316',
        life: 0.9,
        pierce: true,
        knockup: 8.5,
        element: 'fire'
      }));
    } else if (this.charId === 'sora') {
      window.SFX.playIce();
      const sp = s1Aim.offset(40);
      for (const spread of [-0.22, 0, 0.22]) {
        const iv = s1Aim.vel(12.5, spread);
        game.projectiles.push(new Projectile({
          x: sp.x,
          y: sp.y,
          z: 35,
          vx: iv.vx,
          vy: iv.vy,
          radius: 38,
          dmg: skillDmg * 0.7,
          owner: this,
          type: 'ice_palm',
          color: '#22d3ee',
          life: 0.75,
          pierce: true,
          knockup: 7.5,
          element: 'ice'
        }));
      }
    } else if (this.charId === 'yami') {
      // Nguyệt Ảnh Thuấn Bộ: Blink behind nearest target & deliver violet double-crescent slash!
      window.SFX.playLightning();
      window.VFX.spawnAfterimage(this, '#c084fc');
      if (lockedOrNearest) {
        this.x = Math.max(70, Math.min(game.arenaWidth - 70, lockedOrNearest.x + s1Aim.cos * 52));
        this.y = Math.max(game.groundMinY, Math.min(game.groundMaxY, lockedOrNearest.y + s1Aim.sin * 52 * s1Aim.yAspect));
        this.getAimVector(game, lockedOrNearest);
      } else {
        const bp = s1Aim.offset(220);
        this.x = bp.x;
        this.y = bp.y;
      }
      const postAim = this.getAimVector(game, null);
      window.VFX.spawnSlashArc(this.x, this.y, 35, 1, '#c084fc', 120, 0.45, 1, postAim.ang);
      window.VFX.spawnSlashArc(this.x, this.y, 35, -1, '#f472b6', 120, -0.45, 1, postAim.ang + Math.PI);
      window.VFX.spawnShockwave(this.x, this.y, 145, '#c084fc', 0.3);
      game.addScreenShake(8, 0.2);

      const yp = postAim.offset(24);
      game.dealAreaDamage(yp.x, yp.y, 135, skillDmg * 1.15, this, {
        knockup: 9.2,
        element: 'lightning',
        isSkill: true,
        canParry: true,
        vibrationDmg: 26
      });
    } else if (this.charId === 'raika') {
      // Aoi Raika: Thánh Lôi Trường Thương (Piercing 360° Thunder Spear + 10% Team Heal)
      window.SFX.playLightning();
      const targetPos = s1Aim.offset(165);
      const tipPos = s1Aim.offset(250);
      window.VFX.spawnAfterimage(this, 'rgba(52, 211, 153, 0.55)');
      window.VFX.spawnLightningBolt(this.x, this.y, 35, tipPos.x, tipPos.y, 35, '#34d399', 6);
      window.VFX.spawnShockwave(targetPos.x, targetPos.y, 145, '#fde047', 0.3);
      this.x = targetPos.x;
      this.y = targetPos.y;
      game.addScreenShake(7, 0.18);
      const rp = s1Aim.offset(35);
      game.dealAreaDamage(rp.x, rp.y, 165, skillDmg * 1.05, this, {
        knockup: 8.5,
        knockback: this.dir * 5,
        element: 'lightning',
        isSkill: true,
        canParry: true,
        vibrationDmg: 26
      });
      if (!isCloneCast && this.isPlayer) {
        this.teamHeal(0.10, game, false);
        if (game.unlockAchievement) game.unlockAchievement('raika_savior');
      }
    } else {
      // Kurogane Akane: Huyết Viêm Trảm Địa (360° Seismic Fire Smash + 12% Shield + 42 Vibration Break)
      window.SFX.playFire();
      window.SFX.playParryClang();
      const smashPos = s1Aim.offset(120);
      this.x = smashPos.x;
      this.y = smashPos.y;
      game.addScreenShake(10, 0.24);
      window.VFX.spawnSlashArc(smashPos.x, smashPos.y, 32, this.dir, '#ef4444', 155, -0.45, 1, s1Aim.ang);
      window.VFX.spawnShockwave(smashPos.x, smashPos.y, 185, '#f97316', 0.35);
      if (!isCloneCast && this.isPlayer) {
        const shAmt = Math.round(this.maxHp * 0.12);
        this.shield = Math.min(this.maxHp * 0.65, this.shield + shAmt);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 65, `🛡️ +${shAmt} KHIÊN HỎA DIỆM!`, 'status');
        if (game.unlockAchievement) game.unlockAchievement('akane_vanguard');
      }
      const ap = s1Aim.offset(25);
      game.dealAreaDamage(ap.x, ap.y, 185, skillDmg * 1.25, this, {
        knockup: 10.5,
        knockback: this.dir * 7,
        element: 'fire',
        isSkill: true,
        canParry: true,
        vibrationDmg: 42
      });
    }

    if (!isCloneCast && this.isPlayer) {
      this.addChakraProgress(45);
      this.addForteAndConcerto(this.mods.glitchForteCascade ? 73 : 28, 22);
      if (game.triggerEchoResonance) game.triggerEchoResonance('skill1');
    }

    if (this.mods.fireDragonS1 && !isCloneCast) {
      const dp = s1Aim.offset(30);
      for (const spread of [-0.20, 0.20]) {
        const dv = s1Aim.vel(11.5, spread);
        game.projectiles.push(new Projectile({
          x: dp.x,
          y: dp.y,
          z: 40,
          vx: dv.vx,
          vy: dv.vy,
          radius: 38,
          dmg: this.getEffectiveAtk() * 1.35,
          owner: this,
          type: 'fire_dragon',
          color: '#ef4444',
          life: 0.85,
          pierce: true,
          knockup: 6,
          element: 'fire'
        }));
      }
    }

    if (this.mods.glitchKamuiVortex && !isCloneCast) {
      const kp = s1Aim.offset(110);
      window.VFX.spawnGroundZone({
        x: kp.x,
        y: kp.y,
        radius: 130,
        type: 'kamui',
        color: '#d946ef',
        duration: 2.5,
        dmg: this.getEffectiveAtk() * 0.5,
        owner: this
      });
    }

    if (!isCloneCast && this.mods.glitchCloneSkillCast) {
      for (const c of game.clones) {
        if (c.team === this.team && !c.dead) c.useSkill1(game, true);
      }
    }

    return true;
  }

  // ==================== WEAPON SKILL 2 (KỸ NĂNG 2 CỦA VŨ KHÍ — PHÍM E, COOLDOWN) ====================
  useWeaponSkill2(game, isCloneCast = false) {
    if (this.dead) return false;
    if (this.isUnarmed(game)) {
      const now = performance.now();
      if (!this._lastUnarmedWarn || now - this._lastUnarmedWarn > 850) {
        this._lastUnarmedWarn = now;
        window.SFX.playHit(false);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 55, '👊 Đang Tay Không — Trang bị Vũ Khí để dùng KN2 (E)!', 'status');
      }
      return false;
    }
    if (!isCloneCast && (this.cooldowns.skill2 > 0 || this.hitStunTimer > 0 || this.freezeTimer > 0 || this.timeStopTimer > 0)) return false;

    const wpnId = game && game.equippedWeapon;
    const wpnData = window.GAME_DATA && window.GAME_DATA.weapons && window.GAME_DATA.weapons.find(w => w.id === wpnId);
    if (!wpnData) return false;
    const sk2 = (wpnData.skills && wpnData.skills.skill2) || { name: 'Trảm Phong Tam Liên', cooldown: 5.5 };

    if (!isCloneCast) {
      const cdrMult = 1 - Math.min(0.65, this.mods.cdr || 0);
      this.maxCooldowns.skill2 = sk2.cooldown * cdrMult;
      this.cooldowns.skill2 = this.maxCooldowns.skill2;
      if (this.mods.flashStrikeAfterSkill) this.flashStrikeReady = true;
    }

    this.state = 'skill';
    this.stateTimer = 0.36;
    this.stateMaxTimer = 0.36;
    this.invulnTimer = Math.max(this.invulnTimer, 0.34);

    const nearest = game.lockedTarget && !game.lockedTarget.dead ? game.lockedTarget : game.findNearestOpponent(this, 560);
    const wAim = this.getAimVector(game, nearest);

    const skillDmg = this.getEffectiveAtk() * (2.25 + this.mods.skillDmgMult);

    if (wpnId === 'wpn_thunder_edge') {
      // ⚡ Lôi Ảnh Thuấn Trảm: 360° Blink dash + X-lightning + 3 thunder waves
      window.SFX.playLightning();
      window.VFX.spawnAfterimage(this, '#22d3ee');
      if (nearest) {
        this.x = Math.max(70, Math.min(game.arenaWidth - 70, nearest.x - wAim.cos * 52));
        this.y = Math.max(game.groundMinY, Math.min(game.groundMaxY, nearest.y - wAim.sin * 52 * wAim.yAspect));
      } else {
        const lv = wAim.vel(16);
        this.vx = lv.vx;
        this.vy = lv.vy;
      }
      const pAim = this.getAimVector(game, nearest);
      const sp = pAim.offset(36);
      window.VFX.spawnSlashArc(sp.x, sp.y, 35, this.dir, '#38bdf8', 135, 0.45, 1, pAim.ang);
      window.VFX.spawnSlashArc(sp.x, sp.y, 35, this.dir, '#fde047', 135, -0.45, 1, pAim.ang);
      [-0.18, 0, 0.18].forEach((spread) => {
        const wv = pAim.vel(15, spread);
        game.projectiles.push(new Projectile({
          x: sp.x, y: sp.y, z: 32, vx: wv.vx, vy: wv.vy,
          radius: 34, dmg: skillDmg * 0.62, owner: this, type: 'slash_wave', color: '#22d3ee',
          life: 0.72, pierce: true, knockup: 6, element: 'lightning'
        }));
      });
      const ap = pAim.offset(45);
      game.dealAreaDamage(ap.x, ap.y, 155, skillDmg * 0.9, this, {
        knockup: 8.5, element: 'lightning', isSkill: true, canParry: true, vibrationDmg: 28
      });
      game.addScreenShake(8, 0.2);
    } else if (wpnId === 'wpn_crimson_scythe') {
      // 🩸 Huyết Trảm Đoạt Hồn: Wide 360° crimson scythe sweep + 8% Lifesteal + Burn
      window.SFX.playFire();
      window.VFX.spawnSlashArc(this.x, this.y, 32, 1, '#f43f5e', 165, 0.35, 1, wAim.ang);
      window.VFX.spawnSlashArc(this.x, this.y, 32, -1, '#e11d48', 165, -0.35, 1, wAim.ang + Math.PI);
      window.VFX.spawnShockwave(this.x, this.y, 178, '#f43f5e', 0.34);
      const healAmt = Math.max(12, Math.round(this.maxHp * 0.08));
      this.hp = Math.min(this.maxHp, this.hp + healAmt);
      if (this.isPlayer) window.VFX.spawnDamageText(this.x, this.y, this.z + 65, `🩸 +${healAmt} HP (ĐOẠT HỒN)`, 'heal');
      game.dealAreaDamage(this.x, this.y, 180, skillDmg * 1.15, this, {
        knockup: 8.5, element: 'fire', isSkill: true, canParry: true, vibrationDmg: 30
      });
      game.addScreenShake(9, 0.22);
    } else if (wpnId === 'wpn_celestial_jade') {
      // 💠 Lốc Xoáy Lục Đạo: Pull enemies into 360° Vortex + -1.5s Skill 1 CD!
      window.SFX.playSlash(1.3);
      const vp = wAim.offset(115);
      game.pullEnemiesToward(vp.x, vp.y, 350, 52);
      window.VFX.spawnGroundZone({
        x: vp.x, y: vp.y, radius: 135, type: 'kamui', color: '#a855f7',
        duration: 2.8, dmg: this.getEffectiveAtk() * 0.45, owner: this
      });
      window.VFX.spawnShockwave(vp.x, vp.y, 175, '#fde047', 0.34);
      this.cooldowns.skill1 = Math.max(0, this.cooldowns.skill1 - 1.5);
      if (this.isPlayer) window.VFX.spawnDamageText(this.x, this.y, this.z + 65, '💠 LỐC XOÁY (-1.5s KN1)!', 'status');
      game.dealAreaDamage(vp.x, vp.y, 175, skillDmg * 1.05, this, {
        knockup: 9.2, element: 'glitch', isSkill: true, canParry: true, vibrationDmg: 30
      });
      game.addScreenShake(8, 0.2);
    } else if (wpnId === 'wpn_void_crescent') {
      // 🌙 Hư Không Đoạn Trảm: 2 piercing 360° Void Crescents + Void Rift
      window.SFX.playSlash(1.48);
      const sp = wAim.offset(36);
      const rp = wAim.offset(120);
      [-0.16, 0.16].forEach((spread) => {
        const vv = wAim.vel(16.5, spread);
        game.projectiles.push(new Projectile({
          x: sp.x, y: sp.y, z: 32, vx: vv.vx, vy: vv.vy,
          radius: 40, dmg: skillDmg * 0.72, owner: this, type: 'slash_wave', color: '#e879f9',
          life: 0.78, pierce: true, knockup: 6.5, element: 'glitch'
        }));
      });
      window.VFX.spawnGroundZone({
        x: rp.x, y: rp.y, radius: 125, type: 'kamui', color: '#c084fc',
        duration: 3.2, dmg: this.getEffectiveAtk() * 0.48, owner: this
      });
      const ap = wAim.offset(55);
      window.VFX.spawnSlashArc(ap.x, ap.y, 34, this.dir, '#e879f9', 145, -0.4, 1, wAim.ang);
      game.addScreenShake(9, 0.22);
    } else if (wpnId === 'wpn_eclipse_halberd') {
      // 🌑 Nhật Thực Quét Trời: 360° Fire + Lightning Dual-Element Instant Overload!
      window.SFX.playFire();
      window.SFX.playLightning();
      window.VFX.spawnSlashArc(this.x, this.y, 35, 1, '#f97316', 170, 0.25, 1, wAim.ang);
      window.VFX.spawnSlashArc(this.x, this.y, 35, -1, '#fde047', 170, -0.25, 1, wAim.ang + Math.PI);
      window.VFX.spawnShockwave(this.x, this.y, 195, '#fbbf24', 0.36);
      const tp = wAim.offset(85);
      window.VFX.spawnSkyThunder(tp.x, tp.y, '#fde047', 5);
      game.dealAreaDamage(this.x, this.y, 195, skillDmg * 0.65, this, {
        knockup: 6.0, element: 'fire', isSkill: true, vibrationDmg: 18
      });
      game.dealAreaDamage(this.x, this.y, 195, skillDmg * 0.75, this, {
        knockup: 9.5, element: 'lightning', isSkill: true, canParry: true, vibrationDmg: 22
      });
      game.addScreenShake(11, 0.26);
    } else if (wpnId === 'wpn_crimson_greatsword') {
      // 🔥 Long Diễm Phá Giáp: 360° Seismic Flame Smash + 55 Vibration Break + 15% Shield!
      window.SFX.playFire();
      if (window.SFX.playHeavyImpact) window.SFX.playHeavyImpact();
      const sm = wAim.offset(95);
      this.x = sm.x;
      this.y = sm.y;
      const shAmt = Math.round(this.maxHp * 0.15);
      this.shield = Math.min(this.maxHp * 0.7, (this.shield || 0) + shAmt);
      window.VFX.spawnSlashArc(sm.x, sm.y, 34, this.dir, '#ef4444', 175, -0.5, 1, wAim.ang);
      window.VFX.spawnShockwave(sm.x, sm.y, 198, '#f97316', 0.38);
      if (this.isPlayer) window.VFX.spawnDamageText(sm.x, sm.y, 70, `🔥 PHÁ GIÁP (+${shAmt} KHIÊN)!`, 'crit');
      const ap = wAim.offset(22);
      game.dealAreaDamage(ap.x, ap.y, 198, skillDmg * 1.35, this, {
        knockup: 10.5, knockback: this.dir * 8, element: 'fire', isSkill: true, canParry: true, vibrationDmg: 55
      });
      game.addScreenShake(12, 0.28);
    } else {
      // 🗡️ Thanh Phong Đao: 💨 Trảm Phong Tam Liên — 3 piercing 360° wind slash waves!
      window.SFX.playSlash(1.15);
      const sp = wAim.offset(42);
      window.VFX.spawnSlashArc(sp.x, sp.y, 34, this.dir, '#38bdf8', 125, -0.25, 1, wAim.ang);
      window.VFX.spawnSlashArc(sp.x, sp.y, 34, this.dir, '#e2e8f0', 115, 0.35, 1, wAim.ang);
      [-0.22, 0, 0.22].forEach((spread) => {
        const wv = wAim.vel(14.5, spread);
        game.projectiles.push(new Projectile({
          x: sp.x, y: sp.y, z: 32, vx: wv.vx, vy: wv.vy,
          radius: 34, dmg: skillDmg * 0.58, owner: this, type: 'slash_wave', color: '#38bdf8',
          life: 0.7, pierce: true, knockup: 5.5, knockback: 6, element: 'wind'
        }));
      });
      const ap = wAim.offset(65);
      game.dealAreaDamage(ap.x, ap.y, 130, skillDmg * 0.55, this, {
        knockup: 6.5, knockback: this.dir * 6, isSkill: true, canParry: true, vibrationDmg: 24
      });
      game.addScreenShake(7, 0.18);
    }

    if (!isCloneCast && this.isPlayer) {
      this.addChakraProgress(40);
      this.addForteAndConcerto(this.mods.glitchForteCascade ? 62 : 24, 20);
      if (game.triggerEchoResonance) game.triggerEchoResonance('skill2');
    }

    return true;
  }

  // ==================== WEAPON SKILL 3 / ULTIMATE (KỸ NĂNG 3 CỦA VŨ KHÍ — PHÍM R, 4 ●●●●) ====================
  useUltimate(game) {
    if (this.dead) return false;
    if (this.isUnarmed(game)) {
      const now = performance.now();
      if (!this._lastUnarmedWarn || now - this._lastUnarmedWarn > 850) {
        this._lastUnarmedWarn = now;
        window.SFX.playHit(false);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 55, '👊 Đang Tay Không — Trang bị Vũ Khí để dùng KN3 (R)!', 'status');
      }
      return false;
    }
    if (this.chakraOrbs < 4) {
      if (this.isPlayer) {
        window.VFX.spawnDamageText(this.x, this.y, 50, 'Cần đủ 4 Điểm Năng Lượng ●●●●!', 'status');
      }
      return false;
    }

    this.chakraOrbs = 0;
    this.chakraProgress = 0;
    const refund = Math.min(4, this.mods.ultRefundOrbs + (this.pathCounts.chakra >= 6 ? 2 : 0));
    if (refund > 0) this.chakraOrbs = refund;
    if (this.pathCounts.chakra >= 6) {
      this.cooldowns.skill1 = 0;
      this.cooldowns.skill2 = 0;
    }

    this.state = 'ult';
    this.stateTimer = 1.05;
    this.stateMaxTimer = 1.05;
    this.invulnTimer = 1.6;
    this.addForteAndConcerto(45, 40);

    window.SFX.playUltimateCutin();
    if (this.isPlayer) game.triggerUltimateCutin(this);
    if (game.renderer3d && game.renderer3d.triggerImpactLight) {
      game.renderer3d.triggerImpactLight(this.x, this.y, 44, this.primaryColor || '#fde047', 7.2, game);
    }
    game.addScreenShake(16, 0.55);

    const ultDmg = this.getEffectiveAtk() * (5.2 + this.mods.ultDmgMult + this.mods.skillDmgMult);
    const wpnId = this.isPlayer ? ((game && game.equippedWeapon) || 'wpn_katana_default') : null;
    let ultElem = (this.charId === 'ren' || this.charId === 'akane') ? 'fire' : (this.charId === 'sora' ? 'ice' : (this.charId === 'yami' ? 'glitch' : 'lightning'));
    let ultVib = 45;
    let colA = this.primaryColor;
    let colB = this.secondaryColor;

    if (this.isPlayer) {
      if (wpnId === 'wpn_thunder_edge') {
        ultElem = 'lightning'; colA = '#38bdf8'; colB = '#fde047'; ultVib = 50;
        this.addForteAndConcerto(50, 0);
        window.SFX.playLightning();
      } else if (wpnId === 'wpn_crimson_scythe') {
        ultElem = 'fire'; colA = '#f43f5e'; colB = '#e11d48'; ultVib = 48;
        this.teamHeal(0.25, game, false);
        const shAmt = Math.round(this.maxHp * 0.15);
        this.shield = Math.min(this.maxHp * 0.7, (this.shield || 0) + shAmt);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 75, `🌒 HUYẾT TRẬN (+25% HP & +${shAmt} KHIÊN)!`, 'heal');
        window.SFX.playFire();
      } else if (wpnId === 'wpn_celestial_jade') {
        ultElem = 'lightning'; colA = '#fde047'; colB = '#34d399'; ultVib = 48;
        this.teamHeal(0.40, game, true);
        window.VFX.spawnGroundZone({
          x: this.x, y: this.y, radius: 220, type: 'sanctuary', color: '#34d399',
          duration: 7.0, dmg: this.getEffectiveAtk() * 0.65, owner: this
        });
        if (game.unlockAchievement) game.unlockAchievement('raika_savior');
      } else if (wpnId === 'wpn_void_crescent') {
        ultElem = 'glitch'; colA = '#e879f9'; colB = '#a855f7'; ultVib = 52;
        for (const op of game.getOpponents(this.team)) {
          if (!op.dead) op.timeStopTimer = Math.max(op.timeStopTimer || 0, 2.5);
        }
        window.VFX.spawnDamageText(this.x, this.y, this.z + 75, '🌌 NGƯNG ĐỌNG KHÔNG GIAN (2.5s)!', 'glitch');
      } else if (wpnId === 'wpn_eclipse_halberd') {
        ultElem = 'fire'; colA = '#fbbf24'; colB = '#ef4444'; ultVib = 58;
        window.SFX.playFire();
        window.SFX.playLightning();
        const ultAim = this.getAimVector(game, game.lockedTarget && !game.lockedTarget.dead ? game.lockedTarget : game.findNearestOpponent(this, 560));
        const lp = ultAim.offset(80);
        window.VFX.spawnGroundZone({
          x: lp.x, y: lp.y, radius: 215, type: 'lava', color: '#f97316',
          duration: 5.0, dmg: this.getEffectiveAtk() * 0.7, owner: this
        });
      } else if (wpnId === 'wpn_crimson_greatsword') {
        ultElem = 'fire'; colA = '#ef4444'; colB = '#f97316'; ultVib = 70;
        const shAmt = Math.round(this.maxHp * 0.25);
        this.shield = Math.min(this.maxHp * 0.75, (this.shield || 0) + shAmt);
        window.VFX.spawnDamageText(this.x, this.y, this.z + 75, `🌋 XÍCH LONG HỎA GIÁP (+${shAmt} KHIÊN)!`, 'crit');
        if (game.unlockAchievement) game.unlockAchievement('akane_vanguard');
      } else {
        // wpn_katana_default: Thanh Phong Loạn Vũ (360° Aimed Wind Slash Barrage!)
        ultElem = 'lightning'; colA = '#38bdf8'; colB = '#e2e8f0'; ultVib = 45;
        const ultAim = this.getAimVector(game, game.lockedTarget && !game.lockedTarget.dead ? game.lockedTarget : game.findNearestOpponent(this, 560));
        const sp = ultAim.offset(35);
        [-0.26, 0, 0.26].forEach((spread) => {
          const wv = ultAim.vel(15, spread);
          game.projectiles.push(new Projectile({
            x: sp.x, y: sp.y, z: 32, vx: wv.vx, vy: wv.vy,
            radius: 44, dmg: this.getEffectiveAtk() * 1.4, owner: this, type: 'slash_wave',
            color: '#38bdf8', life: 0.9, pierce: true, knockup: 8
          }));
        });
      }
    }

    for (const op of game.getOpponents(this.team)) {
      if (op.dead) continue;
      window.VFX.spawnSkyThunder(op.x, op.y, colA, 7);
      window.VFX.spawnSlashArc(op.x, op.y, 35, 1, colB, 138, 0.42);
      window.VFX.spawnSlashArc(op.x, op.y, 35, -1, colA, 138, -0.42);
      window.VFX.spawnShockwave(op.x, op.y, 170, colA, 0.35);
      if (this.isPlayer && wpnId === 'wpn_eclipse_halberd') {
        // Pre-apply lightning aura so Eclipse Ult detonates instant Overload!
        op.elementAura = 'lightning';
        op.elementAuraTimer = 3.0;
      }
      game.applyDamage(this, op, ultDmg, {
        knockup: 13.5,
        knockback: this.dir * 8,
        element: ultElem,
        isSkill: true,
        isUlt: true,
        vibrationDmg: ultVib
      });
    }

    return true;
  }

  // ==================== UPDATE ENTITY PHYSICS, TIMERS & AI ====================
  update(dt, game) {
    if (this.dead) return;
    this.animTime += dt;

    for (const k in this.cooldowns) {
      if (this.cooldowns[k] > 0) {
        this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
      }
    }
    // Tick off-field Resonators' independent cooldowns!
    if (this.isPlayer && this.charStates) {
      for (const cid in this.charStates) {
        if (cid === this.charId) {
          this.charStates[cid].forte = this.forteGauge;
          this.charStates[cid].cd1 = this.cooldowns.skill1;
          this.charStates[cid].hp = Math.max(0, this.hp);
          this.charStates[cid].maxHp = this.maxHp;
        } else {
          const st = this.charStates[cid];
          if (st.cd1 > 0) st.cd1 = Math.max(0, st.cd1 - dt);
          if (st.hp > 0 && st.maxHp > 0 && st.hp < st.maxHp) {
            st.hp = Math.min(st.maxHp, st.hp + st.maxHp * 0.015 * dt);
          }
        }
      }
    }
    if (this.elementAuraTimer > 0) {
      this.elementAuraTimer -= dt;
      if (this.elementAuraTimer <= 0) this.elementAura = null;
    }
    if (this.superconductTimer > 0) this.superconductTimer = Math.max(0, this.superconductTimer - dt);
    if (this.voidScytheCd > 0) this.voidScytheCd = Math.max(0, this.voidScytheCd - dt);
    if (this.outroBuffTimer > 0) this.outroBuffTimer = Math.max(0, this.outroBuffTimer - dt);
    if (this.guardTimer > 0) this.guardTimer = Math.max(0, this.guardTimer - dt);
    if (this.aiGuardCd > 0) this.aiGuardCd = Math.max(0, this.aiGuardCd - dt);
    if (this.aiSubCd > 0) this.aiSubCd = Math.max(0, this.aiSubCd - dt);
    if (this.aiDuelSkillCd > 0) this.aiDuelSkillCd = Math.max(0, this.aiDuelSkillCd - dt);
    if (this.aiBlinkCd > 0) this.aiBlinkCd = Math.max(0, this.aiBlinkCd - dt);
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.dodgeCounterTimer > 0) this.dodgeCounterTimer -= dt;
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) this.comboStep = 0;
    }
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.postDodgeCritTimer > 0) this.postDodgeCritTimer = Math.max(0, this.postDodgeCritTimer - dt);

    // Vibration Broken / Paralyzed state recovery on Bosses/Elites
    if (this.brokenTimer > 0) {
      this.brokenTimer -= dt;
      if (this.brokenTimer <= 0) {
        this.vibrationGauge = 100;
      }
      return;
    }

    // Golden Circle Parry Window countdown on enemies (+ Glitch Auto-Parry Matrix!)
    if (this.parryWindowTimer > 0) {
      this.parryWindowTimer -= dt;
      if (game && game.player && game.player.mods && game.player.mods.glitchAutoParry && this.parryWindowTimer < 0.55) {
        // Trigger Automatic Lightning Clone Parry!
        window.VFX.spawnSkyThunder(this.x, this.y, '#fde047', 6);
        window.VFX.spawnDamageText(this.x, this.y, 90, '⭕ LỖI: ĐÀN ĐAO TỰ ĐỘNG!', 'glitch');
        game.applyDamage(game.player, this, game.player.getEffectiveAtk() * 2.5, {
          knockup: 9.5,
          element: 'lightning',
          canParry: true,
          vibrationDmg: 45
        });
        return;
      }
      if (this.parryWindowTimer <= 0 && this.aiParryStrikePending) {
        this.aiParryStrikePending = false;
        this.executeUnparriedStrike(game);
      }
    }

    if (this.timeStopTimer > 0) {
      this.timeStopTimer -= dt;
      return;
    }
    if (this.freezeTimer > 0) {
      this.freezeTimer -= dt;
      return;
    }

    if (this.burnTimer > 0) {
      this.burnTimer -= dt;
      this.burnTick += dt;
      if (this.burnTick >= 0.5) {
        this.burnTick = 0;
        const burnDmg = 24;
        this.hp -= burnDmg;
        window.VFX.spawnDamageText(this.x, this.y, this.z + 20, burnDmg, 'burn');
        window.VFX.spawnHitSpark(this.x, this.y, this.z + 10, '#f97316', 4, 0.7);
        if (this.hp <= 0) {
          game.handleEntityDeath(this, game.player);
          return;
        }
      }
    }

    if (this.team === 'enemy' && this.z > 25 && game.player && game.player.mods.airborneThunder) {
      this.airThunderTick = (this.airThunderTick || 0) + dt;
      if (this.airThunderTick >= 0.65) {
        this.airThunderTick = 0;
        window.SFX.playLightning();
        window.VFX.spawnSkyThunder(this.x, this.y, '#38bdf8', 4);
        game.applyDamage(game.player, this, game.player.getEffectiveAtk() * 0.75, {
          knockup: 4.5,
          element: 'lightning'
        });
      }
    }

    // Player Passive Synergies
    if (this.isPlayer) {
      if (this.pathCounts.fire >= 6) {
        this.meteorTimer += dt;
        if (this.meteorTimer >= 2.8) {
          this.meteorTimer = 0;
          const t = game.findNearestOpponent(this, 900);
          if (t) {
            window.SFX.playFire();
            window.VFX.spawnSmokePuff(t.x, t.y, 15, 16, '#ef4444');
            window.VFX.spawnHitSpark(t.x, t.y, 20, '#fb923c', 22, 1.5);
            game.dealAreaDamage(t.x, t.y, 120, this.getEffectiveAtk() * 1.9, this, {
              knockup: 8.5,
              element: 'fire'
            });
          }
        }
      }

      if (this.pathCounts.lightning >= 6) {
        this.electricFieldTimer += dt;
        if (this.electricFieldTimer >= 0.45) {
          this.electricFieldTimer = 0;
          const t = game.findNearestOpponent(this, 210);
          if (t) {
            window.VFX.spawnLightningBolt(this.x, this.y, 35, t.x, t.y, t.z + 35, '#38bdf8', 3);
            game.applyDamage(this, t, this.getEffectiveAtk() * 0.55, { element: 'lightning', noStagger: true });
          }
        }
      }

      if (this.mods.glitchSusanooAura) {
        this.susanooAutoTimer += dt;
        if (this.susanooAutoTimer >= 1.8) {
          this.susanooAutoTimer = 0;
          window.SFX.playSlash(0.75);
          game.projectiles.push(new Projectile({
            x: this.x + this.dir * 45,
            y: this.y,
            z: 38,
            vx: this.dir * 13,
            radius: 48,
            dmg: this.getEffectiveAtk() * 1.25,
            owner: this,
            type: 'slash_wave',
            color: '#d946ef',
            life: 0.7,
            pierce: true,
            knockup: 5.5
          }));
        }
      }

      if (this.mods.glitchTacticalAirdrop) {
        this.airdropAutoTimer += dt;
        if (this.airdropAutoTimer >= 7.0) {
          const target = game.findNearestOpponent(this, 850);
          if (target) {
            this.airdropAutoTimer = 0;
            window.SFX.playFire();
            window.VFX.spawnSkyThunder(target.x, target.y, '#ef4444', 6);
            window.VFX.spawnShockwave(target.x, target.y, 165, '#f97316', 0.36);
            window.VFX.spawnDamageText(target.x, target.y, 92, '🛰️ KHÔNG VẬN HỎA LỰC!', 'crit');
            game.dealAreaDamage(target.x, target.y, 165, this.getEffectiveAtk() * 2.2, this, {
              element: 'fire',
              knockup: 8.5,
              vibrationDmg: 24
            });
          }
        }
      }
    }

    if (this.isClone) {
      this.cloneLife -= dt;
      if (this.cloneLife <= 0) {
        this.dead = true;
        window.VFX.spawnSmokePuff(this.x, this.y, this.z, 14, '#a855f7');
        if (!this.isOutroPhantom && (this.mods.cloneExplosion || (game.player && game.player.pathCounts.clone >= 4))) {
          window.SFX.playFire();
          game.dealAreaDamage(this.x, this.y, 115, this.getEffectiveAtk() * 2.2, game.player, {
            knockup: 8.0,
            element: 'clone'
          });
        }
        return;
      }
    }

    if (this.echoResonanceCd > 0) this.echoResonanceCd = Math.max(0, this.echoResonanceCd - dt);
    if (this.echoCritBuffTimer > 0) this.echoCritBuffTimer = Math.max(0, this.echoCritBuffTimer - dt);

    if (this.hitStunTimer > 0) {
      this.hitStunTimer -= dt;
      this.attackWindupTimer = 0;
      this.state = 'hit';
    } else if (!this.isPlayer && this.attackWindupTimer > 0) {
      if (this.freezeTimer > 0 || this.timeStopTimer > 0 || this.brokenTimer > 0) {
        this.attackWindupTimer = 0;
        this.state = 'idle';
      } else {
        this.attackWindupTimer -= dt;
        this.state = 'windup';
        this.vx *= Math.pow(0.70, dt * 60);
        this.vy *= Math.pow(0.70, dt * 60);
        if (this.attackWindupTimer <= 0) {
          this.attackWindupTimer = 0;
          this.performNormalAttack(game);
          this.attackCooldown = Math.max(0.45, 1.1 - this.aiLevel * 0.12);
        }
      }
    } else if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0 && ['attack', 'heavy', 'dash', 'skill', 'ult'].includes(this.state)) {
        this.state = 'idle';
      }
    } else if (this.protectGauge > 0 && this.z <= 1) {
      this.protectGauge = Math.max(0, this.protectGauge - dt * 38);
      this.juggleCount = 0;
    }

    // Apply 2.5D Movement & Vertical Gravity
    this.x += this.vx * (dt * 60);
    this.y += this.vy * (dt * 60);

    if (this.z > 0 || this.vz !== 0) {
      this.z += this.vz * (dt * 60);
      const grav = (this.hitStunTimer > 0 && game.player && game.player.mods.juggleExtend) ? 0.34 : 0.48;
      this.vz -= grav * (dt * 60);

      if (this.z <= 0) {
        const wasPlunging = this.state === 'plunge';
        this.z = 0;

        if (wasPlunging) {
          // Landed from Mid-Air Plunge Attack -> Shockwave!
          this.state = 'idle';
          this.vz = 0;
          const isMeteor = this.mods && this.mods.glitchMeteorPlunge;
          window.SFX.playHit(true, true);
          window.VFX.spawnSmokePuff(this.x, this.y, 0, 18, '#38bdf8');
          window.VFX.spawnShockwave(this.x, this.y, isMeteor ? 230 : 155, this.primaryColor, 0.35);
          window.VFX.spawnSlashArc(this.x, this.y, 15, 1, this.primaryColor, 115, 0.2);
          window.VFX.spawnSlashArc(this.x, this.y, 15, -1, this.secondaryColor, 115, -0.2);
          game.addScreenShake(isMeteor ? 13 : 9, 0.25);

          if (isMeteor) {
            game.pullEnemiesToward(this.x, this.y, 340, 18);
            window.VFX.spawnGroundZone({
              x: this.x,
              y: this.y,
              radius: 135,
              type: 'lava',
              color: '#f43f5e',
              duration: 4.0,
              dmg: this.getEffectiveAtk() * 0.48,
              owner: this
            });
            window.VFX.spawnDamageText(this.x, this.y, 65, '☄️ LỖI: THIÊN THẠCH KHÔNG KÍCH!', 'glitch');
          }

          const hits = game.dealAreaDamage(this.x, this.y, isMeteor ? 215 : 145, this.getEffectiveAtk() * (isMeteor ? 3.8 : 2.15), this, {
            knockup: 10.5,
            element: 'lightning',
            canParry: true,
            vibrationDmg: isMeteor ? 38 : 24
          });
          if (hits > 0 && this.isPlayer) {
            this.addForteAndConcerto(20, 16);
            this.addChakraProgress(25);
          }
        } else if (this.vz < -7.5 && this.hitStunTimer > 0) {
          this.vz = 4.2;
          window.VFX.spawnSmokePuff(this.x, this.y, 0, 6, '#94a3b8');
        } else {
          this.vz = 0;
        }
      }
    }

    if (this.dashSprintCarry > 0) this.dashSprintCarry = Math.max(0, this.dashSprintCarry - dt);
    if (!(this.isPlayer && this.state === 'run')) {
      this.vx *= Math.pow(0.80, dt * 60);
      this.vy *= Math.pow(0.80, dt * 60);
    }
    if (!this.isPlayer) {
      const sp = Math.hypot(this.vx, this.vy * 1.45);
      this.moveSpeedRatio = Math.min(1.2, sp / Math.max(2.5, this.speed || 4));
    }

    this.x = Math.max(55, Math.min(game.arenaWidth - 55, this.x));
    this.y = Math.max(game.groundMinY, Math.min(game.groundMaxY, this.y));

    if (!this.isPlayer && this.hitStunTimer <= 0 && this.state !== 'ult') {
      if (this.isClone) {
        this.updateCloneAI(dt, game);
      } else {
        this.updateEnemyAI(dt, game);
      }
    }
  }

  executeUnparriedStrike(game) {
    if (this.dead || this.hitStunTimer > 0 || this.brokenTimer > 0) return;
    window.SFX.playFire();
    window.VFX.spawnSlashArc(this.x + this.dir * 45, this.y, 35, this.dir, '#ef4444', 110, 0.35);
    game.addScreenShake(8, 0.2);
    game.dealAreaDamage(this.x + this.dir * 55, this.y, 130, this.atk * 1.85, this, {
      knockup: 9.5,
      knockback: this.dir * 7
    });
  }

  // ==================== BOSS RED-ZONE TELEGRAPH (VÒNG ĐỎ CẢNH BÁO) ====================
  // Hit-test matches the flattened 2.5D ellipse drawn by the renderer (scaleY = 0.45).
  spawnTelegraph(game, x, y, radius, delay, dmgMult, opts = {}) {
    const owner = this;
    const color = opts.color || '#ef4444';
    window.VFX.spawnGroundZone({
      x,
      y,
      radius,
      type: 'danger_telegraph',
      color,
      duration: delay,
      owner,
      onComplete: () => {
        if ((!opts.allowDead && owner.dead) || !game.running) return;
        window.SFX.playFire();
        window.VFX.spawnShockwave(x, y, radius * 1.1, color, 0.3);
        window.VFX.spawnHitSpark(x, y, 10, color, 18, 1.4);
        if (opts.thunder) window.VFX.spawnSkyThunder(x, y, color, 6);
        game.addScreenShake(7, 0.18);
        for (const op of game.getOpponents(owner.team)) {
          if (op.dead || op.invulnTimer > 0) continue;
          const d = Math.hypot(op.x - x, (op.y - y) / 0.45);
          if (d <= radius + 6) {
            game.applyDamage(owner, op, owner.atk * dmgMult, {
              knockup: opts.knockup || 9,
              knockback: Math.sign(op.x - x || 1) * 6
            });
          }
        }
      }
    });
  }

  performBossSignature(game) {
    const p = game.player;
    if (!p || p.dead) return;
    const type = this.bossType || 'generic';
    const delay = this.enraged ? 0.95 : 1.25;
    const clampX = (v) => Math.max(60, Math.min(game.arenaWidth - 60, v));
    const clampY = (v) => Math.max(game.groundMinY, Math.min(game.groundMaxY, v));
    this.state = 'skill';
    this.stateTimer = 0.6;
    this.stateMaxTimer = 0.6;
    this.vx = 0;
    this.vy = 0;
    window.SFX.playChakraOrb();

    let skillName = 'ĐẠI CHIÊU';
    if (type === 'zabuza_boss') {
      // Kirigami: chain of sword-mist slashes marching toward the player
      skillName = 'HUYẾT VỤ LIÊN TRẢM';
      const dirX = Math.sign(p.x - this.x) || this.dir;
      const n = this.enraged ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const t = (i + 1) / n;
        this.spawnTelegraph(game, clampX(this.x + dirX * (90 + i * 110)), clampY(this.y + (p.y - this.y) * t), 85, delay + i * 0.18, 1.5, { color: '#38bdf8' });
      }
    } else if (type === 'orochi_boss') {
      // Jakuryu: ring of serpent strikes surrounding the player
      skillName = 'XÀ MA VÂY HÃM';
      const n = this.enraged ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.spawnTelegraph(game, clampX(p.x + Math.cos(a) * 150), clampY(p.y + Math.sin(a) * 70), 70, delay, 1.3, { color: '#a855f7' });
      }
      if (this.enraged) {
        this.spawnTelegraph(game, p.x, p.y, 75, delay + 0.45, 1.6, { color: '#a855f7' });
      }
    } else if (type === 'pain_boss') {
      // Nagami: pulls the player in, then detonates a huge repulsion field
      skillName = 'THẦN LA VẠN TƯỢNG';
      const pullDir = Math.sign(this.x - p.x);
      p.x = clampX(p.x + pullDir * Math.min(110, Math.abs(this.x - p.x) * 0.45));
      window.VFX.spawnShockwave(this.x, this.y, 300, '#dc2626', 0.4);
      this.spawnTelegraph(game, this.x, this.y, this.enraged ? 270 : 220, delay + 0.25, 2.1, { color: '#dc2626', knockup: 12 });
    } else if (type === 'madara_boss') {
      // Mukuro: meteor rain, one locked on the player
      skillName = 'THIÊN THẠCH HƯ KHÔNG';
      const n = this.enraged ? 7 : 5;
      this.spawnTelegraph(game, p.x, p.y, 95, delay, 1.8, { color: '#f43f5e', thunder: true, knockup: 11 });
      for (let i = 0; i < n; i++) {
        this.spawnTelegraph(game, clampX(p.x + (Math.random() - 0.5) * 520), clampY(p.y + (Math.random() - 0.5) * 200), 80, delay + 0.2 + i * 0.15, 1.5, { color: '#f43f5e', thunder: true });
      }
    } else if (type === 'astral_empress') {
      // Tsukuyomi (Đại Boss Chương V): Star-constellation red-zone barrage locked + 4-8 cardinal/diagonal rays!
      skillName = 'TINH NGUYỆT PHÁN QUYẾT';
      this.spawnTelegraph(game, p.x, p.y, 90, delay, 1.85, { color: '#c084fc', thunder: true, knockup: 11 });
      const rays = this.enraged ? 8 : 4;
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + (this.enraged ? 0.35 : 0);
        this.spawnTelegraph(game, clampX(p.x + Math.cos(ang) * 185), clampY(p.y + Math.sin(ang) * 85), 78, delay + 0.25 + (i % 2) * 0.18, 1.85, { color: '#c084fc', thunder: true });
      }
    } else if (type === 'eclipse_overlord') {
      // Kagutsuchi (Đại Boss Chương VI - 1.4): Eclipse Ring + Cross Lightning Annihilation!
      skillName = 'NHẬT THỰC HỦY DIỆT';
      this.spawnTelegraph(game, p.x, p.y, 110, delay, 2.05, { color: '#f59e0b', thunder: true, knockup: 12.5 });
      const count = this.enraged ? 6 : 4;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + 0.25;
        this.spawnTelegraph(game, clampX(p.x + Math.cos(ang) * 190), clampY(p.y + Math.sin(ang) * 95), 88, delay + 0.22 + (i % 2) * 0.18, 1.9, { color: '#fbbf24', thunder: true, knockup: 10 });
      }
    } else if (type === 'crimson_valkyrie') {
      // Valkyrie (Đại Boss Chương VII - 1.5): Orbital Red-Laser Barrage!
      skillName = 'HỎA LỰC QUỸ ĐẠO (ORBITAL BARRAGE)';
      this.spawnTelegraph(game, p.x, p.y, 115, delay, 2.15, { color: '#ef4444', thunder: true, knockup: 13 });
      const sweeps = this.enraged ? 8 : 6;
      for (let i = 0; i < sweeps; i++) {
        const tx = clampX(p.x - 360 + (i * 720) / Math.max(1, sweeps - 1));
        const ty = clampY(p.y + ((i % 2 === 0) ? -45 : 45));
        this.spawnTelegraph(game, tx, ty, 82, delay + 0.18 + i * 0.08, 1.95, { color: '#f97316', thunder: true, knockup: 10.5 });
      }
    } else {
      // Duel rivals / fallback
      skillName = 'ĐẠI CHIÊU HOLOGRAM';
      this.spawnTelegraph(game, p.x, p.y, 100, delay, 1.6, { color: this.primaryColor || '#ef4444', thunder: true });
    }
    window.VFX.spawnDamageText(this.x, this.y, 78, `⚠️ ${skillName}!`, 'status');
  }

  enterEnragePhase(game) {
    this.enraged = true;
    this.speed *= 1.22;
    this.atk = Math.round(this.atk * 1.15);
    this.vibrationGauge = 100;
    this.invulnTimer = 1.0;
    this.bossSkillTimer = 1.4;
    this.state = 'skill';
    this.stateTimer = 1.0;
    this.stateMaxTimer = 1.0;
    window.SFX.playUltimateCutin();
    window.SFX.setBgmMode('enrage');
    game.addScreenShake(14, 0.5);
    if (game.renderer3d && game.renderer3d.triggerImpactLight) {
      game.renderer3d.triggerImpactLight(this.x, this.y, 42, '#ef4444', 7.5, game);
    }
    window.VFX.spawnShockwave(this.x, this.y, 260, '#ef4444', 0.5);
    window.VFX.spawnSmokePuff(this.x, this.y, 20, 26, '#7f1d1d');
    window.VFX.spawnDamageText(this.x, this.y, 82, '🔥 CUỒNG NỘ!', 'crit');
    const pushDir = game.player ? Math.sign(game.player.x - this.x) || 1 : 1;
    game.dealAreaDamage(this.x, this.y, 160, this.atk * 0.6, this, { knockback: pushDir * 12, knockup: 7 });
    if (game.showBossWarning) {
      game.showBossWarning(`${this.name} — CUỒNG NỘ`, 'GIAI ĐOẠN 2: Vòng đỏ dày đặc hơn! Lướt Né trong vòng đỏ để kích hoạt Né Hoàn Hảo.', true);
    }
    if (game.showCommsDialogue && window.GAME_DATA && window.GAME_DATA.campaignDialogues) {
      const bQuote = window.GAME_DATA.campaignDialogues.bosses[this.bossType];
      if (bQuote && bQuote.enrage) {
        game.showCommsDialogue(this.avatar || '👹', this.name, bQuote.enrage, 'CUỒNG NỘ • PHA 2', true, 4200);
      }
    }
    if (game.unlockAchievement) game.unlockAchievement('enrage_witness');
  }

  updateCloneAI(dt, game) {
    const target = game.findNearestOpponent(this, 950);
    if (!target) {
      this.state = 'idle';
      return;
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const yAsp = (game && game.is3DActive && game.is3DActive()) ? (0.055 / 0.095) : 0.72;
    this.dir = dx >= 0 ? 1 : -1;
    this.facingAngle = Math.atan2(dy / yAsp, dx);

    if (dist > 78 || Math.abs(dy) > 28) {
      const spd = this.speed * 0.92;
      this.vx = (dx / dist) * spd;
      this.vy = (dy / dist) * (spd * 0.65);
      this.state = 'run';
    } else {
      this.performNormalAttack(game);
    }
  }

  updateEnemyAI(dt, game) {
    const target = game.player;
    if (!target || target.dead || this.parryWindowTimer > 0 || this.attackWindupTimer > 0) return;

    this.aiThinkTimer -= dt;
    this.aiSpecialTimer -= dt;

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const yAsp = (game && game.is3DActive && game.is3DActive()) ? (0.055 / 0.095) : 0.72;
    this.dir = dx >= 0 ? 1 : -1;
    this.facingAngle = Math.atan2(dy / yAsp, dx);

    if (this.enemyType === 'archer') {
      if (dist < 180) {
        this.vx = -this.dir * this.speed * 0.7;
        this.state = 'run';
      } else if (dist > 420 || Math.abs(dy) > 32) {
        this.vx = this.dir * this.speed * 0.75;
        this.vy = Math.sign(dy) * this.speed * 0.55;
        this.state = 'run';
      } else if (this.attackCooldown <= 0) {
        this.attackCooldown = 1.9;
        this.state = 'attack';
        this.stateTimer = 0.3;
        this.stateMaxTimer = 0.3;
        window.SFX.playSlash(1.4);
        const arAim = this.getAimVector(game, target);
        const arPos = arAim.offset(30);
        const arVel = arAim.vel(9.2);
        game.projectiles.push(new Projectile({
          x: arPos.x,
          y: arPos.y,
          z: 35,
          vx: arVel.vx,
          vy: arVel.vy,
          radius: 18,
          dmg: this.atk,
          owner: this,
          team: 'enemy',
          type: 'kunai',
          color: '#fbbf24',
          life: 1.3,
          pierce: false
        }));
      }
      return;
    }

    // Bomber AI (Update 1.2): Keeps medium range & throws timed Explosive Bùa Nổ zone!
    if (this.enemyType === 'bomber') {
      if (dist < 130) {
        this.vx = -this.dir * this.speed * 0.85;
        this.state = 'run';
      } else if (dist > 310 || Math.abs(dy) > 45) {
        this.vx = this.dir * this.speed * 0.8;
        this.vy = Math.sign(dy) * this.speed * 0.6;
        this.state = 'run';
      } else if (this.attackCooldown <= 0) {
        this.attackCooldown = 2.55;
        this.state = 'attack';
        this.stateTimer = 0.35;
        this.stateMaxTimer = 0.35;
        window.SFX.playFire();
        window.VFX.spawnDamageText(this.x, this.y, 70, '💣 NÉM BÙA NỔ!', 'crit');
        this.spawnTelegraph(game, target.x, target.y, 105, 1.05, 1.55, {
          color: '#f97316',
          knockup: 8.5,
          knockback: this.dir * 8
        });
      }
      return;
    }

    // Elite Samurai AI (Update 1.2): Guard Stance reducing normal hits until Heavy/Skill breaks it!
    if (this.enemyType === 'elite_samurai') {
      if (this.guardTimer > 0) {
        this.state = 'idle';
        this.vx *= 0.55;
        this.vy *= 0.55;
        return;
      }
      if (this.aiGuardCd <= 0 && dist < 210 && this.hp < this.maxHp * 0.92 && this.brokenTimer <= 0) {
        this.guardTimer = 2.4;
        this.aiGuardCd = 8.2;
        window.SFX.playChakraOrb();
        window.VFX.spawnDamageText(this.x, this.y, 84, '🛡️ GIÁP CHẮN! (Trọng Kích/Skill Phá)', 'status');
        return;
      }
    }

    // Rogue Jonin AI (Update 1.2): Shadow-Blink Ambush behind the player!
    if (this.enemyType === 'rogue_jonin' && this.aiBlinkCd <= 0 && dist > 115 && dist < 540) {
      window.VFX.spawnSmokePuff(this.x, this.y, 18, 12, '#7e22ce');
      const behindX = Math.max(70, Math.min(game.arenaWidth - 70, target.x - target.dir * 68));
      this.x = behindX;
      this.y = Math.max(game.groundMinY, Math.min(game.groundMaxY, target.y));
      this.dir = target.dir;
      this.aiBlinkCd = 5.2;
      this.attackCooldown = 0.18;
      window.SFX.playSubstitution();
      window.VFX.spawnSmokePuff(this.x, this.y, 18, 12, '#c084fc');
      window.VFX.spawnDamageText(this.x, this.y, 76, '🌑 ÁM SÁT TỨC THỜI!', 'crit');
      return;
    }

    // 1v1 Duel Rival AI (Update 1.2): Uses real E Skill & R Ultimate + Chakra regen!
    if (game.mode === 'duel') {
      this.addChakraProgress(dt * (9 + this.aiLevel * 3));
      if (this.aiDuelSkillCd <= 0 && dist < 290) {
        if (this.chakraOrbs >= 4 && this.aiLevel >= 2 && this.useUltimate(game)) {
          this.aiDuelSkillCd = 3.4;
          return;
        }
        if (this.cooldowns.skill1 <= 0 && this.useSkill1(game)) {
          this.aiDuelSkillCd = Math.max(1.8, 3.6 - this.aiLevel * 0.25);
          return;
        }
      }
    }

    // ===== BOSS PHASE 2 (CUỒNG NỘ) & SIGNATURE RED-ZONE SKILLS =====
    if (this.isBoss) {
      if (!this.enraged && this.hp <= this.maxHp * 0.5) {
        this.enterEnragePhase(game);
        return;
      }
      if (this.bossSkillTimer === undefined) this.bossSkillTimer = 4.5;
      this.bossSkillTimer -= dt;
      if (this.bossSkillTimer <= 0) {
        this.bossSkillTimer = this.enraged ? 5.4 : 7.8;
        this.performBossSignature(game);
        return;
      }
    }

    // Wuthering Waves Golden Circle Parryable Attack on Bosses, Elites & Duel Rivals!
    if ((this.isBoss || this.enemyType === 'elite_samurai' || this.enemyType === 'rogue_jonin' || game.mode === 'duel') && this.aiSpecialTimer <= 0 && dist < 240) {
      this.aiSpecialTimer = Math.max(3.2, 5.8 - this.aiLevel * 0.4);
      this.parryMaxDuration = 0.75;
      this.parryWindowTimer = 0.75;
      this.aiParryStrikePending = true;
      this.state = 'attack';
      this.stateTimer = 0.75;
      this.stateMaxTimer = 0.75;
      window.SFX.playChakraOrb();
      window.VFX.spawnDamageText(this.x, this.y, 75, '⭕ VÒNG VÀNG: TẤN CÔNG ĐỂ ĐÀN ĐAO!', 'crit');
      return;
    }

    const desiredRange = this.isBoss ? 92 : 74;
    if (Math.abs(dx) > desiredRange || Math.abs(dy) > 30) {
      const spd = this.speed * (this.state === 'attack' ? 0.3 : 0.85);
      this.vx = Math.sign(dx) * spd;
      this.vy = Math.sign(dy) * spd * 0.65;
      this.state = 'run';
    } else if (this.attackCooldown <= 0) {
      // Crisp readable anime melee windup before strike -> enables skill-based Perfect Dodge!
      this.attackWindupMax = (this.enraged || this.enemyType === 'rogue_jonin') ? 0.30 : 0.38;
      this.attackWindupTimer = this.attackWindupMax;
      this.state = 'windup';
      if (window.SFX && window.SFX.playTelegraphGlint) window.SFX.playTelegraphGlint();
    }
  }
}

window.Projectile = Projectile;
window.ShinobiEntity = ShinobiEntity;

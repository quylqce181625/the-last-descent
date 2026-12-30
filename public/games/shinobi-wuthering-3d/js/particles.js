// ==================== 2.5D ANIME VFX ENGINE: STARBURST FLARES, STREAK SPARKS, SLASHES, SHOCKWAVES & ORBS ====================

class VFXManager {
  constructor() {
    this.particles = [];
    this.slashArcs = [];
    this.lightningBolts = [];
    this.groundZones = [];
    this.floatingTexts = [];
    this.subLogs = []; // Wooden Substitution Logs (Khúc gỗ thế thân)
    this.afterimages = [];
    this.shockwaves = []; // Ground impact shockwave rings
    this.scorchMarks = []; // Cooling 3D ground impact scorch craters
    this.hitFlares = []; // Crisp 4-point anime impact starbursts
    this.lootOrbs = []; // Magnetic HP / Chakra / Forte crystals dropped on kills
    this.ambientPetals = [];
    this.screenFlash = { alpha: 0, color: '#ffffff', decay: 4.5 };
  }

  getQualityScale() {
    if (typeof window !== 'undefined' && window.Game && window.Game.settings && window.Game.settings.graphicsQuality === 'balanced') {
      return 0.6;
    }
    return 1.0;
  }

  getMaxParticles() {
    return this.getQualityScale() < 1 ? 95 : 190;
  }

  clear() {
    this.particles = [];
    this.slashArcs = [];
    this.lightningBolts = [];
    this.groundZones = [];
    this.floatingTexts = [];
    this.subLogs = [];
    this.afterimages = [];
    this.shockwaves = [];
    this.scorchMarks = [];
    this.hitFlares = [];
    this.lootOrbs = [];
    this.screenFlash = { alpha: 0, color: '#ffffff', decay: 4.5 };
  }

  initAmbient(width, height) {
    this.ambientPetals = [];
    for (let i = 0; i < 38; i++) {
      this.ambientPetals.push({
        x: Math.random() * Math.max(1280, width * 1.4),
        y: Math.random() * Math.max(720, height),
        size: 3 + Math.random() * 4.5,
        vx: -0.55 - Math.random() * 1.35,
        vy: 0.35 + Math.random() * 0.9,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.08,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.52
      });
    }
  }

  triggerScreenFlash(color = '#fde047', alpha = 0.22, decay = 4.2) {
    if (alpha > this.screenFlash.alpha) {
      this.screenFlash.alpha = Math.min(0.45, alpha);
      this.screenFlash.color = color;
      this.screenFlash.decay = decay;
    }
  }

  spawnHitFlare(x, y, z, color = '#fde047', radius = 44, duration = 0.16) {
    if (this.hitFlares.length > 24) this.hitFlares.shift();
    this.hitFlares.push({
      x,
      y,
      z: z + 34,
      color,
      radius,
      rot: Math.random() * Math.PI * 0.5,
      life: duration,
      maxLife: duration
    });
  }

  spawnShockwave(x, y, maxRadius = 150, color = '#38bdf8', duration = 0.32) {
    if (this.shockwaves.length > 18) this.shockwaves.shift();
    this.shockwaves.push({
      x,
      y,
      maxRadius,
      color,
      life: duration,
      maxLife: duration,
      doubleRing: maxRadius >= 135
    });
    // Heavy impacts stamp a cooling 3D ground scorch crater on the temple flagstones!
    if (maxRadius >= 120) {
      if (this.scorchMarks.length >= 14) this.scorchMarks.shift();
      this.scorchMarks.push({
        x,
        y,
        radius: Math.min(185, maxRadius * 0.72),
        color,
        life: 4.2,
        maxLife: 4.2,
        rot: Math.random() * Math.PI * 2
      });
    }
  }

  spawnLootOrbs(x, y, z, count = 3) {
    const types = ['hp', 'forte', 'chakra'];
    for (let i = 0; i < count; i++) {
      const kind = types[i % types.length];
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 4;
      this.lootOrbs.push({
        x,
        y,
        z: Math.max(20, z + 25),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * (spd * 0.5),
        vz: 4 + Math.random() * 4,
        kind,
        color: kind === 'hp' ? '#34d399' : (kind === 'forte' ? '#22d3ee' : '#fbbf24'),
        life: 9.0
      });
    }
  }

  spawnHitSpark(x, y, z, color = '#ffcb3d', count = 12, scale = 1) {
    const q = this.getQualityScale();
    const maxP = this.getMaxParticles();
    const finalCount = Math.max(4, Math.round(count * q));

    // Crisp 4-point anime impact flare for heavy/crit hits
    if (scale >= 1.15 || count >= 14) {
      this.spawnHitFlare(x, y, z, color, 34 * scale, 0.17);
    }
    if (scale >= 1.55) {
      this.triggerScreenFlash(color, 0.18, 5.0);
    }

    for (let i = 0; i < finalCount; i++) {
      if (this.particles.length >= maxP) this.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = (3.2 + Math.random() * 8.5) * scale;
      const isStreak = i % 3 !== 0;
      this.particles.push({
        type: isStreak ? 'streak' : 'spark',
        x,
        y,
        z: z + 28 + (Math.random() - 0.5) * 20,
        vx: Math.cos(ang) * spd,
        vy: (Math.random() - 0.5) * 2.5,
        vz: Math.sin(ang) * spd + 1.2,
        size: (2.5 + Math.random() * 4.5) * scale,
        color: i % 4 === 0 ? '#ffffff' : color,
        life: 0.16 + Math.random() * 0.22,
        maxLife: 0.38,
        gravity: 0.28
      });
    }
  }

  spawnSlashArc(x, y, z, dir, color = '#38bdf8', radius = 68, tilt = 0, scale = 1, angle = null) {
    if (this.slashArcs.length > 22) this.slashArcs.shift();
    const ang = (typeof angle === 'number' && !Number.isNaN(angle)) ? angle : null;
    this.slashArcs.push({
      x,
      y,
      z: z + 34,
      dir,
      angle: ang,
      color,
      radius: radius * scale,
      tilt,
      life: 0.18,
      maxLife: 0.18
    });
    // Add subtle blade trail sparks along arc tip (true 360° when angle is supplied!)
    const q = this.getQualityScale();
    if (q >= 1 && this.particles.length < this.getMaxParticles()) {
      const cosA = ang !== null ? Math.cos(ang) : (dir >= 0 ? 1 : -1);
      const sinA = ang !== null ? Math.sin(ang) * 0.58 : 0;
      for (let i = 0; i < 3; i++) {
        const a = tilt + (Math.random() - 0.5) * 1.4;
        const spd = 3 + Math.random() * 5;
        this.particles.push({
          type: 'streak',
          x: x + cosA * Math.cos(a) * radius * 0.65,
          y: y + sinA * Math.cos(a) * radius * 0.65,
          z: z + 34 + Math.sin(a) * radius * 0.45,
          vx: cosA * spd,
          vy: sinA * spd + (Math.random() - 0.5) * 1.2,
          vz: (Math.random() - 0.3) * 4,
          size: 2.5 + Math.random() * 2.5,
          color,
          life: 0.14 + Math.random() * 0.1,
          maxLife: 0.24,
          gravity: 0.12
        });
      }
    }
  }

  spawnSmokePuff(x, y, z, count = 16, color = '#f1f5f9') {
    const q = this.getQualityScale();
    const maxP = this.getMaxParticles();
    const finalCount = Math.max(5, Math.round(count * q));
    for (let i = 0; i < finalCount; i++) {
      if (this.particles.length >= maxP) this.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 4.5;
      this.particles.push({
        type: 'smoke',
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 10,
        z: z + 15 + Math.random() * 30,
        vx: Math.cos(ang) * spd,
        vy: (Math.random() - 0.5) * 1.2,
        vz: Math.sin(ang) * spd * 0.6 + 1.1,
        size: 13 + Math.random() * 17,
        color,
        life: 0.34 + Math.random() * 0.24,
        maxLife: 0.58,
        gravity: -0.04
      });
    }
  }

  spawnSubstitutionLog(x, y, z, exploding = false, owner = null) {
    this.spawnSmokePuff(x, y, z, 20, '#ffffff');
    this.subLogs.push({
      x,
      y,
      z: Math.max(z + 35, 40),
      vz: 5.5,
      rot: -0.3,
      vRot: 0.18,
      exploding,
      owner,
      life: 1.5,
      maxLife: 1.5,
      exploded: false
    });
  }

  spawnLightningBolt(x1, y1, z1, x2, y2, z2, color = '#38bdf8', thickness = 3) {
    const segments = [];
    const branches = [];
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const jitter = (i === 0 || i === steps) ? 0 : (Math.random() - 0.5) * 30;
      const pt = {
        x: x1 + (x2 - x1) * t + jitter,
        y: y1 + (y2 - y1) * t,
        z: z1 + (z2 - z1) * t + (i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 24)
      };
      segments.push(pt);
      // Forked micro-branch for authentic anime lightning
      if (i >= 2 && i <= steps - 2 && Math.random() < 0.45) {
        branches.push([
          pt,
          { x: pt.x + (Math.random() - 0.5) * 48, y: pt.y, z: pt.z - 18 - Math.random() * 28 },
          { x: pt.x + (Math.random() - 0.5) * 75, y: pt.y, z: pt.z - 42 - Math.random() * 34 }
        ]);
      }
    }
    if (this.lightningBolts.length > 20) this.lightningBolts.shift();
    this.lightningBolts.push({
      segments,
      branches,
      color,
      thickness,
      life: 0.20,
      maxLife: 0.20
    });
  }

  spawnSkyThunder(x, y, color = '#38bdf8', width = 5) {
    this.spawnLightningBolt(x + (Math.random() - 0.5) * 60, y, 470, x, y, 0, color, width);
    this.spawnHitSpark(x, y, 0, color, 16, 1.35);
    this.spawnHitFlare(x, y, 10, color, 58, 0.20);
    this.spawnShockwave(x, y, 125, color, 0.28);
    this.triggerScreenFlash(color, 0.14, 5.5);
  }

  spawnGroundZone(zone) {
    this.groundZones.push({
      x: zone.x,
      y: zone.y,
      radius: zone.radius || 90,
      type: zone.type || 'lava',
      color: zone.color || '#ff4d4d',
      life: zone.duration || 3.5,
      maxLife: zone.duration || 3.5,
      owner: zone.owner || null,
      dmg: zone.dmg || 18,
      tickTimer: 0,
      onComplete: zone.onComplete || null
    });
  }

  spawnAfterimage(entity, color = 'rgba(56, 189, 248, 0.45)') {
    if (this.afterimages.length > 24) this.afterimages.shift();
    this.afterimages.push({
      x: entity.x,
      y: entity.y,
      z: entity.z,
      dir: entity.dir,
      angle: typeof entity.facingAngle === 'number' ? entity.facingAngle : (typeof entity.angle === 'number' ? entity.angle : null),
      charId: entity.charId || 'kaito',
      state: entity.state || 'dash',
      isBoss: !!entity.isBoss,
      color,
      life: 0.24,
      maxLife: 0.24
    });
  }

  spawnDamageText(x, y, z, text, style = 'normal') {
    if (this.floatingTexts.length > 42) this.floatingTexts.shift();
    this.floatingTexts.push({
      x: x + (Math.random() - 0.5) * 26,
      y,
      z: z + 58 + Math.random() * 14,
      vz: style === 'crit' ? 4.4 : 2.9,
      vx: (Math.random() - 0.5) * 1.7,
      text: String(text),
      style,
      life: style === 'status' || style === 'glitch' ? 1.15 : 0.78,
      maxLife: style === 'status' || style === 'glitch' ? 1.15 : 0.78
    });
  }

  update(dt, game) {
    if (this.screenFlash.alpha > 0) {
      this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * this.screenFlash.decay);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;
      p.vz -= p.gravity;
      if (p.z < 0) {
        p.z = 0;
        p.vz *= -0.35;
        p.vx *= 0.7;
      }
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.hitFlares.length - 1; i >= 0; i--) {
      this.hitFlares[i].life -= dt;
      if (this.hitFlares[i].life <= 0) this.hitFlares.splice(i, 1);
    }

    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      this.slashArcs[i].life -= dt;
      if (this.slashArcs[i].life <= 0) this.slashArcs.splice(i, 1);
    }

    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].life -= dt;
      if (this.lightningBolts[i].life <= 0) this.lightningBolts.splice(i, 1);
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].life -= dt;
      if (this.shockwaves[i].life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.scorchMarks.length - 1; i >= 0; i--) {
      this.scorchMarks[i].life -= dt;
      if (this.scorchMarks[i].life <= 0) this.scorchMarks.splice(i, 1);
    }

    // Update Magnetic Loot Orbs
    for (let i = this.lootOrbs.length - 1; i >= 0; i--) {
      const orb = this.lootOrbs[i];
      orb.life -= dt;
      orb.x += orb.vx;
      orb.y += orb.vy;
      orb.z += orb.vz;
      orb.vz -= 0.35;
      if (orb.z < 12) {
        orb.z = 12;
        orb.vz = Math.abs(orb.vz) * 0.45;
        orb.vx *= 0.75;
        orb.vy *= 0.75;
      }

      if (game && game.player && !game.player.dead) {
        const dx = game.player.x - orb.x;
        const dy = game.player.y - orb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 260) {
          orb.x += (dx / Math.max(1, dist)) * 9.5;
          orb.y += (dy / Math.max(1, dist)) * 7.5;
        }
        if (dist < 36) {
          if (orb.kind === 'hp') {
            const heal = Math.round(game.player.maxHp * 0.045);
            game.player.hp = Math.min(game.player.maxHp, game.player.hp + heal);
            this.spawnDamageText(game.player.x, game.player.y, 40, `+${heal} HP`, 'heal');
          } else if (orb.kind === 'forte') {
            game.player.addForteAndConcerto(14, 10);
          } else {
            game.player.addChakraProgress(24);
          }
          this.lootOrbs.splice(i, 1);
          continue;
        }
      }
      if (orb.life <= 0) this.lootOrbs.splice(i, 1);
    }

    for (let i = this.subLogs.length - 1; i >= 0; i--) {
      const log = this.subLogs[i];
      log.z += log.vz;
      log.vz -= 0.42;
      if (log.z <= 0) {
        log.z = 0;
        log.vz = Math.abs(log.vz) * 0.35;
        if (log.vz < 1) log.vz = 0;
        log.vRot *= 0.6;
      }
      log.rot += log.vRot;
      log.life -= dt;

      if (log.exploding && !log.exploded && log.life < 0.9) {
        log.exploded = true;
        if (game) {
          window.SFX.playFire();
          this.spawnSmokePuff(log.x, log.y, 10, 20, '#fb923c');
          this.spawnHitSpark(log.x, log.y, 15, '#ef4444', 24, 1.5);
          this.spawnShockwave(log.x, log.y, 135, '#ef4444', 0.3);
          game.addScreenShake(10, 0.25);
          game.dealAreaDamage(log.x, log.y, 135, 95, log.owner, { knockup: 9.5, element: 'fire' });
        }
      }

      if (log.life <= 0) {
        this.spawnSmokePuff(log.x, log.y, log.z, 8, '#cbd5e1');
        this.subLogs.splice(i, 1);
      }
    }

    for (let i = this.groundZones.length - 1; i >= 0; i--) {
      const gz = this.groundZones[i];
      gz.life -= dt;
      gz.tickTimer += dt;

      if (gz.type === 'lava' && gz.tickTimer >= 0.45 && game) {
        gz.tickTimer = 0;
        game.dealAreaDamage(gz.x, gz.y, gz.radius, gz.dmg, gz.owner, { element: 'fire', noStagger: true });
      } else if (gz.type === 'kamui' && game) {
        game.pullEnemiesToward(gz.x, gz.y, gz.radius * 2.2, 4.2);
        if (gz.tickTimer >= 0.35) {
          gz.tickTimer = 0;
          game.dealAreaDamage(gz.x, gz.y, gz.radius, gz.dmg, gz.owner, { element: 'glitch', knockup: 3.5 });
        }
      } else if (gz.type === 'sanctuary' && game) {
        if (gz.tickTimer >= 0.6) {
          gz.tickTimer = 0;
          if (game.player && !game.player.dead) {
            const dist = Math.hypot(game.player.x - gz.x, game.player.y - gz.y);
            if (dist <= gz.radius + 35) {
              game.player.heal(Math.floor(game.player.maxHp * 0.04));
            }
          }
          game.dealAreaDamage(gz.x, gz.y, gz.radius, gz.dmg, gz.owner, { element: 'lightning', noStagger: true });
        }
      }

      if (gz.life <= 0) {
        if (gz.onComplete) gz.onComplete();
        this.groundZones.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.x += ft.vx;
      ft.z += ft.vz;
      ft.vz *= 0.9;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (const pt of this.ambientPetals) {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.angle += pt.spin;
      pt.phase = (pt.phase || 0) + dt * 3;
      if (pt.x < -50) pt.x = 1850;
      if (pt.y > 900) pt.y = -20;
      if (pt.y < -40) pt.y = 860;
    }
  }
}

window.VFX = new VFXManager();

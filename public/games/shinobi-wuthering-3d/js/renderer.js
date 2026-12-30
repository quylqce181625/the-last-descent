// ==================== 2.5D STYLIZED ANIME ARENA & CHARACTER RENDERER (HD VFX ENGINE) ====================

class ArenaRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.cameraX = 0;
    this.cameraZoom = 1.0;

    // Deterministic starfield & atmospheric nebula clouds (zero per-frame allocations)
    this.stars = [];
    for (let i = 0; i < 72; i++) {
      const s = (i * 9301 + 49297) % 233280;
      const r1 = s / 233280;
      const r2 = ((s * 7 + 131) % 233280) / 233280;
      const r3 = ((s * 13 + 73) % 233280) / 233280;
      this.stars.push({
        x: r1,
        y: r2 * 0.44,
        size: 0.8 + r3 * 1.9,
        phase: r1 * Math.PI * 6,
        speed: 1.5 + r3 * 3.0
      });
    }

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  isUltraQuality(game) {
    return !(game && game.settings && game.settings.graphicsQuality === 'balanced');
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  render(game) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const ultra = this.isUltraQuality(game);

    // Smooth camera follow & Dynamic Cinematic Zoom (Wuthering Waves Parry/Forte/Ult Zoom!)
    if (game.player) {
      const targetCamX = Math.max(0, Math.min(game.arenaWidth - w, game.player.x - w * 0.42));
      this.cameraX += (targetCamX - this.cameraX) * 0.14;
      const desiredZoom = game.bulletTimeTimer > 0
        ? 1.12
        : (game.player.state === 'ult' ? 1.09 : (game.player.state === 'heavy' ? 1.06 : 1.0));
      this.cameraZoom += (desiredZoom - this.cameraZoom) * 0.12;
    }

    // Screen Shake offset
    let shakeX = 0;
    let shakeY = 0;
    if (game.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * game.shakeIntensity * 2;
      shakeY = (Math.random() - 0.5) * game.shakeIntensity * 2;
    }

    ctx.save();
    if (Math.abs(this.cameraZoom - 1.0) > 0.002) {
      ctx.translate(w / 2, h / 2);
      ctx.scale(this.cameraZoom, this.cameraZoom);
      ctx.translate(-w / 2, -h / 2);
    }
    ctx.translate(shakeX, shakeY);

    // 1. Multi-Layer Parallax Sky, Stars, Volumetric Moon, God Rays, Mountains & Lantern Torii
    this.drawBackground(ctx, w, h, game.bgTheme || 'konoha', ultra);

    // 2. Translate by Camera X for World-Space 2.5D Arena
    ctx.save();
    ctx.translate(-this.cameraX, 0);

    // 3. Textured 2.5D Perspective Ground Plane + Dynamic Real-Time Ground Lighting
    this.drawArenaGround(ctx, game, ultra);
    if (ultra) this.drawDynamicGroundLights(ctx, game);

    // 4. Ground Zones & Double Shockwave Rings
    this.drawGroundZones(ctx, game);
    this.drawShockwaves(ctx);

    // 5. Anime Silhouette Afterimages, Glowing Loot Orbs, Glitch Shrine & Delta Ops Objects
    this.drawAfterimages(ctx, game);
    this.drawLootOrbs(ctx);
    this.drawGlitchShrine(ctx, game);
    this.drawOpsWorldObjects(ctx, game);

    // 6. Depth-Sort all 2.5D Renderables by ground Y coordinate
    const renderList = [];
    if (game.player && !game.player.dead) {
      renderList.push({ kind: 'entity', obj: game.player, y: game.player.y });
    }
    for (const c of game.clones) {
      if (!c.dead) renderList.push({ kind: 'entity', obj: c, y: c.y });
    }
    for (const e of game.enemies) {
      if (!e.dead) renderList.push({ kind: 'entity', obj: e, y: e.y });
    }
    for (const p of game.projectiles) {
      renderList.push({ kind: 'projectile', obj: p, y: p.y });
    }
    for (const log of window.VFX.subLogs) {
      renderList.push({ kind: 'sublog', obj: log, y: log.y });
    }

    renderList.sort((a, b) => a.y - b.y);

    for (const item of renderList) {
      if (item.kind === 'entity') {
        this.drawEntity(ctx, item.obj, game, ultra);
      } else if (item.kind === 'projectile') {
        this.drawProjectile(ctx, item.obj, game);
      } else if (item.kind === 'sublog') {
        this.drawSubLog(ctx, item.obj, game);
      }
    }

    // 7. Foreground Additive Combat VFX: Tapered Slash Arcs, Hit Starbursts, Forked Lightning, Streak Sparks & Damage Numbers
    this.drawSlashArcs(ctx, game);
    this.drawHitFlares(ctx);
    this.drawLightningBolts(ctx, game);
    this.drawParticles(ctx, game);
    this.drawFloatingTexts(ctx, game);

    ctx.restore(); // End world camera

    // 8. Theme-Matched Ambient Weather (Sakura / Fireflies / Embers / Stardust)
    this.drawAmbientPetals(ctx, game);

    ctx.restore(); // End zoom & screen shake

    // 9. Screen-Space Cinematic Post-FX (Vignette, Anime Action Speedlines, Impact Flash)
    this.drawScreenPostFX(ctx, w, h, game, ultra);

    // 10. Screen-Space Offscreen Enemy / Boss / Shrine / Delta Ops Directional Indicators
    this.drawOffscreenIndicators(ctx, game);
  }

  drawOffscreenIndicators(ctx, game) {
    if (!game || !game.player || game.player.dead) return;
    const w = this.width;
    const h = this.height;
    const camL = this.cameraX;
    const camR = this.cameraX + w;
    const targets = [];

    for (const e of game.enemies) {
      if (e.dead) continue;
      if (e.x < camL + 16 || e.x > camR - 16) {
        targets.push({ x: e.x, y: e.y - 36, isBoss: e.isBoss, kind: e.isBoss ? 'boss' : 'enemy' });
      }
    }

    if (game.glitchShrine && game.glitchShrine.active && !game.glitchShrine.activated) {
      const sx = game.glitchShrine.x;
      if (sx < camL + 16 || sx > camR - 16) {
        targets.push({ x: sx, y: game.glitchShrine.y - 38, isBoss: false, kind: 'shrine' });
      }
    }

    if (game.isCampaignOps ? game.isCampaignOps() : (game.mode === 'campaign' || game.mode === 'operations')) {
      if (game.opsExtraction && game.opsExtraction.active) {
        const ex = game.opsExtraction.x;
        if (ex < camL + 16 || ex > camR - 16) {
          targets.push({ x: ex, y: game.opsExtraction.y - 42, isBoss: false, kind: 'exfil' });
        }
      }
      if (game.opsPaidExfil && game.opsPaidExfil.active) {
        const pex = game.opsPaidExfil.x;
        if (pex < camL + 16 || pex > camR - 16) {
          targets.push({ x: pex, y: game.opsPaidExfil.y - 42, isBoss: false, kind: 'paid_exfil' });
        }
      }
      if (game.opsContract && !game.opsContract.done && game.opsContract.type === 'signal') {
        const sgx = game.opsContract.x;
        if (sgx < camL + 16 || sgx > camR - 16) {
          targets.push({ x: sgx, y: game.opsContract.y - 40, isBoss: false, kind: 'signal' });
        }
      }
      for (const c of (game.opsCrates || [])) {
        if (!c.opened && (c.isAirdrop || c.tier === 'gold' || c.tier === 'red') && (c.x < camL + 16 || c.x > camR - 16)) {
          targets.push({ x: c.x, y: c.y - 32, isBoss: false, kind: c.isAirdrop ? 'airdrop' : 'crate' });
        }
      }
    }

    if (targets.length === 0) return;

    ctx.save();
    for (const t of targets) {
      const isLeft = t.x < camL + w * 0.5;
      const indX = isLeft ? 22 : w - 22;
      const indY = Math.max(96, Math.min(h - 148, t.y));
      const distM = Math.max(1, Math.round(Math.abs(t.x - game.player.x) / 14));
      const color = t.kind === 'boss' || t.kind === 'airdrop'
        ? '#ef4444'
        : (t.kind === 'shrine' ? '#e879f9' : (t.kind === 'exfil' ? '#34d399' : (t.kind === 'paid_exfil' || t.kind === 'signal' ? '#22d3ee' : (t.kind === 'crate' ? '#fbbf24' : '#f97316'))));

      ctx.save();
      ctx.translate(indX, indY);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = color;
      ctx.shadowBlur = t.kind === 'boss' || t.kind === 'airdrop' ? 14 : 7;

      const sz = t.kind === 'boss' || t.kind === 'airdrop' ? 12 : 8;
      const dirSign = isLeft ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(dirSign * sz, 0);
      ctx.lineTo(-dirSign * sz * 0.75, -sz * 0.8);
      ctx.lineTo(-dirSign * sz * 0.75, sz * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = isLeft ? 'left' : 'right';
      ctx.fillStyle = t.kind === 'boss' || t.kind === 'airdrop' ? '#fde047' : '#f8fafc';
      const label = t.kind === 'boss'
        ? `👑 ${distM}m`
        : (t.kind === 'airdrop' ? `🪂 ${distM}m` : (t.kind === 'shrine' ? `🌀 ${distM}m` : (t.kind === 'exfil' ? `🚁 ${distM}m` : (t.kind === 'paid_exfil' ? `🚀 ${distM}m` : (t.kind === 'signal' ? `📡 ${distM}m` : (t.kind === 'crate' ? `📦 ${distM}m` : `${distM}m`))))));
      ctx.fillText(label, isLeft ? 16 : -16, 4);
      ctx.restore();
    }
    ctx.restore();
  }

  // ==================== MULTI-LAYER PARALLAX ENVIRONMENTS & ATMOSPHERE ====================
  drawBackground(ctx, w, h, theme, ultra = true) {
    const horizonY = Math.round(h * 0.49);
    const now = performance.now() * 0.001;

    // 1. Rich Multi-Stop Anime Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 25);
    const palettes = {
      konoha: ['#070b1e', '#171947', '#3b1d7a', '#6d28d9'],
      forest: ['#030d12', '#09242b', '#114242', '#1d635c'],
      astral: ['#050212', '#160b3d', '#3b1578', '#7e22ce'],
      eclipse: ['#080207', '#260816', '#5e1714', '#b45309'],
      crimson_citadel: ['#0c0205', '#2e050f', '#6b0f1a', '#991b1b'],
      valley: ['#100308', '#330816', '#691020', '#9f1239']
    };
    const pal = palettes[theme] || palettes.valley;
    skyGrad.addColorStop(0, pal[0]);
    skyGrad.addColorStop(0.42, pal[1]);
    skyGrad.addColorStop(0.78, pal[2]);
    skyGrad.addColorStop(1, pal[3]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 32);

    // 2. Twinkling Starfield & Subtle Aurora Ribbon
    ctx.save();
    for (const st of this.stars) {
      const sx = ((st.x * w - this.cameraX * 0.02) % w + w) % w;
      const sy = st.y * h;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(now * st.speed + st.phase));
      ctx.globalAlpha = tw * (theme === 'astral' ? 0.95 : 0.65);
      ctx.fillStyle = theme === 'astral' ? '#e9d5ff' : (theme === 'eclipse' ? '#fde68a' : '#e0f2fe');
      ctx.beginPath();
      ctx.arc(sx, sy, st.size, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ultra) {
      // Soft atmospheric cloud / aurora bands drifting across mid-sky
      ctx.globalAlpha = 0.14;
      const auroraGrad = ctx.createLinearGradient(0, h * 0.12, w, h * 0.38);
      auroraGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      auroraGrad.addColorStop(0.35, theme === 'forest' ? '#34d399' : (theme === 'eclipse' ? '#f59e0b' : (theme === 'crimson_citadel' ? '#f43f5e' : '#a855f7')));
      auroraGrad.addColorStop(0.68, theme === 'konoha' ? '#38bdf8' : '#fb7185');
      auroraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.28);
      for (let x = 0; x <= w; x += 120) {
        const y = h * 0.22 + Math.sin(x * 0.004 + now * 0.35) * 24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h * 0.38);
      ctx.lineTo(0, h * 0.38);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Giant Volumetric Anime Moon + God Rays (Parallax 0.06)
    const moonX = w * 0.72 - this.cameraX * 0.06;
    const moonY = h * 0.19;
    const moonRadius = 66;
    const moonGlowCol = (theme === 'valley' || theme === 'crimson_citadel')
      ? '#ef4444'
      : (theme === 'astral' ? '#c084fc' : (theme === 'eclipse' ? '#f59e0b' : (theme === 'forest' ? '#34d399' : '#fde047')));

    ctx.save();
    // Outer atmospheric bloom ring
    const bloomGrad = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.5, moonX, moonY, moonRadius * 3.1);
    bloomGrad.addColorStop(0, moonGlowCol);
    bloomGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.12)');
    bloomGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = bloomGrad;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Diagonal Volumetric God Rays from Moon (Ultra Quality)
    if (ultra) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.06;
      const rayGrad = ctx.createLinearGradient(moonX, moonY, moonX - 280, horizonY + 120);
      rayGrad.addColorStop(0, moonGlowCol);
      rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rayGrad;
      for (let r = -1; r <= 1; r++) {
        ctx.beginPath();
        ctx.moveTo(moonX + r * 28, moonY);
        ctx.lineTo(moonX - 240 + r * 140, horizonY + 90);
        ctx.lineTo(moonX - 150 + r * 140, horizonY + 90);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Moon Disc
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fillStyle = theme === 'valley'
      ? '#ef4444'
      : (theme === 'astral' ? '#f3e8ff' : (theme === 'eclipse' ? '#09090b' : (theme === 'crimson_citadel' ? '#dc2626' : '#fef9c3')));
    ctx.shadowColor = moonGlowCol;
    ctx.shadowBlur = ultra ? 55 : 28;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Moon surface / theme details
    if (theme === 'valley') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(moonX, moonY, 16, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 3; t++) {
        const a = now * 0.4 + (t * Math.PI * 2) / 3;
        ctx.fillStyle = '#090b12';
        ctx.beginPath();
        ctx.arc(moonX + Math.cos(a) * 34, moonY + Math.sin(a) * 34, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'crimson_citadel') {
      ctx.strokeStyle = 'rgba(254, 202, 202, 0.78)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius + 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(moonX - 92, moonY);
      ctx.lineTo(moonX + 92, moonY);
      ctx.moveTo(moonX, moonY - 92);
      ctx.lineTo(moonX, moonY + 92);
      ctx.stroke();
    } else if (theme === 'astral') {
      ctx.strokeStyle = '#d8b4fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(moonX, moonY, 114, 26, -0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(moonX + 88, moonY - 36, 17, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'eclipse') {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(moonX, moonY, 128, 22, 0.22 + Math.sin(now * 0.4) * 0.04, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Subtle lunar craters on golden moon
      ctx.fillStyle = 'rgba(202, 138, 4, 0.16)';
      ctx.beginPath();
      ctx.arc(moonX - 20, moonY - 12, 15, 0, Math.PI * 2);
      ctx.arc(moonX + 18, moonY + 14, 11, 0, Math.PI * 2);
      ctx.arc(moonX + 8, moonY - 22, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Far Parallax Mountain Peaks + Distant Citadel Silhouettes (0.12x)
    const farCol = theme === 'forest' ? '#06191d' : (theme === 'astral' ? '#12082b' : (theme === 'eclipse' ? '#1c060f' : (theme === 'crimson_citadel' ? '#17040a' : '#121236')));
    ctx.fillStyle = farCol;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 12);
    for (let x = -220; x <= w + 420; x += 170) {
      const worldX = x - (this.cameraX * 0.12) % 170;
      const peakH = 105 + Math.sin(x * 0.013) * 44;
      ctx.lineTo(worldX, horizonY - peakH);
      ctx.lineTo(worldX + 85, horizonY - peakH * 0.52);
    }
    ctx.lineTo(w, horizonY + 12);
    ctx.closePath();
    ctx.fill();

    // 5. Midground Layered Hills + Pagoda / Monolith Silhouettes (0.26x)
    const midCol = theme === 'forest' ? '#092429' : (theme === 'astral' ? '#1c0f40' : (theme === 'eclipse' ? '#260a14' : (theme === 'crimson_citadel' ? '#240710' : '#1a1a45')));
    ctx.fillStyle = midCol;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 14);
    for (let x = -180; x <= w + 360; x += 140) {
      const wx = x - (this.cameraX * 0.26) % 140;
      const h2 = 52 + Math.cos(x * 0.019) * 24;
      ctx.lineTo(wx, horizonY - h2);
      ctx.lineTo(wx + 70, horizonY - h2 * 0.65);
    }
    ctx.lineTo(w, horizonY + 14);
    ctx.closePath();
    ctx.fill();

    // Distant Pagodas / Floating Astral Spires on Midground
    const pagOffset = -(this.cameraX * 0.26);
    for (let i = 0; i < 5; i++) {
      const px = pagOffset + i * 440 + 220;
      if (px < -120 || px > w + 120) continue;
      ctx.save();
      ctx.fillStyle = midCol;
      if (theme === 'astral') {
        // Floating crystalline monolith
        const fl = Math.sin(now * 1.4 + i) * 8;
        ctx.beginPath();
        ctx.moveTo(px, horizonY - 125 + fl);
        ctx.lineTo(px + 20, horizonY - 82 + fl);
        ctx.lineTo(px, horizonY - 42 + fl);
        ctx.lineTo(px - 20, horizonY - 82 + fl);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        // 3-Tier Japanese Pagoda silhouette with warm lit windows
        ctx.fillRect(px - 18, horizonY - 92, 36, 94);
        for (let tier = 0; tier < 3; tier++) {
          const ty = horizonY - 46 - tier * 24;
          const tw = 34 - tier * 5;
          ctx.beginPath();
          ctx.moveTo(px - tw, ty + 6);
          ctx.lineTo(px - tw + 10, ty - 5);
          ctx.lineTo(px + tw - 10, ty - 5);
          ctx.lineTo(px + tw, ty + 6);
          ctx.closePath();
          ctx.fill();
        }
        // Spire & warm glowing windows
        ctx.fillRect(px - 2, horizonY - 116, 4, 24);
        ctx.fillStyle = theme === 'crimson_citadel' ? '#ef4444' : '#fbbf24';
        ctx.fillRect(px - 7, horizonY - 62, 5, 7);
        ctx.fillRect(px + 2, horizonY - 62, 5, 7);
      }
      ctx.restore();
    }

    // 6. Foreground Detailed Torii Gates with Swaying Glowing Lanterns (0.45x)
    const gateOffset = -(this.cameraX * 0.45);
    const gateCol = theme === 'forest'
      ? '#0f4c46'
      : (theme === 'astral' ? '#9333ea' : (theme === 'eclipse' ? '#b45309' : (theme === 'crimson_citadel' ? '#991b1b' : '#881337')));
    for (let i = 0; i < 6; i++) {
      const gx = gateOffset + i * 380 + 135;
      if (gx < -100 || gx > w + 100) continue;
      ctx.save();
      ctx.fillStyle = gateCol;
      // Twin pillars with stone base
      ctx.fillRect(gx - 40, horizonY - 78, 10, 84);
      ctx.fillRect(gx + 30, horizonY - 78, 10, 84);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gx - 43, horizonY - 6, 16, 12);
      ctx.fillRect(gx + 27, horizonY - 6, 16, 12);
      // Curved Kasagi top beam
      ctx.fillStyle = gateCol;
      ctx.beginPath();
      ctx.moveTo(gx - 62, horizonY - 88);
      ctx.quadraticCurveTo(gx, horizonY - 78, gx + 62, horizonY - 88);
      ctx.lineTo(gx + 56, horizonY - 74);
      ctx.quadraticCurveTo(gx, horizonY - 68, gx - 56, horizonY - 74);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gx - 58, horizonY - 89, 116, 3.5);
      // Lower Nuki crossbar + center plaque
      ctx.fillStyle = gateCol;
      ctx.fillRect(gx - 48, horizonY - 58, 96, 7);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(gx - 6, horizonY - 72, 12, 16);

      // Glowing Paper Lantern hanging under center
      const sway = Math.sin(now * 2.2 + i * 1.3) * 3;
      const lx = gx + sway;
      const ly = horizonY - 40;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, horizonY - 51);
      ctx.lineTo(lx, ly - 5);
      ctx.stroke();

      const lGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
      lGlow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      lGlow.addColorStop(0.5, 'rgba(249, 115, 22, 0.3)');
      lGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(lx, ly, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Horizon Atmospheric Mist Gradient
    const mistGrad = ctx.createLinearGradient(0, horizonY - 42, 0, horizonY + 18);
    mistGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    mistGrad.addColorStop(1, pal[2]);
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizonY - 42, w, 62);
    ctx.restore();
  }

  drawArenaGround(ctx, game, ultra = true) {
    const h = this.height;
    const minY = game.groundMinY - 22;
    const maxY = h;
    const arenaW = game.arenaWidth;
    const th = game.bgTheme || 'konoha';

    // 1. Base Ground Perspective Gradient
    const groundGrad = ctx.createLinearGradient(0, minY, 0, maxY);
    if (th === 'forest') {
      groundGrad.addColorStop(0, '#0d1e21');
      groundGrad.addColorStop(0.45, '#152e33');
      groundGrad.addColorStop(1, '#081214');
    } else if (th === 'valley') {
      groundGrad.addColorStop(0, '#220f17');
      groundGrad.addColorStop(0.45, '#351624');
      groundGrad.addColorStop(1, '#12070c');
    } else if (th === 'astral') {
      groundGrad.addColorStop(0, '#120b26');
      groundGrad.addColorStop(0.45, '#201345');
      groundGrad.addColorStop(1, '#090517');
    } else if (th === 'eclipse') {
      groundGrad.addColorStop(0, '#16070e');
      groundGrad.addColorStop(0.45, '#2b0f18');
      groundGrad.addColorStop(1, '#0e0408');
    } else if (th === 'crimson_citadel') {
      groundGrad.addColorStop(0, '#19080c');
      groundGrad.addColorStop(0.45, '#2e1017');
      groundGrad.addColorStop(1, '#0c0406');
    } else {
      groundGrad.addColorStop(0, '#182033');
      groundGrad.addColorStop(0.45, '#232e47');
      groundGrad.addColorStop(1, '#0e1321');
    }
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, minY, arenaW, maxY - minY);

    // 2. Specular Moonlight Sheen across center floor
    if (ultra) {
      const sheenX = this.cameraX + this.width * 0.65;
      const sheenGrad = ctx.createRadialGradient(sheenX, minY + 60, 20, sheenX, minY + 120, 420);
      sheenGrad.addColorStop(0, th === 'valley' || th === 'crimson_citadel' ? 'rgba(239, 68, 68, 0.14)' : (th === 'astral' ? 'rgba(192, 132, 252, 0.15)' : 'rgba(56, 189, 248, 0.12)'));
      sheenGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, minY, arenaW, maxY - minY);
    }

    // 3. Textured Stone Curb & Ornate Glowing Arena Trim
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, minY - 16, arenaW, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let x = 0; x < arenaW; x += 90) {
      ctx.fillRect(x + 4, minY - 13, 78, 11);
    }
    const trimCol = th === 'astral' ? 'rgba(192, 132, 252, 0.55)' : (th === 'crimson_citadel' ? 'rgba(244, 63, 94, 0.55)' : 'rgba(255, 203, 61, 0.48)');
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, minY);
    ctx.lineTo(arenaW, minY);
    ctx.stroke();

    // 4. Perspective Stone Flagstone Grid with Subtle Tile Contrast
    const lanes = 5;
    const laneHeight = (game.groundMaxY + 48 - minY) / lanes;
    for (let row = 0; row < lanes; row++) {
      const y1 = minY + row * laneHeight;
      const y2 = y1 + laneHeight;
      for (let col = 0; col < Math.ceil(arenaW / 140); col++) {
        if ((row + col) % 2 === 0) {
          const x1 = col * 140 - row * 12;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.022)';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + 140, y1);
          ctx.lineTo(x1 + 128, y2);
          ctx.lineTo(x1 - 12, y2);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1.4;
    for (let i = 1; i <= lanes; i++) {
      const ly = minY + laneHeight * i;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(arenaW, ly);
      ctx.stroke();
    }
    for (let x = 0; x <= arenaW; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, minY);
      ctx.lineTo(x - 52, maxY);
      ctx.stroke();
    }

    // 5. Warm Rim Lantern Glow Pools along Back Curb
    for (let x = 180; x < arenaW; x += 360) {
      const lGrad = ctx.createRadialGradient(x, minY + 4, 4, x, minY + 12, 85);
      lGrad.addColorStop(0, th === 'astral' ? 'rgba(192, 132, 252, 0.28)' : (th === 'forest' ? 'rgba(52, 211, 153, 0.26)' : 'rgba(251, 191, 36, 0.24)'));
      lGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.ellipse(x, minY + 12, 85, 32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Real-time Dynamic Additive Ground Light Pools cast by Player, Bosses & Projectiles!
  drawDynamicGroundLights(ctx, game) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const castLight = (x, y, rx, color, alpha = 0.22) => {
      const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    if (game.player && !game.player.dead) {
      const pCol = game.player.forteGauge >= 100 ? '#fde047' : (game.player.primaryColor || '#38bdf8');
      castLight(game.player.x, game.player.y, game.player.forteGauge >= 100 ? 110 : 78, pCol, game.player.forteGauge >= 100 ? 0.30 : 0.18);
    }
    for (const e of (game.enemies || [])) {
      if (e.dead || !e.isBoss) continue;
      castLight(e.x, e.y, e.enraged ? 135 : 95, e.enraged ? '#ef4444' : (e.scarfColor || '#f43f5e'), e.enraged ? 0.32 : 0.20);
    }
    for (const p of (game.projectiles || [])) {
      castLight(p.x, p.y, Math.max(48, p.radius * 1.4), p.color || '#38bdf8', 0.22);
    }
    ctx.restore();
  }

  drawGroundZones(ctx, game) {
    for (const gz of window.VFX.groundZones) {
      const screenY = gz.y;
      const alpha = Math.min(1, gz.life / 0.4);
      ctx.save();
      ctx.translate(gz.x, screenY);
      ctx.scale(1, 0.45);

      if (gz.type === 'danger_telegraph') {
        const progress = 1 - (gz.life / gz.maxLife);
        const pulse = 0.5 + Math.sin(performance.now() * 0.025) * 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
        ctx.fill();
        ctx.lineWidth = 4 + pulse * 3;
        ctx.strokeStyle = gz.color || '#ef4444';
        ctx.shadowColor = gz.color || '#ef4444';
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Inner expanding fill + danger crosshairs
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius * progress, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.52)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius * progress, 0, Math.PI * 2);
        ctx.stroke();
      } else if (gz.type === 'kamui') {
        ctx.rotate(performance.now() * 0.008);
        const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, gz.radius);
        grad.addColorStop(0, '#000000');
        grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.8)');
        grad.addColorStop(0.82, 'rgba(217, 70, 239, 0.35)');
        grad.addColorStop(1, 'rgba(217, 70, 239, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius, 0, Math.PI * 2);
        ctx.fill();
        // Swirling vortex arms
        ctx.strokeStyle = 'rgba(240, 171, 252, 0.65)';
        ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.arc(gz.radius * 0.25, 0, gz.radius * 0.55, 0, Math.PI * 0.85);
          ctx.stroke();
        }
      } else if (gz.type === 'sanctuary') {
        const pulse = 0.88 + Math.sin(performance.now() * 0.008) * 0.10;
        const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, gz.radius);
        grad.addColorStop(0, 'rgba(52, 211, 153, 0.48)');
        grad.addColorStop(0.7, 'rgba(16, 185, 129, 0.24)');
        grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([12, 8]);
        ctx.rotate(performance.now() * 0.002);
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius * 0.92 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, gz.radius);
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.35, gz.color);
        grad.addColorStop(0.75, 'rgba(234, 88, 12, 0.45)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = alpha * 0.82;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, gz.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Stylized Anime Silhouette Afterimages with Additive Glow!
  drawAfterimages(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const ai of window.VFX.afterimages) {
      const alpha = (ai.life / ai.maxLife) * 0.48;
      const sc = ai.isBoss ? 1.32 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ai.x, ai.y - ai.z);
      ctx.scale(ai.dir * sc, sc);
      ctx.rotate(ai.state === 'dash' ? 0.28 : 0.14);
      ctx.fillStyle = ai.color;
      // Flowing silhouette cape
      ctx.beginPath();
      ctx.moveTo(-4, -46);
      ctx.quadraticCurveTo(-28, -40, -42, -18);
      ctx.lineTo(-26, -12);
      ctx.lineTo(-2, -32);
      ctx.closePath();
      ctx.fill();
      // Torso & legs silhouette
      ctx.beginPath();
      ctx.moveTo(-11, -48);
      ctx.lineTo(12, -48);
      ctx.lineTo(15, -18);
      ctx.lineTo(10, 0);
      ctx.lineTo(2, 0);
      ctx.lineTo(0, -18);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-14, -22);
      ctx.closePath();
      ctx.fill();
      // Head + spiky hair silhouette
      ctx.beginPath();
      ctx.arc(1, -59, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12, -62);
      ctx.lineTo(-20, -73);
      ctx.lineTo(-4, -77);
      ctx.lineTo(12, -73);
      ctx.lineTo(14, -60);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawShockwaves(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sw of window.VFX.shockwaves) {
      const progress = 1 - sw.life / sw.maxLife;
      const alpha = Math.max(0, 1 - progress);
      const radius = sw.maxRadius * (0.18 + progress * 0.82);
      ctx.save();
      ctx.translate(sw.x, sw.y);
      ctx.scale(1, 0.42);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 7.5 * (1 - progress * 0.68);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary crisp inner ring for heavy impacts
      if (sw.doubleRing) {
        ctx.globalAlpha = alpha * 0.7;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5 * (1 - progress * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawLootOrbs(ctx) {
    for (const orb of window.VFX.lootOrbs) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(orb.x, orb.y, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      const sy = orb.y - orb.z;
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(orb.x, sy, 1, orb.x, sy, 14);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, orb.color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(orb.x, sy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawGlitchShrine(ctx, game) {
    const shrine = game.glitchShrine;
    if (!shrine || !shrine.active) return;
    const t = performance.now() * 0.004;

    ctx.save();
    const gGrad = ctx.createRadialGradient(shrine.x, shrine.y, 6, shrine.x, shrine.y, 52);
    gGrad.addColorStop(0, 'rgba(217, 70, 239, 0.45)');
    gGrad.addColorStop(1, 'rgba(217, 70, 239, 0)');
    ctx.fillStyle = gGrad;
    ctx.beginPath();
    ctx.ellipse(shrine.x, shrine.y, 52, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d946ef';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const sy = shrine.y - 56 + Math.sin(t * 1.6) * 6;
    ctx.translate(shrine.x, sy);

    ctx.save();
    ctx.rotate(t);
    ctx.strokeStyle = '#22e5ff';
    ctx.shadowColor = '#d946ef';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 1.4);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.restore();

    const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#d946ef');
    grad.addColorStop(1, 'rgba(217, 70, 239, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '900 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#090b12';
    ctx.lineWidth = 4;
    const label = '[PHÍM G] CỔNG DỊ BIẾN (+45 💎 & GLITCH!)';
    ctx.strokeText(label, 0, -46);
    ctx.fillStyle = '#f0abfc';
    ctx.fillText(label, 0, -46);
    ctx.restore();
  }

  drawOpsWorldObjects(ctx, game) {
    if (!game || !(game.isCampaignOps ? game.isCampaignOps() : (game.mode === 'campaign' || game.mode === 'operations'))) return;
    const t = performance.now() * 0.004;
    const p = game.player;

    // 1. Signal Upload / Intelligence Decode Zone
    if (game.opsContract && !game.opsContract.done && game.opsContract.type === 'signal') {
      const sg = game.opsContract;
      const pct = Math.min(100, Math.round((sg.progress / Math.max(0.1, sg.target)) * 100));
      ctx.save();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(sg.x, sg.y, sg.radius, sg.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(sg.x, sg.y, sg.radius * 0.9, sg.radius * 0.37, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pct / 100));
      ctx.stroke();

      ctx.font = '900 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090b12';
      ctx.lineWidth = 4;
      const sigLabel = `📡 GIẢI MÃ TÌNH BÁO: ${pct}% (ĐỨNG TRONG VÒNG)`;
      ctx.strokeText(sigLabel, sg.x, sg.y - 52);
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(sigLabel, sg.x, sg.y - 52);
      ctx.restore();
    }

    // 2. Tactical Crates & Crimson Airdrops
    const tierColors = { blue: '#38bdf8', purple: '#c084fc', gold: '#fbbf24', red: '#ef4444' };
    const tierTitles = { blue: 'Hòm Tiếp Tế', purple: 'Hòm Chiến Thuật', gold: 'Hòm Vàng', red: 'KÉT ĐỎ HVT' };
    for (const c of (game.opsCrates || [])) {
      if (c.opened) continue;
      const col = tierColors[c.tier] || '#38bdf8';
      const near = p && Math.hypot(p.x - c.x, p.y - c.y) <= 150;
      ctx.save();
      ctx.translate(c.x, c.y);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 30, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      if (c.isAirdrop) {
        const smokeGrad = ctx.createLinearGradient(0, -24, 0, -210);
        smokeGrad.addColorStop(0, 'rgba(239, 68, 68, 0.56)');
        smokeGrad.addColorStop(0.55, 'rgba(244, 63, 94, 0.24)');
        smokeGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = smokeGrad;
        ctx.fillRect(-14 + Math.sin(t * 2.5) * 4, -210, 28, 186);
      }

      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = near || c.isAirdrop ? 18 : 10;
      ctx.lineWidth = c.isAirdrop ? 2.8 : 2.2;
      ctx.fillStyle = c.locked ? '#1e293b' : (c.isAirdrop ? '#2b0d14' : '#0f172a');
      ctx.fillRect(-24, -30, 48, 32);
      ctx.strokeRect(-24, -30, 48, 32);

      ctx.fillStyle = col;
      ctx.fillRect(-26, -34, 52, 7);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-5, -20, 10, 8);

      ctx.shadowBlur = 0;
      ctx.font = '900 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090b12';
      ctx.lineWidth = 4;
      const prompt = c.locked
        ? `🔒 HẠ HỢP ĐỒNG ĐỂ MỞ (${tierTitles[c.tier] || 'KÉT'})`
        : (c.isAirdrop
          ? (near ? '🪂 [PHÍM G] MỞ HÒM KHÔNG VẬN ĐỎ!' : '🪂 HÒM KHÔNG VẬN KHÓI ĐỎ')
          : (near ? `[PHÍM G] MỞ ${tierTitles[c.tier].toUpperCase()}` : `📦 ${tierTitles[c.tier]}`));
      ctx.strokeText(prompt, 0, -44);
      ctx.fillStyle = c.locked ? '#fda4af' : (near ? '#fde047' : (c.isAirdrop ? '#fca5a5' : col));
      ctx.fillText(prompt, 0, -44);
      ctx.restore();
    }

    // 2b. Battlefield Dropped Weapons (Glowing Floating Blade Beacon)
    for (const fw of (game.fieldWeapons || [])) {
      if (fw.picked) continue;
      const wData = (window.GAME_DATA && window.GAME_DATA.weapons || []).find(w => w.id === fw.weaponId);
      const col = (wData && wData.glowColor) || '#38bdf8';
      const near = p && Math.hypot(p.x - fw.x, p.y - fw.y) <= 155;
      const bobY = Math.sin(t * 4) * 5;
      ctx.save();
      ctx.translate(fw.x, fw.y);
      const beam = ctx.createLinearGradient(0, -10, 0, -135);
      beam.addColorStop(0, `${col}77`);
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(-10, -135, 20, 125);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(wData ? wData.icon : '🗡️', 0, -24 + bobY);
      ctx.font = '900 12px "Segoe UI", sans-serif';
      ctx.strokeStyle = '#090b12';
      ctx.lineWidth = 4;
      const wName = wData ? `${wData.name} (${wData.rarity})` : 'Vũ Khí';
      const lbl = near ? `[PHÍM G] NHẶT ${wName.toUpperCase()}!` : `🗡️ ${wName}`;
      ctx.strokeText(lbl, 0, -56);
      ctx.fillStyle = near ? '#fde047' : col;
      ctx.fillText(lbl, 0, -56);
      ctx.restore();
    }

    // 3. Tactical Extraction Beacon (Helipad Zone)
    if (game.opsExtraction && game.opsExtraction.active) {
      const ex = game.opsExtraction;
      ctx.save();
      const grad = ctx.createRadialGradient(ex.x, ex.y, 12, ex.x, ex.y, ex.radius);
      grad.addColorStop(0, 'rgba(52, 211, 153, 0.38)');
      grad.addColorStop(0.8, 'rgba(16, 185, 129, 0.16)');
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(ex.x, ex.y, ex.radius, ex.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.ellipse(ex.x, ex.y, ex.radius * 0.92, ex.radius * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const flareGrad = ctx.createLinearGradient(ex.x, ex.y, ex.x, ex.y - 220);
      flareGrad.addColorStop(0, 'rgba(52, 211, 153, 0.44)');
      flareGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = flareGrad;
      ctx.fillRect(ex.x - 18, ex.y - 220, 36, 220);

      if (ex.extracting) {
        const pct = Math.max(0, Math.min(1, 1 - ex.timer / Math.max(0.1, ex.duration)));
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(ex.x, ex.y, ex.radius * 0.78, ex.radius * 0.32, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      }

      ctx.font = '900 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090b12';
      ctx.lineWidth = 4;
      const exLabel = ex.extracting
        ? `🚁 RÚT QUÂN: ${Math.max(0, ex.timer).toFixed(1)}s — GIỮ TRỤ TRONG VÒNG!`
        : '[PHÍM G] PHÁT PHÁO SÁNG RÚT QUÂN (MANG ĐỒ VỀ 💎)';
      ctx.strokeText(exLabel, ex.x, ex.y - 68 + Math.sin(t) * 3);
      ctx.fillStyle = ex.extracting ? '#fde047' : '#6ee7b7';
      ctx.fillText(exLabel, ex.x, ex.y - 68 + Math.sin(t) * 3);
      ctx.restore();
    }

    // 3b. Fast Paid Emergency Extraction
    if (game.opsPaidExfil && game.opsPaidExfil.active) {
      const pex = game.opsPaidExfil;
      const hasKeycard = (game.opsBag || []).some((it) => it.id === 'loot_red_keycard_master');
      ctx.save();
      const pGrad = ctx.createRadialGradient(pex.x, pex.y, 10, pex.x, pex.y, pex.radius);
      pGrad.addColorStop(0, 'rgba(34, 211, 238, 0.38)');
      pGrad.addColorStop(0.75, 'rgba(245, 158, 11, 0.16)');
      pGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(pex.x, pex.y, pex.radius, pex.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(pex.x, pex.y, pex.radius * 0.9, pex.radius * 0.37, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const pFlare = ctx.createLinearGradient(pex.x, pex.y, pex.x, pex.y - 190);
      pFlare.addColorStop(0, 'rgba(34, 211, 238, 0.44)');
      pFlare.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = pFlare;
      ctx.fillRect(pex.x - 14, pex.y - 190, 28, 190);

      if (pex.extracting) {
        const pct = Math.max(0, Math.min(1, 1 - pex.timer / Math.max(0.1, pex.duration)));
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(pex.x, pex.y, pex.radius * 0.76, pex.radius * 0.31, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      }

      ctx.font = '900 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090b12';
      ctx.lineWidth = 4;
      const costText = hasKeycard ? 'MIỄN PHÍ THẺ ĐỎ' : `${pex.cost || 40} 💎`;
      const pexLabel = pex.extracting
        ? `🚀 RÚT KHẨN CẤP: ${Math.max(0, pex.timer).toFixed(1)}s — KHÔNG PHỤC KÍCH!`
        : `[PHÍM G] RÚT SIÊU TỐC (${costText} • 2.0s)`;
      ctx.strokeText(pexLabel, pex.x, pex.y - 64 + Math.sin(t * 1.3) * 3);
      ctx.fillStyle = pex.extracting ? '#fde047' : '#67e8f9';
      ctx.fillText(pexLabel, pex.x, pex.y - 64 + Math.sin(t * 1.3) * 3);
      ctx.restore();
    }

    // 4. Advance Deeper Sector Gate
    if (game.opsAdvanceGate && game.opsAdvanceGate.active) {
      const ag = game.opsAdvanceGate;
      const nextCfg = game.getOpsSectorConfig(game.opsSector + 1);
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.24)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(ag.x, ag.y, ag.radius, ag.radius * 0.40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(ag.x, ag.y - 46 + Math.sin(t * 1.4) * 5);
      ctx.rotate(t);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.font = '900 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090b12';
      ctx.lineWidth = 4;
      const gateLabel = `[PHÍM G] TIẾN SANG CHƯƠNG ${nextCfg.roman || (game.opsSector + 1)} (ĐỒ x${nextCfg.lootMult})`;
      ctx.strokeText(gateLabel, ag.x, ag.y - 84);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(gateLabel, ag.x, ag.y - 84);
      ctx.restore();
    }
  }

  drawSubLog(ctx, log) {
    const shadowScale = Math.max(0.35, 1 - log.z / 220);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(log.x, log.y, 20 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(log.x, log.y - log.z - 16);
    ctx.rotate(log.rot);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.fillRect(-18, -10, 36, 20);
    ctx.strokeRect(-18, -10, 36, 20);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(18, 0, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (log.exploding) {
      ctx.fillStyle = '#fef2f2';
      ctx.fillRect(-6, -11, 12, 16);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -9, 4, 12);
    } else {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(0, -13, 7, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==================== HIGH-CRAFT 2.5D ANIME CHARACTER, HERO & BOSS MODELS ====================
  drawEntity(ctx, ent, game, ultra = true) {
    const screenX = ent.x;
    const groundY = ent.y;
    const renderY = ent.y - ent.z;
    const scale = ent.isBoss ? 1.34 : (ent.isClone ? 0.92 : 1.04);

    // 1. Dynamic Soft 2.5D Ground Contact Shadow
    const shadowScale = Math.max(0.28, 1 - ent.z / 240) * scale;
    const shGrad = ctx.createRadialGradient(screenX, groundY, 3, screenX, groundY, 30 * shadowScale);
    shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(screenX, groundY, 30 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Player / Gear Set Ground Resonance Ring
    if (ent.isPlayer) {
      const gsColors = {
        set_ronin: '#38bdf8',
        set_tempest: '#22d3ee',
        set_crimson: '#f43f5e',
        set_aegis: '#a855f7',
        set_delta_ghost: '#34d399'
      };
      const ringCol = ent.chakraOrbs >= 4 ? '#fbbf24' : (gsColors[game.equippedGearSet] || '#38bdf8');
      ctx.save();
      ctx.strokeStyle = ringCol;
      ctx.shadowColor = ringCol;
      ctx.shadowBlur = ultra ? 12 : 4;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(screenX, groundY, 33, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Rotating tactical ticks on player base ring
      const tAng = performance.now() * 0.0025;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(screenX, groundY, 38, 14, 0, tAng, tAng + 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(screenX, groundY, 38, 14, 0, tAng + Math.PI, tAng + Math.PI + 0.7);
      ctx.stroke();
      ctx.restore();
    } else if (ent.isClone) {
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(screenX, groundY, 24, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(screenX, renderY);

    // Squash & Stretch Combat Kinematics
    let sx = ent.dir * scale;
    let sy = scale;
    if (ent.state === 'dash') {
      sx *= 1.14;
      sy *= 0.90;
    } else if (ent.state === 'heavy' || ent.state === 'ult') {
      sx *= 1.06;
      sy *= 1.04;
    } else if (ent.hitStunTimer > 0.08) {
      sx *= 0.92;
      sy *= 1.08;
    }
    ctx.scale(sx, sy);

    if (ent.isClone) ctx.globalAlpha = 0.78;

    const isRun = ent.state === 'run';
    const isAtk = ent.state === 'attack' || ent.state === 'heavy' || ent.state === 'skill';
    const bob = isRun ? Math.sin(ent.animTime * 16) * 4.2 : (ent.state === 'ult' ? -10 + Math.sin(ent.animTime * 8) * 3 : Math.sin(ent.animTime * 4) * 1.8);
    const lean = ent.state === 'dash' ? 0.34 : (isRun ? 0.20 : (isAtk ? 0.24 : 0));
    ctx.rotate(lean);

    // 3. Back Layer Auras, Character Halos & Boss Sovereign Wings
    this.drawCharacterAuras(ctx, ent, game, bob, ultra);

    // 4. Multi-Segment Flowing Anime Scarf / Battle Cloak
    const scarfCol = ent.scarfColor || '#991b1b';
    const w1 = Math.sin(ent.animTime * 11) * 6;
    const w2 = Math.sin(ent.animTime * 11 - 1.1) * 10;
    ctx.save();
    const capeGrad = ctx.createLinearGradient(-4, -48 + bob, -48, -14 + w2);
    capeGrad.addColorStop(0, scarfCol);
    capeGrad.addColorStop(1, '#090b12');
    ctx.fillStyle = capeGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -48 + bob);
    ctx.bezierCurveTo(-22, -46 + w1, -38, -36 + w1, -50, -18 + w2);
    ctx.lineTo(-37, -11 + w2);
    ctx.bezierCurveTo(-26, -24 + w1, -15, -34 + bob, -4, -36 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Secondary trailing scarf ribbon for extra kinetic motion
    ctx.strokeStyle = ent.primaryColor || scarfCol;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -45 + bob);
    ctx.quadraticCurveTo(-24, -48 + w1 * 0.8, -42, -32 + w2 * 0.9);
    ctx.stroke();
    ctx.restore();

    // 5. Back Arm (Shaded for 2.5D Depth)
    const armSwing = isRun ? Math.sin(ent.animTime * 16) * 10 : (isAtk ? -12 : 0);
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -42 + bob);
    ctx.lineTo(-14 - armSwing * 0.4, -30 + bob);
    ctx.lineTo(-10 - armSwing * 0.8, -22 + bob);
    ctx.stroke();
    ctx.restore();

    // 6. Articulated Legs (Thighs + Shin Wraps + Armored Greaves + Tabi Boots)
    const legSwing = isRun ? Math.sin(ent.animTime * 16) * 13 : (isAtk ? 7 : 0);
    const drawLeg = (hipX, swing, isBack) => {
      const kneeX = hipX + swing * 0.55 + (isBack ? -2 : 3);
      const kneeY = -12 + bob * 0.45;
      const footX = hipX + swing + (isBack ? -5 : 6);
      const footY = 0;

      // Thigh
      ctx.strokeStyle = isBack ? '#090d16' : '#1e293b';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hipX, -23 + bob);
      ctx.lineTo(kneeX, kneeY);
      ctx.stroke();

      // Shin with armored greave highlight
      ctx.strokeStyle = isBack ? '#1e293b' : '#334155';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY);
      ctx.lineTo(footX, footY - 2);
      ctx.stroke();

      // Accent shin bandage / trim
      ctx.strokeStyle = isBack ? 'rgba(148, 163, 184, 0.35)' : (ent.primaryColor || '#cbd5e1');
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(kneeX + 1, kneeY + 3);
      ctx.lineTo(footX + 1, footY - 5);
      ctx.stroke();

      // Armored boot foot
      ctx.fillStyle = isBack ? '#090d16' : '#0f172a';
      ctx.beginPath();
      ctx.ellipse(footX + 3, footY - 1.5, 6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawLeg(-4, -legSwing, true);
    drawLeg(5, legSwing, false);

    // 7. Layered Cel-Shaded Shinobi Haori / Armored Torso
    const outfitCol = ent.outfitColor || '#1e293b';
    const accentCol = ent.primaryColor || '#38bdf8';

    // Flowing split lower coat-tails behind waist
    ctx.fillStyle = outfitCol;
    ctx.beginPath();
    ctx.moveTo(-13, -25 + bob);
    ctx.lineTo(-18 - legSwing * 0.25, -8 + bob * 0.5);
    ctx.lineTo(-4, -12 + bob * 0.5);
    ctx.lineTo(4, -12 + bob * 0.5);
    ctx.lineTo(15 + legSwing * 0.2, -9 + bob * 0.5);
    ctx.lineTo(13, -25 + bob);
    ctx.closePath();
    ctx.fill();

    // Sculpted V-tapered upper torso with cel gradient
    const torsoGrad = ctx.createLinearGradient(-14, -49 + bob, 15, -22 + bob);
    torsoGrad.addColorStop(0, '#090d16');
    torsoGrad.addColorStop(0.42, outfitCol);
    torsoGrad.addColorStop(1, outfitCol);
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(-14, -47 + bob);
    ctx.lineTo(14, -47 + bob);
    ctx.lineTo(11, -22 + bob);
    ctx.lineTo(-11, -22 + bob);
    ctx.closePath();
    ctx.fill();

    // Rim highlight on front chest edge + crisp outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // V-neck collar & glowing Resonance Core Emblem on chest
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-6, -47 + bob);
    ctx.lineTo(7, -47 + bob);
    ctx.lineTo(2, -33 + bob);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = scarfCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -47 + bob);
    ctx.lineTo(2, -32 + bob);
    ctx.lineTo(8, -47 + bob);
    ctx.stroke();

    // Glowing chest crystal core
    ctx.fillStyle = accentCol;
    ctx.beginPath();
    ctx.moveTo(2, -41 + bob);
    ctx.lineTo(5, -37 + bob);
    ctx.lineTo(2, -33 + bob);
    ctx.lineTo(-1, -37 + bob);
    ctx.closePath();
    ctx.fill();

    // Layered Metallic Shoulder Pauldron
    ctx.fillStyle = ent.isBoss ? '#7f1d1d' : '#1e293b';
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-15, -49 + bob);
    ctx.quadraticCurveTo(-5, -54 + bob, 8, -48 + bob);
    ctx.lineTo(5, -41 + bob);
    ctx.lineTo(-13, -42 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Waist Sash / Obi + Metallic Buckle
    ctx.fillStyle = scarfCol;
    ctx.fillRect(-12, -26 + bob, 24, 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(1, -26.5 + bob, 6, 6);

    // 8. Front Arm + Weapon Model (with dynamic swing kinematics & blade smear!)
    this.drawWeapon(ctx, ent, bob, ultra);

    // 9. Sculpted Cel-Shaded Anime Head, Jawline, Headband & Expressive Eyes
    // Neck + chin shadow
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(-3.5, -51 + bob, 7, 6);

    // Sculpted anime face contour (slight pointed jaw toward facing direction)
    const skinGrad = ctx.createLinearGradient(-11, -67 + bob, 13, -49 + bob);
    skinGrad.addColorStop(0, '#f6cfa6');
    skinGrad.addColorStop(0.55, '#fde6c4');
    skinGrad.addColorStop(1, '#fff1db');
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.moveTo(-11, -62 + bob);
    ctx.quadraticCurveTo(-12, -52 + bob, -2, -48 + bob);
    ctx.quadraticCurveTo(8, -48 + bob, 12, -54 + bob);
    ctx.quadraticCurveTo(13, -64 + bob, 4, -70 + bob);
    ctx.quadraticCurveTo(-9, -71 + bob, -11, -62 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Metallic Forehead Shinobi Headband + Fluttering Twin Ribbons
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-12, -66 + bob, 24.5, 5.2);
    const plateGrad = ctx.createLinearGradient(0, -65.5 + bob, 11, -61.5 + bob);
    plateGrad.addColorStop(0, '#94a3b8');
    plateGrad.addColorStop(0.5, '#f8fafc');
    plateGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = plateGrad;
    ctx.fillRect(1.5, -65.2 + bob, 9.5, 3.6);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, -63.5 + bob);
    ctx.quadraticCurveTo(-22, -66 + w1 * 0.45, -31, -58 + w2 * 0.55);
    ctx.moveTo(-11, -62 + bob);
    ctx.quadraticCurveTo(-20, -60 + w1 * 0.35, -26, -50 + w2 * 0.45);
    ctx.stroke();

    // Expressive Anime Eye (Upper Lash + Glowing Iris + Pupil + Dual Catchlights + Determined Brow)
    const eyeCol = (ent.charId === 'ren' || ent.charId === 'akane' || ent.isBoss)
      ? '#ef4444'
      : (ent.charId === 'yami' ? '#e879f9' : (ent.charId === 'raika' ? '#10b981' : (ent.charId === 'sora' ? '#22d3ee' : '#0284c7')));
    // Sclera
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(6.5, -57.5 + bob, 3.8, 2.6, -0.08, 0, Math.PI * 2);
    ctx.fill();
    // Glowing Iris
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.arc(7.1, -57.5 + bob, 2.3, 0, Math.PI * 2);
    ctx.fill();
    // Pupil & dual anime highlights
    ctx.fillStyle = '#090b12';
    ctx.beginPath();
    ctx.arc(7.3, -57.5 + bob, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8.1, -58.4 + bob, 0.9, 0, Math.PI * 2);
    ctx.arc(6.3, -56.8 + bob, 0.45, 0, Math.PI * 2);
    ctx.fill();
    // Crisp dark upper lash & fierce brow
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2.6, -59.5 + bob);
    ctx.lineTo(10.5, -58.4 + bob);
    ctx.moveTo(2.4, -61.8 + bob);
    ctx.lineTo(9.8, -60.3 + bob);
    ctx.stroke();

    // 10. Signature Unique Anime Hairstyles per Character (6 Distinct Silhouettes!)
    this.drawAnimeHair(ctx, ent, bob, w1, w2);

    // 11. Distinctive Enemy Type Gear & Boss Crowns / Visors
    this.drawArchetypeAccessories(ctx, ent, bob);

    // 12. Energy Guard, Hit Flash & Freeze Overlays
    if (ent.guardTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(10, -38 + bob, 32, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.lineTo(10, -38 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (ent.hitStunTimer > 0.08) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, -40 + bob, 24, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (ent.freezeTimer > 0 || ent.timeStopTimer > 0) {
      ctx.save();
      ctx.fillStyle = ent.timeStopTimer > 0 ? 'rgba(217, 70, 239, 0.42)' : 'rgba(34, 211, 238, 0.46)';
      ctx.strokeStyle = ent.timeStopTimer > 0 ? '#f0abfc' : '#a5f3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(-24, -52);
      ctx.lineTo(-6, -80);
      ctx.lineTo(18, -74);
      ctx.lineTo(24, -40);
      ctx.lineTo(18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // End Entity local transform

    // 13. World-Space Overlays: Elemental Aura Badge, Lock-On Reticle, Golden Parry Rings, Stagger Halo & Mini HP
    this.drawEntityHUDDecorations(ctx, ent, game, screenX, renderY, scale);
  }

  drawCharacterAuras(ctx, ent, game, bob, ultra) {
    // Forte Full / High Combo Blazing Energy Aura
    if (ent.isPlayer && (ent.forteGauge >= 100 || (game.comboCount >= 15))) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const auraColor = ent.forteGauge >= 100 ? ent.primaryColor : '#fde047';
      const pulse = 0.55 + Math.sin(ent.animTime * 14) * 0.25;
      const aGrad = ctx.createRadialGradient(0, -36 + bob, 8, 0, -36 + bob, 44);
      aGrad.addColorStop(0, auraColor);
      aGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = pulse * 0.42;
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.ellipse(0, -36 + bob, 32, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = auraColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -36 + bob, 28, 44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Character Signature Orbiting Visuals
    if (ent.charId === 'sora' && !ent.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let c = 0; c < 3; c++) {
        const ang = ent.animTime * 3.5 + (c * Math.PI * 2) / 3;
        const cx = Math.cos(ang) * 28;
        const cy = -40 + Math.sin(ang) * 12 + bob;
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 7);
        ctx.lineTo(cx + 4.5, cy);
        ctx.lineTo(cx, cy + 7);
        ctx.lineTo(cx - 4.5, cy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (ent.charId === 'yami' && !ent.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(-10, -45 + bob + Math.sin(ent.animTime * 4) * 3);
      ctx.rotate(-0.4 + Math.sin(ent.animTime * 2) * 0.12);
      ctx.strokeStyle = '#d946ef';
      ctx.shadowColor = '#d946ef';
      ctx.shadowBlur = ultra ? 16 : 6;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, -Math.PI * 0.72, Math.PI * 0.72);
      ctx.stroke();
      ctx.restore();
    } else if (ent.charId === 'raika' && !ent.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(-11, -46 + bob + Math.sin(ent.animTime * 3.5) * 3);
      ctx.rotate(ent.animTime * 1.4);
      ctx.strokeStyle = '#34d399';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = ultra ? 15 : 5;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.stroke();
      for (let d = 0; d < 4; d++) {
        const a = (d * Math.PI) / 2;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 21, Math.sin(a) * 21, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (ent.charId === 'akane' && !ent.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(-11, -45 + bob + Math.sin(ent.animTime * 4) * 3);
      ctx.rotate(-ent.animTime * 1.8);
      ctx.strokeStyle = '#ef4444';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = ultra ? 16 : 6;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // GLITCH: Spectral Susanoo Ribcage Aura
    if (ent.mods && ent.mods.glitchSusanooAura) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.8)';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#d946ef';
      ctx.shadowBlur = ultra ? 18 : 6;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.arc(0, -34 + r * 10, 34, -Math.PI * 0.75, Math.PI * 0.75);
        ctx.stroke();
      }
      ctx.restore();
    }

    // BOSS EXCLUSIVE: Sovereign Wings, Mechanical Thrusters, Solar Halo & Enrage Flames!
    if (ent.isBoss) {
      ctx.save();
      if (ent.enraged) {
        const pulse = 0.5 + Math.sin(ent.animTime * 10) * 0.5;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = ultra ? 24 : 8;
        ctx.lineWidth = 3.5 + pulse * 2;
        ctx.globalAlpha = 0.55 + pulse * 0.35;
        ctx.beginPath();
        ctx.ellipse(0, -38 + bob, 38 + pulse * 5, 54 + pulse * 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Unique Boss Wings / Back Silhouettes
      const flap = Math.sin(ent.animTime * 4.5) * 6;
      if (ent.bossType === 'crimson_valkyrie') {
        // Mechanical Crimson Jet-Wings with glowing thruster tips!
        ctx.fillStyle = '#450a0a';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.moveTo(-10, -46 + w * 7 + bob);
          ctx.lineTo(-56 + w * 4, -66 + w * 14 + flap + bob);
          ctx.lineTo(-42 + w * 4, -52 + w * 13 + flap + bob);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (ent.bossType === 'astral_empress' || ent.bossType === 'eclipse_overlord') {
        // Celestial Crescent Wings / Solar Flare Mantle
        const wingCol = ent.bossType === 'eclipse_overlord' ? '#f59e0b' : '#c084fc';
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = wingCol;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(-16, -48 + bob, 36, Math.PI * 0.65, Math.PI * 1.45);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-16, -48 + bob, 26, Math.PI * 0.72, Math.PI * 1.38);
        ctx.stroke();
      }

      // Six-Paths Halo & Orbiting Sovereign Orbs
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = ent.enraged ? '#ef4444' : (ent.scarfColor || '#f43f5e');
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(0, -46 + bob, 34, 0, Math.PI * 2);
      ctx.stroke();
      for (let o = 0; o < 6; o++) {
        const oa = ent.animTime * 2.2 + (o * Math.PI) / 3;
        const ox = Math.cos(oa) * 34;
        const oy = -46 + bob + Math.sin(oa) * 34;
        ctx.fillStyle = '#090b12';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ox, oy, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawAnimeHair(ctx, ent, bob, w1, w2) {
    const hCol = ent.hairColor || '#fde047';
    ctx.save();
    ctx.fillStyle = hCol;
    ctx.strokeStyle = 'rgba(9, 11, 18, 0.55)';
    ctx.lineWidth = 1.2;

    if (ent.charId === 'sora') {
      // Cascading twin-tail silver-ice hair waving behind + sleek front bangs
      ctx.beginPath();
      ctx.moveTo(-10, -64 + bob);
      ctx.quadraticCurveTo(-28, -58 + w1 * 0.5, -34, -32 + w2 * 0.7);
      ctx.lineTo(-22, -30 + w2 * 0.6);
      ctx.quadraticCurveTo(-18, -48 + w1 * 0.4, -6, -56 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-13, -64 + bob);
      ctx.quadraticCurveTo(-4, -79 + bob, 11, -72 + bob);
      ctx.lineTo(15, -59 + bob);
      ctx.lineTo(9, -64 + bob);
      ctx.lineTo(3, -61 + bob);
      ctx.lineTo(-5, -64 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (ent.charId === 'yami') {
      // Sleek asymmetrical violet bob + sharp trailing assassin lock
      ctx.beginPath();
      ctx.moveTo(-14, -62 + bob);
      ctx.lineTo(-22, -52 + w1 * 0.4);
      ctx.lineTo(-10, -56 + bob);
      ctx.lineTo(-14, -71 + bob);
      ctx.lineTo(-2, -77 + bob);
      ctx.lineTo(12, -74 + bob);
      ctx.lineTo(16, -57 + bob);
      ctx.lineTo(8, -63 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing magenta side streak
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(4, -72 + bob);
      ctx.lineTo(13, -59 + bob);
      ctx.stroke();
    } else if (ent.charId === 'raika' || ent.charId === 'akane') {
      // Regal High Battle Ponytail streaming behind + sculpted spiky crown
      ctx.beginPath();
      ctx.moveTo(-9, -68 + bob);
      ctx.quadraticCurveTo(-26, -78 + w1 * 0.5, -40, -50 + w2 * 0.8);
      ctx.lineTo(-28, -46 + w2 * 0.7);
      ctx.quadraticCurveTo(-20, -64 + w1 * 0.4, -6, -63 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden / Crimson hair tie clasp
      ctx.fillStyle = ent.charId === 'raika' ? '#fde047' : '#ef4444';
      ctx.beginPath();
      ctx.arc(-10, -68 + bob, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hCol;
      ctx.beginPath();
      ctx.moveTo(-13, -63 + bob);
      ctx.lineTo(-17, -75 + bob);
      ctx.lineTo(-4, -78 + bob);
      ctx.lineTo(6, -75 + bob);
      ctx.lineTo(15, -63 + bob);
      ctx.lineTo(8, -66 + bob);
      ctx.lineTo(2, -62 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (ent.charId === 'ren') {
      // Dramatic swept-back obsidian-crimson Uchiha spikes with red tip highlights
      ctx.beginPath();
      ctx.moveTo(-14, -62 + bob);
      ctx.lineTo(-26, -73 + bob);
      ctx.lineTo(-14, -71 + bob);
      ctx.lineTo(-16, -82 + bob);
      ctx.lineTo(-2, -74 + bob);
      ctx.lineTo(5, -81 + bob);
      ctx.lineTo(14, -71 + bob);
      ctx.lineTo(15, -60 + bob);
      ctx.lineTo(7, -64 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(-26, -73 + bob);
      ctx.lineTo(-19, -72 + bob);
      ctx.lineTo(-16, -82 + bob);
      ctx.closePath();
      ctx.fill();
    } else {
      // Kaito & Default: Dynamic layered wind-swept anime spikes with highlight band
      ctx.beginPath();
      ctx.moveTo(-14, -62 + bob);
      ctx.lineTo(-23, -74 + bob);
      ctx.lineTo(-10, -70 + bob);
      ctx.lineTo(-6, -82 + bob);
      ctx.lineTo(4, -72 + bob);
      ctx.lineTo(14, -79 + bob);
      ctx.lineTo(16, -63 + bob);
      ctx.lineTo(8, -65 + bob);
      ctx.lineTo(1, -61 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Specular anime hair shine arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -64 + bob, 9, -Math.PI * 0.82, -Math.PI * 0.22);
    ctx.stroke();
    ctx.restore();
  }

  drawArchetypeAccessories(ctx, ent, bob) {
    // Boss Headgear / Horns / Valkyrie Visor
    if (ent.isBoss) {
      if (ent.bossType === 'crimson_valkyrie') {
        // Glowing tactical cyber-visor + winged crown
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(1, -60 + bob, 12, 4);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-4, -70 + bob);
        ctx.lineTo(-18, -88 + bob);
        ctx.moveTo(4, -70 + bob);
        ctx.lineTo(16, -86 + bob);
        ctx.stroke();
      } else if (ent.bossType === 'eclipse_overlord' || ent.bossType === 'madara_boss') {
        // Sovereign curved horns
        ctx.strokeStyle = ent.bossType === 'eclipse_overlord' ? '#fbbf24' : '#e879f9';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-4, -70 + bob);
        ctx.quadraticCurveTo(-18, -86 + bob, -10, -94 + bob);
        ctx.moveTo(6, -70 + bob);
        ctx.quadraticCurveTo(20, -86 + bob, 12, -94 + bob);
        ctx.stroke();
      } else if (ent.bossType === 'astral_empress') {
        // Golden Star Tiara
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-6, -69 + bob);
        ctx.lineTo(2, -84 + bob);
        ctx.lineTo(10, -69 + bob);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }

    if (!ent.isPlayer && ent.enemyType) {
      if (ent.enemyType === 'elite_samurai') {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(-14, -47 + bob, 28, 12);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-4, -67 + bob);
        ctx.lineTo(-15, -86 + bob);
        ctx.lineTo(0, -71 + bob);
        ctx.lineTo(15, -86 + bob);
        ctx.lineTo(4, -67 + bob);
        ctx.closePath();
        ctx.fill();
      } else if (ent.enemyType === 'bomber') {
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.arc(-15, -36 + bob, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-18, -47 + bob + Math.sin(ent.animTime * 24) * 2.5, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.enemyType === 'archer') {
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(-24, -61 + bob);
        ctx.lineTo(0, -80 + bob);
        ctx.lineTo(24, -61 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (ent.enemyType === 'rogue_jonin') {
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.roundRect(1, -60 + bob, 11.5, 9.5, 3);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(5, -58 + bob, 4.5, 2.5);
      }
    }
  }

  drawEntityHUDDecorations(ctx, ent, game, screenX, renderY, scale) {
    // Elemental Aura & Superconduct Status Badge
    if (!ent.isPlayer && (ent.elementAura || ent.superconductTimer > 0)) {
      const auraIcons = { fire: '🔥', lightning: '⚡', ice: '❄️', glitch: '🌌' };
      const iconText = ent.superconductTimer > 0
        ? `💔${ent.elementAura ? auraIcons[ent.elementAura] || '' : ''}`
        : (auraIcons[ent.elementAura] || '');
      if (iconText) {
        ctx.save();
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const badgeY = renderY - (ent.isBoss ? 114 : 90) * scale;
        ctx.fillStyle = ent.superconductTimer > 0 ? 'rgba(14, 116, 144, 0.88)' : 'rgba(15, 23, 42, 0.82)';
        ctx.beginPath();
        ctx.arc(screenX, badgeY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ent.superconductTimer > 0 ? '#22d3ee' : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillText(iconText, screenX, badgeY + 1);
        ctx.restore();
      }
    }

    // Target Lock-On Reticle (Diamond + Corner Brackets)
    if (game.lockedTarget === ent || (!game.lockedTarget && game.activeTargetEnemy === ent)) {
      ctx.save();
      ctx.translate(screenX, renderY - 42);
      ctx.rotate(performance.now() * 0.004);
      const isHardLock = game.lockedTarget === ent;
      ctx.strokeStyle = isHardLock ? '#ff3355' : 'rgba(34, 229, 255, 0.8)';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = isHardLock ? 10 : 5;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-15, -15, 30, 30);
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Converging GOLDEN PARRY CIRCLES (Đàn Đao Vòng Vàng!)
    if (ent.parryWindowTimer > 0) {
      const pRatio = ent.parryWindowTimer / (ent.parryMaxDuration || 0.75);
      const innerR = 25;
      const outerR = innerR + pRatio * 50;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(screenX + ent.dir * 18, renderY - 42);

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, innerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-innerR * 1.5, 0);
      ctx.lineTo(innerR * 1.5, 0);
      ctx.moveTo(0, -innerR * 1.5);
      ctx.lineTo(0, innerR * 1.5);
      ctx.stroke();
      ctx.restore();
    }

    // Vibration Broken / Paralyzed Halo
    if (ent.brokenTimer > 0) {
      ctx.save();
      ctx.translate(screenX, renderY - 86);
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 23, 7.5, performance.now() * 0.008, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Overhead Mini Health Bar (Rounded + Gradient)
    if (!ent.isPlayer && (!ent.isBoss || game.mode === 'campaign')) {
      const barW = ent.isBoss ? 80 : 50;
      const barH = ent.isBoss ? 7 : 5;
      const bx = screenX - barW / 2;
      const by = renderY - (ent.isBoss ? 114 : 88);
      const pct = Math.max(0, Math.min(1, ent.hp / ent.maxHp));

      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.fillRect(bx - 1.5, by - 1.5, barW + 3, barH + 3);
      ctx.fillStyle = ent.isClone ? '#a855f7' : (ent.isBoss ? '#f59e0b' : '#ef4444');
      ctx.fillRect(bx, by, barW * pct, barH);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(bx, by, barW * pct, Math.max(1.5, barH * 0.35));
    }
  }

  // ==================== DETAILED MULTI-LAYERED WEAPON MODELS ====================
  drawWeapon(ctx, ent, bob, ultra = true) {
    ctx.save();
    const isSwinging = ent.state === 'attack' || ent.state === 'heavy' || ent.state === 'skill';
    const rawP = isSwinging
      ? Math.max(0, Math.min(1, 1 - (ent.stateTimer || 0) / Math.max(0.06, ent.stateMaxTimer || 0.26)))
      : 0;
    const ease = rawP < 0.18 ? -(rawP / 0.18) * 0.15 : (-0.15 + (1 - Math.pow(1 - Math.min(1, (rawP - 0.18) / 0.42), 3)) * 1.15);

    let swingAngle = -0.35;
    let thrustOff = 0;
    if (ent.state === 'heavy') {
      swingAngle = -1.65 + ease * 2.65; // Overhead cleave down
    } else if (ent.state === 'skill') {
      swingAngle = -1.2 + rawP * Math.PI * 2; // 360 spin slash
    } else if (ent.state === 'attack') {
      const step = ent.comboStep || 1;
      if (step === 1) swingAngle = -1.15 + ease * 2.15; // Forward diagonal slash
      else if (step === 2) swingAngle = 1.05 - ease * 2.1; // Reverse slash
      else if (step === 3) { swingAngle = -0.05; thrustOff = ease * 18; } // Forward thrust!
      else if (step === 4) swingAngle = 1.25 - ease * 2.6; // Rising uppercut slash
      else swingAngle = -0.8 + rawP * Math.PI * 2; // 5th-hit full spin!
    }

    const isUnarmedPlayer = (ent.isPlayer || ent.isClone) && window.Game && (!window.Game.equippedWeapon || window.Game.equippedWeapon === 'none');
    if (isUnarmedPlayer) {
      // Bare-Handed Martial Arts Dynamic Fist Punch (Jab / Cross / Hook / Uppercut / Double Palm!)
      const step = ent.state === 'heavy' ? 5 : (ent.comboStep || 1);
      const punchReach = isSwinging ? Math.max(2, ease * (step === 5 ? 24 : 20)) : 5;
      const punchY = isSwinging ? (step === 4 ? -12 * ease : (step === 3 ? -3 : 0)) : -2;
      ctx.strokeStyle = ent.outfitColor || '#1e293b';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -42 + bob);
      ctx.lineTo(10 + punchReach, -38 + bob + punchY);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(10 + punchReach, -38 + bob + punchY, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ent.primaryColor || '#38bdf8';
      ctx.lineWidth = isSwinging ? 2.8 : 1.4;
      ctx.beginPath();
      ctx.arc(10 + punchReach, -38 + bob + punchY, isSwinging ? 9.5 : 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Articulated Front Arm & Gauntlet holding weapon hilt
    ctx.strokeStyle = ent.outfitColor || '#1e293b';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -42 + bob);
    ctx.lineTo(9 + thrustOff * 0.6, -35 + bob);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(9 + thrustOff * 0.6, -35 + bob, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(9 + thrustOff, -35 + bob);
    ctx.rotate(swingAngle);

    let wpn = null;
    if ((ent.isPlayer || ent.isClone) && window.Game && window.Game.equippedWeapon && window.GAME_DATA && window.GAME_DATA.weapons) {
      wpn = window.GAME_DATA.weapons.find(w => w.id === window.Game.equippedWeapon) || null;
    }

    if (wpn && !ent.isBoss) {
      ctx.shadowColor = wpn.glowColor;
      ctx.shadowBlur = ultra ? 14 : 6;
    }

    let wStyle = ent.weaponType || 'katana';
    if (!ent.isBoss && (ent.isPlayer || ent.isClone) && wpn) {
      if (wpn.id === 'wpn_crimson_greatsword') wStyle = 'greatsword';
      else if (wpn.id === 'wpn_eclipse_halberd') wStyle = 'spirit_spear';
      else if (wpn.id === 'wpn_void_crescent') wStyle = 'twin_daggers';
      else if (wpn.id === 'wpn_celestial_jade') wStyle = 'chakram';
      else if (wpn.id === 'wpn_crimson_scythe') wStyle = 'scythe';
      else wStyle = 'katana';
    }

    if (ent.isBoss) {
      // Colossal Boss Energy Cleaver / Halberd with glowing core vein
      const bGrad = ctx.createLinearGradient(0, -7, 56, 7);
      bGrad.addColorStop(0, '#475569');
      bGrad.addColorStop(0.5, '#e2e8f0');
      bGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -3, 14, 6);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-1, -10, 5, 20);
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(4, -6);
      ctx.lineTo(52, -9);
      ctx.lineTo(62, 0);
      ctx.lineTo(50, 7);
      ctx.lineTo(4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = ent.enraged ? '#ef4444' : '#fb7185';
      ctx.fillRect(10, -2, 36, 3.5);
    } else if (wStyle === 'scythe') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-16, -2.5, 54, 5);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(32, -5.5, 5, 11);
      ctx.fillStyle = (wpn && wpn.bladeColor) || '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(35, -3);
      ctx.quadraticCurveTo(50, 12, 22, 28);
      ctx.quadraticCurveTo(36, 12, 29, 2);
      ctx.closePath();
      ctx.fill();
    } else if (wStyle === 'chakram') {
      const col = (wpn && wpn.id !== 'wpn_katana_default') ? wpn.bladeColor : '#22d3ee';
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(12, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(12, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
    } else if (wStyle === 'twin_daggers') {
      const daggerCol = (wpn && wpn.id !== 'wpn_katana_default') ? wpn.bladeColor : '#e879f9';
      ctx.fillStyle = daggerCol;
      ctx.beginPath();
      ctx.moveTo(0, -3.5);
      ctx.lineTo(30, -8);
      ctx.lineTo(24, 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -4, 16, 1.5);
      ctx.fillStyle = daggerCol;
      ctx.beginPath();
      ctx.moveTo(-4, 4);
      ctx.lineTo(-27, 13);
      ctx.lineTo(-17, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-3, -4.5, 4.5, 10);
    } else if (wStyle === 'spirit_spear') {
      const spearCol = (wpn && wpn.id !== 'wpn_katana_default') ? wpn.bladeColor : '#34d399';
      const glowCol = (wpn && wpn.id !== 'wpn_katana_default') ? wpn.glowColor : '#fde047';
      ctx.fillStyle = '#334155';
      ctx.fillRect(-18, -2.2, 52, 4.2);
      ctx.fillStyle = glowCol;
      ctx.fillRect(24, -5, 6, 10);
      ctx.fillStyle = spearCol;
      ctx.beginPath();
      ctx.moveTo(30, -7);
      ctx.lineTo(56, 0);
      ctx.lineTo(30, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(32, -1.2, 16, 2.2);
    } else if (wStyle === 'greatsword') {
      const gsBlade = (wpn && wpn.id !== 'wpn_katana_default') ? wpn.bladeColor : '#ef4444';
      const gsGlow = (wpn && wpn.id !== 'wpn_katana_default') ? wpn.glowColor : '#f97316';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -3, 14, 6);
      ctx.fillStyle = gsGlow;
      ctx.fillRect(-2, -10.5, 6, 21);
      ctx.fillStyle = gsBlade;
      ctx.beginPath();
      ctx.moveTo(4, -7.5);
      ctx.lineTo(56, -5.5);
      ctx.lineTo(68, 0);
      ctx.lineTo(56, 5.5);
      ctx.lineTo(4, 7.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(10, -1.8, 46, 3.4);
    } else {
      // Sleek Curved Anime Katana with Steel Gradient, Tsuba & Glowing Edge!
      const isTopTier = wpn && (wpn.rarity === '5★' || wpn.rarity === '6★');
      const bladeCol = (wpn && wpn.id !== 'wpn_katana_default')
        ? wpn.bladeColor
        : (ent.charId === 'ren' ? '#f43f5e' : (wpn ? wpn.bladeColor : '#e2e8f0'));
      const len = isTopTier ? 44 : 39;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -2.2, 10, 4.4);
      ctx.fillStyle = isTopTier ? wpn.glowColor : '#fbbf24';
      ctx.fillRect(-2, -7, 4, 14);
      ctx.fillStyle = bladeCol;
      ctx.beginPath();
      ctx.moveTo(2, -2.6);
      ctx.quadraticCurveTo(len * 0.6, -4.5, len, -1);
      ctx.lineTo(len - 5, 2.6);
      ctx.lineTo(2, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -2.4, len - 10, 1.4);
    }

    // Motion-Blur Swing Smear Arc right off the blade!
    if (isSwinging && ultra) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = (wpn && wpn.glowColor) || ent.primaryColor || '#38bdf8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, ent.weaponType === 'greatsword' ? 56 : 38, -0.7, 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==================== ENHANCED ADDITIVE COMBAT VFX & PROJECTILES ====================
  drawProjectile(ctx, p) {
    const renderY = p.y - p.z;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.radius * 0.6, p.radius * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(p.x, renderY);
    ctx.globalCompositeOperation = 'lighter';

    if (p.type === 'rasen_orb') {
      ctx.rotate(performance.now() * 0.02);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, p.radius * 0.95);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, '#38bdf8');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.95, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        ctx.rotate((Math.PI * 2) / 4);
        ctx.beginPath();
        ctx.arc(7, 0, p.radius * 0.52, 0, Math.PI * 1.1);
        ctx.stroke();
      }
    } else if (p.type === 'fireball' || p.type === 'fire_dragon') {
      const dir = Math.sign(p.vx || 1);
      // Blazing comet tail
      const tailGrad = ctx.createLinearGradient(0, 0, -dir * p.radius * 2.2, 0);
      tailGrad.addColorStop(0, 'rgba(249, 115, 22, 0.85)');
      tailGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(0, -p.radius * 0.55);
      ctx.lineTo(-dir * p.radius * 2.2, 0);
      ctx.lineTo(0, p.radius * 0.55);
      ctx.closePath();
      ctx.fill();

      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, p.radius * 0.92);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#fef08a');
      grad.addColorStop(0.65, '#f97316');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.92, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Razor Crescent Energy Slash Wave + White Core!
      ctx.scale(Math.sign(p.vx || 1), 1);
      const r = p.radius * 0.85;
      ctx.strokeStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-10, 0, r, -0.92, 0.92);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-8, 0, r, -0.82, 0.82);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Multi-Layered Tapered Crescent Anime Slash Ribbons
  drawSlashArcs(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const arc of window.VFX.slashArcs) {
      const progress = 1 - arc.life / arc.maxLife;
      const alpha = Math.max(0, 1 - progress);
      const startA = -1.18 + progress * 0.45;
      const endA = 1.18 + progress * 0.32;
      ctx.save();
      ctx.translate(arc.x, arc.y - arc.z);
      ctx.scale(arc.dir, 1);
      ctx.rotate(arc.tilt);

      // 1. Wide outer elemental bloom smear
      ctx.globalAlpha = alpha * 0.45;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 20 * (1 - progress * 0.55);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius, startA, endA);
      ctx.stroke();

      // 2. Vibrant colored crescent ribbon
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = arc.color;
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 10 * (1 - progress * 0.55);
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius + 2, startA + 0.08, endA - 0.06);
      ctx.stroke();

      // 3. Razor-bright white core arc
      ctx.shadowBlur = 0;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5 * (1 - progress * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius + 4, startA + 0.16, endA - 0.14);
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();
  }

  // 4-Point Anime Impact Starburst Flares
  drawHitFlares(ctx) {
    if (!window.VFX.hitFlares || window.VFX.hitFlares.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const fl of window.VFX.hitFlares) {
      const p = 1 - fl.life / fl.maxLife;
      const alpha = Math.max(0, 1 - p);
      const r = fl.radius * (0.45 + p * 0.85);
      const thin = Math.max(2, r * 0.14 * alpha);
      ctx.save();
      ctx.translate(fl.x, fl.y - fl.z);
      ctx.rotate(fl.rot + p * 0.35);
      ctx.globalAlpha = alpha;

      // Colored 4-point star
      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(thin, -thin);
      ctx.lineTo(r, 0);
      ctx.lineTo(thin, thin);
      ctx.lineTo(0, r);
      ctx.lineTo(-thin, thin);
      ctx.lineTo(-r, 0);
      ctx.lineTo(-thin, -thin);
      ctx.closePath();
      ctx.fill();

      // Pure white inner star core
      ctx.fillStyle = '#ffffff';
      const ir = r * 0.55;
      const it = thin * 0.65;
      ctx.beginPath();
      ctx.moveTo(0, -ir);
      ctx.lineTo(it, -it);
      ctx.lineTo(ir, 0);
      ctx.lineTo(it, it);
      ctx.lineTo(0, ir);
      ctx.lineTo(-it, it);
      ctx.lineTo(-ir, 0);
      ctx.lineTo(-it, -it);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Forked Multi-Branch Anime Lightning Bolts
  drawLightningBolts(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of window.VFX.lightningBolts) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = b.thickness * 1.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      b.segments.forEach((seg, idx) => {
        const sy = seg.y - seg.z;
        if (idx === 0) ctx.moveTo(seg.x, sy);
        else ctx.lineTo(seg.x, sy);
      });
      ctx.stroke();

      // Forked sub-branches
      if (b.branches && b.branches.length > 0) {
        ctx.lineWidth = Math.max(1.2, b.thickness * 0.65);
        for (const br of b.branches) {
          ctx.beginPath();
          br.forEach((pt, idx) => {
            const sy = pt.y - pt.z;
            if (idx === 0) ctx.moveTo(pt.x, sy);
            else ctx.lineTo(pt.x, sy);
          });
          ctx.stroke();
        }
      }

      // Pure white plasma core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, b.thickness * 0.45);
      ctx.beginPath();
      b.segments.forEach((seg, idx) => {
        const sy = seg.y - seg.z;
        if (idx === 0) ctx.moveTo(seg.x, sy);
        else ctx.lineTo(seg.x, sy);
      });
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Directional Velocity-Stretched Spark Streaks + Billowing Smoke Puffs
  drawParticles(ctx) {
    for (const p of window.VFX.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      const sy = p.y - p.z;
      ctx.save();
      ctx.globalAlpha = p.type === 'smoke' ? alpha * 0.48 : alpha;
      if (p.type === 'streak') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.5, p.size * 0.55 * alpha);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, sy);
        ctx.lineTo(p.x - p.vx * 2.5, sy + p.vz * 2.1);
        ctx.stroke();
      } else if (p.type === 'spark') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, sy, Math.max(1, p.size * alpha), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, sy, Math.max(2, p.size * (1.4 - alpha * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawFloatingTexts(ctx) {
    if (window.Game && window.Game.settings && !window.Game.settings.showDamageText) return;
    for (const ft of window.VFX.floatingTexts) {
      const age = 1 - ft.life / ft.maxLife;
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.45);
      // Punchy pop-in scale for Crits & Glitch hits!
      const popScale = age < 0.14 ? (1.32 - age * 2.2) : 1.0;
      const isLongCallout = ft.text.length > 12;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x, ft.y - ft.z);
      if ((ft.style === 'crit' || ft.style === 'glitch') && !isLongCallout) {
        ctx.scale(popScale, popScale);
      }

      if (ft.style === 'crit') {
        ctx.font = isLongCallout ? 'italic 900 15px "Segoe UI", sans-serif' : 'italic 900 24px "Segoe UI", sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = isLongCallout ? 3.2 : 4.2;
      } else if (ft.style === 'glitch') {
        ctx.font = isLongCallout ? 'italic 900 14px "Segoe UI", sans-serif' : 'italic 900 20px "Segoe UI", sans-serif';
        ctx.fillStyle = '#f472b6';
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = isLongCallout ? 3 : 3.8;
      } else if (ft.style === 'status') {
        ctx.font = '800 14px "Segoe UI", sans-serif';
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
      } else if (ft.style === 'heal') {
        ctx.font = isLongCallout ? '800 14px "Segoe UI", sans-serif' : '800 17px "Segoe UI", sans-serif';
        ctx.fillStyle = '#34d399';
        ctx.strokeStyle = '#064e3b';
        ctx.lineWidth = 3;
      } else {
        ctx.font = isLongCallout ? '800 14px "Segoe UI", sans-serif' : '800 17px "Segoe UI", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3;
      }

      ctx.textAlign = 'center';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  // Theme-Matched Ambient Weather (Sakura / Emerald Fireflies / Burning Embers / Astral Stardust)
  drawAmbientPetals(ctx, game) {
    const th = (game && game.bgTheme) || 'konoha';
    ctx.save();
    for (const pt of window.VFX.ambientPetals) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.angle);
      const pulse = 0.65 + 0.35 * Math.sin(pt.phase || 0);
      ctx.globalAlpha = pt.alpha * pulse;

      if (th === 'forest') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else if (th === 'valley' || th === 'crimson_citadel' || th === 'eclipse') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = th === 'eclipse' ? '#fbbf24' : '#fb7185';
        ctx.fillRect(-pt.size * 0.7, -1.2, pt.size * 1.4, 2.4);
      } else if (th === 'astral') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.lineTo(pt.size * 0.6, 0);
        ctx.lineTo(0, pt.size);
        ctx.lineTo(-pt.size * 0.6, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        // Konoha 3D fluttering sakura petal
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.55 * (0.5 + 0.5 * Math.abs(Math.cos(pt.phase || 0))), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Cinematic Post-FX: Subtle Frame Vignette, Anime Action Speedlines & Impact Screen Flash
  drawScreenPostFX(ctx, w, h, game, ultra = true) {
    ctx.save();

    // 1. Subtle Atmospheric Edge Vignette
    if (ultra) {
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(2, 6, 23, 0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Dynamic Anime Action Speedlines during Bullet Time, Ultimate, or 30+ Combo!
    const highAction = game && game.running && (
      game.bulletTimeTimer > 0 ||
      (game.player && game.player.state === 'ult') ||
      game.comboCount >= 30
    );
    if (ultra && highAction) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(cx, cy);
      const t = performance.now() * 0.012;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = game.bulletTimeTimer > 0 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(253, 224, 71, 0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + Math.sin(t + i) * 0.04;
        const innerR = maxR * (0.64 + ((i * 37) % 10) * 0.018);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
        ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Radial Impact Screen Flash (Parries / Crits / Sky Thunder)
    if (window.VFX && window.VFX.screenFlash && window.VFX.screenFlash.alpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = window.VFX.screenFlash.alpha;
      const fGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      fGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
      fGrad.addColorStop(1, window.VFX.screenFlash.color);
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore();
  }
}

window.ArenaRenderer = ArenaRenderer;

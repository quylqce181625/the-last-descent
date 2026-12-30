import * as THREE from 'three';

/**
 * 2.5D HD-2D Paper-Noir Illustrated Sprite Renderer
 * Generates crisp, ink-outlined, cel-shaded 2D character & horror anomaly sprites
 * designed to stand as layered depth cutouts inside the 3D atmospheric corridor.
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hexStr(num) {
  if (typeof num === 'string') return num;
  return '#' + (num & 0xffffff).toString(16).padStart(6, '0');
}

function shadeHex(hex, factor) {
  const clean = hexStr(hex).replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders a crisp cel-noir illustrated humanoid sprite (Front, Back, Demon, or Busted variant)
 * Resolution: 384 x 640 with bold dark ink outlines, drapery folds, expressive faces & accessories!
 */
export function create25DHumanoidTexture(archetype, anomalyType = null, options = {}) {
  const W = 384;
  const H = 640;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const variant = options.variant || 'front'; // 'front' | 'back' | 'mirror_demon' | 'busted'
  const isBack = variant === 'back';
  const isDemon = variant === 'mirror_demon' || variant === 'busted';
  const isChild = anomalyType === 'shadow_puppet' && !isDemon;
  const isTall = anomalyType === 'tall_man' || anomalyType === 'manager_b1';
  const isInverted = anomalyType === 'inverted';
  const isElongated = anomalyType === 'elongated';
  const isStrobe = anomalyType === 'strobe_stalker';
  const isPhantom = anomalyType === 'thermal_phantom';

  let coat = hexStr(archetype.coatColor);
  let pants = hexStr(archetype.pantsColor);
  let accent = hexStr(archetype.accentColor);
  let skin = hexStr(archetype.skinTone);
  let hair = hexStr(archetype.hairColor);

  if (isStrobe) {
    coat = '#14121a';
    pants = '#0b0a0f';
    skin = '#3d3946';
  } else if (anomalyType === 'manager_b1') {
    coat = '#0e1016';
    pants = '#090a0e';
    accent = '#d8a02e';
    skin = '#c5bfb5';
  } else if (isPhantom) {
    coat = '#2a1e1b';
    pants = '#1c1412';
    skin = '#4a3228';
  } else if (isDemon) {
    skin = '#a8a69e';
  }

  const ink = '#090a0e';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Scale down cleanly for Shadow Puppet child silhouette
  ctx.save();
  if (isChild) {
    ctx.translate(W * 0.5, H);
    ctx.scale(0.68, 0.64);
    ctx.translate(-W * 0.5, -H);
  }

  const cx = W / 2;
  const headY = isElongated && !isBack ? 78 : isTall ? 104 : 138;
  const shoulderY = isTall ? 196 : 224;
  const waistY = 388;
  const footY = 616;

  // 1) LEGS & SHOES (Crisp noir cel-shading + bold ink outline)
  const legW = isTall ? 34 : 42;
  const drawLeg = (lx) => {
    // Pants
    ctx.fillStyle = pants;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, lx - legW / 2, waistY - 12, legW, footY - waistY - 14, 12);
    ctx.fill();
    // Cel-shade highlight & inner shadow
    ctx.fillStyle = shadeHex(pants, 0.68);
    ctx.fillRect(lx, waistY, legW / 2 - 4, footY - waistY - 28);
    ctx.stroke();

    // Knee fold line
    ctx.strokeStyle = shadeHex(pants, 0.45);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lx - legW * 0.3, 495);
    ctx.lineTo(lx + legW * 0.25, 502);
    ctx.stroke();

    // Shoe
    ctx.fillStyle = '#14151a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, lx - legW * 0.62, footY - 34, legW * 1.24, 30, 10);
    ctx.fill();
    ctx.stroke();
    // Shoe rim highlight
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(lx - legW * 0.42, footY - 27, legW * 0.68, 5);
  };
  drawLeg(cx - 34);
  drawLeg(cx + 34);

  // 2) BACKPACK (if student / courier, drawn behind torso on front view, ON TOP on back view!)
  const drawBackpack = () => {
    ctx.fillStyle = accent;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, cx - 64, shoulderY + 12, 128, 148, 22);
    ctx.fill();
    ctx.fillStyle = shadeHex(accent, 0.72);
    drawRoundedRect(ctx, cx - 50, shoulderY + 86, 100, 56, 12);
    ctx.fill();
    ctx.stroke();
    // Backpack straps & zipper highlight
    ctx.strokeStyle = shadeHex(accent, 1.35);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 42, shoulderY + 94);
    ctx.lineTo(cx + 42, shoulderY + 94);
    ctx.stroke();
  };
  if (archetype.accessory === 'backpack' && !isBack) {
    drawBackpack();
  }

  // 3) ARMS (Busted raised claws / Holding ID card / Elongated drooping arms / Normal coat sleeves)
  const armDrop = isElongated ? 128 : 0;
  const drawArm = (side) => {
    const sx = cx + side * 74;
    const isHoldingCard = !isBack && !isDemon && options.holdingIdCard && side === -1;
    const isRaisedClaw = variant === 'busted';

    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;

    if (isRaisedClaw) {
      // Lunging claw arms reaching outward!
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(sx, shoulderY + 10);
      ctx.lineTo(sx + side * 78, shoulderY - 56);
      ctx.lineTo(sx + side * 96, shoulderY - 26);
      ctx.lineTo(sx + side * 12, shoulderY + 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clawed pale hand
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(sx + side * 88, shoulderY - 46, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let f = -1; f <= 1; f++) {
        ctx.beginPath();
        ctx.moveTo(sx + side * 94, shoulderY - 52 + f * 9);
        ctx.lineTo(sx + side * 116, shoulderY - 72 + f * 12);
        ctx.stroke();
      }
    } else if (isHoldingCard) {
      // Left arm bent upward holding up Resident ID Card clearly!
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(sx, shoulderY + 6);
      ctx.lineTo(sx - 44, shoulderY + 76);
      ctx.lineTo(sx - 66, shoulderY + 12);
      ctx.lineTo(sx - 34, shoulderY + 4);
      ctx.lineTo(sx - 24, shoulderY + 42);
      ctx.lineTo(sx + 8, shoulderY + 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hand & crisp White ID Card with photo silhouette
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(sx - 52, shoulderY + 8, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#eef4f7';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, sx - 82, shoulderY - 36, 54, 38, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3ad1c9';
      ctx.fillRect(sx - 76, shoulderY - 30, 14, 18);
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx - 58, shoulderY - 28, 22, 4);
      ctx.fillRect(sx - 58, shoulderY - 20, 18, 4);
      ctx.fillRect(sx - 58, shoulderY - 12, 20, 4);
    } else {
      // Standard sleek coat sleeve (or elongated drooping limbs!)
      const ex = sx + side * 24;
      const ey = waistY + 26 + armDrop;
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(sx - side * 8, shoulderY + 4);
      ctx.lineTo(sx + side * 22, shoulderY + 16);
      ctx.lineTo(ex + side * 14, ey);
      ctx.lineTo(ex - side * 16, ey + 4);
      ctx.closePath();
      ctx.fill();
      // Cel shade outer edge
      ctx.fillStyle = shadeHex(coat, 0.72);
      ctx.beginPath();
      ctx.moveTo(sx + side * 6, shoulderY + 10);
      ctx.lineTo(sx + side * 22, shoulderY + 16);
      ctx.lineTo(ex + side * 14, ey);
      ctx.lineTo(ex, ey + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hand
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(ex, ey + 14, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Briefcase accessory on right hand!
      if (side === 1 && archetype.accessory === 'briefcase' && !isBack) {
        ctx.fillStyle = '#3a261a';
        drawRoundedRect(ctx, ex - 22, ey + 26, 56, 46, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(ex + 2, ey + 38, 10, 6);
      }
      // Teddy bear for Shadow Puppet child!
      if (isChild && side === 1 && !isBack) {
        ctx.fillStyle = '#7c5032';
        ctx.beginPath();
        ctx.arc(ex - 26, ey - 28, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex - 26, ey - 54, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  };
  drawArm(-1);
  drawArm(1);

  // 4) TORSO & COAT (Stylized cel-shaded jacket with lapels, belt, folds & dramatic rim light!)
  ctx.fillStyle = coat;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(cx - 78, shoulderY + 8);
  ctx.quadraticCurveTo(cx, shoulderY - 16, cx + 78, shoulderY + 8);
  ctx.lineTo(cx + 68, waistY + 42);
  ctx.quadraticCurveTo(cx, waistY + 54, cx - 68, waistY + 42);
  ctx.closePath();
  ctx.fill();

  // Cel-shading right shadow plane + crisp left rim highlight
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shadeHex(coat, 0.72);
  ctx.fillRect(cx + 10, shoulderY - 20, 90, 260);
  ctx.fillStyle = shadeHex(coat, 1.24);
  ctx.fillRect(cx - 82, shoulderY - 10, 18, 240);
  ctx.restore();
  ctx.stroke();

  // Front coat lapels / shirt / tie / nurse stethoscope / guard badge (flipped if inverted!)
  const showFrontCoat = (!isBack && !isInverted) || (isBack && isInverted);
  if (showFrontCoat) {
    // Inner collar V-neck & tie/accent
    ctx.fillStyle = '#dce4e8';
    ctx.beginPath();
    ctx.moveTo(cx - 24, shoulderY - 4);
    ctx.lineTo(cx + 24, shoulderY - 4);
    ctx.lineTo(cx, shoulderY + 58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(cx - 8, shoulderY + 8);
    ctx.lineTo(cx + 8, shoulderY + 8);
    ctx.lineTo(cx + 11, shoulderY + 76);
    ctx.lineTo(cx, shoulderY + 90);
    ctx.lineTo(cx - 11, shoulderY + 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Coat lapels & buttons
    ctx.strokeStyle = shadeHex(coat, 0.45);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, shoulderY + 58);
    ctx.lineTo(cx, waistY + 42);
    ctx.stroke();

    // Belt
    ctx.fillStyle = '#15171c';
    ctx.fillRect(cx - 64, waistY - 8, 128, 18);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 64, waistY - 8, 128, 18);
    ctx.fillStyle = '#caa248';
    ctx.fillRect(cx - 12, waistY - 5, 24, 12);

    // Nurse stethoscope
    if (archetype.id === 'nurse') {
      ctx.strokeStyle = '#141a20';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, shoulderY + 34, 34, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#b9d4db';
      ctx.beginPath();
      ctx.arc(cx + 28, shoulderY + 74, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Security Guard badge OR VIP gold lapel pin
    if (archetype.id === 'guard' || options.vip) {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx - 34, shoulderY + 44, options.vip ? 11 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Injured Survivor smudge (realistic red-herring wound on real human!)
    if (options.injured) {
      ctx.fillStyle = 'rgba(138, 14, 24, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx + 26, shoulderY + 62, 24, 32, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Back seam of coat
    ctx.strokeStyle = shadeHex(coat, 0.48);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, shoulderY + 8);
    ctx.lineTo(cx, waistY + 40);
    ctx.stroke();
    if (archetype.accessory === 'backpack' && isBack) {
      drawBackpack();
    }
  }

  // ENT-18 SPORE CARRIER: Pulsating emerald spore pods on shoulders & chest!
  if (anomalyType === 'spore_carrier') {
    const pods = [
      [cx - 64, shoulderY + 6, 20],
      [cx + 62, shoulderY + 14, 18],
      [cx - 34, shoulderY + 52, 14],
      [cx + 42, shoulderY - 2, 16]
    ];
    pods.forEach(([px, py, pr]) => {
      ctx.fillStyle = '#256b42';
      ctx.strokeStyle = '#091a10';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#52ffa8';
      ctx.beginPath();
      ctx.arc(px - pr * 0.25, py - pr * 0.25, pr * 0.32, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ENT-19 THERMAL PHANTOM: Glowing magma crack core inside translucent chest!
  if (isPhantom) {
    const g = ctx.createRadialGradient(cx, shoulderY + 68, 6, cx, shoulderY + 68, 56);
    g.addColorStop(0, 'rgba(255, 190, 90, 0.92)');
    g.addColorStop(0.5, 'rgba(255, 68, 28, 0.65)');
    g.addColorStop(1, 'rgba(255, 40, 10, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, shoulderY + 68, 56, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5) NECK & HEAD (Elongated snaps upward with long crooked neck!)
  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  const neckTop = headY + 42;
  const neckBot = shoulderY + 4;
  drawRoundedRect(ctx, cx - 18, neckTop, 36, Math.max(24, neckBot - neckTop), 10);
  ctx.fill();
  ctx.stroke();

  // Head silhouette (curved oval cranium + ears)
  ctx.save();
  ctx.translate(cx, headY);
  if (isElongated && !isBack) ctx.rotate(0.24);
  if (isDemon) ctx.rotate(-0.08);

  // Ears
  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  [-48, 48].forEach((ex) => {
    ctx.beginPath();
    ctx.ellipse(ex, 6, 11, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Main Head
  ctx.fillStyle = skin;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cel-shade side shadow on head
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shadeHex(skin, 0.8);
  ctx.fillRect(10, -64, 52, 130);
  ctx.restore();
  ctx.stroke();

  // Determine whether we draw a FACE or BACK OF HEAD!
  const drawBackOfHead = isBack && !isInverted;

  if (drawBackOfHead) {
    // Full back hair coverage
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(0, -4, 50, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // ENT-17 THE BACK-FACE: HORRIFYING SECOND GRINNING MAW ON BACK OF HEAD (ONLY SEEN IN REAR CCTV!)
    if (anomalyType === 'back_face') {
      ctx.fillStyle = '#bfb6ac';
      ctx.beginPath();
      ctx.ellipse(0, 6, 36, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing pale wide eyes
      ctx.fillStyle = '#090406';
      ctx.beginPath();
      ctx.ellipse(-15, -8, 10, 8, -0.2, 0, Math.PI * 2);
      ctx.ellipse(15, -8, 10, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8ffbe';
      ctx.beginPath();
      ctx.arc(-15, -8, 3.8, 0, Math.PI * 2);
      ctx.arc(15, -8, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Jagged gaping vertical maw
      ctx.fillStyle = '#120204';
      ctx.beginPath();
      ctx.ellipse(0, 22, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2eee2';
      for (let tx = -16; tx <= 16; tx += 8) {
        ctx.beginPath();
        ctx.moveTo(tx - 3, 10); ctx.lineTo(tx + 3, 10); ctx.lineTo(tx, 20); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx - 3, 34); ctx.lineTo(tx + 3, 34); ctx.lineTo(tx, 24); ctx.fill();
      }
    }
  } else {
    // FRONT FACE ILLUSTRATIONS!
    if (isDemon) {
      // Pale corpse skin + sunken black eye sockets + glowing crimson eyes + ear-to-ear jagged grin!
      ctx.fillStyle = '#080305';
      ctx.beginPath();
      ctx.ellipse(-19, -4, 13, 17, -0.1, 0, Math.PI * 2);
      ctx.ellipse(19, -4, 13, 17, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff1e2e';
      ctx.shadowColor = '#ff0018';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(-19, -3, 4.5, 0, Math.PI * 2);
      ctx.arc(19, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ear-to-ear jagged grin
      ctx.fillStyle = '#120204';
      ctx.beginPath();
      ctx.moveTo(-36, 18);
      ctx.quadraticCurveTo(0, 54, 36, 18);
      ctx.quadraticCurveTo(0, 28, -36, 18);
      ctx.fill();
      ctx.fillStyle = '#e5e0cf';
      for (let tx = -26; tx <= 26; tx += 9) {
        ctx.beginPath();
        ctx.moveTo(tx - 3.5, 22); ctx.lineTo(tx + 3.5, 22); ctx.lineTo(tx, 34); ctx.fill();
      }
    } else if (anomalyType === 'faceless') {
      // Uncanny completely smooth blank face with eerie shadow dimples
      const g1 = ctx.createRadialGradient(-18, -4, 2, -18, -4, 14);
      g1.addColorStop(0, 'rgba(20,14,12,0.38)');
      g1.addColorStop(1, 'rgba(20,14,12,0)');
      ctx.fillStyle = g1;
      ctx.beginPath(); ctx.arc(-18, -4, 14, 0, Math.PI * 2); ctx.fill();
      const g2 = ctx.createRadialGradient(18, -4, 2, 18, -4, 14);
      g2.addColorStop(0, 'rgba(20,14,12,0.38)');
      g2.addColorStop(1, 'rgba(20,14,12,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(18, -4, 14, 0, Math.PI * 2); ctx.fill();
    } else if (anomalyType === 'elongated' || anomalyType === 'tall_man' || anomalyType === 'inverted' || anomalyType === 'peeker') {
      // Hollow stretched pale face with staring dark sockets & gaping mouth
      ctx.fillStyle = '#090608';
      ctx.beginPath();
      ctx.ellipse(-18, -6, 10, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(18, -6, 10, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2f2ee';
      ctx.beginPath();
      ctx.arc(-18, -5, 2.5, 0, Math.PI * 2);
      ctx.arc(18, -5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d0406';
      ctx.beginPath();
      ctx.ellipse(0, 26, 14, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isStrobe || anomalyType === 'sound_hunter') {
      // Glitch-sliced shadowed predator face
      for (let gy = -40; gy < 40; gy += 9) {
        ctx.fillStyle = gy % 18 === 0 ? 'rgba(0,0,0,0.55)' : 'rgba(200,190,255,0.18)';
        ctx.fillRect(-42, gy, 84, 4);
      }
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.ellipse(-18, -4, 10, 4, 0.2, 0, Math.PI * 2);
      ctx.ellipse(18, -4, 10, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (anomalyType === 'manager_b1' || isPhantom) {
      // Glowing amber/molten eyes
      const eyeCol = isPhantom ? '#ff551e' : '#ffb732';
      ctx.fillStyle = eyeCol;
      ctx.shadowColor = eyeCol;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(-17, -4, 6, 0, Math.PI * 2);
      ctx.arc(17, -4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1b1414';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, 22);
      ctx.quadraticCurveTo(0, 32, 16, 22);
      ctx.stroke();
    } else {
      // EXPRESSIVE 2.5D ILLUSTRATED HUMAN FACE!
      // Worried eyebrows
      ctx.strokeStyle = '#1d1512';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-29, -18); ctx.lineTo(-9, -22);
      ctx.moveTo(29, -18); ctx.lineTo(9, -22);
      ctx.stroke();

      // Eyes (whites, iris, pupil, specular glint)
      [-18, 18].forEach((ex) => {
        ctx.fillStyle = '#f3f1ec';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(ex, -4, 10.5, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = archetype.faceSeed % 2 === 0 ? '#2b1f18' : '#1e2c3a';
        ctx.beginPath();
        ctx.arc(ex, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(ex, -4, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 1.5, -5.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Glasses for specific archetypes (seed 2 or 5)
      if (archetype.faceSeed === 2 || archetype.faceSeed === 5) {
        ctx.strokeStyle = '#161920';
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -32, -13, 27, 18, 4); ctx.stroke();
        drawRoundedRect(ctx, 5, -13, 27, 18, 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(5, -4); ctx.stroke();
      }

      // Nose & tense human mouth
      ctx.strokeStyle = shadeHex(skin, 0.58);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(-3, 12); ctx.lineTo(3, 13);
      ctx.stroke();

      ctx.strokeStyle = '#5c3129';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-12, 26);
      ctx.quadraticCurveTo(0, 22, 12, 26);
      ctx.stroke();

      // Forehead bandage if Injured real human!
      if (options.injured) {
        ctx.fillStyle = '#eae5dc';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.save();
        ctx.rotate(-0.14);
        ctx.fillRect(-44, -36, 88, 15);
        ctx.strokeRect(-44, -36, 88, 15);
        ctx.fillStyle = '#991b1b';
        ctx.beginPath(); ctx.arc(14, -29, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // Hair & Hats (Crisp comic-noir silhouettes!)
    ctx.fillStyle = hair;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.ellipse(0, -34, 51, 30, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(48, -14);
    ctx.quadraticCurveTo(0, -34, -48, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Headgear accessories (visible front & back!)
  if (archetype.accessory === 'hardhat') {
    ctx.fillStyle = accent;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, -28, 52, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, -60, -34, 120, 14, 6);
    ctx.fill();
    ctx.stroke();
  } else if (archetype.accessory === 'cap') {
    ctx.fillStyle = coat;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, -50, -56, 100, 26, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#11141c';
    drawRoundedRect(ctx, -46, -34, 92, 11, 5);
    ctx.fill();
    ctx.stroke();
  } else if (archetype.accessory === 'nurse_cap') {
    ctx.fillStyle = '#eef5f7';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    drawRoundedRect(ctx, -36, -72, 72, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d62828';
    ctx.fillRect(-4, -67, 8, 16);
    ctx.fillRect(-8, -63, 16, 8);
  }

  ctx.restore(); // head transform
  ctx.restore(); // child transform

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates glowing purple UV parasite veins / emerald spore overlay sprite
 */
export function create25DUVOverlayTexture(isSpore = false) {
  const canvas = makeCanvas(384, 640);
  const ctx = canvas.getContext('2d');
  const col = isSpore ? '#38ff8c' : '#d54dff';
  const glow = isSpore ? '#12ff66' : '#a818ff';

  ctx.strokeStyle = col;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 20;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';

  if (isSpore) {
    const spots = [[128, 228, 26], [254, 236, 24], [156, 276, 18], [234, 222, 20], [192, 290, 22]];
    spots.forEach(([x, y, r]) => {
      ctx.fillStyle = '#52ffa8';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Writhing bioluminescent UV parasite tendrils across face, neck & torso!
    const paths = [
      [[192, 110], [170, 155], [198, 210], [158, 280], [185, 360]],
      [[205, 130], [232, 188], [212, 250], [244, 325]],
      [[162, 220], [130, 275], [142, 345]],
      [[180, 145], [214, 156], [190, 185]]
    ];
    paths.forEach((pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the towering Shadow Puppeteer sprite (ONLY visible in 3D Mirror & UV!)
 */
export function create25DPuppeteerTexture() {
  const canvas = makeCanvas(384, 640);
  const ctx = canvas.getContext('2d');
  const cx = 192;

  // Towering pitch-dark jagged shadow phantom looming over the child
  ctx.fillStyle = '#09050d';
  ctx.strokeStyle = '#62148a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 28);
  ctx.quadraticCurveTo(cx + 92, 54, cx + 118, 210);
  ctx.lineTo(cx + 150, 310);
  ctx.lineTo(cx + 76, 480);
  ctx.lineTo(cx - 76, 480);
  ctx.lineTo(cx - 150, 310);
  ctx.lineTo(cx - 118, 210);
  ctx.quadraticCurveTo(cx - 92, 54, cx, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing crimson-violet predator eyes
  ctx.fillStyle = '#ff2255';
  ctx.shadowColor = '#ff0044';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(cx - 30, 118, 12, 8, 0.25, 0, Math.PI * 2);
  ctx.ellipse(cx + 30, 118, 12, 8, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Glowing violet puppet strings extending downward toward the child!
  ctx.strokeStyle = 'rgba(218, 92, 255, 0.78)';
  ctx.lineWidth = 3;
  [[-96, 260, -42, 460], [-52, 240, -18, 430], [52, 240, 18, 430], [96, 260, 42, 460]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(cx + x1, y1); ctx.lineTo(cx + x2, y2); ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the terrifying 2.5D 4-armed, 4-eyed Pursuer Shadow Stalker sprite!
 */
export function create25DStalkerTexture() {
  const canvas = makeCanvas(448, 560);
  const ctx = canvas.getContext('2d');
  const cx = 224;

  // Hunched gaunt ink-black hunter silhouette
  ctx.fillStyle = '#0a090f';
  ctx.strokeStyle = '#2d2438';
  ctx.lineWidth = 5;

  // 4 Spindly claw-arms splaying outward!
  const arms = [
    [[cx - 48, 168], [cx - 150, 110], [cx - 200, 188]],
    [[cx + 48, 168], [cx + 150, 110], [cx + 200, 188]],
    [[cx - 56, 232], [cx - 165, 226], [cx - 210, 316]],
    [[cx + 56, 232], [cx + 165, 226], [cx + 210, 316]]
  ];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  arms.forEach((pts) => {
    ctx.strokeStyle = '#09080e';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.stroke();
    // Long sharp finger claws
    ctx.lineWidth = 5;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(pts[2][0], pts[2][1]);
      ctx.lineTo(pts[2][0] + (pts[2][0] < cx ? -18 : 18), pts[2][1] + 24 + f * 10);
      ctx.stroke();
    }
  });

  // Runner legs
  ctx.strokeStyle = '#09080e';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(cx - 34, 320); ctx.lineTo(cx - 64, 520);
  ctx.moveTo(cx + 34, 320); ctx.lineTo(cx + 64, 520);
  ctx.stroke();

  // Hunched torso & head
  ctx.fillStyle = '#0d0c14';
  ctx.strokeStyle = '#2d2538';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(cx, 240, 74, 108, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, 134, 52, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4 Glowing Amber Predator Eyes!
  ctx.fillStyle = '#ffef99';
  ctx.shadowColor = '#ffaa22';
  ctx.shadowBlur = 18;
  [[-24, 122], [24, 122], [-14, 142], [14, 142]].forEach(([ex, ey]) => {
    ctx.beginPath();
    ctx.arc(cx + ex, ey, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the terrifying 2.5D upside-down Ceiling Crawler sprite!
 */
export function create25DCrawlerTexture() {
  const canvas = makeCanvas(448, 360);
  const ctx = canvas.getContext('2d');
  const cx = 224;

  // 4 Spider-like bent pale human limbs clinging upward to ceiling!
  ctx.strokeStyle = '#27232b';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  [
    [[cx - 50, 120], [cx - 135, 36], [cx - 190, 14]],
    [[cx + 50, 120], [cx + 135, 36], [cx + 190, 14]],
    [[cx - 65, 165], [cx - 155, 92], [cx - 210, 46]],
    [[cx + 65, 165], [cx + 155, 92], [cx + 210, 46]]
  ].forEach((pts) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.stroke();
  });

  // Twisted torso & hanging upside-down head staring straight at player!
  ctx.fillStyle = '#2c2730';
  ctx.strokeStyle = '#09080c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(cx, 132, 74, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Upside-down pale head hanging below torso
  ctx.fillStyle = '#b4aea6';
  ctx.beginPath();
  ctx.ellipse(cx, 224, 46, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Upside-down mouth (on top) & wide hollow staring eyes (below)!
  ctx.fillStyle = '#0b0507';
  ctx.beginPath();
  ctx.ellipse(cx, 198, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx - 18, 238, 11, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 18, 238, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 18, 238, 3.5, 0, Math.PI * 2);
  ctx.arc(cx + 18, 238, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

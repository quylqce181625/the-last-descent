import * as THREE from 'three';

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function createBrushedSteelTexture(tint = '#383d42', withHazardStripe = false) {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed metal streaks
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 30 + Math.random() * 140;
    const alpha = 0.02 + Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
    ctx.fillRect(x, y, len, 1 + Math.random() * 1.5);
  }

  // Vertical grime & wear stains
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 512;
    const grad = ctx.createLinearGradient(x, 0, x, 512);
    grad.addColorStop(0, 'rgba(12,10,8,0.22)');
    grad.addColorStop(0.4, 'rgba(18,16,14,0.03)');
    grad.addColorStop(1, 'rgba(8,6,5,0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 10 + Math.random() * 28, 512);
  }

  // Scratches
  ctx.strokeStyle = 'rgba(200,210,220,0.09)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (Math.random() - 0.5) * 60, sy + (Math.random() - 0.5) * 40);
    ctx.stroke();
  }

  // Panel seam border
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 506);

  if (withHazardStripe) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 448, 512, 64);
    ctx.clip();
    ctx.fillStyle = '#252119';
    ctx.fillRect(0, 448, 512, 64);
    ctx.fillStyle = '#8b6820';
    for (let x = -64; x < 580; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x + 24, 512);
      ctx.lineTo(x + 56, 448);
      ctx.lineTo(x + 32, 448);
      ctx.closePath();
      ctx.fill();
    }
    // Dirt over hazard stripe
    ctx.fillStyle = 'rgba(10,8,6,0.45)';
    ctx.fillRect(0, 448, 512, 64);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createHallwayFloorTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  const tileSize = 64;
  for (let y = 0; y < 512; y += tileSize) {
    for (let x = 0; x < 512; x += tileSize) {
      const alt = ((x / tileSize) + (y / tileSize)) % 2 === 0;
      const base = alt ? 44 : 33;
      const jitter = Math.floor((Math.random() - 0.5) * 8);
      ctx.fillStyle = `rgb(${base + jitter}, ${base + jitter - 2}, ${base + jitter - 5})`;
      ctx.fillRect(x, y, tileSize, tileSize);

      // Grout lines
      ctx.strokeStyle = 'rgba(8,8,10,0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, tileSize - 2, tileSize - 2);
    }
  }

  // Dirty smudges, scuff marks, water stains
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 12 + Math.random() * 55;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, 'rgba(10,9,7,0.34)');
    grad.addColorStop(1, 'rgba(10,9,7,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 9);
  return tex;
}

export function createHallwayWallTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  // Upper dirty institutional plaster
  ctx.fillStyle = '#3a3b36';
  ctx.fillRect(0, 0, 512, 320);

  // Wainscoting divider rail
  ctx.fillStyle = '#1e1f1c';
  ctx.fillRect(0, 316, 512, 16);

  // Lower dark paint
  ctx.fillStyle = '#242725';
  ctx.fillRect(0, 332, 512, 152);

  // Baseboard
  ctx.fillStyle = '#151615';
  ctx.fillRect(0, 484, 512, 28);

  // Subtle vertical stripes & grime
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, 0, 14, 316);
  }

  // Water damage streaks from top
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * 512;
    const h = 60 + Math.random() * 260;
    const grad = ctx.createLinearGradient(x, 0, x, h);
    grad.addColorStop(0, 'rgba(12,14,10,0.42)');
    grad.addColorStop(1, 'rgba(12,14,10,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 8 + Math.random() * 18, h);
  }

  // Noise grit
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const a = Math.random() * 0.08;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,235,${a})` : `rgba(0,0,0,${a * 1.6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(5, 1);
  return tex;
}

export function createCeilingTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#262724';
  ctx.fillRect(0, 0, 512, 512);

  // Acoustic ceiling grid
  ctx.strokeStyle = '#141513';
  ctx.lineWidth = 6;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Ceiling mold/water stains
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 20 + Math.random() * 70;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, 'rgba(15,12,8,0.45)');
    grad.addColorStop(1, 'rgba(15,12,8,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 7);
  return tex;
}

export function createApartmentDoorTexture(roomNum = '402') {
  const canvas = createCanvas(256, 512);
  const ctx = canvas.getContext('2d');

  // Heavy dark wood/metal apartment door
  ctx.fillStyle = '#271e19';
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#120d0a';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 22, 220, 200);
  ctx.strokeRect(18, 250, 220, 236);

  // Peephole
  ctx.fillStyle = '#706855';
  ctx.beginPath();
  ctx.arc(128, 165, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090909';
  ctx.beginPath();
  ctx.arc(128, 165, 4, 0, Math.PI * 2);
  ctx.fill();

  // Room number plaque
  ctx.fillStyle = '#7b6a44';
  ctx.fillRect(92, 85, 72, 34);
  ctx.fillStyle = '#111';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(roomNum, 128, 103);

  // Handle
  ctx.fillStyle = '#8b8372';
  ctx.fillRect(198, 260, 22, 12);
  ctx.beginPath();
  ctx.arc(216, 266, 9, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorDisplayTexture() {
  const canvas = createCanvas(256, 96);
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  function update(floorText, direction = 'down', alertColor = '#ff3824') {
    ctx.fillStyle = '#070909';
    ctx.fillRect(0, 0, 256, 96);

    // Subtle LED dot matrix background
    ctx.fillStyle = 'rgba(255,40,20,0.06)';
    for (let y = 8; y < 88; y += 8) {
      for (let x = 8; x < 248; x += 8) {
        ctx.fillRect(x, y, 4, 4);
      }
    }

    ctx.strokeStyle = '#252a2c';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 90);

    // Arrow indicator
    ctx.fillStyle = alertColor;
    ctx.shadowColor = alertColor;
    ctx.shadowBlur = 14;
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const arrow = direction === 'down' ? '▼' : direction === 'stop' ? '■' : '▲';
    ctx.fillText(arrow, 52, 50);
    ctx.font = 'bold 54px monospace';
    ctx.fillText(String(floorText), 156, 52);
    ctx.shadowBlur = 0;

    tex.needsUpdate = true;
  }

  update('50', 'stop');
  return { texture: tex, update };
}

export function createExitSignTexture() {
  const canvas = createCanvas(256, 96);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#081b11';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#1b5e3b';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);

  ctx.fillStyle = '#38ff8c';
  ctx.shadowColor = '#22ff77';
  ctx.shadowBlur = 18;
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', 128, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlacardTexture() {
  const canvas = createCanvas(256, 180);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1a1e21';
  ctx.fillRect(0, 0, 256, 180);
  ctx.strokeStyle = '#6d757a';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 168);

  ctx.fillStyle = '#c43b2b';
  ctx.fillRect(14, 14, 228, 30);
  ctx.fillStyle = '#f2ede2';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EMERGENCY LIFT #04', 128, 34);

  ctx.fillStyle = '#cfd6d9';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('MAX LOAD: 6 / 450 KG', 128, 72);
  ctx.fillStyle = '#9aa3a8';
  ctx.font = '13px monospace';
  ctx.fillText('VERIFY ALL PASSENGERS', 128, 102);
  ctx.fillText('CHECK MIRROR & UV BEAM', 128, 124);
  ctx.fillStyle = '#d98a2b';
  ctx.fillText('DO NOT LET THEM IN', 128, 154);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFaceTexture(style = 'human', skinTone = '#d4b29a', seed = 0) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  // Base skin
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle shading around edges
  const rad = ctx.createRadialGradient(128, 120, 40, 128, 128, 145);
  rad.addColorStop(0, 'rgba(255,255,255,0.06)');
  rad.addColorStop(1, 'rgba(20,12,10,0.42)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);

  if (style === 'faceless') {
    // Uncanny completely smooth blank face with subtle indentation shadows
    const ind1 = ctx.createRadialGradient(92, 114, 2, 92, 114, 22);
    ind1.addColorStop(0, 'rgba(30,22,20,0.32)');
    ind1.addColorStop(1, 'rgba(30,22,20,0)');
    ctx.fillStyle = ind1;
    ctx.fillRect(60, 85, 64, 60);

    const ind2 = ctx.createRadialGradient(164, 114, 2, 164, 114, 22);
    ind2.addColorStop(0, 'rgba(30,22,20,0.32)');
    ind2.addColorStop(1, 'rgba(30,22,20,0)');
    ctx.fillStyle = ind2;
    ctx.fillRect(132, 85, 64, 60);
  } else if (style === 'mirror_demon') {
    // Pale corpse skin + sunken black eye sockets + glowing crimson pupils + jagged huge grin
    ctx.fillStyle = '#a8a8a2';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#060304';
    ctx.beginPath();
    ctx.ellipse(90, 108, 22, 28, -0.1, 0, Math.PI * 2);
    ctx.ellipse(166, 108, 22, 28, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Glowing red pinpoint eyes
    ctx.fillStyle = '#ff1a24';
    ctx.shadowColor = '#ff0011';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(90, 110, 6, 0, Math.PI * 2);
    ctx.arc(166, 110, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Wide uncanny ear-to-ear grin
    ctx.fillStyle = '#120305';
    ctx.beginPath();
    ctx.moveTo(46, 162);
    ctx.quadraticCurveTo(128, 232, 210, 162);
    ctx.quadraticCurveTo(128, 185, 46, 162);
    ctx.fill();

    // Jagged teeth
    ctx.fillStyle = '#d8d4c5';
    for (let x = 62; x <= 194; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x - 5, 174);
      ctx.lineTo(x + 5, 174);
      ctx.lineTo(x, 194);
      ctx.closePath();
      ctx.fill();
    }
  } else if (style === 'hollow' || style === 'elongated') {
    // Pale grey-ish face with stretched hollow dark sockets and trembling agape mouth
    ctx.fillStyle = '#bdb8ad';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#090708';
    ctx.beginPath();
    ctx.ellipse(90, 106, 17, 25, 0, 0, Math.PI * 2);
    ctx.ellipse(166, 106, 17, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(90, 108, 2.5, 0, Math.PI * 2);
    ctx.arc(166, 108, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0c0506';
    ctx.beginPath();
    ctx.ellipse(128, 184, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'strobe') {
    // Glitched shadowed face with distorted static streaks
    ctx.fillStyle = '#333038';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.6)' : 'rgba(220,210,255,0.18)';
      ctx.fillRect(0, Math.random() * 256, 256, 2 + Math.random() * 8);
    }
    ctx.fillStyle = '#e7ecff';
    ctx.beginPath();
    ctx.ellipse(88, 112, 16, 7, 0.2, 0, Math.PI * 2);
    ctx.ellipse(168, 112, 16, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'stalker') {
    // Pitch black hunter face with 4 glowing pale eyes
    ctx.fillStyle = '#0a090c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ffef99';
    ctx.shadowColor = '#ffaa22';
    ctx.shadowBlur = 14;
    const pts = [[86, 100], [170, 100], [102, 126], [154, 126]];
    for (const [ex, ey] of pts) {
      ctx.beginPath();
      ctx.arc(ex, ey, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  } else {
    // Expressive 3D Human Face (supports 'human' calm/tense AND 'panicked' terrified expressions!)
    const isPanicked = style === 'panicked';

    // Subtle cheekbone & jawline contour shading for richer 3D facial depth
    ctx.fillStyle = 'rgba(35, 20, 15, 0.14)';
    ctx.beginPath();
    ctx.ellipse(62, 162, 24, 34, 0.25, 0, Math.PI * 2);
    ctx.ellipse(194, 162, 24, 34, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows (raised steeply & furrowed when panicked!)
    ctx.strokeStyle = '#211711';
    ctx.lineWidth = isPanicked ? 6.5 : 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isPanicked) {
      ctx.moveTo(68, 94); ctx.lineTo(106, 76);
      ctx.moveTo(188, 94); ctx.lineTo(150, 76);
    } else {
      ctx.moveTo(72, 92); ctx.lineTo(106, 86);
      ctx.moveTo(184, 92); ctx.lineTo(150, 86);
    }
    ctx.stroke();

    // Eyes (wider whites & shrunk anxious pupils when panicked!)
    const eyeH = isPanicked ? 14 : 10.5;
    ctx.fillStyle = '#f2efea';
    ctx.beginPath();
    ctx.ellipse(90, 112, 17, eyeH, 0, 0, Math.PI * 2);
    ctx.ellipse(166, 112, 17, eyeH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 18, 14, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = seed % 2 === 0 ? '#2b2019' : '#1d2730';
    ctx.beginPath();
    ctx.arc(91, 112, isPanicked ? 5.2 : 6.5, 0, Math.PI * 2);
    ctx.arc(165, 112, isPanicked ? 5.2 : 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090909';
    ctx.beginPath();
    ctx.arc(91, 112, isPanicked ? 2.4 : 3.2, 0, Math.PI * 2);
    ctx.arc(165, 112, isPanicked ? 2.4 : 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp eye glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(93, 109, 1.8, 0, Math.PI * 2);
    ctx.arc(167, 109, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Sweat drop on temple when panicked!
    if (isPanicked) {
      ctx.fillStyle = 'rgba(180, 232, 255, 0.78)';
      ctx.beginPath();
      ctx.moveTo(202, 74);
      ctx.quadraticCurveTo(212, 92, 202, 98);
      ctx.quadraticCurveTo(192, 92, 202, 74);
      ctx.fill();
    }

    // Nose bridge shadow
    ctx.strokeStyle = 'rgba(70,45,35,0.48)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 110);
    ctx.lineTo(123, 146);
    ctx.lineTo(135, 148);
    ctx.stroke();

    // Mouth (parted gasping O when panicked vs tense worried line)
    if (isPanicked) {
      ctx.fillStyle = '#381518';
      ctx.beginPath();
      ctx.ellipse(128, 182, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6b3730';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#5a322c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(106, 178);
      ctx.quadraticCurveTo(128, 169, 150, 178);
      ctx.stroke();
    }

    // Glasses for some variants
    if (seed === 2 || seed === 5) {
      ctx.strokeStyle = '#1d1e22';
      ctx.lineWidth = 4;
      ctx.strokeRect(70, 98, 42, 26);
      ctx.strokeRect(144, 98, 42, 26);
      ctx.beginPath();
      ctx.moveTo(112, 110);
      ctx.lineTo(144, 110);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createUVVeinsTexture() {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Bioluminescent parasitic veins + surgical stitch lines + hidden UV eyes
  ctx.strokeStyle = '#e040ff';
  ctx.shadowColor = '#b400ff';
  ctx.shadowBlur = 10;
  ctx.lineWidth = 3;

  // Branching veins
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    let x = 20 + Math.random() * 216;
    let y = 10 + Math.random() * 60;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (Math.random() - 0.5) * 44;
      y += 22 + Math.random() * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Horizontal skin-suit stitch seam across chest/neck
  ctx.strokeStyle = '#ff2a9d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, 128);
  ctx.lineTo(244, 128);
  ctx.stroke();
  for (let x = 24; x < 240; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 114);
    ctx.lineTo(x, 142);
    ctx.stroke();
  }

  // Hidden UV parasitic eyes
  const eyeCoords = [[80, 76], [176, 76], [128, 184]];
  for (const [ex, ey] of eyeCoords) {
    ctx.fillStyle = '#ff44cc';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#180022';
    ctx.beginPath();
    ctx.arc(ex, ey, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMirrorOverlayTexture() {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Subtle edge vignette & grime on mirror
  const grad = ctx.createRadialGradient(128, 128, 70, 128, 128, 165);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(8,14,16,0.55)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Corner crack lines
  ctx.strokeStyle = 'rgba(210,235,245,0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(256, 22);
  ctx.lineTo(222, 46);
  ctx.lineTo(205, 38);
  ctx.moveTo(222, 46);
  ctx.lineTo(234, 78);
  ctx.moveTo(222, 46);
  ctx.lineTo(188, 66);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createQuarantineStripeTexture() {
  const canvas = createCanvas(512, 96);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#151412';
  ctx.fillRect(0, 0, 512, 96);

  ctx.fillStyle = '#d4a017';
  for (let x = -96; x < 608; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(x + 24, 96);
    ctx.lineTo(x + 62, 0);
    ctx.lineTo(x + 38, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Center label strip
  ctx.fillStyle = 'rgba(12,12,14,0.86)';
  ctx.fillRect(110, 20, 292, 56);
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 20, 292, 56);

  ctx.fillStyle = '#f5d76e';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHECKPOINT // STOP', 256, 49);

  // Grime wear
  ctx.fillStyle = 'rgba(10,8,6,0.28)';
  ctx.fillRect(0, 0, 512, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHorrorScratchTexture() {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Dark dried crimson/rust smear + 4 claw scratch marks
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 115);
  grad.addColorStop(0, 'rgba(65, 8, 10, 0.52)');
  grad.addColorStop(1, 'rgba(40, 4, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(30, 5, 6, 0.85)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = 5 - i * 0.5;
    ctx.beginPath();
    ctx.moveTo(45 + i * 32, 34 + i * 8);
    ctx.quadraticCurveTo(95 + i * 28, 130, 140 + i * 24, 220 - i * 10);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallFloorSignTexture() {
  const canvas = createCanvas(256, 128);
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  function update(floorStr) {
    ctx.fillStyle = '#1f2321';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#505752';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 116);

    ctx.fillStyle = '#a9b3ab';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SECTOR LEVEL', 128, 34);

    ctx.fillStyle = '#d7dfd8';
    ctx.font = 'bold 62px monospace';
    ctx.fillText(String(floorStr), 128, 92);
    tex.needsUpdate = true;
  }
  update('50');
  return { texture: tex, update };
}

export function createCCTVOverlayTexture() {
  const canvas = createCanvas(256, 192);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 192);

  // Night-vision green tint + horizontal scanlines
  ctx.fillStyle = 'rgba(20, 140, 68, 0.24)';
  ctx.fillRect(0, 0, 256, 192);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (let y = 0; y < 192; y += 4) {
    ctx.fillRect(0, y, 256, 1.5);
  }

  // Vignette corners
  const grad = ctx.createRadialGradient(128, 96, 55, 128, 96, 145);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(2,14,6,0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  // Camera viewfinder brackets & REAR CAM HUD text
  ctx.strokeStyle = 'rgba(95, 255, 155, 0.75)';
  ctx.lineWidth = 2;
  const m = 10;
  const L = 18;
  // Top-left
  ctx.beginPath(); ctx.moveTo(m, m + L); ctx.lineTo(m, m); ctx.lineTo(m + L, m); ctx.stroke();
  // Top-right
  ctx.beginPath(); ctx.moveTo(256 - m - L, m); ctx.lineTo(256 - m, m); ctx.lineTo(256 - m, m + L); ctx.stroke();
  // Bottom-left
  ctx.beginPath(); ctx.moveTo(m, 192 - m - L); ctx.lineTo(m, 192 - m); ctx.lineTo(m + L, 192 - m); ctx.stroke();
  // Bottom-right
  ctx.beginPath(); ctx.moveTo(256 - m - L, 192 - m); ctx.lineTo(256 - m, 192 - m); ctx.lineTo(256 - m, 192 - m - L); ctx.stroke();

  ctx.fillStyle = '#7dffaf';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CAM-REAR // NIGHT-VIS', 18, 26);
  ctx.fillStyle = '#ff4455';
  ctx.beginPath();
  ctx.arc(232, 22, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBackFaceTexture() {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  // Hair background parted open to reveal a horrifying hidden face on the back of the head!
  ctx.fillStyle = '#1b1614';
  ctx.fillRect(0, 0, 256, 256);

  // Pale exposed flesh split open in center
  ctx.fillStyle = '#b4aba2';
  ctx.beginPath();
  ctx.ellipse(128, 132, 76, 86, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wide glowing neon-pale eyes (highly visible on Night-Vision CCTV!)
  ctx.fillStyle = '#090406';
  ctx.beginPath();
  ctx.ellipse(94, 108, 22, 18, -0.18, 0, Math.PI * 2);
  ctx.ellipse(162, 108, 22, 18, 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#eaffd0';
  ctx.beginPath();
  ctx.arc(94, 108, 6.5, 0, Math.PI * 2);
  ctx.arc(162, 108, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Vertical gaping maw with sharp jagged teeth
  ctx.fillStyle = '#120204';
  ctx.beginPath();
  ctx.ellipse(128, 174, 46, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ece8da';
  for (let x = 90; x <= 166; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x - 4, 148);
    ctx.lineTo(x + 4, 148);
    ctx.lineTo(x, 168);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - 4, 198);
    ctx.lineTo(x + 4, 198);
    ctx.lineTo(x, 180);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==================== MAP 2: QUARANTINE HOSPITAL WARD C TEXTURES ====================
export function createHospitalWallTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  // Sterile pale surgical blue-white ceramic upper tiles
  ctx.fillStyle = '#89a7aa';
  ctx.fillRect(0, 0, 512, 310);

  ctx.strokeStyle = 'rgba(20, 42, 46, 0.28)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 310; y += 62) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  for (let x = 0; x < 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 310); ctx.stroke();
  }

  // Quarantine teal & biohazard yellow waist stripe
  ctx.fillStyle = '#18595f';
  ctx.fillRect(0, 310, 512, 26);
  ctx.fillStyle = '#c8a628';
  ctx.fillRect(0, 336, 512, 10);

  // Lower sterile hospital green-teal wainscoting
  ctx.fillStyle = '#2d5154';
  ctx.fillRect(0, 346, 512, 144);
  ctx.fillStyle = '#182b2e';
  ctx.fillRect(0, 490, 512, 22);

  // Grime, disinfectant streaks & dark bio-smudges
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 512;
    const h = 50 + Math.random() * 210;
    const grad = ctx.createLinearGradient(x, 0, x, h);
    grad.addColorStop(0, 'rgba(12, 36, 32, 0.35)');
    grad.addColorStop(1, 'rgba(12, 36, 32, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 10 + Math.random() * 22, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(5, 1);
  return tex;
}

export function createHospitalFloorTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  // Glossy sterile checkered clinic linoleum tiles
  const sz = 64;
  for (let y = 0; y < 512; y += sz) {
    for (let x = 0; x < 512; x += sz) {
      const alt = ((x / sz) + (y / sz)) % 2 === 0;
      ctx.fillStyle = alt ? '#4e6c6e' : '#3d5659';
      ctx.fillRect(x, y, sz, sz);
      ctx.strokeStyle = 'rgba(12, 28, 30, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, sz - 2, sz - 2);
    }
  }
  ctx.fillStyle = 'rgba(56, 229, 140, 0.25)';
  ctx.fillRect(244, 0, 24, 512);

  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 10 + Math.random() * 38;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(8, 22, 20, 0.35)');
    g.addColorStop(1, 'rgba(8, 22, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 9);
  return tex;
}

export function createHospitalCeilingTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#334447';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#1b282b';
  ctx.lineWidth = 6;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 7);
  return tex;
}

export function createHospitalSignTexture() {
  const canvas = createCanvas(256, 96);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#071c22';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#2ad4ff';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#5ee6ff';
  ctx.shadowColor = '#2ad4ff';
  ctx.shadowBlur = 14;
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WARD C', 128, 36);
  ctx.fillStyle = '#52ffa8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('BIO QUARANTINE', 128, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==================== MAP 3: SUB-BASEMENT REACTOR B3 TEXTURES ====================
export function createReactorWallTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  // Heavy riveted industrial rust-iron bulkhead plates
  ctx.fillStyle = '#3d2c22';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#1b120d';
  ctx.lineWidth = 6;
  for (let y = 0; y <= 512; y += 128) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }

  ctx.fillStyle = '#594234';
  for (let y = 16; y < 512; y += 128) {
    for (let x = 16; x < 512; x += 128) {
      [[x, y], [x + 96, y], [x, y + 96], [x + 96, y + 96]].forEach(([rx, ry]) => {
        ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 324, 512, 42);
  ctx.clip();
  ctx.fillStyle = '#1a1510';
  ctx.fillRect(0, 324, 512, 42);
  ctx.fillStyle = '#c8801e';
  for (let x = -48; x < 560; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 366); ctx.lineTo(x + 22, 366);
    ctx.lineTo(x + 44, 324); ctx.lineTo(x + 22, 324);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  for (let i = 0; i < 36; i++) {
    const x = Math.random() * 512;
    const h = 80 + Math.random() * 280;
    const g = ctx.createLinearGradient(x, 0, x, h);
    g.addColorStop(0, 'rgba(20, 10, 6, 0.5)');
    g.addColorStop(1, 'rgba(20, 10, 6, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 10 + Math.random() * 26, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(5, 1);
  return tex;
}

export function createReactorFloorTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#25211e';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#3b332c';
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 16); ctx.lineTo(x + 16, y + 6);
      ctx.lineTo(x + 26, y + 16); ctx.lineTo(x + 16, y + 26);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(244, 146, 52, 0.35)';
  ctx.fillRect(28, 0, 12, 512);
  ctx.fillRect(472, 0, 12, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 9);
  return tex;
}

export function createReactorCeilingTexture() {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1b1613';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#34261c';
  ctx.lineWidth = 10;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 7);
  return tex;
}

export function createReactorSignTexture() {
  const canvas = createCanvas(256, 96);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#241106';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#ff8c24';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#ffb347';
  ctx.shadowColor = '#ff6a00';
  ctx.shadowBlur = 16;
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SECTOR B3', 128, 36);
  ctx.fillStyle = '#ff5940';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('REACTOR CORE', 128, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

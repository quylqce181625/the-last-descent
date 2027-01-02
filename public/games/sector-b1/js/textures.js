import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createConcreteWallTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  // Industrial concrete upper
  ctx.fillStyle = '#474c52';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concrete grain & seam joints
  for (let i = 0; i < 1800; i++) {
    const a = 0.02 + Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 14, 2 + Math.random() * 4);
  }
  ctx.strokeStyle = 'rgba(15, 18, 22, 0.55)';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 512; x += 256) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }

  // Yellow-black containment waist stripe (Sector B1 signature)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 326, 512, 34);
  ctx.clip();
  ctx.fillStyle = '#1b1915';
  ctx.fillRect(0, 326, 512, 34);
  ctx.fillStyle = '#c48d24';
  for (let x = -48; x < 560; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 360); ctx.lineTo(x + 22, 360);
    ctx.lineTo(x + 44, 326); ctx.lineTo(x + 22, 326);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Dark damp lower concrete dado
  ctx.fillStyle = '#2d3238';
  ctx.fillRect(0, 360, 512, 132);
  ctx.fillStyle = '#191d22';
  ctx.fillRect(0, 492, 512, 20);

  // Water drips & grime
  for (let i = 0; i < 28; i++) {
    const x = Math.random() * 512;
    const h = 60 + Math.random() * 220;
    const grad = ctx.createLinearGradient(x, 0, x, h);
    grad.addColorStop(0, 'rgba(12, 14, 16, 0.42)');
    grad.addColorStop(1, 'rgba(12, 14, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 8 + Math.random() * 18, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(9, 1);
  return tex;
}

export function createCorridorFloorTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const sz = 64;
  for (let y = 0; y < 512; y += sz) {
    for (let x = 0; x < 512; x += sz) {
      const alt = ((x / sz) + (y / sz)) % 2 === 0;
      const v = alt ? 44 : 36;
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
      ctx.fillRect(x, y, sz, sz);
      ctx.strokeStyle = 'rgba(8, 10, 14, 0.6)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, sz - 2, sz - 2);
    }
  }
  // Subtle center yellow walkway guide lines
  ctx.fillStyle = 'rgba(220, 165, 50, 0.36)';
  ctx.fillRect(86, 0, 10, 512);
  ctx.fillRect(416, 0, 10, 512);

  // Damp smudges
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 14 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(6, 9, 12, 0.4)');
    g.addColorStop(1, 'rgba(6, 9, 12, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 9);
  return tex;
}

export function createSteelDoorTexture(labelTop, labelMain, accent = '#f4a261') {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d333a';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 40 + Math.random() * 90, 1.5);
  }
  // Center seam (double doors)
  ctx.fillStyle = '#090b0e';
  ctx.fillRect(253, 0, 6, 512);
  ctx.strokeStyle = '#11151a';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 496);

  // Header sign band
  ctx.fillStyle = '#0a0d12';
  ctx.fillRect(56, 86, 400, 110);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(56, 86, 400, 110);

  ctx.fillStyle = accent;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(labelTop, 256, 130);
  ctx.fillStyle = '#f2f6f8';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(labelMain, 256, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSectorSignTexture(loopNumber, corrupted = false) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = corrupted ? '#1f0b0e' : '#eab308';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = corrupted ? '#ff2a3c' : '#111418';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.save();
  if (corrupted) {
    ctx.translate(256, 128);
    ctx.rotate(Math.PI);
    ctx.translate(-256, -128);
  }
  ctx.fillStyle = corrupted ? '#ff3344' : '#111418';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(corrupted ? 'CONTAINMENT BREACH' : 'SECTOR // SUB-BASEMENT', 256, 74);
  ctx.font = '900 112px monospace';
  ctx.fillText(corrupted ? 'B1-666' : `B1-${loopNumber}`, 256, 188);
  ctx.restore();

  if (corrupted) {
    ctx.fillStyle = 'rgba(180, 0, 18, 0.72)';
    for (let i = 0; i < 12; i++) {
      const rx = 40 + i * 38;
      ctx.fillRect(rx, 0, 7, 70 + Math.random() * 140);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSafetyPosterTexture(corrupted = false) {
  const c = makeCanvas(256, 384);
  const ctx = c.getContext('2d');

  if (!corrupted) {
    ctx.fillStyle = '#e8e2d0';
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = '#1b2836';
    ctx.fillRect(0, 0, 256, 72);
    ctx.fillStyle = '#f4a261';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SECTOR B1 NOTICE', 128, 34);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ANOMALY PROTOCOL', 128, 56);

    ctx.fillStyle = '#1d242b';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('1. CHECK ALL SIGNS', 128, 124);
    ctx.fillText('2. USE UV LAMP [F]', 128, 166);
    ctx.fillText('3. IF ANOMALY FOUND:', 128, 212);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 19px monospace';
    ctx.fillText('TURN BACK TO', 128, 252);
    ctx.fillText('LIFT NO. 04', 128, 282);

    ctx.strokeStyle = '#1b2836';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 368);
  } else {
    ctx.fillStyle = '#090608';
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#ff2a3c';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 368);

    // Wide staring creepy eyes
    ctx.fillStyle = '#f4f0e8';
    ctx.beginPath();
    ctx.ellipse(84, 134, 34, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(172, 134, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b0405';
    ctx.beginPath();
    ctx.arc(84, 134, 9, 0, Math.PI * 2);
    ctx.arc(172, 134, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff2a3c';
    ctx.beginPath();
    ctx.arc(84, 134, 3, 0, Math.PI * 2);
    ctx.arc(172, 134, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff384c';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LIFT #04 HAS', 128, 232);
    ctx.fillText('NO GROUND FLOOR', 128, 264);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('STAY IN B1', 128, 324);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createUVGraffitiTexture() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);

  ctx.strokeStyle = '#df4bff';
  ctx.fillStyle = '#f18aff';
  ctx.shadowColor = '#b400ff';
  ctx.shadowBlur = 18;
  ctx.font = '900 44px monospace';
  ctx.textAlign = 'center';
  ctx.fillText("DON'T LOOK BACK", 256, 98);
  ctx.font = '900 34px monospace';
  ctx.fillText('ĐỪNG QUAY LẠI • TAPE-06', 256, 158);

  // Eerie glowing handprints
  [[78, 185], [434, 72]].forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.arc(hx, hy, 18, 0, Math.PI * 2);
    ctx.fill();
    for (let f = -2; f <= 2; f++) {
      ctx.beginPath();
      ctx.ellipse(hx + f * 9, hy - 26 + Math.abs(f) * 3, 4, 14, f * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createUVFootprintsTexture() {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  ctx.fillStyle = '#d946ff';
  ctx.shadowColor = '#a800ff';
  ctx.shadowBlur = 14;
  for (let i = 0; i < 6; i++) {
    const x = i % 2 === 0 ? 92 : 164;
    const y = 52 + i * 80;
    // Sole + heel
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    // Toes
    for (let t = -2; t <= 2; t++) {
      ctx.beginPath();
      ctx.arc(x + t * 7, y - 34 + Math.abs(t) * 2, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

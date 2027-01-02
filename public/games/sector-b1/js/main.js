import * as THREE from '../vendor/three.module.min.js';
import { ANOMALIES } from './anomalies.js';
import { B1Audio } from './audio.js';
import {
  createConcreteWallTexture,
  createCorridorFloorTexture,
  createSteelDoorTexture,
  createSectorSignTexture,
  createSafetyPosterTexture,
  createUVGraffitiTexture,
  createUVFootprintsTexture
} from './textures.js';

const SAVE_KEY = 'k_games_sector_b1_v1';
const DESCENT_SAVE_KEY = 'chuyen_thang_cuoi_save_v1';

const I18N = {
  vi: {
    sectorLabel: 'KHU VỰC',
    progressLabel: 'TIẾN ĐỘ THOÁT',
    logLabel: 'DỊ THƯỜNG',
    timeLabel: 'THỜI GIAN',
    uvShort: 'UV',
    lookHint: 'Bấm vào màn hình để xoay chuột FPS (hoặc kéo chuột / phím Q-E) • W A S D di chuyển • [F] soi Đèn UV',
    commsTag: 'NHẬT KÝ B1 // TAPE-06',
    ruleProceed: '▲ BÌNH THƯỜNG → ĐI THẲNG QUA CỬA CUỐI',
    ruleBack: '▼ CÓ DỊ THƯỜNG → QUAY LẠI THANG #04',
    gameTitle: 'HÀNH LANG TẦNG B1',
    gameSub: 'SUB-BASEMENT B1 — THOÁT KHỎI VÒNG LẶP 8 HÀNH LANG HẦM NGẦM',
    briefLine1: 'Bạn vừa bước ra khỏi <strong>Thang Máy Số 04</strong> tại Tầng B1. Hành lang hầm ngầm phía trước lặp lại vô tận từ <strong>B1-8 → B1-0</strong>.',
    briefRule1: '<strong>Không có dị thường:</strong> Đi thẳng tới cửa thép cuối hành lang (<strong>TIẾP TỤC</strong>).',
    briefRule2: '<strong>Phát hiện bất kỳ dị thường nào:</strong> Lập tức <strong>QUAY LẠI</strong> cửa Thang Máy #04 phía sau lưng.',
    briefRule3: 'Bật <strong>Đèn Pin UV [F]</strong> để soi chữ máu &amp; dấu chân ẩn trên tường/sàn! Sai 1 nhịp sẽ bị kéo về <strong>B1-8</strong>.',
    statClears: 'LẦN THOÁT',
    statBestTime: 'KỶ LỤC NHANH NHẤT',
    statAnoms: 'DỊ THƯỜNG ĐÃ GHI',
    btnStart: '▶ BƯỚC VÀO HÀNH LANG (B1-8)',
    btnLog: '📖 Sổ Dị Thường',
    logModalTitle: 'HỒ SƠ DỊ THƯỜNG TẦNG B1 (ALPHA)',
    pauseTitle: 'TẠM DỪNG — TẦNG B1',
    btnResume: '▶ Tiếp tục khám phá',
    btnRestart: '↻ Bắt đầu lại từ B1-8',
    btnBackMenu: '← Về màn hình chính',
    escapeTag: 'THOÁT KHỎI TẦNG B1 • B1-0 CLEAR',
    escapeTitle: 'CỬA THOÁT HIỂM ĐÃ MỞ!',
    escapeDesc: 'Ánh sáng mặt đất ùa vào hầm ngầm B1. Bạn đã vượt qua trọn vẹn vòng lặp 8 hành lang cách ly mà không bị kẹt lại cùng Thang Máy Số 04!',
    winTime: 'THỜI GIAN THOÁT',
    winMistakes: 'SỐ LẦN SAI NHỊP',
    btnPlayAgain: '↻ Chơi lại săn đủ 10/10 Dị Thường',
    controlsLegend: '<span><kbd>W A S D</kbd> Di chuyển</span><span><kbd>Chuột / Q E</kbd> Xoay nhìn</span><span><kbd>F</kbd> Đèn Pin UV</span><span><kbd>L</kbd> Đèn Pin</span><span><kbd>H</kbd> Sổ Dị Thường</span>',
    commsBaseline: 'B1-8 (Hành lang chuẩn): Hãy ghi nhớ kỹ từng chi tiết bình thường rồi đi thẳng qua cửa cuối để bắt đầu!',
    commsInspect: 'Quan sát kỹ biển tầng, áp phích, camera, cửa kính và quét Đèn Pin UV [F] dọc tường/sàn trước khi quyết định!',
    commsEscapeReady: 'Tầng B1-0! Ánh sáng lối thoát phía trước đang mở — chạy thẳng qua cửa cuối để thoát khỏi Tầng B1!',
    toastAdvanceClean: '✓ Chính xác! Hành lang an toàn — tiến vào B1-{n}.',
    toastAdvanceAnom: '✓ Né thành công dị thường [{name}] — tiến vào B1-{n}!',
    toastWrongMissed: '✕ Bỏ sót dị thường: {name}! Vòng lặp kéo bạn về B1-8...',
    toastWrongFalse: '✕ Hành lang này hoàn toàn bình thường! Quay đầu sai — kéo về B1-8...',
    toastUnlocked: '📖 Đã ghi nhận hồ sơ dị thường mới: {name}',
    toastUvEmpty: 'Pin Đèn UV đã cạn — đang sạc lại...',
    lockedTitle: '??? (Chưa phát hiện)',
    lockedDesc: 'Khám phá hành lang B1 và né hoặc chạm trán dị thường này để giải mã hồ sơ.'
  },
  en: {
    sectorLabel: 'SECTOR',
    progressLabel: 'ESCAPE LOOP',
    logLabel: 'ANOMALIES',
    timeLabel: 'ELAPSED',
    uvShort: 'UV',
    lookHint: 'Click screen for FPS mouse look (or drag / Q-E keys) • W A S D move • [F] UV Lamp',
    commsTag: 'B1 LOG // TAPE-06',
    ruleProceed: '▲ NORMAL → WALK THROUGH FAR DOOR',
    ruleBack: '▼ ANOMALY → TURN BACK TO LIFT #04',
    gameTitle: 'SUB-BASEMENT B1',
    gameSub: 'SECTOR B1 — ESCAPE THE 8-CORRIDOR ANOMALY LOOP',
    briefLine1: 'You just stepped out of <strong>Lift No. 04</strong> onto Sub-Basement B1. The corridor ahead loops endlessly from <strong>B1-8 → B1-0</strong>.',
    briefRule1: '<strong>No anomaly found:</strong> Walk straight through the far steel bulkhead (<strong>PROCEED</strong>).',
    briefRule2: '<strong>Spot ANY anomaly:</strong> Immediately <strong>TURN BACK</strong> to Lift #04 behind you.',
    briefRule3: 'Sweep your <strong>UV Lamp [F]</strong> across walls &amp; floor for hidden clues! One mistake resets you to <strong>B1-8</strong>.',
    statClears: 'ESCAPES',
    statBestTime: 'BEST TIME',
    statAnoms: 'ANOMALIES LOGGED',
    btnStart: '▶ ENTER CORRIDOR (B1-8)',
    btnLog: '📖 Anomaly Log',
    logModalTitle: 'SECTOR B1 ANOMALY DOSSIER (ALPHA)',
    pauseTitle: 'PAUSED — SECTOR B1',
    btnResume: '▶ Resume Exploration',
    btnRestart: '↻ Restart at B1-8',
    btnBackMenu: '← Back to Title',
    escapeTag: 'ESCAPED SECTOR B1 • B1-0 CLEAR',
    escapeTitle: 'SURFACE BULKHEAD OPEN!',
    escapeDesc: 'Daylight floods the subterranean hallway. You conquered the 8-corridor containment loop and escaped Lift No. 04!',
    winTime: 'ESCAPE TIME',
    winMistakes: 'WRONG CALLS',
    btnPlayAgain: '↻ Play Again for 10/10 Log',
    controlsLegend: '<span><kbd>W A S D</kbd> Move</span><span><kbd>Mouse / Q E</kbd> Look</span><span><kbd>F</kbd> UV Lamp</span><span><kbd>L</kbd> Flashlight</span><span><kbd>H</kbd> Anomaly Log</span>',
    commsBaseline: 'B1-8 (Clean Reference): Memorize every normal detail here, then walk straight through the far door!',
    commsInspect: 'Inspect the sector sign, poster, CCTV, glass window, and sweep your UV Lamp [F] along walls & floor!',
    commsEscapeReady: 'Sector B1-0! Surface exit light shines ahead — walk straight through the far door to escape!',
    toastAdvanceClean: '✓ Correct! Clean corridor — advancing to B1-{n}.',
    toastAdvanceAnom: '✓ Evaded anomaly [{name}] — advancing to B1-{n}!',
    toastWrongMissed: '✕ Missed anomaly: {name}! Loop reset to B1-8...',
    toastWrongFalse: '✕ That corridor was completely clean! Resetting to B1-8...',
    toastUnlocked: '📖 New anomaly logged: {name}',
    toastUvEmpty: 'UV Lamp battery depleted — recharging...',
    lockedTitle: '??? (Undiscovered)',
    lockedDesc: 'Explore Sector B1 and spot or encounter this anomaly to unlock its dossier entry.'
  }
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        clears: Number(p.clears) || 0,
        runs: Number(p.runs) || 0,
        bestTimeSec: Number.isFinite(Number(p.bestTimeSec)) && Number(p.bestTimeSec) > 0 ? Number(p.bestTimeSec) : null,
        bestLoopReached: Number.isFinite(Number(p.bestLoopReached)) ? Number(p.bestLoopReached) : 8,
        discovered: Array.isArray(p.discovered) ? p.discovered : []
      };
    }
  } catch {}
  return { clears: 0, runs: 0, bestTimeSec: null, bestLoopReached: 8, discovered: [] };
}

function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {}
}

function detectInitialLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'vi') return q;
    const d = JSON.parse(localStorage.getItem(DESCENT_SAVE_KEY) || '{}');
    if (d.lang === 'en' || d.lang === 'vi') return d.lang;
  } catch {}
  return 'vi';
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

// ==================== STATE ====================
let lang = detectInitialLang();
const save = loadSave();
const audio = new B1Audio();

let gameState = 'TITLE'; // 'TITLE' | 'PLAYING' | 'PAUSED' | 'VICTORY'
let currentLoop = 8; // 8 -> 0 (0 = escape)
let currentAnomaly = null; // null or ANOMALIES[i]
let exploredDeepEnough = false; // prevents accidental back-trigger right at spawn
let transitioning = false;
let runSeconds = 0;
let mistakes = 0;

let flashlightOn = true;
let uvOn = false;
let uvBattery = 100;
let muted = false;

// First-person player camera state
const player = {
  x: 0,
  y: 1.62,
  z: 7.4,
  yaw: 0,
  pitch: 0,
  bobPhase: 0,
  stepAccum: 0
};

const keys = {};
const touchMove = { forward: false, backward: false, left: false, right: false, turnL: false, turnR: false };
let draggingLook = false;
let lastPointerX = 0;
let lastPointerY = 0;
let lastKnockTime = 0;

// ==================== DOM REFS ====================
const canvasWrap = document.getElementById('canvas-wrap');
const hudEl = document.getElementById('hud');
const crosshairEl = document.getElementById('crosshair');
const titleScreen = document.getElementById('title-screen');
const victoryScreen = document.getElementById('victory-screen');
const logModal = document.getElementById('log-modal');
const pauseModal = document.getElementById('pause-modal');
const uvVignette = document.getElementById('uv-vignette');
const flashOverlay = document.getElementById('flash-overlay');
const transitionCurtain = document.getElementById('transition-curtain');
const lookBanner = document.getElementById('look-banner');

const hudSector = document.getElementById('hud-sector');
const hudPips = document.getElementById('hud-pips');
const hudDiscovered = document.getElementById('hud-discovered');
const hudTimer = document.getElementById('hud-timer');
const hudUvPct = document.getElementById('hud-uv-pct');
const commsText = document.getElementById('comms-text');
const toastContainer = document.getElementById('toast-container');

const btnUvHud = document.getElementById('btn-uv-hud');
const btnFlashHud = document.getElementById('btn-flash-hud');
const btnMuteHud = document.getElementById('btn-mute-hud');
const btnLangHud = document.getElementById('btn-lang-hud');

function t(key, vars = {}) {
  let str = I18N[lang]?.[key] ?? I18N.vi[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function showToast(msg, tone = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${tone}`;
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => el.remove(), 3100);
}

function triggerFlash(type) {
  flashOverlay.className = `flash-overlay ${type}`;
  setTimeout(() => {
    flashOverlay.className = 'flash-overlay';
  }, 420);
}

function applyLocalization() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const htmlKeys = ['briefLine1', 'briefRule1', 'briefRule2', 'briefRule3', 'controlsLegend'];
    if (htmlKeys.includes(key)) {
      el.innerHTML = t(key);
    } else {
      el.textContent = t(key);
    }
  });
  const btnTitleLog = document.getElementById('btn-title-log');
  if (btnTitleLog) btnTitleLog.textContent = `${t('btnLog')} (${save.discovered.length}/${ANOMALIES.length})`;
  const btnTitleLang = document.getElementById('btn-title-lang');
  if (btnTitleLang) btnTitleLang.textContent = lang === 'vi' ? '🌐 VI ▸ EN' : '🌐 EN ▸ VI';
  if (btnLangHud) btnLangHud.textContent = lang.toUpperCase();
  renderTitleStats();
  renderAnomalyLog();
  updateCommsForLoop();
}

function renderTitleStats() {
  document.getElementById('title-clears').textContent = String(save.clears);
  document.getElementById('title-best-time').textContent = save.bestTimeSec ? formatTime(save.bestTimeSec) : '--:--';
  document.getElementById('title-anoms').textContent = `${save.discovered.length} / ${ANOMALIES.length}`;
  hudDiscovered.textContent = `${save.discovered.length} / ${ANOMALIES.length}`;
  const btnTitleLog = document.getElementById('btn-title-log');
  if (btnTitleLog) btnTitleLog.textContent = `${t('btnLog')} (${save.discovered.length}/${ANOMALIES.length})`;
}

function renderLoopPips() {
  const clearedSteps = 8 - currentLoop;
  let html = '';
  for (let i = 0; i < 8; i++) {
    const cls = i < clearedSteps ? 'pip done' : i === clearedSteps && currentLoop > 0 ? 'pip curr' : 'pip';
    html += `<span class="${cls}"></span>`;
  }
  hudPips.innerHTML = html;
  hudSector.textContent = `B1-${currentLoop}`;
}

function renderAnomalyLog() {
  const grid = document.getElementById('log-grid');
  grid.innerHTML = ANOMALIES.map((a) => {
    const unlocked = save.discovered.includes(a.id);
    return `
      <div class="log-item ${unlocked ? '' : 'locked'}">
        <div class="log-top">
          <span class="log-code">${a.code}</span>
          <span class="log-tool">${unlocked ? a.tool[lang] : '???'}</span>
        </div>
        <h3>${unlocked ? a.name[lang] : t('lockedTitle')}</h3>
        <p>${unlocked ? a.desc[lang] : t('lockedDesc')}</p>
      </div>
    `;
  }).join('');
}

function unlockAnomaly(anom) {
  if (!anom || save.discovered.includes(anom.id)) return;
  save.discovered.push(anom.id);
  writeSave(save);
  renderTitleStats();
  renderAnomalyLog();
  showToast(t('toastUnlocked', { name: anom.name[lang] }), 'info');
}

function updateCommsForLoop() {
  if (currentLoop === 0) {
    commsText.textContent = t('commsEscapeReady');
  } else if (currentLoop === 8 && !currentAnomaly) {
    commsText.textContent = t('commsBaseline');
  } else {
    commsText.textContent = t('commsInspect');
  }
}

// ==================== THREE.JS 3D CORRIDOR SCENE ====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x06080b);
scene.fog = new THREE.FogExp2(0x070a0e, 0.048);

const camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.08, 65);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
canvasWrap.appendChild(renderer.domElement);

// Ambient base light (dim industrial feel)
const ambientLight = new THREE.AmbientLight(0x465364, 0.82);
scene.add(ambientLight);

// Dual-beam player lights (Warm Flashlight [L] + Electric Violet UV Lamp [F])
const flashlight = new THREE.SpotLight(0xfff1d6, 4.2, 22, Math.PI * 0.24, 0.58, 1.3);
flashlight.position.set(0.14, -0.1, -0.05);
flashlight.target.position.set(0, -0.05, -8);
camera.add(flashlight);
camera.add(flashlight.target);

const uvLight = new THREE.SpotLight(0xb829ff, 0, 18, Math.PI * 0.27, 0.62, 1.2);
uvLight.position.set(-0.12, -0.1, -0.05);
uvLight.target.position.set(0, -0.05, -8);
camera.add(uvLight);
camera.add(uvLight.target);

// Corridor Shell Geometry (x: -2.1..+2.1, y: 0..3.3, z: -23..+11 => length 34m)
const CORRIDOR_W = 4.2;
const CORRIDOR_H = 3.3;
const CORRIDOR_LEN = 34;
const CORRIDOR_CENTER_Z = -6;

const wallMat = new THREE.MeshStandardMaterial({ map: createConcreteWallTexture(), roughness: 0.88, metalness: 0.08 });
const floorMat = new THREE.MeshStandardMaterial({ map: createCorridorFloorTexture(), roughness: 0.42, metalness: 0.22 });
const ceilMat = new THREE.MeshStandardMaterial({ color: 0x22272e, roughness: 0.92, metalness: 0.1 });

const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_LEN), floorMat);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.set(0, 0, CORRIDOR_CENTER_Z);
scene.add(floorMesh);

const ceilMesh = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_LEN), ceilMat);
ceilMesh.rotation.x = Math.PI / 2;
ceilMesh.position.set(0, CORRIDOR_H, CORRIDOR_CENTER_Z);
scene.add(ceilMesh);

const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_LEN, CORRIDOR_H), wallMat);
leftWall.rotation.y = Math.PI / 2;
leftWall.position.set(-CORRIDOR_W / 2, CORRIDOR_H / 2, CORRIDOR_CENTER_Z);
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_LEN, CORRIDOR_H), wallMat);
rightWall.rotation.y = -Math.PI / 2;
rightWall.position.set(CORRIDOR_W / 2, CORRIDOR_H / 2, CORRIDOR_CENTER_Z);
scene.add(rightWall);

// Structural Concrete Archway Ribs & Overhead Pipes
const ribMat = new THREE.MeshStandardMaterial({ color: 0x1e2329, roughness: 0.85, metalness: 0.2 });
const pipeMat = new THREE.MeshStandardMaterial({ color: 0x523a2a, roughness: 0.65, metalness: 0.55 });
for (let z = 6; z >= -20; z -= 6.5) {
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.28, CORRIDOR_H, 0.34), ribMat);
  pillarL.position.set(-CORRIDOR_W / 2 + 0.12, CORRIDOR_H / 2, z);
  const pillarR = pillarL.clone();
  pillarR.position.x = CORRIDOR_W / 2 - 0.12;
  const beamTop = new THREE.Mesh(new THREE.BoxGeometry(CORRIDOR_W, 0.26, 0.34), ribMat);
  beamTop.position.set(0, CORRIDOR_H - 0.12, z);
  scene.add(pillarL, pillarR, beamTop);
}
for (const px of [-1.45, -1.15, 1.38]) {
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, CORRIDOR_LEN, 10), pipeMat);
  pipe.rotation.x = Math.PI / 2;
  pipe.position.set(px, CORRIDOR_H - 0.26, CORRIDOR_CENTER_Z);
  scene.add(pipe);
}

// Rear Lift #04 Steel Door (z = +11, TURN BACK)
const rearDoorMat = new THREE.MeshStandardMaterial({
  map: createSteelDoorTexture('LIFT NO. 04 // B1', 'QUAY LẠI / BACK', '#f4a261'),
  roughness: 0.45,
  metalness: 0.62
});
const rearDoor = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.65, 0.18), rearDoorMat);
rearDoor.position.set(0, 1.325, 10.95);
scene.add(rearDoor);

const rearBackWall = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_H), ribMat);
rearBackWall.rotation.y = Math.PI;
rearBackWall.position.set(0, CORRIDOR_H / 2, 11.0);
scene.add(rearBackWall);

// Far Bulkhead Steel Door (z = -23, PROCEED / ESCAPE)
const farDoorNormalTex = createSteelDoorTexture('SECTOR B1 BULKHEAD', 'TIẾP TỤC / PROCEED', '#38e58c');
const farDoorEscapeTex = createSteelDoorTexture('SURFACE STAIRS B1-0', 'EXIT // LỐI THOÁT', '#fff3b0');
const farDoorMat = new THREE.MeshStandardMaterial({
  map: farDoorNormalTex,
  roughness: 0.42,
  metalness: 0.58,
  emissive: new THREE.Color(0x062014),
  emissiveIntensity: 0.5
});
const farDoor = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.65, 0.18), farDoorMat);
farDoor.position.set(0, 1.325, -22.95);
scene.add(farDoor);

const farBackWall = new THREE.Mesh(new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_H), ribMat);
farBackWall.position.set(0, CORRIDOR_H / 2, -23.0);
scene.add(farBackWall);

// Escape Daylight PointLight (only bright at B1-0!)
const escapeLight = new THREE.PointLight(0xfff4c2, 0, 18, 1.4);
escapeLight.position.set(0, 2.2, -21.2);
scene.add(escapeLight);

// Overhead Sodium-Vapor Lamps (4 fixtures)
const corridorLamps = [];
const lampGlassMat = new THREE.MeshBasicMaterial({ color: 0xffd18c });
[5.2, -2.0, -9.2, -16.4].forEach((lz) => {
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.24), ribMat);
  housing.position.set(0, CORRIDOR_H - 0.06, lz);
  const tube = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.14), lampGlassMat);
  tube.position.set(0, CORRIDOR_H - 0.12, lz);
  const pt = new THREE.PointLight(0xffb566, 3.0, 15.5, 1.45);
  pt.position.set(0, CORRIDOR_H - 0.35, lz);
  scene.add(housing, tube, pt);
  corridorLamps.push({ pt, baseIntensity: 3.0, z: lz });
});

// ==================== INTERACTIVE PROPS & 10 ANOMALY RIGS ====================
// 1. Left Wall Sector Placard (ANOM-01: Inverted B1-666!)
const sectorSignMat = new THREE.MeshStandardMaterial({
  map: createSectorSignTexture(8, false),
  roughness: 0.5,
  emissive: new THREE.Color(0x221604),
  emissiveIntensity: 0.35
});
const sectorSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.78), sectorSignMat);
sectorSignMesh.rotation.y = Math.PI / 2;
sectorSignMesh.position.set(-CORRIDOR_W / 2 + 0.04, 2.08, -3.8);
scene.add(sectorSignMesh);

// Electrical Panel Box on Left Wall
const breakerBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.65), ribMat);
breakerBox.position.set(-CORRIDOR_W / 2 + 0.09, 1.45, 2.8);
const breakerLed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38e58c }));
breakerLed.position.set(-CORRIDOR_W / 2 + 0.2, 1.72, 2.65);
scene.add(breakerBox, breakerLed);

// 2. Hidden UV Wall Graffiti (ANOM-02: glows ONLY under UV Lamp [F]!)
const uvGraffitiMat = new THREE.MeshBasicMaterial({
  map: createUVGraffitiTexture(),
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const uvGraffitiMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.25), uvGraffitiMat);
uvGraffitiMesh.rotation.y = Math.PI / 2;
uvGraffitiMesh.position.set(-CORRIDOR_W / 2 + 0.03, 1.55, -7.2);
uvGraffitiMesh.visible = false;
scene.add(uvGraffitiMesh);

// 3. Safety Notice Poster on Left Wall (ANOM-07: Corrupted Staring Eyes!)
const posterNormalTex = createSafetyPosterTexture(false);
const posterCorruptTex = createSafetyPosterTexture(true);
const posterMat = new THREE.MeshStandardMaterial({ map: posterNormalTex, roughness: 0.7 });
const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.14), posterMat);
posterMesh.rotation.y = Math.PI / 2;
posterMesh.position.set(-CORRIDOR_W / 2 + 0.03, 1.62, -10.8);
scene.add(posterMesh);

// Biohazard Storage Locker on Left Wall
const locker = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 2.1, 1.15),
  new THREE.MeshStandardMaterial({ color: 0x26313a, roughness: 0.6, metalness: 0.45 })
);
locker.position.set(-CORRIDOR_W / 2 + 0.28, 1.05, -16.6);
scene.add(locker);

// 4. Right Ceiling Dome Security Camera (ANOM-05: Glowing Red Stalking CCTV!)
const cctvGroup = new THREE.Group();
cctvGroup.position.set(CORRIDOR_W / 2 - 0.28, CORRIDOR_H - 0.38, -1.6);
const cctvBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 12), ribMat);
const cctvHead = new THREE.Group();
cctvHead.position.y = -0.1;
const cctvBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.32), new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.5 }));
const cctvLensMat = new THREE.MeshBasicMaterial({ color: 0x25c470 });
const cctvLens = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), cctvLensMat);
cctvLens.position.set(0, 0, 0.16);
cctvHead.add(cctvBody, cctvLens);
cctvGroup.add(cctvBase, cctvHead);
scene.add(cctvGroup);

// 5. Right Wall Containment Observation Window + Hands (ANOM-08!)
const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 2.2), ribMat);
winFrame.position.set(CORRIDOR_W / 2 - 0.05, 1.72, -6.8);
scene.add(winFrame);
const winGlass = new THREE.Mesh(
  new THREE.PlaneGeometry(2.0, 1.15),
  new THREE.MeshStandardMaterial({ color: 0x0e1d24, roughness: 0.18, metalness: 0.75, transparent: true, opacity: 0.76 })
);
winGlass.rotation.y = -Math.PI / 2;
winGlass.position.set(CORRIDOR_W / 2 - 0.13, 1.72, -6.8);
scene.add(winGlass);

const windowHandsGroup = new THREE.Group();
windowHandsGroup.position.set(CORRIDOR_W / 2 - 0.09, 1.65, -6.8);
const paleHandMat = new THREE.MeshBasicMaterial({ color: 0xd9cfc4 });
[-0.32, 0.32].forEach((hz) => {
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.18), paleHandMat);
  palm.position.set(0, 0, hz);
  windowHandsGroup.add(palm);
  for (let f = -2; f <= 2; f++) {
    const finger = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.028), paleHandMat);
    finger.position.set(0, 0.16 - Math.abs(f) * 0.015, hz + f * 0.038);
    windowHandsGroup.add(finger);
  }
});
windowHandsGroup.visible = false;
scene.add(windowHandsGroup);

// Fire Extinguisher on Right Wall
const extCyl = new THREE.Mesh(
  new THREE.CylinderGeometry(0.09, 0.09, 0.56, 12),
  new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.3 })
);
extCyl.position.set(CORRIDOR_W / 2 - 0.16, 0.92, -13.6);
scene.add(extCyl);

// 6. Hidden UV Floor Footprints (ANOM-06: glows ONLY under UV Lamp [F]!)
const uvFootMat = new THREE.MeshBasicMaterial({
  map: createUVFootprintsTexture(),
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const uvFootMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 8.8), uvFootMat);
uvFootMesh.rotation.x = -Math.PI / 2;
uvFootMesh.position.set(0, 0.018, -8.5);
uvFootMesh.visible = false;
scene.add(uvFootMesh);

// 7. Tall Hallway Watcher 3D Entity (ANOM-04!)
const watcherGroup = new THREE.Group();
const darkBodyMat = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.95 });
const wTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.35, 10), darkBodyMat);
wTorso.position.y = 1.65;
const wHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), darkBodyMat);
wHead.scale.set(0.85, 1.3, 0.9);
wHead.position.y = 2.48;
const wEyeMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
const wEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), wEyeMat);
wEyeL.position.set(-0.055, 2.5, 0.125);
const wEyeR = wEyeL.clone();
wEyeR.position.x = 0.055;
const wLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.05, 8), darkBodyMat);
wLegL.position.set(-0.1, 0.52, 0);
const wLegR = wLegL.clone();
wLegR.position.x = 0.1;
const wArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 1.25, 8), darkBodyMat);
wArmL.position.set(-0.24, 1.5, 0);
const wArmR = wArmL.clone();
wArmR.position.x = 0.24;
watcherGroup.add(wTorso, wHead, wEyeL, wEyeR, wLegL, wLegR, wArmL, wArmR);
watcherGroup.position.set(0.15, 0, -18.8);
watcherGroup.visible = false;
scene.add(watcherGroup);

// 8. Toxic Bio-Spore Leak + Particles (ANOM-09!)
const sporeGroup = new THREE.Group();
const sporePuddle = new THREE.Mesh(
  new THREE.CircleGeometry(1.45, 20),
  new THREE.MeshBasicMaterial({ color: 0x26e87c, transparent: true, opacity: 0.55 })
);
sporePuddle.rotation.x = -Math.PI / 2;
sporePuddle.position.set(-0.3, 0.022, -12.4);
const sporeLight = new THREE.PointLight(0x28ff86, 2.6, 8.5, 1.5);
sporeLight.position.set(-0.3, 1.2, -12.4);
sporeGroup.add(sporePuddle, sporeLight);
const sporeOrbs = [];
for (let i = 0; i < 24; i++) {
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045 + Math.random() * 0.04, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0x4dff9e, transparent: true, opacity: 0.72 })
  );
  orb.userData = {
    bx: -0.9 + Math.random() * 1.4,
    bz: -13.4 + Math.random() * 2.0,
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.0
  };
  sporeGroup.add(orb);
  sporeOrbs.push(orb);
}
sporeGroup.visible = false;
scene.add(sporeGroup);

// 9. Flickering Shadow Runner (ANOM-10!)
const shadowRunner = new THREE.Group();
const srBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.85, 8), new THREE.MeshBasicMaterial({ color: 0x050507 }));
srBody.position.y = 0.95;
const srHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), new THREE.MeshBasicMaterial({ color: 0x050507 }));
srHead.position.y = 2.02;
shadowRunner.add(srBody, srHead);
shadowRunner.position.set(0, 0, -16.8);
shadowRunner.visible = false;
scene.add(shadowRunner);

// ==================== CORRIDOR ANOMALY SETUP ====================
function pickAnomalyForLoop(loopNum) {
  if (loopNum === 8 || loopNum === 0) return null; // B1-8 is clean reference; B1-0 is Surface Escape!
  // 68% anomaly chance on B1-7..B1-1 for brisk engaging tension
  if (Math.random() > 0.68) return null;
  const undiscovered = ANOMALIES.filter((a) => !save.discovered.includes(a.id));
  const pool = undiscovered.length > 0 && Math.random() < 0.78 ? undiscovered : ANOMALIES;
  return pool[Math.floor(Math.random() * pool.length)];
}

function configureCorridor(loopNum, forcedAnomaly = undefined) {
  currentLoop = loopNum;
  currentAnomaly = forcedAnomaly !== undefined ? forcedAnomaly : pickAnomalyForLoop(loopNum);
  exploredDeepEnough = false;

  // Reset player cleanly facing forward down the corridor
  player.x = 0;
  player.z = 7.4;
  player.yaw = 0;
  player.pitch = 0;

  // Reset all visual anomaly states to clean baseline
  const isInvertedSign = currentAnomaly?.id === 'inverted_sign';
  if (sectorSignMat.map) sectorSignMat.map.dispose();
  sectorSignMat.map = createSectorSignTexture(currentLoop, isInvertedSign);
  sectorSignMat.needsUpdate = true;

  uvGraffitiMesh.visible = currentAnomaly?.id === 'uv_graffiti';
  uvGraffitiMat.opacity = 0;

  uvFootMesh.visible = currentAnomaly?.id === 'uv_footprints';
  uvFootMat.opacity = 0;

  const isCrimson = currentAnomaly?.id === 'crimson_lights';
  lampGlassMat.color.setHex(isCrimson ? 0xff2b3d : currentLoop === 0 ? 0xfff8dc : 0xffd18c);
  corridorLamps.forEach((l) => {
    l.pt.color.setHex(isCrimson ? 0xff1e2e : currentLoop === 0 ? 0xfff0c2 : 0xffb566);
    l.pt.intensity = currentLoop === 0 ? 3.2 : 2.4;
  });

  watcherGroup.visible = currentAnomaly?.id === 'hallway_watcher';
  watcherGroup.position.set(0.15, 0, -18.8);

  const isStalkCctv = currentAnomaly?.id === 'stalking_cctv';
  cctvLensMat.color.setHex(isStalkCctv ? 0xff1a2b : 0x25c470);
  cctvHead.rotation.set(0.25, -0.4, 0);

  posterMat.map = currentAnomaly?.id === 'corrupted_poster' ? posterCorruptTex : posterNormalTex;
  posterMat.needsUpdate = true;

  windowHandsGroup.visible = currentAnomaly?.id === 'window_hands';
  sporeGroup.visible = currentAnomaly?.id === 'spore_leak';
  shadowRunner.visible = currentAnomaly?.id === 'shadow_runner';

  // Far door glows daylight gold on B1-0 Escape!
  farDoorMat.map = currentLoop === 0 ? farDoorEscapeTex : farDoorNormalTex;
  farDoorMat.emissive.setHex(currentLoop === 0 ? 0x8a6d1c : 0x062014);
  farDoorMat.emissiveIntensity = currentLoop === 0 ? 1.15 : 0.45;
  farDoorMat.needsUpdate = true;
  escapeLight.intensity = currentLoop === 0 ? 4.8 : 0;

  renderLoopPips();
  updateCommsForLoop();
}

function handleDoorDecision(action) {
  if (transitioning || gameState !== 'PLAYING') return;
  transitioning = true;

  // B1-0 Final Escape!
  if (currentLoop === 0 && action === 'proceed') {
    transitionCurtain.classList.add('show');
    audio.playEscapeFanfare();
    setTimeout(() => {
      transitionCurtain.classList.remove('show');
      transitioning = false;
      triggerVictory();
    }, 450);
    return;
  }

  const hasAnom = Boolean(currentAnomaly);
  const correct = (action === 'proceed' && !hasAnom) || (action === 'back' && hasAnom);

  if (hasAnom) {
    unlockAnomaly(currentAnomaly);
  }

  transitionCurtain.classList.add('show');
  if (correct) {
    audio.playAdvanceChime();
    triggerFlash('safe');
    const nextLoop = Math.max(0, currentLoop - 1);
    if (nextLoop < save.bestLoopReached) {
      save.bestLoopReached = nextLoop;
      writeSave(save);
    }
    showToast(
      hasAnom
        ? t('toastAdvanceAnom', { name: currentAnomaly.name[lang], n: nextLoop })
        : t('toastAdvanceClean', { n: nextLoop }),
      'success'
    );
    setTimeout(() => {
      configureCorridor(nextLoop);
      transitionCurtain.classList.remove('show');
      transitioning = false;
    }, 340);
  } else {
    mistakes += 1;
    audio.playResetSting();
    triggerFlash('danger');
    showToast(
      hasAnom
        ? t('toastWrongMissed', { name: currentAnomaly.name[lang] })
        : t('toastWrongFalse'),
      'danger'
    );
    setTimeout(() => {
      configureCorridor(8, null); // Always reset to clean B1-8 baseline!
      transitionCurtain.classList.remove('show');
      transitioning = false;
    }, 460);
  }
}

function triggerVictory() {
  gameState = 'VICTORY';
  exitPointerLockSafe();
  audio.setUVHum(false);
  save.clears += 1;
  save.bestLoopReached = 0;
  if (!save.bestTimeSec || runSeconds < save.bestTimeSec) {
    save.bestTimeSec = Math.round(runSeconds);
  }
  writeSave(save);
  renderTitleStats();

  document.getElementById('win-time').textContent = formatTime(runSeconds);
  document.getElementById('win-mistakes').textContent = String(mistakes);
  document.getElementById('win-anoms').textContent = `${save.discovered.length} / ${ANOMALIES.length}`;
  hudEl.classList.add('hidden');
  crosshairEl.classList.add('hidden');
  victoryScreen.classList.remove('hidden');
}

// ==================== GAME FLOW CONTROLS ====================
function startRun() {
  audio.init();
  save.runs += 1;
  writeSave(save);

  gameState = 'PLAYING';
  runSeconds = 0;
  mistakes = 0;
  uvBattery = 100;
  uvOn = false;
  flashlightOn = true;
  updateToolButtons();

  titleScreen.classList.add('hidden');
  victoryScreen.classList.add('hidden');
  pauseModal.classList.add('hidden');
  logModal.classList.add('hidden');
  hudEl.classList.remove('hidden');
  crosshairEl.classList.remove('hidden');
  lookBanner.classList.remove('hidden');

  configureCorridor(8, null);
}

function setPaused(paused) {
  if (gameState !== 'PLAYING' && gameState !== 'PAUSED') return;
  gameState = paused ? 'PAUSED' : 'PLAYING';
  pauseModal.classList.toggle('hidden', !paused);
  if (paused) {
    exitPointerLockSafe();
    audio.setUVHum(false);
  }
}

function backToTitle() {
  exitPointerLockSafe();
  audio.setUVHum(false);
  gameState = 'TITLE';
  hudEl.classList.add('hidden');
  crosshairEl.classList.add('hidden');
  pauseModal.classList.add('hidden');
  victoryScreen.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  renderTitleStats();
}

function toggleUV() {
  if (gameState !== 'PLAYING') return;
  if (!uvOn && uvBattery <= 5) {
    showToast(t('toastUvEmpty'), 'danger');
    return;
  }
  uvOn = !uvOn;
  audio.playClick(uvOn ? 880 : 420);
  audio.setUVHum(uvOn);
  updateToolButtons();
}

function toggleFlashlight() {
  if (gameState !== 'PLAYING') return;
  flashlightOn = !flashlightOn;
  audio.playClick(flashlightOn ? 620 : 340);
  updateToolButtons();
}

function updateToolButtons() {
  btnUvHud.classList.toggle('active', uvOn);
  btnFlashHud.classList.toggle('active', flashlightOn);
  uvVignette.classList.toggle('active', uvOn);
  crosshairEl.classList.toggle('uv-on', uvOn);
  flashlight.intensity = flashlightOn ? 4.2 : 0;
  uvLight.intensity = uvOn ? 5.6 : 0;
}

function exitPointerLockSafe() {
  if (document.pointerLockElement) {
    document.exitPointerLock?.();
  }
}

// ==================== INPUT EVENTS ====================
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyF' && gameState === 'PLAYING') {
    toggleUV();
  } else if (e.code === 'KeyL' && gameState === 'PLAYING') {
    toggleFlashlight();
  } else if (e.code === 'KeyM') {
    muted = !muted;
    audio.setMuted(muted);
    btnMuteHud.textContent = muted ? '🔇' : '🔊';
  } else if (e.code === 'KeyH') {
    if (gameState === 'PLAYING') {
      exitPointerLockSafe();
      logModal.classList.toggle('hidden');
    } else if (!logModal.classList.contains('hidden')) {
      logModal.classList.add('hidden');
    }
  } else if (e.code === 'Escape') {
    if (!logModal.classList.contains('hidden')) {
      logModal.classList.add('hidden');
    } else if (gameState === 'PLAYING') {
      setPaused(true);
    } else if (gameState === 'PAUSED') {
      setPaused(false);
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Pointer Lock + Mouse Drag Look (works with or without Pointer Lock!)
renderer.domElement.addEventListener('mousedown', (e) => {
  if (gameState !== 'PLAYING') return;
  audio.init();
  draggingLook = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  if (!document.pointerLockElement && renderer.domElement.requestPointerLock) {
    try {
      renderer.domElement.requestPointerLock();
    } catch {}
  }
});

window.addEventListener('mouseup', () => {
  draggingLook = false;
});

window.addEventListener('mousemove', (e) => {
  if (gameState !== 'PLAYING') return;
  if (document.pointerLockElement === renderer.domElement) {
    player.yaw -= e.movementX * 0.0024;
    player.pitch = Math.max(-0.72, Math.min(0.72, player.pitch - e.movementY * 0.0022));
    lookBanner.classList.add('hidden');
  } else if (draggingLook) {
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    player.yaw -= dx * 0.0042;
    player.pitch = Math.max(-0.72, Math.min(0.72, player.pitch - dy * 0.0036));
    lookBanner.classList.add('hidden');
  }
});

// Mobile touch drag-to-look on canvas
renderer.domElement.addEventListener('touchstart', (e) => {
  if (gameState !== 'PLAYING' || e.touches.length !== 1) return;
  audio.init();
  draggingLook = true;
  lastPointerX = e.touches[0].clientX;
  lastPointerY = e.touches[0].clientY;
}, { passive: true });

renderer.domElement.addEventListener('touchmove', (e) => {
  if (gameState !== 'PLAYING' || !draggingLook || e.touches.length !== 1) return;
  const dx = e.touches[0].clientX - lastPointerX;
  const dy = e.touches[0].clientY - lastPointerY;
  lastPointerX = e.touches[0].clientX;
  lastPointerY = e.touches[0].clientY;
  player.yaw -= dx * 0.0052;
  player.pitch = Math.max(-0.68, Math.min(0.68, player.pitch - dy * 0.0044));
}, { passive: true });

renderer.domElement.addEventListener('touchend', () => {
  draggingLook = false;
});

// Virtual D-Pad & Mobile Buttons
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.getAttribute('data-move');
  const on = (e) => { e.preventDefault(); touchMove[dir] = true; };
  const off = (e) => { e.preventDefault(); touchMove[dir] = false; };
  btn.addEventListener('touchstart', on, { passive: false });
  btn.addEventListener('touchend', off, { passive: false });
  btn.addEventListener('mousedown', on);
  btn.addEventListener('mouseup', off);
  btn.addEventListener('mouseleave', off);
});

const bindHoldBtn = (id, key) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('touchstart', (e) => { e.preventDefault(); touchMove[key] = true; }, { passive: false });
  el.addEventListener('touchend', (e) => { e.preventDefault(); touchMove[key] = false; }, { passive: false });
  el.addEventListener('mousedown', () => { touchMove[key] = true; });
  el.addEventListener('mouseup', () => { touchMove[key] = false; });
  el.addEventListener('mouseleave', () => { touchMove[key] = false; });
};
bindHoldBtn('touch-turn-l', 'turnL');
bindHoldBtn('touch-turn-r', 'turnR');
document.getElementById('touch-uv')?.addEventListener('click', toggleUV);

// UI Button Bindings
document.getElementById('btn-start').addEventListener('click', startRun);
document.getElementById('btn-play-again').addEventListener('click', startRun);
document.getElementById('btn-restart-pause').addEventListener('click', startRun);
document.getElementById('btn-win-menu').addEventListener('click', backToTitle);
document.getElementById('btn-menu-pause').addEventListener('click', backToTitle);
document.getElementById('btn-resume').addEventListener('click', () => setPaused(false));
document.getElementById('btn-resume-x').addEventListener('click', () => setPaused(false));
document.getElementById('btn-pause-hud').addEventListener('click', () => setPaused(true));
btnUvHud.addEventListener('click', toggleUV);
btnFlashHud.addEventListener('click', toggleFlashlight);
btnMuteHud.addEventListener('click', () => {
  muted = !muted;
  audio.setMuted(muted);
  btnMuteHud.textContent = muted ? '🔇' : '🔊';
});
document.getElementById('btn-log-hud').addEventListener('click', () => {
  exitPointerLockSafe();
  logModal.classList.remove('hidden');
});
document.getElementById('btn-title-log').addEventListener('click', () => logModal.classList.remove('hidden'));
document.getElementById('btn-close-log').addEventListener('click', () => logModal.classList.add('hidden'));

const flipLang = () => {
  lang = lang === 'vi' ? 'en' : 'vi';
  applyLocalization();
};
btnLangHud.addEventListener('click', flipLang);
document.getElementById('btn-title-lang').addEventListener('click', flipLang);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==================== MAIN 60FPS ANIMATION LOOP ====================
const clock = new THREE.Clock();
const camForward = new THREE.Vector3();
const tmpVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (gameState === 'PLAYING' && !transitioning) {
    runSeconds += dt;
    hudTimer.textContent = formatTime(runSeconds);

    // Smooth Q/E or touch turning
    if (keys.KeyQ || touchMove.turnL) player.yaw += 1.85 * dt;
    if (keys.KeyE || touchMove.turnR) player.yaw -= 1.85 * dt;

    // Movement vector relative to yaw
    let fwd = 0;
    let strafe = 0;
    if (keys.KeyW || keys.ArrowUp || touchMove.forward) fwd += 1;
    if (keys.KeyS || keys.ArrowDown || touchMove.backward) fwd -= 1;
    if (keys.KeyD || keys.ArrowRight || touchMove.right) strafe += 1;
    if (keys.KeyA || keys.ArrowLeft || touchMove.left) strafe -= 1;

    const moving = fwd !== 0 || strafe !== 0;
    const sprinting = Boolean(keys.ShiftLeft || keys.ShiftRight);
    const speed = sprinting ? 5.1 : 3.35;

    if (moving) {
      lookBanner.classList.add('hidden');
      const len = Math.hypot(fwd, strafe) || 1;
      fwd /= len;
      strafe /= len;
      const sinY = Math.sin(player.yaw);
      const cosY = Math.cos(player.yaw);
      player.x += (-sinY * fwd + cosY * strafe) * speed * dt;
      player.z += (-cosY * fwd - sinY * strafe) * speed * dt;

      // Clamp corridor walls
      player.x = Math.max(-CORRIDOR_W / 2 + 0.55, Math.min(CORRIDOR_W / 2 - 0.55, player.x));
      player.z = Math.max(-21.8, Math.min(10.0, player.z));

      // Head bob + footsteps
      player.bobPhase += dt * (sprinting ? 12.5 : 8.5);
      player.stepAccum += dt * (sprinting ? 2.6 : 1.75);
      if (player.stepAccum >= 1) {
        player.stepAccum = 0;
        audio.playFootstep(sprinting);
      }
    }

    if (player.z < 2.2) {
      exploredDeepEnough = true;
    }

    // Check Proceed (Far Door) & Turn Back (Lift #04 Door) triggers
    if (player.z <= -20.2) {
      handleDoorDecision('proceed');
    } else if (exploredDeepEnough && player.z >= 9.15) {
      handleDoorDecision('back');
    }

    // UV Battery Drain & Recharge
    if (uvOn) {
      uvBattery = Math.max(0, uvBattery - 13 * dt);
      if (uvBattery <= 0) {
        uvOn = false;
        audio.setUVHum(false);
        updateToolButtons();
        showToast(t('toastUvEmpty'), 'danger');
      }
    } else {
      uvBattery = Math.min(100, uvBattery + 19 * dt);
    }
    hudUvPct.textContent = `${Math.round(uvBattery)}%`;

    // Real 3D UV beam illumination for ANOM-02 (Wall Graffiti) & ANOM-06 (Floor Footprints)
    camera.getWorldDirection(camForward);
    if (uvGraffitiMesh.visible) {
      let targetOp = 0;
      if (uvOn) {
        tmpVec.copy(uvGraffitiMesh.position).sub(camera.position);
        const dist = tmpVec.length();
        const dot = tmpVec.normalize().dot(camForward);
        if (dist < 13 && dot > 0.72) targetOp = Math.min(1, (dot - 0.72) * 3.8);
      }
      uvGraffitiMat.opacity += (targetOp - uvGraffitiMat.opacity) * Math.min(1, dt * 10);
    }
    if (uvFootMesh.visible) {
      let targetOp = 0;
      if (uvOn) {
        tmpVec.set(0, 0.05, Math.max(-13, Math.min(-4, player.z - 2.8))).sub(camera.position);
        const dist = tmpVec.length();
        const dot = tmpVec.normalize().dot(camForward);
        if (dist < 14 && dot > 0.58) targetOp = Math.min(0.95, (dot - 0.58) * 2.8);
      }
      uvFootMat.opacity += (targetOp - uvFootMat.opacity) * Math.min(1, dt * 10);
    }

    // Dynamic Anomaly Animations!
    if (currentAnomaly?.id === 'crimson_lights') {
      const pulse = 1.65 + Math.sin(elapsed * 4.5) * 0.85;
      corridorLamps.forEach((l) => { l.pt.intensity = pulse; });
    } else if (currentAnomaly?.id === 'shadow_runner') {
      const strobe = Math.sin(elapsed * 26) > 0.15 ? 2.6 : 0.25;
      corridorLamps.forEach((l) => { l.pt.intensity = strobe; });
      shadowRunner.position.x = Math.sin(elapsed * 3.8) * 1.45;
      shadowRunner.visible = Math.sin(elapsed * 9) > -0.35;
    } else {
      // Subtle realistic industrial flicker on lamp #3
      corridorLamps[2].pt.intensity = (currentLoop === 0 ? 3.2 : 2.4) + (Math.sin(elapsed * 19) > 0.92 ? -0.45 : 0);
    }

    if (currentAnomaly?.id === 'stalking_cctv') {
      cctvHead.lookAt(player.x, player.y, player.z);
    }

    if (currentAnomaly?.id === 'hallway_watcher') {
      watcherGroup.rotation.z = Math.sin(elapsed * 1.7) * 0.06;
      if (player.z < -4 && watcherGroup.position.z < -15.5) {
        watcherGroup.position.z += 0.35 * dt;
      }
    }

    if (currentAnomaly?.id === 'window_hands') {
      const tap = Math.abs(Math.sin(elapsed * 6.5));
      windowHandsGroup.position.x = CORRIDOR_W / 2 - 0.08 - tap * 0.05;
      if (Math.abs(player.z - -6.8) < 6.5 && elapsed - lastKnockTime > 2.4) {
        lastKnockTime = elapsed;
        audio.playGlassKnock();
      }
    }

    if (currentAnomaly?.id === 'spore_leak') {
      sporeOrbs.forEach((o) => {
        const u = o.userData;
        o.position.set(
          u.bx + Math.sin(elapsed * u.speed + u.phase) * 0.25,
          ((elapsed * u.speed * 0.45 + u.phase) % 2.6),
          u.bz + Math.cos(elapsed * u.speed + u.phase) * 0.25
        );
      });
    }

    // Apply camera transform
    const bobY = moving ? Math.sin(player.bobPhase) * 0.048 : Math.sin(elapsed * 1.6) * 0.008;
    camera.position.set(player.x, player.y + bobY, player.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
  } else {
    // Atmospheric idle title camera gently sweeping down Sector B1!
    camera.position.set(Math.sin(elapsed * 0.25) * 0.35, 1.62, 6.2 + Math.cos(elapsed * 0.2) * 0.5);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = Math.sin(elapsed * 0.18) * 0.08;
    camera.rotation.x = -0.04;
  }

  renderer.render(scene, camera);
}

// Initial bootstrap
configureCorridor(8, null);
applyLocalization();
try {
  if (new URLSearchParams(window.location.search).get('openLog') === '1') {
    logModal.classList.remove('hidden');
  }
} catch {}
animate();

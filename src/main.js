import { ElevatorScene } from './engine/scene.js';
import { HorrorAudio } from './audio.js';
import { createI18n } from './i18n.js';
import { GameController, MAX_CABIN_CAPACITY, writeSaveData } from './game/gameController.js';
import { ANOMALY_TYPES, ALL_DOSSIER_IDS, MEDALS, LORE_LOGS, MAPS_CONFIG } from './data/entities.js';

// Bootstrap 3D Scene, Audio, i18n, and GameController
const canvas = document.getElementById('game-canvas');
const scene3D = new ElevatorScene(canvas);
const audio = new HorrorAudio();
const i18n = createI18n('vi');

// DOM References
const menuScreen = document.getElementById('menu-screen');
const hudScreen = document.getElementById('hud-screen');
const endingScreen = document.getElementById('ending-screen');
const crtOverlay = document.getElementById('crt-overlay');
const stressVignette = document.getElementById('stress-vignette');
const bioVignette = document.getElementById('bio-vignette');
const thermalOverlay = document.getElementById('thermal-overlay');
const thermalReadout = document.getElementById('thermal-readout');
const glitchFlash = document.getElementById('glitch-flash');
const toastContainer = document.getElementById('toast-container');

const hudFloor = document.getElementById('hud-floor');
const hudRescued = document.getElementById('hud-rescued');
const hudCabinCap = document.getElementById('hud-cabin-cap');
const hudCabinWeight = document.getElementById('hud-cabin-weight');
const hudScore = document.getElementById('hud-score');
const hudStreak = document.getElementById('hud-streak');
const hudMoraleFill = document.getElementById('hud-morale-fill');
const hudO2Item = document.getElementById('hud-o2-item');
const hudO2Fill = document.getElementById('hud-o2-fill');
const hudO2Pct = document.getElementById('hud-o2-pct');
const hudDistItem = document.getElementById('hud-dist-item');
const hudDistVal = document.getElementById('hud-dist-val');
const crewPerksStrip = document.getElementById('crew-perks-strip');
const hudBatteryBtn = document.getElementById('hud-battery-btn');
const hudObjBtn = document.getElementById('hud-obj-btn');
const hudMuteBtn = document.getElementById('hud-mute-btn');
const objectivesPanel = document.getElementById('objectives-panel');
const objectivesClose = document.getElementById('objectives-close');
const objectivesList = document.getElementById('objectives-list');
const objCountEl = document.getElementById('obj-count');
const inspCollapseBtn = document.getElementById('insp-collapse-btn');

const alertBanner = document.getElementById('alert-banner');
const alertText = document.getElementById('alert-text');
const alertBarWrap = document.getElementById('alert-bar-wrap');
const alertBarFill = document.getElementById('alert-bar-fill');

const manifestList = document.getElementById('manifest-list');
const radioBox = document.getElementById('radio-box');
const radioText = document.getElementById('radio-text');
const intercomBox = document.getElementById('intercom-box');
const intercomText = document.getElementById('intercom-text');

const ctrlUV = document.getElementById('ctrl-uv');
const uvBarFill = document.getElementById('uv-bar-fill');
const uvPct = document.getElementById('uv-pct');
const ctrlEMP = document.getElementById('ctrl-emp');
const empChargesEl = document.getElementById('emp-charges');
const ctrlZoom = document.getElementById('ctrl-zoom');
const ctrlIntercom = document.getElementById('ctrl-intercom');
const intercomStatus = document.getElementById('intercom-status');
const ctrlAdmit = document.getElementById('ctrl-admit');
const ctrlClose = document.getElementById('ctrl-close');
const ctrlCloseLabel = document.getElementById('ctrl-close-label');
const ctrlCloseKey = document.getElementById('ctrl-close-key');
const ctrlCctv = document.getElementById('ctrl-cctv');
const ctrlMirror = document.getElementById('ctrl-mirror');
const ctrlVent = document.getElementById('ctrl-vent');
const ctrlThermal = document.getElementById('ctrl-thermal');
const ctrlBreaker = document.getElementById('ctrl-breaker');
const breakerBarFill = document.getElementById('breaker-bar-fill');

const manifestPanel = document.getElementById('manifest-panel');
const inspectionPanel = document.getElementById('inspection-panel');
const inspCaseBadge = document.getElementById('insp-case-badge');
const inspStamp = document.getElementById('insp-stamp');
const inspCodewordVal = document.getElementById('insp-codeword-val');
const inspCabinStrip = document.getElementById('insp-cabin-strip');
const regName = document.getElementById('reg-name');
const regRoom = document.getElementById('reg-room');
const regRole = document.getElementById('reg-role');
const idName = document.getElementById('id-name');
const idRoom = document.getElementById('id-room');
const idCode = document.getElementById('id-code');
const idExpiry = document.getElementById('id-expiry');
const idSeal = document.getElementById('id-seal');
const inspBioReadout = document.getElementById('insp-bio-readout');
const inspAskIdBtn = document.getElementById('insp-ask-id');
const inspAskCodeBtn = document.getElementById('insp-ask-code');
const inspBioScanBtn = document.getElementById('insp-bio-scan');
const inspCallRoomBtn = document.getElementById('insp-call-room');
const idPhotoCanvas = document.getElementById('id-photo-canvas');
const ecgCanvas = document.getElementById('ecg-canvas');
const ecgCtx = ecgCanvas.getContext('2d');

let lastManifestKey = '';
let lastCrewKey = '';
let lastObjKey = '';
let lastPhotoKey = '';
let lastModePlayed = 'story';
let activeEcgState = { scanned: false, bpm: 88, abnormal: false };
let ecgPhase = 0;

function drawIdPhotoPortrait(arch) {
  if (!idPhotoCanvas || !arch) return;
  const ctx = idPhotoCanvas.getContext('2d');
  const w = idPhotoCanvas.width;
  const h = idPhotoCanvas.height;

  // Institutional photo backdrop
  ctx.fillStyle = '#202b33';
  ctx.fillRect(0, 0, w, h);

  // Subtle photo grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = 10; y < h; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const coatHex = '#' + arch.coatColor.toString(16).padStart(6, '0');
  const hairHex = '#' + arch.hairColor.toString(16).padStart(6, '0');
  const accHex = '#' + arch.accentColor.toString(16).padStart(6, '0');

  // Shoulders / Coat
  ctx.fillStyle = coatHex;
  ctx.beginPath();
  ctx.ellipse(w / 2, h + 4, 24, 22, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Collar accent
  ctx.fillStyle = accHex;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 5, h - 14);
  ctx.lineTo(w / 2 + 5, h - 14);
  ctx.lineTo(w / 2, h - 4);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = arch.skinTone;
  ctx.fillRect(w / 2 - 4, 36, 8, 9);

  // Head
  ctx.beginPath();
  ctx.ellipse(w / 2, 26, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Hat accessory
  ctx.fillStyle = hairHex;
  ctx.beginPath();
  ctx.ellipse(w / 2, 17, 12, 6, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  if (arch.accessory === 'hardhat') {
    ctx.fillStyle = accHex;
    ctx.beginPath();
    ctx.arc(w / 2, 17, 12, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w / 2 - 14, 15, 28, 3);
  } else if (arch.accessory === 'cap') {
    ctx.fillStyle = coatHex;
    ctx.fillRect(w / 2 - 12, 11, 24, 6);
    ctx.fillRect(w / 2 - 10, 16, 22, 2);
  } else if (arch.accessory === 'nurse_cap') {
    ctx.fillStyle = accHex;
    ctx.fillRect(w / 2 - 9, 8, 18, 6);
    ctx.fillStyle = '#c92a2a';
    ctx.fillRect(w / 2 - 1, 9, 2, 4);
    ctx.fillRect(w / 2 - 2, 10, 4, 2);
  }

  // Eyes & Mouth
  ctx.fillStyle = '#181818';
  ctx.fillRect(w / 2 - 5, 24, 2.5, 2.5);
  ctx.fillRect(w / 2 + 2.5, 24, 2.5, 2.5);

  if (arch.faceSeed === 2 || arch.faceSeed === 5) {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(w / 2 - 8, 22, 6, 5);
    ctx.strokeRect(w / 2 + 1.5, 22, 6, 5);
  }

  ctx.strokeStyle = '#63372f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 3.5, 32);
  ctx.lineTo(w / 2 + 3.5, 32);
  ctx.stroke();

  // Subtle ID card scan gloss
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.55, 0);
  ctx.lineTo(0, h * 0.6);
  ctx.closePath();
  ctx.fill();
}

function updateECGCanvas(dt) {
  if (!ecgCtx || inspectionPanel.classList.contains('hidden')) return;
  const w = ecgCanvas.width;
  const h = ecgCanvas.height;
  const mid = h / 2;

  ecgCtx.fillStyle = '#030807';
  ecgCtx.fillRect(0, 0, w, h);

  // Faint oscilloscope grid
  ecgCtx.strokeStyle = 'rgba(56, 229, 140, 0.08)';
  ecgCtx.lineWidth = 1;
  ecgCtx.beginPath();
  ecgCtx.moveTo(0, mid);
  ecgCtx.lineTo(w, mid);
  ecgCtx.stroke();

  if (!activeEcgState.scanned) {
    ecgCtx.strokeStyle = 'rgba(130, 155, 150, 0.35)';
    ecgCtx.setLineDash([4, 4]);
    ecgCtx.beginPath();
    ecgCtx.moveTo(0, mid);
    ecgCtx.lineTo(w, mid);
    ecgCtx.stroke();
    ecgCtx.setLineDash([]);
    return;
  }

  const bpm = activeEcgState.bpm;
  const isFlatline = bpm <= 5;
  const speed = isFlatline ? 0 : (bpm / 60) * 1.15;
  ecgPhase = (ecgPhase + dt * speed) % 1000;

  ecgCtx.strokeStyle = activeEcgState.abnormal ? '#ff3b4f' : '#38e58c';
  ecgCtx.shadowColor = activeEcgState.abnormal ? '#ff2233' : '#38e58c';
  ecgCtx.shadowBlur = 5;
  ecgCtx.lineWidth = 1.6;
  ecgCtx.beginPath();

  for (let x = 0; x < w; x += 2) {
    let y = mid;
    if (isFlatline) {
      y = mid + (Math.random() - 0.5) * 0.8;
    } else {
      const cycle = ((x / 58) - ecgPhase) % 1;
      const t = cycle < 0 ? cycle + 1 : cycle;
      if (t > 0.12 && t < 0.18) y = mid - 3;
      else if (t >= 0.24 && t < 0.27) y = mid + 4;
      else if (t >= 0.27 && t < 0.31) y = mid - 11;
      else if (t >= 0.31 && t < 0.35) y = mid + 6;
      else if (t >= 0.44 && t < 0.54) y = mid - 4;
    }
    if (x === 0) ecgCtx.moveTo(x, y);
    else ecgCtx.lineTo(x, y);
  }
  ecgCtx.stroke();
  ecgCtx.shadowBlur = 0;
}

function showToast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2800);
}

const game = new GameController(scene3D, audio, i18n, {
  onHUDUpdate(hud) {
    hudFloor.textContent = hud.floor < 10 && hud.floor >= 0 ? `0${hud.floor}` : String(hud.floor);
    hudRescued.textContent = String(hud.rescuedTotal);
    hudCabinCap.textContent = `${hud.cabinPassengers.length}/${MAX_CABIN_CAPACITY}`;
    hudCabinWeight.textContent = `${hud.cabinWeight} kg`;
    hudCabinWeight.classList.toggle('hidden', hud.cabinPassengers.length < 4);
    hudCabinWeight.className =
      'weight-tag' +
      (hud.cabinPassengers.length < 4
        ? ' hidden'
        : hud.cabinPassengers.length >= MAX_CABIN_CAPACITY
        ? ' danger'
        : ' warn');
    hudScore.textContent = String(hud.score);
    if (hud.streak >= 2) {
      hudStreak.classList.remove('hidden');
      hudStreak.textContent = `${hud.streak}🔥 x${hud.streakMult}`;
    } else {
      hudStreak.classList.add('hidden');
    }

    // Dynamic stress heartbeat vignette pulse around screen edges
    stressVignette.style.opacity = String(Math.min(0.85, (hud.stressLevel || 0) * 0.78));

    // Map 2 (Hospital C) Toxic Bio-Spore Oxygen HUD & Green Vignette
    const isHospital = hud.mapId === 'hospital';
    const isReactor = hud.mapId === 'reactor';
    hudO2Item.classList.toggle('hidden', !isHospital);
    ctrlVent.classList.toggle('hidden', !isHospital);
    ctrlThermal.classList.toggle('hidden', !isReactor);
    if (isHospital) {
      const o2Val = Math.round(hud.oxygen ?? 100);
      hudO2Fill.style.width = `${o2Val}%`;
      hudO2Pct.textContent = `${o2Val}%`;
      hudO2Fill.style.background = o2Val > 55 ? '#38e58c' : o2Val > 28 ? '#f4a261' : '#ff3848';
      bioVignette.style.opacity = String(Math.max(0, Math.min(0.88, (65 - o2Val) / 65)));
      ctrlVent.classList.toggle('urgent', o2Val <= 35);
    } else {
      bioVignette.style.opacity = '0';
    }

    // Map 3 (Reactor B3) Live FLIR Thermal Visor Overlay & Temp Readout
    const thermalOn = isReactor && Boolean(hud.thermalActive);
    ctrlThermal.classList.toggle('active', thermalOn);
    thermalOverlay.classList.toggle('hidden', !thermalOn);
    if (thermalOn) {
      thermalReadout.textContent = hud.thermalLabel || '36.8°C';
      thermalReadout.className = `sig-${hud.thermalSig || 'warm'}`;
    }

    hudMoraleFill.style.width = `${hud.morale}%`;
    hudMoraleFill.style.background =
      hud.morale > 60 ? '#38e58c' : hud.morale > 30 ? '#f4a261' : '#e63946';

    // Live Hallway Proximity Radar (meters to doorway)
    if (hud.distanceMeters !== null && hud.distanceMeters !== undefined && hud.state !== 'DESCENDING') {
      hudDistItem.classList.remove('hidden');
      const d = hud.distanceMeters;
      hudDistVal.textContent = d <= 0.2 ? '0.0m!' : `${d.toFixed(1)}m`;
      hudDistVal.className = 'dist-val' + (d <= 2.6 ? ' danger' : d <= 5.5 ? ' warn' : '');
    } else {
      hudDistItem.classList.add('hidden');
    }

    // Active Crew Perks Strip (shows rescued survivors' live buffs!)
    const crewKey = `${i18n.getLang()}:${hud.guardSaveUsed ? 1 : 0}:${hud.cabinPassengers.map((p) => p.id).join(',')}`;
    if (crewKey !== lastCrewKey) {
      lastCrewKey = crewKey;
      renderCrewPerks(hud.cabinPassengers, hud.guardSaveUsed);
    }

    // Reserve Battery [H] pill state
    if (hudBatteryBtn) {
      hudBatteryBtn.classList.toggle('spent', !hud.reserveBatteryReady);
      hudBatteryBtn.classList.toggle('urgent', Boolean(hud.reserveBatteryReady && hud.uvBattery <= 25));
    }

    // Shift Contracts Mini-Panel
    const objs = hud.objectives || [];
    const objKey = `${i18n.getLang()}:${objs.map((o) => `${o.id}:${o.progress}:${o.done ? 1 : 0}`).join('|')}`;
    if (objKey !== lastObjKey) {
      lastObjKey = objKey;
      renderObjectives(objs);
    }

    // UV / Grid Power bar & EMP charges & active states
    const pwrRounded = Math.round(hud.uvBattery);
    uvBarFill.style.width = `${pwrRounded}%`;
    uvPct.textContent = `${pwrRounded}%`;
    ctrlUV.classList.toggle('active', hud.uvActive);
    ctrlMirror.classList.toggle('active', hud.mirrorActive);
    ctrlCctv.classList.toggle('active', Boolean(hud.cctvActive));
    ctrlZoom.classList.toggle('active', Boolean(hud.zoomActive));
    // Auto-fade Inspection Clipboard while focused on Upper-Left Rear CCTV monitor so view is 100% clear!
    inspectionPanel.classList.toggle('cctv-fade', Boolean(hud.cctvActive));

    const charges = hud.empCharges ?? 0;
    ctrlEMP.classList.toggle('empty', charges <= 0);
    empChargesEl.textContent = charges > 0 ? `${'⚡'.repeat(charges)} ${charges}` : 'EMPTY';

    // Mode-specific control deck buttons (Inspection vs Reflex)
    const isInspectMode = hud.mode === 'inspection';
    ctrlIntercom.classList.toggle('hidden', isInspectMode);
    ctrlAdmit.classList.toggle('hidden', !isInspectMode);

    // Intercom cooldown
    intercomStatus.textContent =
      hud.intercomCooldown > 0 ? `${hud.intercomCooldown.toFixed(1)}s` : 'READY';

    // Door Jam / Door Pry / Cable Snap / Deny / Close visual
    const urgentMash = hud.doorJammed || Boolean(hud.doorPry) || hud.cableSnap > 0;
    ctrlClose.classList.toggle('jammed', urgentMash);
    if (hud.doorJammed || hud.doorPry) {
      ctrlCloseLabel.textContent = i18n.t('btnCloseJam');
      ctrlCloseKey.textContent = 'SPACE';
    } else if (hud.cableSnap > 0) {
      ctrlCloseLabel.textContent = 'BRAKE!';
      ctrlCloseKey.textContent = 'SPACE';
    } else if (isInspectMode) {
      ctrlCloseLabel.textContent = i18n.t('btnDeny');
      ctrlCloseKey.textContent = 'D / SPACE';
    } else {
      ctrlCloseLabel.textContent = i18n.t('btnClose');
      ctrlCloseKey.textContent = 'SPACE';
    }

    // Security Checkpoint Clipboard Panel (Inspection Mode — NO countdown timer bar!)
    const insp = hud.inspection;
    if (isInspectMode && insp && insp.active && insp.paperwork) {
      inspectionPanel.classList.remove('hidden');
      manifestPanel.classList.add('hidden');
      const p = insp.paperwork;
      inspCaseBadge.textContent = i18n.t('inspCaseLabel', {
        num: insp.caseIndex || 1,
        total: insp.caseTotal || 13
      });
      inspCodewordVal.textContent = insp.codeword;

      // Rubber Stamp Slam Animation on Admit / Deny verdict!
      if (insp.verdict === 'admit') {
        inspStamp.classList.remove('hidden', 'denied');
        inspStamp.classList.add('approved');
        inspStamp.textContent = i18n.t('inspStampApproved');
      } else if (insp.verdict === 'deny') {
        inspStamp.classList.remove('hidden', 'approved');
        inspStamp.classList.add('denied');
        inspStamp.textContent = i18n.t('inspStampDenied');
      } else {
        inspStamp.classList.add('hidden');
      }

      regName.textContent = p.registryName;
      regRoom.textContent = p.registryRoom;
      regRole.textContent = i18n.pick(p.registryRoleObj);

      idName.textContent = p.cardName;
      idRoom.textContent = p.cardRoom;
      idCode.textContent = p.cardCode;
      idExpiry.textContent = p.cardExpiry;

      const photoKey = p.photoArchetype ? `${p.photoArchetype.id}:${p.cardCode}` : '';
      if (photoKey && photoKey !== lastPhotoKey) {
        lastPhotoKey = photoKey;
        drawIdPhotoPortrait(p.photoArchetype);
        // Reset user suspicion markers when a fresh resident steps up to the checkpoint!
        document.querySelectorAll('.insp-markable.marked').forEach((el) => el.classList.remove('marked'));
      }

      if (!insp.uvSealScanned) {
        idSeal.textContent = i18n.t('inspSealHidden');
        idSeal.className = 'seal-hidden';
      } else if (p.cardHasUvSeal) {
        idSeal.textContent = i18n.t('inspSealValid');
        idSeal.className = 'seal-valid';
      } else {
        idSeal.textContent = i18n.t('inspSealFake');
        idSeal.className = 'seal-fake';
      }

      activeEcgState = {
        scanned: insp.bioScanned,
        bpm: p.bpm,
        abnormal: p.bioAbnormal
      };

      if (!insp.bioScanned) {
        inspBioReadout.textContent = i18n.t('inspBioIdle');
        inspBioReadout.className = 'insp-bio-idle';
      } else if (p.bioAbnormal) {
        inspBioReadout.textContent = `${p.bpm} BPM • ${p.tempC}°C — ${i18n.t('inspBioDanger')}`;
        inspBioReadout.className = 'insp-bio-bad';
      } else {
        inspBioReadout.textContent = `${p.bpm} BPM • ${p.tempC}°C — ${i18n.t('inspBioNormal')}`;
        inspBioReadout.className = 'insp-bio-ok';
      }

      inspAskIdBtn.classList.toggle('done', insp.askedId);
      inspAskCodeBtn.classList.toggle('done', insp.askedCode);
      inspBioScanBtn.classList.toggle('done', insp.bioScanned);
      inspCallRoomBtn.classList.toggle('done', Boolean(insp.calledRoom));
      inspAskIdBtn.querySelector('.pwr-cost').textContent = insp.askedId ? '✓' : '-8%';
      inspAskCodeBtn.querySelector('.pwr-cost').textContent = insp.askedCode ? '✓' : '-10%';
      inspBioScanBtn.querySelector('.pwr-cost').textContent = insp.bioScanned ? '✓' : '-20%';
      inspCallRoomBtn.querySelector('.pwr-cost').textContent = insp.calledRoom ? '✓' : '-20%';

      if (hud.cabinPassengers.length > 0) {
        inspCabinStrip.classList.remove('hidden');
        inspCabinStrip.textContent =
          `${i18n.t('cabinLabel')}: ` +
          hud.cabinPassengers.map((cp) => `${cp.perkIcon || ''} ${i18n.pick(cp.shortTag)}`).join(' • ');
      } else {
        inspCabinStrip.classList.add('hidden');
      }
    } else {
      inspectionPanel.classList.add('hidden');
      manifestPanel.classList.remove('hidden');
    }

    // Breaker button visibility & progress
    ctrlBreaker.classList.toggle('hidden', !hud.powerOut);
    breakerBarFill.style.width = `${Math.round(hud.breakerProgress * 100)}%`;

    // Center-top alert banner priority: Cable Snap > Door Pry > Busted Ambush > Door Jam > Power Out > Safe Floor > Overload
    if (hud.cableSnap > 0) {
      alertBanner.className = 'alert-banner';
      alertText.textContent = i18n.t('statusCableSnap');
      alertBarWrap.classList.remove('hidden');
      alertBarFill.style.width = `${Math.round(hud.cableSnap * 100)}%`;
    } else if (hud.doorPry) {
      alertBanner.className = 'alert-banner';
      alertText.textContent = i18n.t('statusDoorPry');
      alertBarWrap.classList.remove('hidden');
      alertBarFill.style.width = `${Math.round(hud.doorPry.progress * 100)}%`;
    } else if (hud.bustedAmbush) {
      alertBanner.className = 'alert-banner';
      alertText.textContent = i18n.t('statusBustedAmbush');
      alertBarWrap.classList.add('hidden');
    } else if (hud.doorJammed) {
      alertBanner.className = 'alert-banner';
      alertText.textContent = i18n.t('statusDoorJam');
      alertBarWrap.classList.remove('hidden');
      alertBarFill.style.width = `${Math.round(hud.jamProgress * 100)}%`;
    } else if (hud.powerOut) {
      alertBanner.className = 'alert-banner';
      alertText.textContent = i18n.t('statusPowerOut');
      alertBarWrap.classList.remove('hidden');
      alertBarFill.style.width = `${Math.round(hud.breakerProgress * 100)}%`;
    } else if (hud.state === 'SAFE_FLOOR') {
      alertBanner.className = 'alert-banner safe';
      alertText.textContent = i18n.t('statusSafeFloor', { floor: hud.floor });
      alertBarWrap.classList.add('hidden');
    } else if (hud.cabinPassengers.length >= MAX_CABIN_CAPACITY) {
      alertBanner.className = 'alert-banner';
      alertText.textContent = i18n.t('statusFullCabin');
      alertBarWrap.classList.add('hidden');
    } else {
      alertBanner.classList.add('hidden');
    }

    // Update Cabin Manifest only when passenger list changes
    const manifestKey = `${i18n.getLang()}:${hud.cabinPassengers.map((p) => p.id).join(',')}`;
    if (manifestKey !== lastManifestKey) {
      lastManifestKey = manifestKey;
      renderManifest(hud.cabinPassengers);
    }
  },

  onFeed(text, tone = 'radio') {
    radioText.textContent = text;
    radioBox.className = `comms-box radio-box tone-${tone}`;
  },

  onIntercom(text, glitched = false) {
    if (!text) {
      intercomBox.classList.add('hidden');
      intercomText.textContent = '';
      return;
    }
    intercomBox.classList.remove('hidden');
    intercomBox.classList.toggle('glitched', glitched);
    const hasPrefix = text.startsWith('ĐIỆN THOẠI') || text.startsWith('PHONE');
    intercomText.textContent = hasPrefix ? text : `"${text}"`;
  },

  onToast(msg, type) {
    showToast(msg, type);
  },

  onGlitch() {
    glitchFlash.classList.remove('fire');
    void glitchFlash.offsetWidth;
    glitchFlash.classList.add('fire');
  },

  onSafeUpgrade(show, floor) {
    if (show) {
      document.getElementById('safe-modal-title').textContent = i18n.t('safeModalTitle', { floor });
      openModal('safe-upgrade-modal');
    } else {
      closeModal('safe-upgrade-modal');
    }
  },

  onEnding(data) {
    renderEndingScreen(data);
    showScreen('ending');
    refreshMenuStats();
  },

  onStateChange(st) {
    if (st === 'MENU') {
      closeAllModals();
      showScreen('menu');
      refreshMenuStats();
    } else if (st === 'PAUSED') {
      openModal('pause-modal');
    } else if (st === 'ENDING') {
      closeAllModals();
      showScreen('ending');
    } else {
      closeAllModals();
      showScreen('hud');
    }
  }
});

// ==================== SCREEN & MODAL HELPERS ====================
function showScreen(name) {
  menuScreen.classList.toggle('active', name === 'menu');
  hudScreen.classList.toggle('active', name === 'hud');
  endingScreen.classList.toggle('active', name === 'ending');
}

function openModal(id) {
  if (id === 'dossier-modal') {
    renderDossier();
    renderMedals();
    renderLoreLogs();
  }
  if (id === 'guide-modal') renderGuide();
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

function closeAllModals() {
  document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
}

function isAnyModalOpen() {
  return Array.from(document.querySelectorAll('.modal')).some((m) => !m.classList.contains('hidden'));
}

// ==================== DYNAMIC RENDERERS ====================
function applyLocalization() {
  document.documentElement.lang = i18n.getLang();
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = i18n.t(key);
  });

  const langLabel = i18n.getLang() === 'vi' ? 'VI ▸ EN' : 'EN ▸ VI';
  document.getElementById('menu-lang-btn').textContent = langLabel;
  document.getElementById('hud-lang-btn').textContent = i18n.getLang().toUpperCase();
  document.getElementById('setting-lang-btn').textContent = langLabel;

  lastManifestKey = '';
  syncMapSelectorUI();
  renderGuide();
  renderDossier();
  renderMedals();
  renderLoreLogs();
  refreshMenuStats();
  game.emitHUD();
}

function renderLoreLogs() {
  const grid = document.getElementById('logs-grid');
  if (!grid) return;
  grid.innerHTML = '';
  LORE_LOGS.forEach((log) => {
    const unlocked = (game.save.loreLogs || []).includes(log.id);
    const card = document.createElement('div');
    card.className = `lore-card ${unlocked ? '' : 'locked'}`;
    if (unlocked) {
      card.innerHTML = `
        <div class="lore-code">📼 ${log.code}</div>
        <div class="lore-title">${i18n.pick(log.title)}</div>
        <div class="lore-body">${i18n.pick(log.body)}</div>
      `;
    } else {
      const floorHint = log.unlockFloor > 0 ? String(log.unlockFloor) : 'B1';
      card.innerHTML = `
        <div class="lore-code">🔒 ${log.code}</div>
        <div class="lore-title">???</div>
        <div class="lore-body">${i18n.t('loreLocked', { floor: floorHint })}</div>
      `;
    }
    grid.appendChild(card);
  });
}

function renderMedals() {
  const grid = document.getElementById('medals-grid');
  if (!grid) return;
  grid.innerHTML = '';
  MEDALS.forEach((m) => {
    const unlocked = game.save.medals.includes(m.id);
    const card = document.createElement('div');
    card.className = `medal-card ${unlocked ? '' : 'locked'}`;
    card.innerHTML = `
      <div class="medal-icon">${unlocked ? m.icon : '🔒'}</div>
      <div class="medal-info">
        <h3>${i18n.pick(m.name)}</h3>
        <p>${i18n.pick(m.desc)}</p>
      </div>
    `;
    grid.appendChild(card);
  });
}

function refreshMenuStats() {
  const uniqueEndings = game.save.endings.filter((e) => ['true', 'survivor', 'cold', 'secret', 'bad'].includes(e)).length;
  const loggedDossier = Object.keys(game.save.dossier).length;
  document.getElementById('menu-stat-endings').textContent = `${uniqueEndings} / 5`;
  document.getElementById('menu-stat-dossier').textContent = `${loggedDossier} / ${ALL_DOSSIER_IDS.length}`;
  document.getElementById('menu-stat-inspect').textContent = game.save.bestInspectionRank || '-';
  document.getElementById('menu-stat-endless').textContent = String(game.save.bestEndlessScore);
}

function renderObjectives(objs) {
  if (!objectivesList || !objCountEl) return;
  if (!objs || objs.length === 0) {
    hudObjBtn?.classList.add('hidden');
    objectivesPanel?.classList.add('hidden');
    return;
  }
  hudObjBtn?.classList.remove('hidden');
  const doneCount = objs.filter((o) => o.done).length;
  objCountEl.textContent = `${doneCount}/${objs.length}`;
  hudObjBtn?.classList.toggle('all-done', doneCount === objs.length);
  objectivesList.innerHTML = objs
    .map(
      (o) => `
      <div class="obj-item ${o.done ? 'done' : ''}">
        <span class="obj-check">${o.done ? '✓' : '○'}</span>
        <span class="obj-text">${i18n.pick(o.label)}</span>
        <span class="obj-prog">${o.progress}/${o.target}</span>
      </div>`
    )
    .join('');
}

function renderCrewPerks(passengers, guardSaveUsed) {
  if (!crewPerksStrip) return;
  if (!passengers || passengers.length === 0) {
    crewPerksStrip.classList.add('hidden');
    crewPerksStrip.innerHTML = '';
    return;
  }
  const seen = new Set();
  const chips = [];
  passengers.forEach((p) => {
    if (seen.has(p.id) || !p.perkLabel) return;
    seen.add(p.id);
    const usedGuard = p.id === 'guard' && guardSaveUsed;
    const label = usedGuard ? i18n.t('crewGuardUsed') : i18n.pick(p.perkLabel);
    chips.push(`<span class="crew-perk-chip ${usedGuard ? 'spent' : ''}">${p.perkIcon || '★'} ${label}</span>`);
  });
  crewPerksStrip.innerHTML = chips.join('');
  crewPerksStrip.classList.toggle('hidden', chips.length === 0);
}

function renderManifest(passengers) {
  manifestList.innerHTML = '';
  if (!passengers || passengers.length === 0) {
    const div = document.createElement('div');
    div.className = 'manifest-empty';
    div.textContent = i18n.t('manifestEmpty');
    manifestList.appendChild(div);
    return;
  }
  passengers.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'manifest-row';
    const hex = '#' + p.coatColor.toString(16).padStart(6, '0');
    row.innerHTML = `
      <span class="coat-dot" style="background:${hex}"></span>
      <div class="manifest-info">
        <span>${p.perkIcon || ''} ${i18n.pick(p.shortTag)}</span>
        <span class="manifest-perk">${i18n.pick(p.perkLabel)}</span>
      </div>`;
    manifestList.appendChild(row);
  });
}

function renderDossier() {
  const grid = document.getElementById('dossier-grid');
  grid.innerHTML = '';

  ALL_DOSSIER_IDS.forEach((id) => {
    const def = ANOMALY_TYPES[id];
    const rec = game.save.dossier[id];
    const unlocked = Boolean(rec);

    const card = document.createElement('div');
    card.className = `dossier-card ${unlocked ? '' : 'locked'}`;

    const stars = '★'.repeat(def.threat) + '☆'.repeat(5 - def.threat);

    if (unlocked) {
      card.innerHTML = `
        <div class="dossier-top">
          <span class="dossier-code">${def.code}</span>
          <span class="dossier-threat" title="${i18n.t('threatLevel')}">${stars}</span>
        </div>
        <div class="dossier-name">${i18n.pick(def.name)}</div>
        <div class="dossier-detect">${i18n.t('dossierDetect')}: ${i18n.pick(def.detectMethod)}</div>
        <div class="dossier-desc">${i18n.pick(def.summary)}</div>
        <div class="dossier-tip"><strong>${i18n.t('dossierTip')}:</strong> ${i18n.pick(def.tip)}</div>
        <div class="dossier-stats">${i18n.t('dossierStats', { seen: rec.seen, blocked: rec.blocked })}</div>
      `;
    } else {
      card.innerHTML = `
        <div class="dossier-top">
          <span class="dossier-code">${def.code}</span>
          <span class="dossier-threat">${stars}</span>
        </div>
        <div class="dossier-name">??? — ${i18n.t('dossierUnknown')}</div>
        <div class="dossier-desc">${i18n.t('dossierUnknownDesc')}</div>
      `;
    }
    grid.appendChild(card);
  });
}

function renderGuide() {
  const body = document.getElementById('guide-body');
  body.innerHTML = '';
  const items = i18n.t('guideItems');
  if (!Array.isArray(items)) return;
  items.forEach((item) => {
    const block = document.createElement('div');
    block.className = 'guide-block';
    block.innerHTML = `<h3>${item.title}</h3><p>${item.desc}</p>`;
    body.appendChild(block);
  });
}

function renderEndingScreen(data) {
  const tagEl = document.getElementById('ending-tag');
  const titleEl = document.getElementById('ending-title');
  const descEl = document.getElementById('ending-desc');
  const clueBox = document.getElementById('death-clue-box');

  const tagMap = {
    true: { key: 'endingTagTrue', cls: 'good' },
    survivor: { key: 'endingTagSurvivor', cls: 'good' },
    cold: { key: 'endingTagCold', cls: '' },
    secret: { key: 'endingTagSecret', cls: 'secret' },
    bad: { key: 'endingTagBad', cls: '' },
    inspection: { key: 'endingTagInspection', cls: 'good' },
    endless: { key: 'endingTagEndless', cls: data.killedByAnomalyId ? '' : 'good' }
  };
  const meta = tagMap[data.endingId] || tagMap.bad;
  tagEl.className = `ending-tag ${meta.cls}`;
  tagEl.textContent = i18n.t(meta.key);

  const rankBadge = document.getElementById('ending-rank-badge');
  const rank = data.rank || 'B';
  rankBadge.textContent = rank;
  rankBadge.className = `rank-badge ${rank === 'F' ? 'rank-f' : ''}`;

  titleEl.textContent = i18n.t(`endings.${data.endingId}.title`);
  descEl.textContent = i18n.t(`endings.${data.endingId}.desc`);

  if (data.killedByAnomalyId && ANOMALY_TYPES[data.killedByAnomalyId]) {
    const aDef = ANOMALY_TYPES[data.killedByAnomalyId];
    clueBox.classList.remove('hidden');
    document.getElementById('death-entity-name').textContent = `${aDef.code} — ${i18n.pick(aDef.name)}`;
    const specificReason = data.customReasonKey ? `[${i18n.t(data.customReasonKey)}] ` : '';
    document.getElementById('death-entity-clue').textContent = `${specificReason}${i18n.pick(aDef.detectMethod)} — ${i18n.pick(aDef.tip)}`;
  } else {
    clueBox.classList.add('hidden');
  }

  document.getElementById('end-rescued').textContent = String(data.rescuedTotal);
  document.getElementById('end-blocked').textContent = String(data.blockedTotal);
  document.getElementById('end-abandoned').textContent = String(data.abandonedTotal);
  document.getElementById('end-accuracy').textContent = `${data.accuracyPct ?? 100}%`;
  document.getElementById('end-best-streak').textContent = `${data.bestStreak ?? 0}🔥`;
  document.getElementById('end-score').textContent = String(data.score);
}

// ==================== WIRE BUTTONS & INPUTS ====================
function toggleLanguage() {
  const next = i18n.getLang() === 'vi' ? 'en' : 'vi';
  i18n.setLang(next);
  game.save.lang = next;
  game.saveSettings();
  applyLocalization();
}

document.getElementById('menu-lang-btn').addEventListener('click', toggleLanguage);
document.getElementById('hud-lang-btn').addEventListener('click', toggleLanguage);
document.getElementById('setting-lang-btn').addEventListener('click', toggleLanguage);

function toggleMuteAudio() {
  audio.setMuted(!audio.muted);
  hudMuteBtn.textContent = audio.muted ? '🔇' : '🔊';
  showToast(i18n.t(audio.muted ? 'toastMuted' : 'toastUnmuted'), 'info');
}

hudMuteBtn.addEventListener('click', toggleMuteAudio);
hudBatteryBtn.addEventListener('click', () => game.useReserveBattery());
hudObjBtn.addEventListener('click', () => {
  objectivesPanel.classList.toggle('hidden');
});
objectivesClose.addEventListener('click', () => {
  objectivesPanel.classList.add('hidden');
});
inspCollapseBtn.addEventListener('click', () => {
  const collapsed = inspectionPanel.classList.toggle('collapsed');
  inspCollapseBtn.textContent = collapsed ? '▸' : '▾';
});

// Clickable Suspicion Highlighter on Inspection Clipboard rows
document.querySelectorAll('.insp-markable').forEach((row) => {
  row.addEventListener('click', () => {
    row.classList.toggle('marked');
    audio.playButtonClick(row.classList.contains('marked') ? 740 : 480);
  });
});

// Dossier / Medals / Incident Logs Modal Tabs
const tabBtnDossier = document.getElementById('tab-btn-dossier');
const tabBtnMedals = document.getElementById('tab-btn-medals');
const tabBtnLogs = document.getElementById('tab-btn-logs');
const dossierGridEl = document.getElementById('dossier-grid');
const medalsGridEl = document.getElementById('medals-grid');
const logsGridEl = document.getElementById('logs-grid');

function switchDossierTab(which) {
  tabBtnDossier.classList.toggle('active', which === 'dossier');
  tabBtnMedals.classList.toggle('active', which === 'medals');
  tabBtnLogs.classList.toggle('active', which === 'logs');
  dossierGridEl.classList.toggle('hidden', which !== 'dossier');
  medalsGridEl.classList.toggle('hidden', which !== 'medals');
  logsGridEl.classList.toggle('hidden', which !== 'logs');
  if (which === 'medals') renderMedals();
  if (which === 'logs') renderLoreLogs();
}

tabBtnDossier.addEventListener('click', () => switchDossierTab('dossier'));
tabBtnMedals.addEventListener('click', () => switchDossierTab('medals'));
tabBtnLogs.addEventListener('click', () => switchDossierTab('logs'));

document.getElementById('btn-start-story').addEventListener('click', () => {
  lastModePlayed = 'story';
  showScreen('hud');
  game.startNewRun('story');
});

document.getElementById('btn-start-inspection').addEventListener('click', () => {
  lastModePlayed = 'inspection';
  showScreen('hud');
  game.startNewRun('inspection');
});

document.getElementById('btn-start-endless').addEventListener('click', () => {
  lastModePlayed = 'endless';
  showScreen('hud');
  game.startNewRun('endless');
});

document.getElementById('btn-menu-dossier').addEventListener('click', () => openModal('dossier-modal'));
document.getElementById('btn-menu-guide').addEventListener('click', () => openModal('guide-modal'));
document.getElementById('btn-menu-settings').addEventListener('click', () => openModal('settings-modal'));

document.getElementById('hud-dossier-btn').addEventListener('click', () => {
  if (game.state !== 'PAUSED') game.pauseGame();
  closeModal('pause-modal');
  openModal('dossier-modal');
});

document.getElementById('hud-pause-btn').addEventListener('click', () => game.pauseGame());

document.getElementById('pause-resume').addEventListener('click', () => {
  closeAllModals();
  game.resumeGame();
});
document.getElementById('pause-guide').addEventListener('click', () => openModal('guide-modal'));
document.getElementById('pause-settings').addEventListener('click', () => openModal('settings-modal'));
document.getElementById('pause-menu').addEventListener('click', () => game.returnToMenu());

// Ending buttons
document.getElementById('end-play-again').addEventListener('click', () => {
  showScreen('hud');
  game.startNewRun(lastModePlayed);
});
document.getElementById('end-open-dossier').addEventListener('click', () => openModal('dossier-modal'));
document.getElementById('end-back-menu').addEventListener('click', () => game.returnToMenu());

// Modal close buttons
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-close-modal');
    closeModal(id);
    if (game.state === 'PAUSED' && !isAnyModalOpen()) {
      game.resumeGame();
    }
  });
});

// Settings controls
const volSlider = document.getElementById('setting-volume');
const crtCheck = document.getElementById('setting-crt');
volSlider.value = String(game.save.volume);
crtCheck.checked = game.save.crtEnabled;
crtOverlay.classList.toggle('crt-active', game.save.crtEnabled);

volSlider.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  audio.setVolume(v);
  game.save.volume = v;
  game.saveSettings();
});

crtCheck.addEventListener('change', (e) => {
  const enabled = e.target.checked;
  crtOverlay.classList.toggle('crt-active', enabled);
  game.save.crtEnabled = enabled;
  game.saveSettings();
});

document.getElementById('setting-reset-btn').addEventListener('click', () => {
  game.save.dossier = {};
  game.save.endings = [];
  game.save.bestEndlessScore = 0;
  game.save.bestEndlessFloor = 99;
  game.save.bestInspectionRank = '-';
  game.save.bestInspectionScore = 0;
  game.save.medals = [];
  game.save.loreLogs = [];
  writeSaveData(game.save);
  refreshMenuStats();
  renderDossier();
  renderMedals();
  renderLoreLogs();
  showToast(i18n.t('resetConfirm'), 'warning');
});

// Map selector cards (live 3D backdrop switch right behind menu!)
const mapCards = document.querySelectorAll('.map-card');
function syncMapSelectorUI() {
  mapCards.forEach((btn) => {
    const id = btn.getAttribute('data-map');
    btn.classList.toggle('active', id === game.mapId);
    const def = MAPS_CONFIG[id];
    if (def) {
      const nEl = btn.querySelector('.map-name');
      const tEl = btn.querySelector('.map-tag');
      if (nEl) nEl.textContent = i18n.pick(def.name);
      if (tEl) tEl.textContent = i18n.pick(def.shortTag);
    }
  });
}
mapCards.forEach((btn) => {
  btn.addEventListener('click', () => {
    game.setMap(btn.getAttribute('data-map'));
    syncMapSelectorUI();
  });
});
syncMapSelectorUI();

// Difficulty selector pills
const diffPills = document.querySelectorAll('.diff-pill');
function syncDifficultyUI() {
  diffPills.forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-diff') === game.difficulty);
  });
}
diffPills.forEach((btn) => {
  btn.addEventListener('click', () => {
    game.setDifficulty(btn.getAttribute('data-diff'));
    syncDifficultyUI();
  });
});
syncDifficultyUI();

// Tactile Elevator Deck buttons
ctrlClose.addEventListener('click', () => game.denyVisitor());
ctrlAdmit.addEventListener('click', () => game.admitVisitor());
ctrlUV.addEventListener('click', () => game.toggleUV());
ctrlEMP.addEventListener('click', () => game.fireEMPShock());
ctrlZoom.addEventListener('click', () => game.toggleInspectZoom());
ctrlIntercom.addEventListener('click', () => game.triggerIntercom());
ctrlCctv.addEventListener('click', () => game.toggleCctv());
ctrlMirror.addEventListener('click', () => game.toggleMirror());
ctrlVent.addEventListener('click', () => game.triggerVentPurge());
ctrlThermal.addEventListener('click', () => game.toggleThermal());

// Inspection Screening Buttons
inspAskIdBtn.addEventListener('click', () => game.askInspectionQuestion('id'));
inspAskCodeBtn.addEventListener('click', () => game.askInspectionQuestion('code'));
inspBioScanBtn.addEventListener('click', () => game.askInspectionQuestion('bio'));
inspCallRoomBtn.addEventListener('click', () => game.askInspectionQuestion('phone'));

// Safe Transfer Floor Tactical Upgrade Cards
document.querySelectorAll('[data-upgrade]').forEach((btn) => {
  btn.addEventListener('click', () => {
    game.applySafeUpgrade(btn.getAttribute('data-upgrade'));
  });
});

// Right-Click Hold on 3D Canvas for Close-Up Face Inspection Zoom!
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (e.button === 2) game.setInspectZoom(true);
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 2 && game.zoomActive) game.setInspectZoom(false);
});

// Breaker Hold button (mouse & touch)
ctrlBreaker.addEventListener('pointerdown', () => game.setHoldingBreaker(true));
window.addEventListener('pointerup', () => game.setHoldingBreaker(false));

// Keyboard Shortcuts!
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (game.state === 'SAFE_UPGRADE') return;
    if (isAnyModalOpen()) {
      closeAllModals();
      if (game.state === 'PAUSED') game.resumeGame();
      return;
    }
    if (game.state !== 'MENU' && game.state !== 'ENDING') {
      if (game.state === 'PAUSED') game.resumeGame();
      else game.pauseGame();
    }
    return;
  }

  if (isAnyModalOpen() || game.state === 'MENU' || game.state === 'ENDING') return;

  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) game.denyVisitor();
  } else if (e.code === 'KeyA' && game.mode === 'inspection') {
    if (!e.repeat) game.admitVisitor();
  } else if (e.code === 'KeyD' && game.mode === 'inspection') {
    if (!e.repeat) game.denyVisitor();
  } else if (e.code === 'Digit1' && game.mode === 'inspection') {
    if (!e.repeat) game.askInspectionQuestion('id');
  } else if (e.code === 'Digit2' && game.mode === 'inspection') {
    if (!e.repeat) game.askInspectionQuestion('code');
  } else if (e.code === 'Digit3' && game.mode === 'inspection') {
    if (!e.repeat) game.askInspectionQuestion('bio');
  } else if (e.code === 'Digit4' && game.mode === 'inspection') {
    if (!e.repeat) game.askInspectionQuestion('phone');
  } else if (e.code === 'KeyV') {
    if (!e.repeat) game.toggleInspectZoom();
  } else if (e.code === 'KeyQ') {
    if (!e.repeat) game.fireEMPShock();
  } else if (e.code === 'KeyF') {
    if (!e.repeat) game.toggleUV();
  } else if (e.code === 'KeyE') {
    if (!e.repeat) game.triggerIntercom();
  } else if (e.code === 'KeyG') {
    if (!e.repeat) game.toggleMirror();
  } else if (e.code === 'KeyC') {
    if (!e.repeat) game.toggleCctv();
  } else if (e.code === 'KeyX') {
    if (!e.repeat) game.triggerVentPurge();
  } else if (e.code === 'KeyT') {
    if (!e.repeat) game.toggleThermal();
  } else if (e.code === 'KeyH') {
    if (!e.repeat) game.useReserveBattery();
  } else if (e.code === 'KeyO') {
    if (!e.repeat) objectivesPanel.classList.toggle('hidden');
  } else if (e.code === 'Tab' && game.mode === 'inspection') {
    e.preventDefault();
    if (!e.repeat) {
      const collapsed = inspectionPanel.classList.toggle('collapsed');
      inspCollapseBtn.textContent = collapsed ? '▸' : '▾';
    }
  } else if (e.code === 'KeyM') {
    if (!e.repeat) toggleMuteAudio();
  } else if (e.code === 'KeyR') {
    game.setHoldingBreaker(true);
  } else if (e.code === 'KeyB') {
    if (!e.repeat) {
      game.pauseGame();
      closeModal('pause-modal');
      openModal('dossier-modal');
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyR') {
    game.setHoldingBreaker(false);
  }
});

// Initial UI paint
applyLocalization();

// Support direct deep-link launch from the Game Portal Menu (e.g. play.html?mode=inspection&lang=vi)
const urlParams = new URLSearchParams(window.location.search);
const paramLang = urlParams.get('lang');
if (paramLang === 'vi' || paramLang === 'en') {
  i18n.setLang(paramLang);
  game.save.lang = paramLang;
  applyLocalization();
}
const paramMap = urlParams.get('map');
if (paramMap && MAPS_CONFIG[paramMap]) {
  game.setMap(paramMap);
  syncMapSelectorUI();
}
const paramMode = urlParams.get('mode');
if (paramMode === 'story' || paramMode === 'inspection' || paramMode === 'endless') {
  lastModePlayed = paramMode;
  showScreen('hud');
  game.startNewRun(paramMode);
} else {
  showScreen('menu');
}

// ==================== ANIMATION LOOP ====================
let prevTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = (now - prevTime) / 1000;
  prevTime = now;

  game.update(dt);
  updateECGCanvas(dt);
  scene3D.render();
}
requestAnimationFrame(animate);

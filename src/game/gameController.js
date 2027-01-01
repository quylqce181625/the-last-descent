import * as THREE from 'three';
import {
  SURVIVOR_ARCHETYPES,
  ANOMALY_TYPES,
  ALL_DOSSIER_IDS,
  RESIDENT_NAMES,
  SUBTLE_TYPO_NAMES,
  EVAC_CODEWORDS,
  FAKE_CODEWORDS,
  MEDALS,
  LORE_LOGS,
  MAPS_CONFIG,
  SHIFT_OBJECTIVES_POOL
} from '../data/entities.js';
import {
  createHumanoidRig,
  createShadowStalkerRig,
  createCeilingCrawlerRig
} from '../engine/characterFactory.js';

const DIFFICULTY_CFG = {
  normal: { speed: 0.90, waitTime: 28, powerCost: 0.62, crisisRate: 0.55, scoreMult: 1.0 },
  hard: { speed: 1.25, waitTime: 21, powerCost: 1.0, crisisRate: 1.2, scoreMult: 1.35 },
  nightmare: { speed: 1.52, waitTime: 16, powerCost: 1.25, crisisRate: 1.7, scoreMult: 2.0 }
};

const SAVE_KEY = 'chuyen_thang_cuoi_save_v1';

export const MAX_CABIN_CAPACITY = 6;
const THRESHOLD_Z = -1.18; // Point where entity steps into the elevator doorway!
const CHECKPOINT_STOP_Z = -2.48; // Where visitors halt in Inspection Mode!
const SPAWN_Z = -14.8;
const INSPECT_SPAWN_Z = -8.6;

function createEmptyMapStat() {
  return {
    runs: 0,
    clears: 0,
    bestScore: 0,
    bestRank: '-',
    bestEndlessScore: 0,
    bestFloor: 99,
    lastPlayed: null
  };
}

function normalizeMapStats(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const result = {};
  for (const id of ['tower', 'hospital', 'reactor']) {
    const m = src[id] && typeof src[id] === 'object' ? src[id] : {};
    result[id] = {
      runs: Number(m.runs) || 0,
      clears: Number(m.clears) || 0,
      bestScore: Number(m.bestScore) || 0,
      bestRank: m.bestRank || '-',
      bestEndlessScore: Number(m.bestEndlessScore) || 0,
      bestFloor: Number.isFinite(Number(m.bestFloor)) ? Number(m.bestFloor) : 99,
      lastPlayed: m.lastPlayed || null
    };
  }
  return result;
}

export function loadSaveData() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        lang: parsed.lang || 'vi',
        volume: parsed.volume ?? 0.72,
        crtEnabled: parsed.crtEnabled ?? true,
        dossier: parsed.dossier || {},
        endings: parsed.endings || [],
        bestEndlessScore: parsed.bestEndlessScore || 0,
        bestEndlessFloor: parsed.bestEndlessFloor || 99,
        bestInspectionRank: parsed.bestInspectionRank || '-',
        bestInspectionScore: parsed.bestInspectionScore || 0,
        medals: parsed.medals || [],
        loreLogs: parsed.loreLogs || [],
        difficulty: parsed.difficulty || 'hard',
        mapId: parsed.mapId || 'tower',
        mapStats: normalizeMapStats(parsed.mapStats)
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    lang: 'vi',
    volume: 0.72,
    crtEnabled: true,
    dossier: {},
    endings: [],
    bestEndlessScore: 0,
    bestEndlessFloor: 99,
    bestInspectionRank: '-',
    bestInspectionScore: 0,
    medals: [],
    loreLogs: [],
    difficulty: 'hard',
    mapId: 'tower',
    mapStats: normalizeMapStats(null)
  };
}

export function writeSaveData(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export class GameController {
  constructor(scene3D, audio, i18n, callbacks) {
    this.scene3D = scene3D;
    this.audio = audio;
    this.i18n = i18n;
    this.cb = callbacks; // { onHUDUpdate, onFeed, onIntercom, onToast, onEnding, onStateChange }

    this.save = loadSaveData();
    this.i18n.setLang(this.save.lang);
    this.audio.setVolume(this.save.volume);

    this.state = 'MENU';
    this.pausedFromState = null;
    this.mode = 'story'; // 'story' | 'inspection' | 'endless'
    this.difficulty = this.save.difficulty || 'hard';
    this.mapId = MAPS_CONFIG[this.save.mapId] ? this.save.mapId : 'tower';

    // Map-specific new mechanics state (Hospital Bio-Purge O2 & Reactor FLIR Thermal/Steam!)
    this.oxygen = 100;
    this.toxicCoughTimer = 0;
    this.thermalActive = false;
    this.steamIntensity = 0;
    this.steamActive = false;

    // v3.5: Reserve Battery [H], Shift Objectives & Floor 10 Apex Breach!
    this.reserveBatteryReady = true;
    this.usedCctv = false;
    this.ventPurgeCount = 0;
    this.flirSpotCount = 0;
    this.flirSpottedThisFloor = false;
    this.objectives = [];
    this.isApexFloor = false;

    // Run state
    this.floor = 50;
    this.targetStopFloor = 50;
    this.stopSchedule = [];
    this.safeFloors = new Set();

    this.cabinPassengers = []; // currently riding inside elevator
    this.rescuedTotal = 0;
    this.blockedTotal = 0;
    this.abandonedTotal = 0;
    this.score = 0;
    this.morale = 100;
    this.streak = 0;
    this.bestStreak = 0;
    this.stressLevel = 0;

    // Inspection tools tracking (for Secret Ending B1!)
    this.usedUV = false;
    this.usedMirror = false;
    this.usedIntercom = false;

    // Tool states & Run Upgrades (from Safe Transfer Floors!)
    this.uvBattery = 100; // Shared Elevator Grid Power (0..100%)
    this.maxEmpCharges = 2;
    this.empCharges = 2;
    this.upgPowerMult = 1.0;
    this.upgDoorSpeedMult = 1.0;
    this.upgJamReduction = 1.0;
    this.uvActive = false;
    this.mirrorActive = false;
    this.cctvActive = false;
    this.zoomActive = false;
    this.guardSaveUsed = false;
    this.journalistHintGiven = false;
    this.intercomCooldown = 0;
    this.intercomUsedThisStop = false;

    // Crisis QTE states (Cable Snap & Door Pry Counter-Attack!)
    this.cableSnapTimer = 0;
    this.cableSnapMax = 1.5;
    this.doorPryTimer = 0;
    this.doorPryMax = 2.4;
    this.doorPryClicks = 0;
    this.doorPryNeeded = 5;
    this.doorPryEntityId = null;

    // Inspection mode state (NO countdown timer bar — pure psychological screening!)
    this.codeword = EVAC_CODEWORDS[0];
    this.inspVerdict = null; // null | 'admit' | 'deny'
    this.inspCaseIndex = 0;
    this.inspCaseTotal = 14;
    this.inspDwellTime = 0;
    this.inspIdleSpoken = false;
    this.inspExpiredLunging = false;
    this.inspBustedDelay = 0;
    this.inspMidFlickerDone = false;
    this.inspPaperwork = null;
    this.inspBioScanned = false;
    this.inspUvSealScanned = false;
    this.inspAskedId = false;
    this.inspAskedCode = false;
    this.inspCalledRoom = false;

    // Direct 3D clicking on Mirror, Rear CCTV Monitor, 4 Tactile Cabin Buttons, or Visitor in the world!
    this.scene3D.onWorldClick = (target) => {
      if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING' && this.state !== 'DOOR_PRY' && this.state !== 'CABLE_SNAP') return;
      if (target === 'mirror' || target === 'panel_mirror') this.toggleMirror();
      else if (target === 'cctv') this.toggleCctv();
      else if (target === 'entity') this.toggleInspectZoom();
      else if (target === 'panel_close') this.denyVisitor();
      else if (target === 'panel_uv') this.toggleUV();
      else if (target === 'panel_emp') this.fireEMPShock();
    };

    // Malfunctions
    this.powerOut = false;
    this.breakerProgress = 0;
    this.holdingBreaker = false;

    this.doorJammed = false;
    this.jamClicksNeeded = 0;
    this.jamClicksDone = 0;

    // Active encounter object
    this.encounter = null;
    this.stateTimer = 0;
    this.heartbeatTimer = 0;
    this.footstepTimer = 0;
    this.lastAnomalyIds = [];

    // Demo ambiance in menu (live 3D preview of selected map!)
    this.scene3D.setMapTheme(this.mapId);
    this.scene3D.setFloorDisplay('50', 'stop');
    this.scene3D.setDoorTarget(0.42);
  }

  saveSettings() {
    writeSaveData(this.save);
  }

  setMap(mapId) {
    if (!MAPS_CONFIG[mapId]) return;
    this.mapId = mapId;
    this.save.mapId = mapId;
    writeSaveData(this.save);
    this.scene3D.setMapTheme(mapId);
    this.audio.setMapAmbience(mapId);
    if (this.state === 'MENU') {
      this.scene3D.setDoorTarget(0.48);
    }
  }

  _map() {
    return MAPS_CONFIG[this.mapId] || MAPS_CONFIG.tower;
  }

  _getThermalProfile(enc) {
    if (!enc) return { sig: 'warm', key: 'thermalNoTarget' };
    const a = enc.anomalyType;
    if (a === 'thermal_phantom') {
      return { sig: 'molten', key: 'thermalMolten' };
    }
    if (!a || a === 'doppelganger' || a === 'paper_forger') {
      return { sig: 'warm', key: 'thermalWarm' };
    }
    if (a === 'strobe_stalker' || a === 'pursuer' || a === 'uv_parasite' || a === 'sound_hunter' || a === 'elongated') {
      return { sig: 'overheat', key: 'thermalOverheat' };
    }
    return { sig: 'cold', key: 'thermalCold' };
  }

  _initShiftObjectives() {
    const mapSpecific = SHIFT_OBJECTIVES_POOL.filter((o) => o.mapOnly === this.mapId);
    const general = SHIFT_OBJECTIVES_POOL.filter((o) => !o.mapOnly);
    const chosen = [...mapSpecific, ...general].slice(0, 3);
    this.objectives = chosen.map((o) => ({
      ...o,
      progress: 0,
      done: false
    }));
  }

  _updateObjectives() {
    if (!this.objectives || this.objectives.length === 0) return;
    const toolsCount = (this.usedUV ? 1 : 0) + (this.usedMirror ? 1 : 0) + (this.usedCctv ? 1 : 0);
    for (const obj of this.objectives) {
      if (obj.done) continue;
      if (obj.id === 'rescue_5') obj.progress = this.rescuedTotal;
      else if (obj.id === 'block_4') obj.progress = this.blockedTotal;
      else if (obj.id === 'streak_4') obj.progress = this.bestStreak;
      else if (obj.id === 'use_tools_3') obj.progress = toolsCount;
      else if (obj.id === 'hospital_vent_2') obj.progress = this.ventPurgeCount;
      else if (obj.id === 'reactor_flir_2') obj.progress = this.flirSpotCount;

      if (obj.progress >= obj.target) {
        obj.progress = obj.target;
        obj.done = true;
        this.score += obj.reward;
        this.audio.playObjectiveComplete();
        this.cb.onToast(
          this.i18n.t('toastObjectiveDone', {
            label: this.i18n.pick(obj.label),
            reward: obj.reward
          }),
          'success'
        );
      }
    }
  }

  useReserveBattery() {
    if (this.state === 'MENU' || this.state === 'ENDING' || this.state === 'PAUSED') return;
    this.audio.init();
    if (!this.reserveBatteryReady) {
      this.audio.playButtonClick(260);
      this.cb.onToast(this.i18n.t('toastBatterySpent'), 'warning');
      return;
    }
    this.reserveBatteryReady = false;
    this.uvBattery = Math.min(100, this.uvBattery + 50);
    if (this.powerOut) {
      this.powerOut = false;
      this.breakerProgress = 0;
      this.scene3D.setPowerOut(false);
      this.audio.setAmbientPower(true);
    }
    this.audio.playCapacitorBoost();
    this.scene3D.addShake(0.04);
    this.cb.onToast(this.i18n.t('toastBatteryBoost'), 'success');
    this.emitHUD();
  }

  triggerVentPurge() {
    if (this.mapId !== 'hospital') return;
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING' && this.state !== 'DESCENDING') return;
    this.audio.init();
    if (!this._spendPower(12)) return;
    this.ventPurgeCount += 1;
    this.oxygen = Math.min(100, this.oxygen + 45);
    this.scene3D.setToxicHaze(Math.max(0, (60 - this.oxygen) / 60));
    this.scene3D.triggerVentPurgeVisual();
    this.audio.playVentPurge();
    this.cb.onToast(this.i18n.t('toastVentPurged'), 'success');
    this._updateObjectives();
    if ((this.state === 'ENCOUNTER' || this.state === 'DOOR_OPENING') && this.encounter?.anomalyType === 'sound_hunter') {
      this._enrageSoundHunter();
    }
    this.emitHUD();
  }

  setThermal(active) {
    if (this.mapId !== 'reactor') {
      this.thermalActive = false;
      this.scene3D.setThermalVision(false);
      return;
    }
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') {
      this.thermalActive = false;
      this.scene3D.setThermalVision(false);
      return;
    }
    if (active && this.uvBattery <= 3) {
      this.thermalActive = false;
      this.scene3D.setThermalVision(false);
      return;
    }
    if (active && this.uvActive) {
      this.setUV(false);
    }
    if (active !== this.thermalActive) {
      this.audio.init();
      this.audio.playThermalToggle(active);
    }
    this.thermalActive = active;
    const prof = this._getThermalProfile(this.encounter);
    if (active && this.encounter?.anomalyType && prof.sig !== 'warm' && !this.flirSpottedThisFloor) {
      this.flirSpottedThisFloor = true;
      this.flirSpotCount += 1;
      this._updateObjectives();
    }
    this.scene3D.setThermalVision(active, prof.sig);
    this.emitHUD();
  }

  toggleThermal() {
    this.setThermal(!this.thermalActive);
  }

  setDifficulty(diff) {
    if (!DIFFICULTY_CFG[diff]) return;
    this.difficulty = diff;
    this.save.difficulty = diff;
    writeSaveData(this.save);
  }

  _diff() {
    return DIFFICULTY_CFG[this.difficulty] || DIFFICULTY_CFG.hard;
  }

  _spendPower(baseAmount) {
    const cost = Math.round(baseAmount * this._diff().powerCost * this.upgPowerMult);
    if (this.uvBattery < cost) {
      this.audio.playDoorJamScreech();
      this.cb.onToast(this.i18n.t('toastLowPower'), 'danger');
      return false;
    }
    this.uvBattery = Math.max(0, this.uvBattery - cost);
    if (this.uvBattery <= 0 && !this.powerOut) {
      this.powerOut = true;
      this.breakerProgress = 0;
      this.scene3D.setPowerOut(true);
      this.audio.setAmbientPower(false);
      this.audio.playPowerOutage();
      this.cb.onToast(this.i18n.t('statusPowerOut'), 'danger');
    }
    return true;
  }

  unlockLore(logId) {
    if (!logId || this.save.loreLogs.includes(logId)) return;
    const def = LORE_LOGS.find((l) => l.id === logId);
    if (!def) return;
    this.save.loreLogs.push(logId);
    writeSaveData(this.save);
    this.cb.onToast(this.i18n.t('toastLoreUnlocked', { title: this.i18n.pick(def.title) }), 'info');
  }

  hasPassenger(archetypeId) {
    return this.cabinPassengers.some((p) => p.id === archetypeId);
  }

  unlockMedal(medalId) {
    if (!medalId || this.save.medals.includes(medalId)) return;
    const def = MEDALS.find((m) => m.id === medalId);
    if (!def) return;
    this.save.medals.push(medalId);
    writeSaveData(this.save);
    this.cb.onToast(this.i18n.t('medalUnlockedToast', { name: `${def.icon} ${this.i18n.pick(def.name)}` }), 'success');
  }

  recordDossier(anomalyId, blocked = false) {
    if (!anomalyId || !ANOMALY_TYPES[anomalyId]) return;
    if (!this.save.dossier[anomalyId]) {
      this.save.dossier[anomalyId] = { seen: 0, blocked: 0 };
    }
    this.save.dossier[anomalyId].seen += 1;
    if (blocked) this.save.dossier[anomalyId].blocked += 1;
    writeSaveData(this.save);
    if (Object.keys(this.save.dossier).length >= ALL_DOSSIER_IDS.length) {
      this.unlockMedal('master_archivist');
    }
  }

  recordEnding(endingId, rank = null) {
    if (!this.save.endings.includes(endingId)) {
      this.save.endings.push(endingId);
    }
    const rankOrder = { '-': 0, F: 1, C: 2, B: 3, A: 4, S: 5 };
    if (this.mode === 'endless') {
      if (this.score > this.save.bestEndlessScore) this.save.bestEndlessScore = this.score;
      if (this.floor < this.save.bestEndlessFloor) this.save.bestEndlessFloor = this.floor;
    } else if (this.mode === 'inspection') {
      if (this.score > this.save.bestInspectionScore) this.save.bestInspectionScore = this.score;
      if (rank && (rankOrder[rank] || 0) > (rankOrder[this.save.bestInspectionRank] || 0)) {
        this.save.bestInspectionRank = rank;
      }
    }

    // Track per-map runs, clear rate, best score, best rank & endless depth for K Games v2.0 Profile!
    if (!this.save.mapStats || typeof this.save.mapStats !== 'object') {
      this.save.mapStats = normalizeMapStats(null);
    }
    const mid = MAPS_CONFIG[this.mapId] ? this.mapId : 'tower';
    const ms = this.save.mapStats[mid] || (this.save.mapStats[mid] = createEmptyMapStat());
    ms.runs = (Number(ms.runs) || 0) + 1;
    const isClear = endingId !== 'bad' && rank !== 'F';
    if (isClear) {
      ms.clears = (Number(ms.clears) || 0) + 1;
    }
    if ((this.score || 0) > (Number(ms.bestScore) || 0)) {
      ms.bestScore = this.score || 0;
    }
    if (rank && (rankOrder[rank] || 0) > (rankOrder[ms.bestRank] || 0)) {
      ms.bestRank = rank;
    }
    if (this.mode === 'endless') {
      if ((this.score || 0) > (Number(ms.bestEndlessScore) || 0)) {
        ms.bestEndlessScore = this.score || 0;
      }
      if (this.floor < (Number(ms.bestFloor) || 99)) {
        ms.bestFloor = this.floor;
      }
    } else if (this.floor < (Number(ms.bestFloor) || 99)) {
      ms.bestFloor = this.floor;
    }
    ms.lastPlayed = Date.now();

    writeSaveData(this.save);
  }

  startNewRun(mode = 'story') {
    this.audio.init();
    this.mode = mode;
    this.scene3D.clearEntities();
    this.scene3D.resetCameraEffects();
    this.scene3D.setMapTheme(this.mapId);
    this.scene3D.setQuarantineLineVisible(mode === 'inspection');
    this.scene3D.setDeepHorrorDecals(0);
    this.scene3D.setDifficultyAtmosphere(this.difficulty);

    this.oxygen = 100;
    this.toxicCoughTimer = 0;
    this.thermalActive = false;
    this.steamIntensity = 0;
    this.steamActive = false;
    this.reserveBatteryReady = true;
    this.usedCctv = false;
    this.ventPurgeCount = 0;
    this.flirSpotCount = 0;
    this.flirSpottedThisFloor = false;
    this.isApexFloor = false;
    this._initShiftObjectives();
    this.audio.setMapAmbience(this.mapId);

    this.floor = mode === 'endless' ? 99 : mode === 'inspection' ? 30 : 50;
    this.cabinPassengers = [];
    this.rescuedTotal = 0;
    this.blockedTotal = 0;
    this.abandonedTotal = 0;
    this.score = 0;
    this.morale = 100;
    this.streak = 0;
    this.bestStreak = 0;
    this.stressLevel = 0;
    this.scene3D.syncCabinPassengers([]);
    this.audio.setStressDrone(0);

    this.usedUV = false;
    this.usedMirror = false;
    this.usedIntercom = false;

    this.uvBattery = 100;
    this.maxEmpCharges = this.difficulty === 'nightmare' ? 1 : 2;
    this.empCharges = this.maxEmpCharges;
    this.upgPowerMult = 1.0;
    this.upgDoorSpeedMult = 1.0;
    this.upgJamReduction = 1.0;
    this.uvActive = false;
    this.mirrorActive = false;
    this.cctvActive = false;
    this.zoomActive = false;
    this.guardSaveUsed = false;
    this.journalistHintGiven = false;
    this.intercomCooldown = 0;
    this.powerOut = false;
    this.breakerProgress = 0;
    this.holdingBreaker = false;
    this.doorJammed = false;
    this.lastAnomalyIds = [];
    this.codeword = EVAC_CODEWORDS[Math.floor(Math.random() * EVAC_CODEWORDS.length)];
    this.inspPaperwork = null;
    this.inspVerdict = null;
    this.inspCaseIndex = 0;
    this.inspCaseTotal = 13;

    // Build stop schedule so pace feels punchy, tense, and escalating!
    this.stopSchedule = [];
    this.safeFloors = new Set();

    if (mode === 'story') {
      // 20 thrilling stops from 49 down to 2, plus Safe Transfer Floors at 35 and 20, ending at Floor 1
      this.safeFloors.add(35);
      this.safeFloors.add(20);
      const stops = [49, 47, 45, 42, 40, 38, 35, 33, 30, 28, 25, 23, 20, 18, 15, 13, 10, 8, 5, 3, 2, 1];
      this.stopSchedule = stops;
    } else if (mode === 'inspection') {
      // Security Inspection Mode: 14 deliberate verification stops from 30 -> 1, with Safe Floors at 20 & 10!
      this.safeFloors.add(20);
      this.safeFloors.add(10);
      this.stopSchedule = [29, 27, 25, 23, 21, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2, 1];
    } else {
      // Endless 99 -> 1 (~38 intense stops, safe zones at 75, 50, 25)
      this.safeFloors.add(75);
      this.safeFloors.add(50);
      this.safeFloors.add(25);
      let f = 98;
      while (f > 1) {
        this.stopSchedule.push(f);
        if (f > 75 && f - 3 <= 75) { f = 75; continue; }
        if (f > 50 && f - 3 <= 50) { f = 50; continue; }
        if (f > 25 && f - 3 <= 25) { f = 25; continue; }
        f -= (Math.random() > 0.45 ? 3 : 2);
      }
      this.stopSchedule.push(1);
    }

    this.scene3D.setDoorTarget(0);
    this.scene3D.setUV(false);
    this.scene3D.setMirrorFocus(false);
    this.scene3D.setCctvFocus(false);
    this.scene3D.setInspectZoom(false);
    this.scene3D.setPowerOut(false);
    this.scene3D.setEmergencyRed(false);
    this.audio.setAmbientPower(true);

    if (mode === 'story' && this.mapId !== 'tower') {
      this.cb.onFeed(this.i18n.pick(this._map().radioIntro), 'radio');
    } else {
      const introKey =
        mode === 'inspection' ? 'inspRadioIntro' : mode === 'endless' ? 'radioEndlessIntro' : 'radioIntro';
      this.cb.onFeed(this.i18n.t(introKey), 'radio');
    }
    this.cb.onIntercom('');

    this._beginDescent();
  }

  pauseGame() {
    if (this.state === 'MENU' || this.state === 'ENDING' || this.state === 'PAUSED') return;
    this.pausedFromState = this.state;
    this.state = 'PAUSED';
    this.setUV(false);
    this.audio.setDescentRumble(false);
    this.cb.onStateChange('PAUSED');
  }

  resumeGame() {
    if (this.state !== 'PAUSED' || !this.pausedFromState) return;
    this.state = this.pausedFromState;
    this.pausedFromState = null;
    if (this.state === 'DESCENDING') this.audio.setDescentRumble(true);
    this.cb.onStateChange(this.state);
  }

  returnToMenu() {
    this.state = 'MENU';
    this.pausedFromState = null;
    this.encounter = null;
    this.inspPaperwork = null;
    this.inspVerdict = null;
    this.zoomActive = false;
    this.cctvActive = false;
    this.scene3D.clearEntities();
    this.scene3D.resetCameraEffects();
    this.scene3D.setQuarantineLineVisible(false);
    this.scene3D.setDeepHorrorDecals(0);
    this.scene3D.setUV(false);
    this.scene3D.setThermalVision(false);
    this.scene3D.setMirrorFocus(false);
    this.scene3D.setCctvFocus(false);
    this.scene3D.setInspectZoom(false);
    this.scene3D.setPowerOut(false);
    this.scene3D.setEmergencyRed(false);
    this.scene3D.setMapTheme(this.mapId);
    this.scene3D.setDoorTarget(0.42);
    this.scene3D.setFloorDisplay('50', 'stop');
    this.audio.setDescentRumble(false);
    this.audio.setUVHum(false);
    this.audio.setStressDrone(0);
    this.audio.setAmbientPower(true);
    this.scene3D.syncCabinPassengers([]);
    this.cb.onStateChange('MENU');
    this.emitHUD();
  }

  // ==================== PLAYER INPUT ACTIONS ====================
  admitVisitor() {
    if (this.mode !== 'inspection' || (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') || !this.encounter) return;
    if (this.inspVerdict !== null) return;
    this.audio.init();
    this.inspVerdict = 'admit';
    this.encounter.rig.waitingAtLine = false;
    this.encounter.rig.idCardMesh.visible = false;
    this.encounter.speed = 2.2;
    this.scene3D.setDoorLedColor(0x38e58c);
    this.audio.playVerdictStamp(true);
    this.setInspectZoom(false);
    this.mirrorActive = false;
    this.cctvActive = false;
    this.scene3D.setMirrorFocus(false);
    this.scene3D.setCctvFocus(false);
    this.cb.onToast(this.i18n.t('inspVerdictAdmitWait'), 'info');
    this.emitHUD();
  }

  denyVisitor() {
    if (this.state === 'CABLE_SNAP' || this.state === 'DOOR_PRY') {
      this.pressCloseDoor();
      return;
    }
    if (this.mode === 'inspection') {
      if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') return;
      if (this.inspVerdict !== null) return;
      this.audio.init();
      this.inspVerdict = 'deny';
      this.scene3D.setDoorLedColor(0xff3344);
      this.audio.playVerdictStamp(false);
      this.emitHUD();
      if (this.inspExpiredLunging) {
        this.inspDenyDelay = 0;
        this.pressCloseDoor();
      } else {
        // Brief dramatic pause so the crimson TỪ CHỐI rubber stamp visibly slams before steel doors shut!
        this.inspDenyDelay = 0.55;
      }
      return;
    }
    this.pressCloseDoor();
  }

  applySafeUpgrade(upgradeId) {
    if (this.state !== 'SAFE_UPGRADE') return;
    this.audio.init();
    this.audio.playSafeChime();
    let nameKey = 'upgBatteryTitle';
    if (upgradeId === 'battery') {
      this.upgPowerMult *= 0.72;
      nameKey = 'upgBatteryTitle';
    } else if (upgradeId === 'emp') {
      this.maxEmpCharges += 1;
      this.empCharges = this.maxEmpCharges;
      nameKey = 'upgEmpTitle';
    } else if (upgradeId === 'doors') {
      this.upgDoorSpeedMult *= 1.35;
      this.upgJamReduction *= 0.5;
      nameKey = 'upgDoorsTitle';
    }
    this.cb.onToast(this.i18n.t('toastUpgradePicked', { name: this.i18n.t(nameKey) }), 'success');
    this.scene3D.setDoorTarget(0);
    this.audio.playDoorSlide(false);
    this.cb.onSafeUpgrade(false);
    this.state = 'SAFE_FLOOR';
    this.stateTimer = 0.65;
    this.emitHUD();
  }

  askInspectionQuestion(which) {
    if (this.mode !== 'inspection' || this.state !== 'ENCOUNTER' || !this.encounter || !this.inspPaperwork) return;
    this.audio.init();
    this.usedIntercom = true;
    const p = this.inspPaperwork;
    const isGlitch = p.spokenGlitch || Boolean(this.encounter.anomalyType === 'echo_mimic');

    if (which === 'id') {
      const lang = this.i18n.getLang();
      const line =
        lang === 'vi'
          ? `Tôi là ${p.spokenName}, cư dân phòng ${p.spokenRoom} tầng này. Thẻ tôi đang giơ lên đây!`
          : `I am ${p.spokenName}, resident of room ${p.spokenRoom} on this floor. Here is my ID!`;
      if (this.inspAskedId) {
        this.audio.playButtonClick(540);
        this.cb.onIntercom(line, isGlitch);
        this.cb.onToast(this.i18n.t('inspAlreadyChecked'), 'info');
        return;
      }
      if (!this._spendPower(8)) return;
      this.inspAskedId = true;
      this.audio.playIntercomVoice(isGlitch);
      this.cb.onIntercom(line, isGlitch);
    } else if (which === 'code') {
      const lang = this.i18n.getLang();
      const spokenCw = this.i18n.pick(p.spokenCodeword);
      const line =
        lang === 'vi'
          ? `Mật khẩu sơ tán hôm nay hả? Là "${spokenCw}"! Mở cửa cho tôi vào đi!`
          : `Today's evacuation codeword? It is "${spokenCw}"! Let me aboard!`;
      if (this.inspAskedCode) {
        this.audio.playButtonClick(540);
        this.cb.onIntercom(line, isGlitch || p.wrongCodeword);
        this.cb.onToast(this.i18n.t('inspAlreadyChecked'), 'info');
        return;
      }
      if (!this._spendPower(10)) return;
      this.inspAskedCode = true;
      this.audio.playIntercomVoice(isGlitch);
      this.cb.onIntercom(line, isGlitch || p.wrongCodeword);
    } else if (which === 'bio') {
      if (this.inspBioScanned) {
        this.audio.playButtonClick(540);
        this.cb.onToast(this.i18n.t('inspAlreadyChecked'), 'info');
        return;
      }
      if (!this._spendPower(20)) return;
      this.inspBioScanned = true;
      this.audio.playBioScan(p.bioAbnormal);
      this.audio.playPaperFlip();
      // BUSTED AMBUSH! Flatline Mimic realizes it is exposed and lunges!
      if (p.bioAbnormal && !this.inspExpiredLunging && this.inspBustedDelay <= 0) {
        this.inspBustedDelay = 0.55;
      }
    } else if (which === 'phone') {
      if (this.inspCalledRoom) {
        this.audio.playButtonClick(540);
        this.cb.onToast(this.i18n.t('inspAlreadyChecked'), 'info');
        return;
      }
      if (!this._spendPower(20)) return;
      this.inspCalledRoom = true;
      if (this.encounter.anomalyType === 'sound_hunter') {
        this._enrageSoundHunter();
        return;
      }
      const isImpostorPhone = p.phoneStatus === 'impostor_inside';
      const isRoommate = p.phoneStatus === 'roommate_confirmed';
      this.audio.playPhoneRing(isImpostorPhone || isRoommate);

      let phoneLine = '';
      if (isImpostorPhone) {
        phoneLine = this.i18n.t('inspPhoneImpostor', { room: p.registryRoom, name: p.registryName });
        this.cb.onFeed(phoneLine, 'danger');
        if (!this.inspExpiredLunging && this.inspBustedDelay <= 0) {
          this.inspBustedDelay = 0.65;
        }
      } else if (isRoommate) {
        phoneLine = this.i18n.t('inspPhoneRoommate', { room: p.registryRoom, name: p.registryName });
        this.cb.onFeed(phoneLine, 'safe');
      } else if (p.phoneStatus === 'static') {
        phoneLine = this.i18n.t('inspPhoneStatic', { room: p.registryRoom });
        this.cb.onFeed(phoneLine, 'radio');
      } else {
        phoneLine = this.i18n.t('inspPhoneEmpty', { room: p.registryRoom });
        this.cb.onFeed(phoneLine, 'radio');
      }
      this.cb.onIntercom(phoneLine, isImpostorPhone || p.phoneStatus === 'static');
    }
    this.emitHUD();
  }

  _enrageSoundHunter() {
    if (!this.encounter || this.encounter.enraged) return;
    this.encounter.enraged = true;
    this.encounter.rig.triggerBustedForm();
    this.encounter.speed = ANOMALY_TYPES.sound_hunter.enragedSpeed;
    this.inspExpiredLunging = true;
    this.audio.playEnrageScreech();
    this.scene3D.addShake(0.11);
    this.cb.onToast(this.i18n.t('statusSoundHunterEnraged'), 'danger');
    this.cb.onIntercom(this.i18n.pick(ANOMALY_TYPES.sound_hunter.intercom)[0], true);
  }

  fireEMPShock() {
    if (this.state === 'MENU' || this.state === 'ENDING' || this.state === 'PAUSED') return;
    this.audio.init();
    if (this.empCharges <= 0) {
      this.audio.playButtonClick(260);
      this.cb.onToast(this.i18n.t('toastEmpEmpty'), 'warning');
      return;
    }

    if (this.state === 'DOOR_PRY') {
      this.empCharges -= 1;
      this.scene3D.triggerEMPBlast();
      this.audio.playEMPShock();
      this.cb.onToast(this.i18n.t('toastDoorPryRepelled'), 'success');
      this.scene3D.setDoorTarget(0);
      this.scene3D.setEmergencyRed(false);
      this.score += Math.round(300 * this._diff().scoreMult);
      this._beginDescent();
      return;
    }

    if ((this.state === 'ENCOUNTER' || this.state === 'DOOR_CLOSING') && this.encounter) {
      this.empCharges -= 1;
      this.scene3D.triggerEMPBlast();
      this.audio.playEMPShock();
      const enc = this.encounter;

      enc.stunTimer = 1.85;
      if (enc.stalkerRig) {
        enc.stalkerZ = Math.max(SPAWN_Z, enc.stalkerZ - 5.2);
        enc.stalkerRig.root.position.z = enc.stalkerZ;
      } else {
        enc.z = Math.max(SPAWN_Z + 1, enc.z - 4.8);
        enc.rig.root.position.z = enc.z;
      }

      if (!enc.anomalyType) {
        this.morale = Math.max(0, this.morale - 15);
      }

      this.cb.onToast(this.i18n.t('toastEmpFired'), 'success');
      this.emitHUD();
    }
  }

  setInspectZoom(active) {
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') {
      this.zoomActive = false;
      this.scene3D.setInspectZoom(false);
      return;
    }
    if (active !== this.zoomActive) {
      this.audio.playButtonClick(active ? 720 : 560);
    }
    this.zoomActive = active;
    if (active) {
      this.mirrorActive = false;
      this.cctvActive = false;
    }
    this.scene3D.setInspectZoom(active);
    this.emitHUD();
  }

  toggleInspectZoom() {
    this.setInspectZoom(!this.zoomActive);
  }

  toggleCctv() {
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') return;
    this.audio.playCctvSwitch();
    this.cctvActive = !this.cctvActive;
    if (this.cctvActive) {
      this.usedCctv = true;
      this.mirrorActive = false;
      this.zoomActive = false;
      this._updateObjectives();
      if (this.encounter?.anomalyType === 'peeker' && !this.encounter.stunTimer) {
        this._teleportPeeker();
      }
    }
    this.scene3D.setCctvFocus(this.cctvActive);
    this.emitHUD();
  }
  pressCloseDoor() {
    if (this.state === 'PAUSED' || this.state === 'MENU' || this.state === 'ENDING') return;
    this.audio.init();

    // 1) Emergency Brake QTE during Cable Snap Freefall!
    if (this.state === 'CABLE_SNAP') {
      this.audio.playDoorSlam();
      this.scene3D.addShake(0.08);
      this.scene3D.setEmergencyRed(false);
      this.score += Math.round(250 * this._diff().scoreMult);
      this.cb.onToast(this.i18n.t('toastBrakeSaved'), 'success');
      this.state = 'DESCENDING';
      this.stateTimer = 0.7;
      this.emitHUD();
      return;
    }

    // 2) Door Pry Counter-Attack QTE — mash SPACE to sever monster claws!
    if (this.state === 'DOOR_PRY') {
      this.doorPryClicks += 1;
      this.audio.playDoorJamScreech();
      this.scene3D.triggerDoorSparks();
      this.scene3D.addShake(0.06);
      const frac = Math.min(1, this.doorPryClicks / this.doorPryNeeded);
      this.scene3D.setDoorTarget(0.32 * (1 - frac));
      if (this.doorPryClicks >= this.doorPryNeeded) {
        this.audio.playDoorSlam();
        this.scene3D.setEmergencyRed(false);
        this.score += Math.round(320 * this._diff().scoreMult);
        this.cb.onToast(this.i18n.t('toastDoorPryRepelled'), 'success');
        this._beginDescent();
      }
      this.emitHUD();
      return;
    }

    if (this.state === 'ENCOUNTER' || this.state === 'DOOR_OPENING') {
      // Check if Door Jam is active!
      if (this.doorJammed) {
        this.jamClicksDone += 1;
        this.audio.playDoorJamScreech();
        this.scene3D.triggerDoorSparks();
        this.scene3D.doorJamJitter = 1.0;
        this.scene3D.addShake(0.05);

        // Partial incremental door movement as player mashes!
        const frac = Math.min(0.85, this.jamClicksDone / this.jamClicksNeeded);
        this.scene3D.setDoorTarget(1.0 - frac);

        if (this.jamClicksDone >= this.jamClicksNeeded) {
          this.doorJammed = false;
          this._commitDoorClose();
        }
        this.emitHUD();
        return;
      }

      // Trigger random Hydraulic Door Jam on harder floors! (Avoid unfair overlap with Pursuer in Story Mode)
      const skipJamForPursuer = this.mode === 'story' && this.encounter?.anomalyType === 'pursuer';
      const jamChance = skipJamForPursuer ? 0 : this._getDoorJamChance();
      if (this.encounter && !this.encounter.jamTested && Math.random() < jamChance) {
        this.encounter.jamTested = true;
        this.doorJammed = true;
        this.jamClicksNeeded = this.mode === 'endless' ? 5 : 4;
        this.jamClicksDone = 0;
        this.audio.playDoorJamScreech();
        this.scene3D.triggerDoorSparks();
        this.scene3D.doorJamJitter = 1.0;
        this.scene3D.setEmergencyRed(true);
        this.scene3D.setDoorTarget(0.68); // Stuck partway!
        this.cb.onToast(this.i18n.t('statusDoorJam'), 'danger');
        this.emitHUD();
        return;
      }

      this._commitDoorClose();
    }
  }

  _commitDoorClose() {
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') return;
    this.audio.playButtonClick(520);
    this.audio.playDoorSlide(false);
    this.state = 'DOOR_CLOSING';
    this.scene3D.setDoorTarget(0);
    this.scene3D.setMirrorFocus(false);
    this.scene3D.setCctvFocus(false);
    this.scene3D.setInspectZoom(false);
    this.mirrorActive = false;
    this.cctvActive = false;
    this.zoomActive = false;
    this.emitHUD();
  }

  setUV(active) {
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') {
      this.uvActive = false;
      this.scene3D.setUV(false);
      this.audio.setUVHum(false);
      return;
    }
    if (active && this.uvBattery <= 2) {
      this.uvActive = false;
      this.scene3D.setUV(false);
      this.audio.setUVHum(false);
      return;
    }
    if (active !== this.uvActive) {
      this.audio.playButtonClick(active ? 880 : 620);
    }
    if (active && this.thermalActive) {
      this.setThermal(false);
    }
    this.uvActive = active;
    if (active) {
      this.usedUV = true;
      this._updateObjectives();
      if (this.mode === 'inspection' && this.inspPaperwork) {
        this.inspUvSealScanned = true;
        const uvExposed =
          this.encounter?.anomalyType === 'uv_parasite' || !this.inspPaperwork.cardHasUvSeal;
        if (uvExposed && !this.inspExpiredLunging && this.inspBustedDelay <= 0 && this.difficulty !== 'normal') {
          this.inspBustedDelay = 0.65;
        }
      }
    }
    this.scene3D.setUV(active);
    this.audio.setUVHum(active);
    this.emitHUD();
  }

  toggleUV() {
    this.setUV(!this.uvActive);
  }

  toggleMirror() {
    if (this.state !== 'ENCOUNTER' && this.state !== 'DOOR_OPENING') return;
    this.audio.playButtonClick(760);
    this.mirrorActive = !this.mirrorActive;
    if (this.mirrorActive) {
      this.usedMirror = true;
      this.zoomActive = false;
      this.cctvActive = false;
      this._updateObjectives();
      if (this.encounter?.anomalyType === 'peeker' && !this.encounter.stunTimer) {
        this._teleportPeeker();
      }
    }
    this.scene3D.setMirrorFocus(this.mirrorActive);
    this.emitHUD();
  }

  _teleportPeeker() {
    if (!this.encounter) return;
    this.encounter.z += 3.6;
    this.encounter.rig.root.position.z = this.encounter.z;
    this.audio.playPeekerTeleport();
    this.scene3D.addShake(0.07);
    if (this.cb.onGlitch) this.cb.onGlitch();
    this.scene3D.setPowerOut(true);
    setTimeout(() => {
      if (!this.powerOut) this.scene3D.setPowerOut(false);
    }, 110);
  }

  triggerIntercom() {
    if (this.state !== 'ENCOUNTER' || !this.encounter) return;
    if (this.intercomCooldown > 0) {
      this.cb.onToast(this.i18n.t('statusIntercomBusy'), 'info');
      return;
    }
    this.audio.init();
    if (!this._spendPower(8)) return;
    this.usedIntercom = true;
    this.intercomUsedThisStop = true;
    this.intercomCooldown = 2.2;

    if (this.encounter.anomalyType === 'sound_hunter') {
      this._enrageSoundHunter();
      this.emitHUD();
      return;
    }

    const enc = this.encounter;
    const lang = this.i18n.getLang();
    const isGlitchedAudio =
      enc.anomalyType === 'echo_mimic' ||
      enc.anomalyType === 'strobe_stalker' ||
      enc.anomalyType === 'inverted' ||
      enc.anomalyType === 'elongated' ||
      enc.anomalyType === 'faceless';

    this.audio.playIntercomVoice(isGlitchedAudio);

    let line = '';
    if (!enc.anomalyType) {
      const pool = enc.archetype.intercom[lang] || enc.archetype.intercom.vi;
      line = pool[Math.floor(Math.random() * pool.length)];
    } else {
      const aDef = ANOMALY_TYPES[enc.anomalyType];
      const pool = aDef.intercom[lang] || aDef.intercom.vi;
      line = pool[Math.floor(Math.random() * pool.length)];
    }

    const wrongFloor = this.floor + 17 + Math.floor(Math.random() * 29);
    line = line
      .replace(/\{floor\}/g, String(this.floor))
      .replace(/\{wrongFloor\}/g, String(wrongFloor));

    this.cb.onIntercom(line, isGlitchedAudio);
    this.emitHUD();
  }

  setHoldingBreaker(holding) {
    if (!this.powerOut) {
      this.holdingBreaker = false;
      return;
    }
    if (holding && !this.holdingBreaker) {
      this.audio.playButtonClick(440);
    }
    this.holdingBreaker = holding;
  }

  // ==================== INTERNAL STATE FLOW ====================
  _beginDescent() {
    this.encounter = null;
    this.inspPaperwork = null;
    this.inspVerdict = null;
    this.inspBioScanned = false;
    this.inspUvSealScanned = false;
    this.inspAskedId = false;
    this.inspAskedCode = false;
    this.inspCalledRoom = false;
    this.inspDwellTime = 0;
    this.inspIdleSpoken = false;
    this.inspExpiredLunging = false;
    this.inspBustedDelay = 0;
    this.inspMidFlickerDone = false;
    this.stressLevel = 0;
    this.audio.setStressDrone(0);
    this.cableSnapTriggeredThisLeg = false;
    this.scene3D.setDoorLedColor(0xf4a261);
    this.scene3D.clearEntities();
    this.scene3D.setStrobeIntensity(0);
    this.scene3D.setSafeFloorGlow(false);
    this.scene3D.setEmergencyRed(this.cabinPassengers.length >= MAX_CABIN_CAPACITY);
    this.setUV(false);
    this.setThermal(false);
    this.steamActive = false;
    this.steamIntensity = 0;
    this.flirSpottedThisFloor = false;
    this.isApexFloor = false;
    this.scene3D.setSteamBurst(0);
    this.mirrorActive = false;
    this.cctvActive = false;
    this.zoomActive = false;
    this.journalistHintGiven = false;
    this.scene3D.setMirrorFocus(false);
    this.scene3D.setCctvFocus(false);
    this.scene3D.setInspectZoom(false);
    this.doorJammed = false;
    this.holdingBreaker = false;
    this.cb.onIntercom('');

    if (this.stopSchedule.length === 0) {
      this._finishDescentAtGround();
      return;
    }

    this.targetStopFloor = this.stopSchedule.shift();
    if (this.targetStopFloor === 1) {
      this._finishDescentAtGround();
      return;
    }

    // Progressive environmental horror decals as you go deeper!
    const decalLevel = this.targetStopFloor <= 12 ? 2 : this.targetStopFloor <= 25 ? 1 : 0;
    this.scene3D.setDeepHorrorDecals(decalLevel);
    if (decalLevel >= 1 && Math.random() < 0.45) {
      this.audio.playDistantCreak();
    }

    this.state = 'DESCENDING';
    this.stateTimer = 0;
    this.scene3D.setDescentRumble(1.0);
    this.audio.setDescentRumble(true);

    // Helpful lore & cabin passenger intel during descent!
    if (this.safeFloors.has(this.targetStopFloor)) {
      this.cb.onFeed(this.i18n.t('radioSafeComing', { floor: this.targetStopFloor }), 'safe');
    } else if (this.mode === 'story' && this.targetStopFloor === 30) {
      this.cb.onFeed(this.i18n.t('radioMidWarning'), 'radio');
    } else if (this.mode === 'story' && this.targetStopFloor === 10) {
      this.cb.onFeed(this.i18n.t('radioFinalStretch'), 'radio');
    } else if (this.cabinPassengers.length > 0 && Math.random() < 0.72) {
      // A rescued passenger shares survival intel!
      const speaker = this.cabinPassengers[Math.floor(Math.random() * this.cabinPassengers.length)];
      const lang = this.i18n.getLang();
      const quotes = speaker.cabinIntel[lang] || speaker.cabinIntel.vi;
      const quote = quotes[Math.floor(Math.random() * quotes.length)];
      this.cb.onFeed(`${this.i18n.pick(speaker.name)}: "${quote}"`, 'passenger');
    }

    this.emitHUD();
  }

  _arriveAtFloor() {
    this.floor = this.targetStopFloor;
    this.scene3D.setDescentRumble(0);
    this.audio.setDescentRumble(false);

    // Check if Safe Transfer Floor!
    if (this.safeFloors.has(this.floor)) {
      this._handleSafeFloor();
      return;
    }

    // FLOOR 10 APEX BREACH MINI-BOSS CLIMAX (Story Floor 10 / Endless Floor 10)!
    this.isApexFloor = this.mode !== 'inspection' && this.floor === 10;
    if (this.isApexFloor) {
      this.audio.playBossSiren();
      this.scene3D.setEmergencyRed(true);
      this.scene3D.addShake(0.11);
      this.cb.onFeed(this.i18n.t('statusApexBreach'), 'danger');
      this.cb.onToast(this.i18n.t('statusApexBreach'), 'danger');
    }

    // Generate next encounter!
    this.encounter = this.mode === 'inspection'
      ? this._generateInspectionEncounter(this.floor)
      : this._generateEncounter(this.floor);

    if (this.mode === 'inspection') {
      this.inspCaseIndex += 1;
      this.inspDwellTime = 0;
      this.inspIdleSpoken = false;
      this.audio.playPaperFlip();
      if (this.encounter.specialTrait === 'injured') {
        this.cb.onFeed(this.i18n.t('inspInjuredIntro'), 'warning');
      } else if (this.encounter.specialTrait === 'vip') {
        this.cb.onFeed(this.i18n.t('inspVipOffer'), 'safe');
      }
    }

    // Unlock Incident Lore Tapes as you descend deeper!
    for (const log of LORE_LOGS) {
      if (log.unlockFloor > 0 && this.floor <= log.unlockFloor) {
        this.unlockLore(log.id);
      }
    }

    // Courier Crew Perk: +15% Grid Power delivery bonus per stop!
    if (this.hasPassenger('courier')) {
      this.uvBattery = Math.min(100, this.uvBattery + 15);
    }

    // Audio warning cues for special anomalies!
    if (this.encounter.anomalyType === 'sound_hunter') {
      this.audio.playStaticBreath();
      this.cb.onToast(this.i18n.t('statusSoundHunterWarn'), 'warning');
    } else if (this.encounter.anomalyType === 'shadow_puppet') {
      this.audio.playMusicBox();
    }
    if (this.encounter.isDoubleVisitor) {
      this.cb.onToast(this.i18n.t('statusDoubleEncounter'), 'warning');
    }

    // Subtle audio clue: sometimes cursed slightly detuned ding on heavy anomaly floors
    const cursedDing = Boolean(this.encounter.anomalyType) && Math.random() < 0.35;
    this.audio.playElevatorDing(cursedDing);
    this.scene3D.setFloorDisplay(this.floor, 'stop', cursedDing ? '#ff6a24' : '#ff3824');

    // Power Outage event roll (mid/late game!)
    const outageChance = this._getPowerOutageChance();
    if (Math.random() < outageChance && this.encounter.anomalyType !== 'strobe_stalker') {
      this.powerOut = true;
      this.breakerProgress = 0;
      this.scene3D.setPowerOut(true);
      this.audio.setAmbientPower(false);
      this.audio.playPowerOutage();
      this.cb.onToast(this.i18n.t('statusPowerOut'), 'danger');
    } else {
      this.powerOut = false;
      this.scene3D.setPowerOut(false);
      this.audio.setAmbientPower(true);
    }

    // Strobe lighting if Strobe Stalker!
    if (this.encounter.anomalyType === 'strobe_stalker') {
      this.scene3D.setStrobeIntensity(1.0);
    }

    // MAP 3 (REACTOR B3): Superheated Steam Burst shrouding hallway — use FLIR Thermal [T]!
    if (this.mapId === 'reactor') {
      const steamRoll = (this.floor <= 47 && this.floor >= 45) || this.floor === 27 || Math.random() < 0.72;
      if (steamRoll) {
        this.steamActive = true;
        this.steamIntensity = 0.95;
        this.scene3D.setSteamBurst(0.95);
        this.audio.playSteamBurst();
        this.cb.onToast(this.i18n.t('statusSteamBurst'), 'warning');
      }
    }

    // Open doors (snappier pacing!)
    this.state = 'DOOR_OPENING';
    this.stateTimer = 0.50;
    this.intercomUsedThisStop = false;
    this.audio.playDoorSlide(true);
    this.scene3D.setDoorTarget(1.0);
    this.emitHUD();
  }

  _handleSafeFloor() {
    this.state = 'SAFE_UPGRADE';
    this.powerOut = false;
    this.scene3D.setPowerOut(false);
    this.scene3D.setEmergencyRed(false);
    this.scene3D.setSafeFloorGlow(true);
    this.scene3D.setDoorLedColor(0x38e58c);
    this.scene3D.setFloorDisplay(this.floor, 'stop', '#38ff8c');
    this.scene3D.setDoorTarget(1.0);
    this.audio.setAmbientPower(true);
    this.audio.playSafeChime();
    this.audio.playDoorSlide(true);

    // Evacuate current cabin passengers safely & refill Power + EMP!
    const offloaded = this.cabinPassengers.length;
    this.cabinPassengers = [];
    this.guardSaveUsed = false;
    this.scene3D.syncCabinPassengers([]);
    this.uvBattery = 100;
    this.oxygen = 100;
    this.reserveBatteryReady = true;
    this.scene3D.setToxicHaze(0);
    this.empCharges = this.maxEmpCharges;
    this.morale = Math.min(100, this.morale + 18);
    this.score += offloaded * 150 + 200;

    // In Inspection Mode, rotate Today's Evacuation Codeword mid-shift to keep players sharp!
    if (this.mode === 'inspection') {
      const others = EVAC_CODEWORDS.filter((c) => c.vi !== this.codeword.vi);
      this.codeword = others[Math.floor(Math.random() * others.length)];
      this.cb.onFeed(
        this.i18n.t('radioCodewordRotated', { code: this.i18n.pick(this.codeword) }),
        'safe'
      );
    } else {
      this.cb.onFeed(this.i18n.t('statusSafeDesc'), 'safe');
    }

    this.cb.onToast(this.i18n.t('statusSafeFloor', { floor: this.floor }), 'success');
    if (this.cb.onSafeUpgrade) this.cb.onSafeUpgrade(true, this.floor);
    this.emitHUD();
  }

  _generateEncounter(floor) {
    // Determine Human vs Anomaly ratio (~45% human, ~55% anomaly; ensure humans appear early!)
    let spawnAnomaly = this.isApexFloor ? true : Math.random() < (this.mode === 'endless' ? 0.62 : 0.56);
    if (this.mode === 'story' && floor >= 49) spawnAnomaly = false; // First stop is a friendly human to teach!
    if (this.mode === 'story' && floor === 47) spawnAnomaly = true;  // Second stop introduces an anomaly!

    let anomalyType = null;
    let archetype = SURVIVOR_ARCHETYPES[Math.floor(Math.random() * SURVIVOR_ARCHETYPES.length)];

    if (spawnAnomaly) {
      if (this.isApexFloor) {
        anomalyType =
          this.mapId === 'reactor'
            ? 'thermal_phantom'
            : this.mapId === 'hospital'
            ? 'spore_carrier'
            : Math.random() > 0.5
            ? 'strobe_stalker'
            : 'elongated';
      } else {
        const eligible = [];
        for (const [id, def] of Object.entries(ANOMALY_TYPES)) {
          if (id === 'manager_b1' || id === 'paper_forger' || id === 'flatline_mimic') continue;
          if (this.mode === 'story' && floor > def.minFloor) continue;
          if (id === 'doppelganger' && this.cabinPassengers.length === 0) continue;
          if (this.lastAnomalyIds.includes(id)) continue;
          eligible.push(id);
          if (this.mapId === 'hospital' && (id === 'spore_carrier' || id === 'uv_parasite')) {
            eligible.push(id, id);
          } else if (this.mapId === 'reactor' && (id === 'thermal_phantom' || id === 'strobe_stalker')) {
            eligible.push(id, id);
          }
        }

        if (eligible.length === 0) {
          eligible.push('elongated', 'faceless', 'mirror_mimic', 'uv_parasite', 'spore_carrier', 'thermal_phantom');
        }

        anomalyType = eligible[Math.floor(Math.random() * eligible.length)];
      }
      this.lastAnomalyIds.push(anomalyType);
      if (this.lastAnomalyIds.length > 2) this.lastAnomalyIds.shift();

      // If Doppelgänger, copy an exact passenger currently inside the cabin!
      if (anomalyType === 'doppelganger' && this.cabinPassengers.length > 0) {
        archetype = this.cabinPassengers[Math.floor(Math.random() * this.cabinPassengers.length)];
      }
    } else {
      // Real human — prefer someone NOT already wearing the exact same archetype so Doppelgänger remains unambiguous!
      const occupiedIds = new Set(this.cabinPassengers.map((p) => p.id));
      const fresh = SURVIVOR_ARCHETYPES.filter((a) => !occupiedIds.has(a.id));
      if (fresh.length > 0) {
        archetype = fresh[Math.floor(Math.random() * fresh.length)];
      }
    }

    // Build 3D entity rig(s) — faster, tenser scaling with difficulty!
    const dCfg = this._diff();
    const speedScale = dCfg.speed * (this.mode === 'endless' ? 1.12 : (floor <= 18 ? 1.12 : 1.0));

    // DOUBLE VISITOR (Real Human in front + Mimic/Monster right behind!) on deep Hard/Nightmare floors!
    const rollDouble =
      !spawnAnomaly &&
      floor <= 36 &&
      this.difficulty !== 'normal' &&
      Math.random() < (this.difficulty === 'nightmare' ? 0.36 : 0.22);

    if (anomalyType === 'pursuer' || rollDouble) {
      const victimRig = createHumanoidRig(archetype, null, { panicked: true });
      victimRig.root.position.set(0, 0, SPAWN_Z + 1.8);
      this.scene3D.entityGroup.add(victimRig.root);

      let followerRig;
      let followerType = 'pursuer';
      if (rollDouble) {
        const mimicPool = ['elongated', 'faceless', 'mirror_mimic', 'uv_parasite'];
        followerType = mimicPool[Math.floor(Math.random() * mimicPool.length)];
        const altArch = SURVIVOR_ARCHETYPES[(SURVIVOR_ARCHETYPES.indexOf(archetype) + 2) % SURVIVOR_ARCHETYPES.length];
        followerRig = createHumanoidRig(altArch, followerType);
      } else {
        followerRig = createShadowStalkerRig();
      }
      followerRig.root.position.set(0, 0, SPAWN_Z - 3.4);
      this.scene3D.entityGroup.add(followerRig.root);

      return {
        anomalyType: 'pursuer',
        actualFollowerId: followerType,
        isDoubleVisitor: rollDouble,
        archetype,
        rig: victimRig,
        stalkerRig: followerRig,
        z: SPAWN_Z + 1.8,
        stalkerZ: SPAWN_Z - 3.4,
        victimSafe: false,
        speed: (rollDouble ? 2.15 : ANOMALY_TYPES.pursuer.speed) * speedScale,
        footstepStyle: rollDouble ? 'normal' : 'sprint',
        passengerWarned: false,
        jamTested: false,
        enraged: false,
        stunTimer: 0,
        peekerTimer: 0
      };
    }

    if (anomalyType === 'ceiling_crawler') {
      const rig = createCeilingCrawlerRig();
      rig.root.position.set(0, 0, SPAWN_Z + 1.0);
      this.scene3D.entityGroup.add(rig.root);
      return {
        anomalyType: 'ceiling_crawler',
        archetype,
        rig,
        stalkerRig: null,
        z: SPAWN_Z + 1.0,
        stalkerZ: -99,
        victimSafe: false,
        speed: ANOMALY_TYPES.ceiling_crawler.speed * speedScale,
        footstepStyle: 'desync',
        passengerWarned: false,
        jamTested: false,
        enraged: false,
        stunTimer: 0,
        peekerTimer: 0
      };
    }

    const rig = createHumanoidRig(archetype, anomalyType, {
      panicked: !anomalyType && floor <= 24
    });
    rig.root.position.set(0, 0, SPAWN_Z + 1.2);
    this.scene3D.entityGroup.add(rig.root);

    const baseSpeed = anomalyType
      ? ANOMALY_TYPES[anomalyType].speed
      : 1.85 + Math.random() * 0.25;

    return {
      anomalyType,
      archetype,
      rig,
      stalkerRig: null,
      z: SPAWN_Z + 1.2,
      stalkerZ: -99,
      victimSafe: false,
      speed: baseSpeed * speedScale,
      footstepStyle: anomalyType ? ANOMALY_TYPES[anomalyType].footstepStyle : 'normal',
      passengerWarned: false,
      jamTested: false,
      enraged: false,
      stunTimer: 0,
      peekerTimer: anomalyType === 'peeker' ? 1.55 : 0
    };
  }

  _generateInspectionEncounter(floor) {
    // ~46% real humans, ~54% impostors/anomalies; Floor 29 is always a clean human to teach the flow!
    let isAnomaly = floor === 29 ? false : Math.random() < 0.56;
    if (floor === 27) isAnomaly = true; // Floor 27 guarantees an early catch!

    // Pick resident archetype (avoid colliding with cabin passengers unless Doppelgänger)
    const occupiedIds = new Set(this.cabinPassengers.map((p) => p.id));
    const freshArchs = SURVIVOR_ARCHETYPES.filter((a) => !occupiedIds.has(a.id));
    let physicalArchetype =
      freshArchs.length > 0
        ? freshArchs[Math.floor(Math.random() * freshArchs.length)]
        : SURVIVOR_ARCHETYPES[Math.floor(Math.random() * SURVIVOR_ARCHETYPES.length)];

    // Base true registry record for this floor
    const namePoolVi = RESIDENT_NAMES.vi;
    const namePoolEn = RESIDENT_NAMES.en;
    const nameIdx = Math.floor(Math.random() * namePoolVi.length);
    const trueName = { vi: namePoolVi[nameIdx], en: namePoolEn[nameIdx] };
    const roomSuffix = String(1 + Math.floor(Math.random() * 8)).padStart(2, '0');
    const trueRoom = `P.${floor}${roomSuffix}`;
    const trueCode = `RES-${floor}${roomSuffix}-${String.fromCharCode(65 + (nameIdx % 6))}`;

    let registryArchetype = physicalArchetype;
    let photoArchetype = physicalArchetype;
    let cardName = { ...trueName };
    let cardRoom = trueRoom;
    let cardExpiry = '12/2027';
    let cardHasUvSeal = true;
    let spokenName = { ...trueName };
    let spokenRoom = trueRoom;
    let spokenCodeword = this.codeword;
    let wrongCodeword = false;
    let spokenGlitch = false;
    let bioAbnormal = false;
    let phoneStatus = Math.random() < 0.45 ? 'roommate_confirmed' : 'empty';
    let bpm = 80 + Math.floor(Math.random() * 34);
    let tempC = (36.4 + Math.random() * 0.8).toFixed(1);

    let anomalyType = null;
    let catchReasonKey = null;

    if (isAnomaly) {
      const channels = [
        'forged_name',
        'forged_room',
        'expired_id',
        'fake_uv_seal',
        'wrong_outfit',
        'forged_photo',
        'phone_impostor',
        'wrong_codeword',
        'spoken_lie',
        'flatline_bio',
        'mirror_mimic',
        'uv_parasite',
        'faceless',
        'elongated',
        'inverted',
        'tall_man',
        'sound_hunter',
        'shadow_puppet',
        'back_face',
        'spore_carrier',
        'thermal_phantom'
      ];
      if (this.mapId === 'hospital') channels.push('spore_carrier', 'spore_carrier');
      if (this.mapId === 'reactor') channels.push('thermal_phantom', 'thermal_phantom');
      if (this.cabinPassengers.length > 0) channels.push('doppelganger');

      const pick = channels[Math.floor(Math.random() * channels.length)];
      phoneStatus = Math.random() < 0.5 ? 'static' : 'empty';

      if (pick === 'forged_name') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonForgedName';
        // Subtle 1-character typo on Hard/Nightmare! (e.g. Minh Anh vs Minh Ánh)
        cardName = { vi: SUBTLE_TYPO_NAMES.vi[nameIdx], en: SUBTLE_TYPO_NAMES.en[nameIdx] };
      } else if (pick === 'forged_room') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonForgedRoom';
        // Subtle swapped last two digits (e.g., P.2704 vs P.2740)
        const swapped = roomSuffix[1] + roomSuffix[0];
        cardRoom = swapped !== roomSuffix ? `P.${floor}${swapped}` : `P.${floor + 1}${roomSuffix}`;
      } else if (pick === 'expired_id') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonExpired';
        // Subtle: expired just last month (11/2026 vs current 12/2026)!
        cardExpiry = this.difficulty === 'normal' ? '06/2021' : '11/2026';
      } else if (pick === 'fake_uv_seal') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonFakeSeal';
        cardHasUvSeal = false;
      } else if (pick === 'wrong_outfit') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonWrongOutfit';
        const others = SURVIVOR_ARCHETYPES.filter((a) => a.id !== physicalArchetype.id);
        registryArchetype = others[Math.floor(Math.random() * others.length)];
      } else if (pick === 'forged_photo') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonForgedPhoto';
        const others = SURVIVOR_ARCHETYPES.filter((a) => a.id !== physicalArchetype.id);
        photoArchetype = others[Math.floor(Math.random() * others.length)];
      } else if (pick === 'phone_impostor') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonPhoneImpostor';
        phoneStatus = 'impostor_inside';
      } else if (pick === 'wrong_codeword') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonWrongCode';
        spokenCodeword = FAKE_CODEWORDS[Math.floor(Math.random() * FAKE_CODEWORDS.length)];
        wrongCodeword = true;
      } else if (pick === 'spoken_lie') {
        anomalyType = 'paper_forger';
        catchReasonKey = 'inspReasonSpokenLie';
        spokenRoom = `P.${floor + 11}9`;
        spokenGlitch = true;
      } else if (pick === 'flatline_bio') {
        anomalyType = 'flatline_mimic';
        catchReasonKey = 'inspReasonBioAnomaly';
        bioAbnormal = true;
        if (Math.random() > 0.45) {
          bpm = 0;
          tempC = (13.2 + Math.random() * 4.2).toFixed(1);
        } else {
          bpm = 228 + Math.floor(Math.random() * 35);
          tempC = (42.8 + Math.random() * 2.4).toFixed(1);
        }
      } else if (pick === 'doppelganger') {
        anomalyType = 'doppelganger';
        physicalArchetype = this.cabinPassengers[Math.floor(Math.random() * this.cabinPassengers.length)];
        registryArchetype = physicalArchetype;
        photoArchetype = physicalArchetype;
      } else {
        anomalyType = pick;
        if (pick === 'elongated' || pick === 'faceless' || pick === 'inverted') {
          spokenGlitch = true;
        }
      }
    }

    let specialTrait = null;
    if (!isAnomaly && floor < 29 && Math.random() < 0.28) {
      specialTrait = 'injured'; // Real injured human (red-herring blood smudge + 128 BPM!)
      bpm = 122 + Math.floor(Math.random() * 14);
    } else if (floor < 29 && Math.random() < 0.24) {
      specialTrait = 'vip'; // High-stakes VIP (can be REAL with big reward OR a slick impostor!)
    }

    const visualAnomaly =
      anomalyType === 'paper_forger' || anomalyType === 'flatline_mimic' ? null : anomalyType;
    const rig = createHumanoidRig(physicalArchetype, visualAnomaly, {
      holdingIdCard: true,
      injured: specialTrait === 'injured',
      vip: specialTrait === 'vip',
      panicked: !isAnomaly && floor <= 16
    });
    rig.root.position.set(0, 0, INSPECT_SPAWN_Z);
    this.scene3D.entityGroup.add(rig.root);

    const lang = this.i18n.getLang();
    this.inspPaperwork = {
      registryNameObj: trueName,
      cardNameObj: cardName,
      spokenNameObj: spokenName,
      registryName: trueName[lang],
      cardName: cardName[lang],
      spokenName: spokenName[lang],
      registryRoom: trueRoom,
      cardRoom,
      spokenRoom,
      registryRoleObj: registryArchetype.shortTag,
      photoArchetype,
      cardCode: trueCode,
      cardExpiry,
      cardHasUvSeal,
      spokenCodeword,
      wrongCodeword,
      spokenGlitch,
      bioAbnormal,
      phoneStatus,
      bpm,
      tempC,
      specialTrait,
      catchReasonKey
    };

    return {
      anomalyType,
      specialTrait,
      archetype: physicalArchetype,
      rig,
      stalkerRig: null,
      z: INSPECT_SPAWN_Z,
      stalkerZ: -99,
      victimSafe: false,
      speed: 2.35,
      footstepStyle: visualAnomaly ? ANOMALY_TYPES[visualAnomaly].footstepStyle : 'normal',
      passengerWarned: false,
      jamTested: false,
      enraged: false,
      stunTimer: 0,
      peekerTimer: 0,
      catchReasonKey
    };
  }

  _getDoorJamChance() {
    if (this.mode === 'inspection') return 0;
    const base = this.mode === 'endless' ? 0.24 : this.floor > 38 ? 0 : this.floor > 22 ? 0.16 : 0.26;
    return Math.min(0.45, base * this._diff().crisisRate * this.upgJamReduction);
  }

  _getPowerOutageChance() {
    const base =
      this.mode === 'inspection'
        ? this.floor <= 22 ? 0.18 : 0
        : this.mode === 'endless'
        ? 0.26
        : this.floor > 40 ? 0 : this.floor > 22 ? 0.16 : 0.24;
    return Math.min(0.45, base * this._diff().crisisRate);
  }

  _getDoorCloseSpeed() {
    const load = this.cabinPassengers.length;
    const base = this.upgDoorSpeedMult > 1.1 ? 1.85 : load >= MAX_CABIN_CAPACITY ? 1.15 : load >= 4 ? 1.42 : 1.85;
    return base * this.upgDoorSpeedMult;
  }

  _triggerJumpscare(anomalyId, targetPos) {
    // SECURITY GUARD CREW PERK: Once per Safe Floor leg, Guard fires a stun flare & repels 1 fatal breach!
    if (this.hasPassenger('guard') && !this.guardSaveUsed && this.encounter) {
      this.guardSaveUsed = true;
      this.audio.playGuardSave();
      this.scene3D.triggerEMPBlast();
      if (this.cb.onGlitch) this.cb.onGlitch();
      const enc = this.encounter;
      enc.stunTimer = 2.2;
      if (enc.stalkerRig) {
        enc.stalkerZ = Math.max(SPAWN_Z, enc.stalkerZ - 5.5);
        enc.stalkerRig.root.position.z = enc.stalkerZ;
      } else {
        enc.z = Math.max(SPAWN_Z + 1, enc.z - 5.2);
        enc.rig.root.position.z = enc.z;
      }
      this.cb.onToast(this.i18n.t('toastGuardSaved'), 'success');
      this.emitHUD();
      return;
    }

    this.state = 'JUMPSCARE';
    this.stateTimer = 1.45;
    this.setUV(false);
    this.mirrorActive = false;
    this.cctvActive = false;
    this.scene3D.setMirrorFocus(false);
    this.scene3D.setCctvFocus(false);
    this.recordDossier(anomalyId, false);
    this.audio.playJumpscare();
    if (this.cb.onGlitch) this.cb.onGlitch();
    this.scene3D.startJumpscareCamera(targetPos);
    this.encounter.killedBy = anomalyId;
    this.emitHUD();
  }

  _finishDescentAtGround() {
    this.floor = 1;
    this.scene3D.setDescentRumble(0);
    this.audio.setDescentRumble(false);
    this.scene3D.setFloorDisplay('01', 'stop', '#38ff8c');
    this.scene3D.setSunriseGlow(true);
    this.scene3D.setDoorLedColor(0x38e58c);
    this.scene3D.setDoorTarget(1.0);

    if (this.mode === 'endless') {
      // Survived all 99 floors!!
      this.score += 5000 + this.rescuedTotal * 250;
      this._triggerEnding('endless', null);
      return;
    }

    if (this.mode === 'inspection') {
      this.score += 1000 + this.rescuedTotal * 200;
      this._triggerEnding('inspection', null);
      return;
    }

    // Check Secret Floor B1 Unlock Condition!
    // Save >= 11 survivors AND used UV + Mirror + Intercom AND abandoned <= 1
    const qualifySecret =
      this.rescuedTotal >= 11 &&
      this.abandonedTotal <= 1 &&
      this.usedUV &&
      this.usedMirror &&
      this.usedIntercom;

    if (qualifySecret) {
      this._beginSecretB1Sequence();
      return;
    }

    // Standard Story Endings
    if (this.abandonedTotal >= 4) {
      this._triggerEnding('cold', null);
    } else if (this.rescuedTotal >= 9 && this.abandonedTotal <= 1) {
      this._triggerEnding('true', null);
    } else {
      this._triggerEnding('survivor', null);
    }
  }

  _beginSecretB1Sequence() {
    this.state = 'SECRET_DESCENT';
    this.stateTimer = 4.2;
    this.scene3D.setFloorDisplay('B1', 'down', '#ffb732');
    this.scene3D.setEmergencyRed(true);
    this.scene3D.setDescentRumble(1.4);
    this.audio.setDescentRumble(true);
    this.audio.playElevatorDing(true);
    this.cb.onFeed(this.i18n.t('radioSecretTrigger'), 'danger');

    // Spawn the Secret Floor B1 Director waiting in the dark hall!
    this.scene3D.clearEntities();
    const directorRig = createHumanoidRig(SURVIVOR_ARCHETYPES[0], 'manager_b1');
    directorRig.root.position.set(0, 0, -4.6);
    this.scene3D.entityGroup.add(directorRig.root);
    this.secretDirectorRig = directorRig;
    this.recordDossier('manager_b1', true);
    this.unlockLore('log_06');
    this.emitHUD();
  }

  _computeRank(endingId, killedByAnomalyId) {
    if (killedByAnomalyId || endingId === 'bad') return 'F';
    if (endingId === 'secret') return 'S';
    if (this.abandonedTotal === 0 && this.rescuedTotal >= 5) return 'S';
    if (this.abandonedTotal <= 1 && this.rescuedTotal >= 4) return 'A';
    if (this.abandonedTotal <= 2) return 'B';
    return 'C';
  }

  _triggerEnding(endingId, killedByAnomalyId = null) {
    this.state = 'ENDING';
    this.audio.setDescentRumble(false);
    this.audio.setUVHum(false);
    this.scene3D.setDescentRumble(0);
    this.scene3D.resetCameraEffects();
    const rank = this._computeRank(endingId, killedByAnomalyId);
    this.recordEnding(endingId, rank);
    this.audio.setStressDrone(0);

    if (endingId === 'true') this.unlockMedal('true_dawn');
    if (endingId === 'secret') this.unlockMedal('floor_b1');
    if (endingId === 'cold') this.unlockMedal('cold_heart');
    if (this.mode === 'inspection' && rank === 'S') this.unlockMedal('rank_s_inspect');
    if (!killedByAnomalyId && endingId !== 'bad') {
      if (this.mapId === 'hospital') this.unlockMedal('hospital_clear');
      if (this.mapId === 'reactor') this.unlockMedal('reactor_clear');
    }

    const customReasonKey = this.encounter?.catchReasonKey || null;
    const totalDecisions = this.rescuedTotal + this.blockedTotal + this.abandonedTotal + (killedByAnomalyId ? 1 : 0);
    const accuracyPct = totalDecisions > 0 ? Math.round(((this.rescuedTotal + this.blockedTotal) / totalDecisions) * 100) : 100;
    this.cb.onEnding({
      endingId,
      killedByAnomalyId,
      customReasonKey,
      rank,
      rescuedTotal: this.rescuedTotal,
      blockedTotal: this.blockedTotal,
      abandonedTotal: this.abandonedTotal,
      accuracyPct,
      bestStreak: this.bestStreak,
      floorReached: this.floor,
      score: this.score,
      mode: this.mode
    });
    this.cb.onStateChange('ENDING');
  }

  // ==================== MAIN UPDATE LOOP ====================
  update(dt) {
    if (this.state === 'PAUSED') return;

    const clampedDt = Math.min(dt, 0.05);
    const doorSpeed = this.state === 'DOOR_CLOSING' ? this._getDoorCloseSpeed() : 1.9;
    this.scene3D.update(clampedDt, doorSpeed);

    if (this.state === 'MENU' || this.state === 'ENDING') return;

    // Intercom cooldown
    if (this.intercomCooldown > 0) {
      this.intercomCooldown = Math.max(0, this.intercomCooldown - clampedDt);
    }

    // Shared Grid Power management (UV & FLIR Thermal drain actively; gentle recharge ONLY while descending!)
    if (this.uvActive) {
      this.uvBattery = Math.max(0, this.uvBattery - clampedDt * 23 * this._diff().powerCost * this.upgPowerMult);
      if (this.uvBattery <= 0) {
        this.setUV(false);
      }
    } else if (this.thermalActive) {
      this.uvBattery = Math.max(0, this.uvBattery - clampedDt * 21 * this._diff().powerCost * this.upgPowerMult);
      if (this.uvBattery <= 0) {
        this.setThermal(false);
      }
    } else if (this.state === 'DESCENDING') {
      const techBonus = this.hasPassenger('tech') ? 1.25 : 1.0;
      const regen = ((this.mode === 'inspection' ? 19 : 22) / this.upgPowerMult) * techBonus;
      this.uvBattery = Math.min(100, this.uvBattery + clampedDt * regen);
    }

    // MAP 2 (HOSPITAL WARD C): Toxic Bio-Spore Oxygen Drain when doors open! (ENT-18 Spore Carrier drains 2.4x faster!)
    if (this.mapId === 'hospital') {
      if (this.state === 'ENCOUNTER' || this.state === 'DOOR_OPENING') {
        const modeScale = this.mode === 'inspection' ? 0.58 : 1.0;
        const sporeBoost = this.encounter?.anomalyType === 'spore_carrier' ? 2.4 : 1.0;
        const rate = (this.encounter?.anomalyType ? 5.6 : 2.5) * sporeBoost * modeScale * this._diff().powerCost;
        this.oxygen = Math.max(0, this.oxygen - clampedDt * rate);
        this.scene3D.setToxicHaze(Math.max(0, (62 - this.oxygen) / 62));
        if (this.oxygen < 24) {
          this.toxicCoughTimer -= clampedDt;
          if (this.toxicCoughTimer <= 0) {
            this.toxicCoughTimer = 2.6;
            this.audio.playToxicCough();
            this.cb.onToast(this.i18n.t('statusToxicLow'), 'danger');
          }
          if (this.oxygen <= 1) {
            this.morale = Math.max(0, this.morale - clampedDt * 4.5);
          }
        }
      } else if (this.state === 'DESCENDING') {
        this.oxygen = Math.min(100, this.oxygen + clampedDt * 9);
        this.scene3D.setToxicHaze(Math.max(0, (62 - this.oxygen) / 62));
      }
    }

    // MAP 3 (REACTOR B3): Gradual steam linger during open-door encounters
    if (this.mapId === 'reactor' && this.steamActive) {
      this.steamIntensity = Math.max(0.68, this.steamIntensity - clampedDt * 0.04);
      this.scene3D.setSteamBurst(this.steamIntensity);
    }

    // Breaker reset during Power Outage (Tech Passenger cuts reset time in HALF!)
    if (this.powerOut && this.holdingBreaker) {
      const resetDuration = this.hasPassenger('tech') ? 0.72 : 1.45;
      this.breakerProgress += clampedDt / resetDuration;
      if (this.breakerProgress >= 1) {
        this.powerOut = false;
        this.holdingBreaker = false;
        this.breakerProgress = 0;
        this.uvBattery = Math.max(this.uvBattery, 38);
        this.scene3D.setPowerOut(false);
        this.audio.setAmbientPower(true);
        this.audio.playPowerRestore();
        this.cb.onToast(this.i18n.t('statusBreakerRestored'), 'success');
      }
    } else if (this.powerOut && this.breakerProgress > 0) {
      this.breakerProgress = Math.max(0, this.breakerProgress - clampedDt * 0.5);
    }

    // ===== STATE MACHINE =====
    if (this.state === 'DESCENDING') {
      this.stateTimer += clampedDt;
      const travelTime = this.mode === 'endless' ? 1.1 : 1.32;
      const frac = Math.min(1, this.stateTimer / travelTime);
      const shownFloor = Math.round(THREE.MathUtils.lerp(this.floor, this.targetStopFloor, frac));
      // Occasional creepy 3D floor display glitch on deep haunted floors!
      if (this.floor <= 25 && frac > 0.25 && frac < 0.34 && Math.random() < 0.22) {
        this.scene3D.setFloorDisplay('B1', 'down', '#ffb732');
      } else {
        this.scene3D.setFloorDisplay(shownFloor, 'down');
      }

      // RANDOM CABLE SNAP FREEFALL QTE!
      if (
        !this.cableSnapTriggeredThisLeg &&
        frac > 0.42 &&
        frac < 0.65 &&
        this.targetStopFloor <= 38 &&
        !this.safeFloors.has(this.targetStopFloor) &&
        Math.random() < 0.085 * this._diff().crisisRate
      ) {
        this.cableSnapTriggeredThisLeg = true;
        this.state = 'CABLE_SNAP';
        this.cableSnapMax = this.difficulty === 'nightmare' ? 1.35 : 1.65;
        this.cableSnapTimer = this.cableSnapMax;
        this.scene3D.setEmergencyRed(true);
        this.scene3D.addShake(0.14);
        this.scene3D.triggerDoorSparks();
        this.audio.playCableSnapAlarm();
        if (this.cb.onGlitch) this.cb.onGlitch();
        this.emitHUD();
        return;
      }

      if (this.stateTimer >= travelTime) {
        this._arriveAtFloor();
      }
    } else if (this.state === 'SAFE_UPGRADE') {
      // Wait peacefully on warm safe floor while player chooses 1 of 3 tactical upgrades!
      return;
    } else if (this.state === 'CABLE_SNAP') {
      this.cableSnapTimer -= clampedDt;
      this.scene3D.addShake(0.08);
      if (this.cableSnapTimer <= 0) {
        this.audio.playDoorBang();
        this.scene3D.triggerDoorSparks();
        this.scene3D.setEmergencyRed(false);
        this.uvBattery = Math.max(10, this.uvBattery - 28);
        this.morale = Math.max(0, this.morale - 16);
        this.streak = 0;
        this.cb.onToast(this.i18n.t('toastBrakeFailed'), 'danger');
        this.state = 'DESCENDING';
        this.stateTimer = 0.9;
      }
    } else if (this.state === 'DOOR_PRY') {
      this.doorPryTimer -= clampedDt;
      this.scene3D.doorJamJitter = 1.0;
      this.scene3D.addShake(0.05);
      if (this.doorPryTimer <= 0) {
        this.scene3D.setDoorTarget(1.0);
        this._triggerJumpscare(this.doorPryEntityId || 'elongated', new THREE.Vector3(0, 1.55, -0.35));
      }
    } else if (this.state === 'SAFE_FLOOR') {
      this.stateTimer -= clampedDt;
      if (this.stateTimer <= 0.7 && this.scene3D.doorTarget > 0) {
        this.scene3D.setDoorTarget(0);
        this.audio.playDoorSlide(false);
      }
      if (this.stateTimer <= 0) {
        this._beginDescent();
      }
    } else if (this.state === 'DOOR_OPENING') {
      this.stateTimer -= clampedDt;
      if (this.encounter) {
        this.encounter.rig.update(clampedDt, 0.3, this.encounter.z, this.scene3D.uvIntensity, this.scene3D.elapsed);
      }
      if (this.stateTimer <= 0) {
        this.state = 'ENCOUNTER';
        this.footstepTimer = 0.15;
      }
    } else if (this.state === 'ENCOUNTER' || this.state === 'DOOR_CLOSING') {
      this._updateEncounter(clampedDt);
    } else if (this.state === 'JUMPSCARE') {
      this.stateTimer -= clampedDt;
      if (this.encounter) {
        const attacker = this.encounter.stalkerRig || this.encounter.rig;
        attacker.root.position.z = THREE.MathUtils.lerp(attacker.root.position.z, 0.18, clampedDt * 12);
        attacker.update(clampedDt, 3.2, 0.1, 0, this.scene3D.elapsed);
      }
      if (this.stateTimer <= 0) {
        const killedBy = this.encounter?.killedBy || 'elongated';
        this._triggerEnding(this.mode === 'endless' ? 'endless' : 'bad', killedBy);
      }
    } else if (this.state === 'SECRET_DESCENT') {
      this.stateTimer -= clampedDt;
      if (this.stateTimer <= 2.3 && this.scene3D.doorTarget < 1) {
        this.scene3D.setDescentRumble(0);
        this.audio.setDescentRumble(false);
        this.scene3D.setDoorTarget(1);
        this.audio.playDoorSlide(true);
      }
      if (this.secretDirectorRig) {
        this.secretDirectorRig.update(clampedDt, 0.4, -4.6, 0, this.scene3D.elapsed);
      }
      if (this.stateTimer <= 0) {
        this._triggerEnding('secret', null);
      }
    }

    this.emitHUD();
  }

  _updateEncounter(dt) {
    const enc = this.encounter;
    if (!enc) return;
    if (enc.rig) enc.rig.inBlackout = this.powerOut;

    // ===== INSPECTION MODE CHECKPOINT MOVEMENT & WAIT TIMER =====
    if (this.mode === 'inspection') {
      if (this.inspPaperwork) {
        const lang = this.i18n.getLang();
        this.inspPaperwork.registryName = this.inspPaperwork.registryNameObj[lang];
        this.inspPaperwork.cardName = this.inspPaperwork.cardNameObj[lang];
        this.inspPaperwork.spokenName = this.inspPaperwork.spokenNameObj[lang];
      }

      if (this.inspVerdict === 'deny' || this.inspVerdict === 'expired') {
        enc.rig.update(dt, 0, enc.z, this.scene3D.uvIntensity, this.scene3D.elapsed);
        if (this.inspDenyDelay > 0) {
          this.inspDenyDelay -= dt;
          if (this.inspDenyDelay <= 0 && this.state !== 'DOOR_CLOSING') {
            this._commitDoorClose();
          }
          return;
        }
        if (this.state === 'DOOR_CLOSING' && this.scene3D.doorOpen <= 0.01) {
          this.audio.playDoorSlam();
          this.scene3D.addShake(0.045);
          this._resolveClosedDoors();
        }
        return;
      }

      // BUSTED AMBUSH COUNTDOWN! Exposed impostor drops disguise and charges!
      if (this.inspBustedDelay > 0 && this.inspVerdict === null) {
        this.inspBustedDelay -= dt;
        if (this.inspBustedDelay <= 0) {
          this.inspExpiredLunging = true;
          enc.rig.triggerBustedForm();
          enc.speed = this.difficulty === 'nightmare' ? 2.5 : 1.95;
          this.audio.playEnrageScreech();
          if (this.cb.onGlitch) this.cb.onGlitch();
          this.scene3D.addShake(0.11);
          this.scene3D.setEmergencyRed(true);
          this.cb.onToast(this.i18n.t('statusBustedAmbush'), 'danger');
        }
      }

      const waitingAtCheckpoint =
        this.inspVerdict === null && !this.inspExpiredLunging && enc.z >= CHECKPOINT_STOP_Z;

      if (waitingAtCheckpoint) {
        enc.z = CHECKPOINT_STOP_Z;
        enc.rig.root.position.z = enc.z;
        enc.rig.waitingAtLine = true;
        enc.rig.update(dt, 0, enc.z, this.scene3D.uvIntensity, this.scene3D.elapsed);

        // NO countdown timer bar — take your time to investigate carefully!
        // Pure atmospheric cues if you linger > 16s:
        this.inspDwellTime += dt;

        // JOURNALIST CREW PERK: Whispers a tactical hint after 4s on an anomaly floor!
        if (!this.journalistHintGiven && this.inspDwellTime >= 4.0 && enc.anomalyType && this.hasPassenger('journalist')) {
          this.journalistHintGiven = true;
          let hintKey = 'hintCheckPaper';
          if (enc.anomalyType === 'back_face') hintKey = 'hintCheckCctv';
          else if (enc.anomalyType === 'mirror_mimic' || enc.anomalyType === 'shadow_puppet') hintKey = 'hintCheckMirror';
          else if (enc.anomalyType === 'uv_parasite' || enc.catchReasonKey === 'inspReasonFakeSeal') hintKey = 'hintCheckUV';
          else if (enc.anomalyType === 'flatline_mimic' || enc.catchReasonKey === 'inspReasonPhoneImpostor') hintKey = 'hintCheckBio';
          this.cb.onFeed(this.i18n.t('journalistHint', { hint: this.i18n.t(hintKey) }), 'passenger');
        }

        if (!this.inspIdleSpoken && this.inspDwellTime >= 16) {
          this.inspIdleSpoken = true;
          this.cb.onFeed(
            this.i18n.t(enc.anomalyType ? 'inspIdleMonsterHint' : 'inspIdleHumanPlea'),
            enc.anomalyType ? 'danger' : 'passenger'
          );
        }

        // Spooky mid-inspection light flicker (pure horror tension, never forces timeout!)
        if (
          !this.inspMidFlickerDone &&
          this.inspDwellTime >= 9 &&
          this.difficulty !== 'normal' &&
          Math.random() < dt * 0.28
        ) {
          this.inspMidFlickerDone = true;
          this.audio.playPowerOutage();
          if (this.cb.onGlitch) this.cb.onGlitch();
          this.scene3D.setPowerOut(true);
          setTimeout(() => {
            if (!this.powerOut) this.scene3D.setPowerOut(false);
          }, 220);
        }

        if (!enc.passengerWarned && enc.anomalyType === 'doppelganger' && this.cabinPassengers.length > 0) {
          const matching = this.cabinPassengers.find((p) => p.id === enc.archetype.id) || this.cabinPassengers[0];
          this.cb.onFeed(
            this.i18n.t('passengerWarnDoppel', { name: this.i18n.pick(matching.name) }),
            'danger'
          );
          enc.passengerWarned = true;
        }

        if (this.state === 'DOOR_CLOSING' && this.scene3D.doorOpen <= 0.01) {
          this.audio.playDoorSlam();
          this.scene3D.addShake(0.045);
          this._resolveClosedDoors();
        }
        return;
      }
    }

    // 1) Strobe Stalker UV ENRAGE mechanic!
    if (enc.anomalyType === 'strobe_stalker' && this.uvActive && !enc.enraged && enc.z > -13.5) {
      enc.enraged = true;
      enc.rig.enraged = true;
      enc.speed = ANOMALY_TYPES.strobe_stalker.enragedSpeed;
      this.audio.playEnrageScreech();
      this.scene3D.addShake(0.08);
      this.cb.onToast(this.i18n.t('statusEnraged'), 'danger');
    }

    // 2) Live Cabin Passenger Warnings!
    if (!enc.passengerWarned && enc.z > -10.2 && this.cabinPassengers.length > 0) {
      if (enc.anomalyType === 'doppelganger') {
        const matching = this.cabinPassengers.find((p) => p.id === enc.archetype.id) || this.cabinPassengers[0];
        this.cb.onFeed(
          this.i18n.t('passengerWarnDoppel', { name: this.i18n.pick(matching.name) }),
          'danger'
        );
        enc.passengerWarned = true;
      } else if (enc.anomalyType === 'pursuer') {
        const p = this.cabinPassengers[0];
        this.cb.onFeed(
          this.i18n.t('passengerWarnPursuer', { name: this.i18n.pick(p.name) }),
          'danger'
        );
        enc.passengerWarned = true;
      }
    }

    // 3) Advance positions along hallway (or respect EMP Stun / Weeping Peeker blink teleports!)
    if (enc.stunTimer > 0) {
      enc.stunTimer = Math.max(0, enc.stunTimer - dt);
      enc.rig.update(dt, 0, enc.z, this.scene3D.uvIntensity, this.scene3D.elapsed);
      if (enc.stalkerRig) enc.stalkerRig.update(dt, 0, enc.stalkerZ, 0, this.scene3D.elapsed);
    } else if (enc.anomalyType === 'peeker') {
      enc.rig.update(dt, 0, enc.z, this.scene3D.uvIntensity, this.scene3D.elapsed);
      enc.peekerTimer -= dt;
      if (enc.peekerTimer <= 0) {
        enc.peekerTimer = this.difficulty === 'nightmare' ? 1.15 : 1.55;
        this._teleportPeeker();
      }
    } else {
      if (!enc.victimSafe) {
        const lateRush =
          enc.anomalyType &&
          this.mode !== 'inspection' &&
          this.difficulty !== 'normal' &&
          enc.z > -5.6
            ? 1.28
            : 1.0;
        enc.z += enc.speed * lateRush * dt;
        enc.rig.root.position.z = enc.z;
        enc.rig.update(dt, enc.speed * lateRush, enc.z, this.scene3D.uvIntensity, this.scene3D.elapsed);
      }

      if (enc.stalkerRig) {
        const stalkerSpeed = enc.speed * 1.05;
        enc.stalkerZ += stalkerSpeed * dt;
        enc.stalkerRig.root.position.z = enc.stalkerZ;
        enc.stalkerRig.update(dt, stalkerSpeed, enc.stalkerZ, 0, this.scene3D.elapsed);
      }
    }

    // 4) Procedural Footsteps & Escalating Heartbeat
    const activeZ = enc.stalkerRig && enc.victimSafe ? enc.stalkerZ : enc.z;
    const distRatio = THREE.MathUtils.clamp((-activeZ - 1.2) / 13.5, 0, 1);

    this.footstepTimer -= dt;
    const stepInterval = enc.footstepStyle === 'sprint' ? 0.28 : (0.58 / Math.max(0.8, enc.speed * 0.65));
    if (this.footstepTimer <= 0 && (!enc.victimSafe || enc.stalkerRig)) {
      this.footstepTimer = stepInterval;
      this.audio.playFootstep(enc.footstepStyle, distRatio);
    }

    if (distRatio < 0.48) {
      this.stressLevel = THREE.MathUtils.clamp((0.48 - distRatio) / 0.48, 0, 1);
      this.audio.setStressDrone(this.stressLevel);
      this.heartbeatTimer -= dt;
      if (this.heartbeatTimer <= 0) {
        this.heartbeatTimer = 0.55 + distRatio * 0.8;
        this.audio.playHeartbeat(1 - distRatio * 1.4);
      }
    } else {
      this.stressLevel = Math.max(0, this.stressLevel - dt * 1.5);
      this.audio.setStressDrone(this.stressLevel);
    }

    // 5) Check Pursuer Human crossing safely into the elevator!
    if (enc.anomalyType === 'pursuer' && !enc.victimSafe && enc.z >= THRESHOLD_Z) {
      if (this.scene3D.doorOpen > 0.35) {
        enc.victimSafe = true;
        enc.rig.root.visible = false; // Human dived inside cabin!
        this._admitSurvivor(enc.archetype, true);
        this.cb.onToast(this.i18n.t('toastSaved', { name: this.i18n.pick(enc.archetype.name) }) + ' — SLAM CLOSE!', 'warning');
      }
    }

    // 6) Check Threat / Entity crossing threshold while door is still open (> 0.22)!
    const doorStillPassable = this.scene3D.doorOpen > 0.22;

    if (enc.anomalyType === 'pursuer') {
      if (enc.stalkerZ >= THRESHOLD_Z && doorStillPassable) {
        this._triggerJumpscare('pursuer', new THREE.Vector3(0, 1.45, -0.35));
        return;
      }
    } else if (enc.anomalyType) {
      // Standard Monster reaches open door -> JUMPSCARE!
      if (enc.z >= THRESHOLD_Z && doorStillPassable) {
        this._triggerJumpscare(enc.anomalyType, new THREE.Vector3(0, 1.62, -0.35));
        return;
      }
    } else {
      // Real Human reaches open door -> RESCUED!
      if (!enc.victimSafe && enc.z >= THRESHOLD_Z && doorStillPassable) {
        enc.victimSafe = true;
        if (this.cabinPassengers.length >= MAX_CABIN_CAPACITY) {
          // Cabin is full! Overweight cable slip warning, force door close
          this.audio.playDoorJamScreech();
          this.scene3D.addShake(0.09);
          this.cb.onToast(this.i18n.t('toastOverloadSlip'), 'warning');
          this.uvBattery = Math.max(0, this.uvBattery - 20);
          this._commitDoorClose();
        } else {
          enc.rig.root.visible = false;
          this._admitSurvivor(enc.archetype, false);
          this._commitDoorClose();
        }
        return;
      }
    }

    // 7) Check if Doors have fully shut!
    if (this.state === 'DOOR_CLOSING' && this.scene3D.doorOpen <= 0.01) {
      this.audio.playDoorSlam();
      this.scene3D.addShake(0.045);
      this._resolveClosedDoors();
    }
  }

  _getStreakMultiplier() {
    if (this.streak >= 8) return 3;
    if (this.streak >= 5) return 2;
    if (this.streak >= 3) return 1.5;
    return 1;
  }

  _incrementStreak() {
    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;
    if (this.streak >= 5) this.unlockMedal('hawk_eye');
    this._updateObjectives();
  }

  _admitSurvivor(archetype, fromPursuer) {
    this.rescuedTotal += 1;
    this._incrementStreak();
    if (this.cabinPassengers.length < MAX_CABIN_CAPACITY) {
      this.cabinPassengers.push(archetype);
      this.scene3D.syncCabinPassengers(this.cabinPassengers);
    }
    const officeMult = this.hasPassenger('office') ? 1.15 : 1.0;
    const basePts = fromPursuer ? 350 : this.mode === 'inspection' ? 300 : 200;
    this.score += Math.round(basePts * this._getStreakMultiplier() * this._diff().scoreMult * this._map().scoreMult * officeMult);
    this.morale = Math.min(100, this.morale + (this.hasPassenger('nurse') ? 10 : 6));

    // Verified REAL VIP Reward!
    if (this.encounter?.specialTrait === 'vip') {
      this.uvBattery = Math.min(100, this.uvBattery + 40);
      this.empCharges = Math.min(this.maxEmpCharges + 1, this.empCharges + 1);
      this.score += Math.round(500 * this._diff().scoreMult);
      this.audio.playSafeChime();
      this.cb.onToast(this.i18n.t('toastVipBonus'), 'success');
    } else if (!fromPursuer) {
      this.cb.onToast(this.i18n.t('toastSaved', { name: this.i18n.pick(archetype.name) }), 'success');
    }
  }

  _resolveClosedDoors() {
    const enc = this.encounter;
    if (!enc) {
      this._beginDescent();
      return;
    }

    // Terrifying Near-Miss 3D Monster Door Bang & DOOR PRY COUNTER-ATTACK!
    const closeMonster =
      (enc.anomalyType === 'pursuer' && enc.stalkerZ > -6.2) ||
      (enc.anomalyType && enc.anomalyType !== 'pursuer' && (enc.z > -5.6 || this.inspExpiredLunging));
    let triggerPry = false;
    if (closeMonster || this.isApexFloor) {
      this.scene3D.triggerDoorBang();
      this.audio.playDoorBang();
      const pryChance = this.isApexFloor ? 1.0 : this.difficulty === 'nightmare' ? 0.38 : this.difficulty === 'hard' ? 0.22 : 0.08;
      if (this.floor <= 36 && Math.random() < pryChance) {
        triggerPry = true;
      }
    }
    if (this.isApexFloor && enc.anomalyType) {
      this.score += 1000;
      this.unlockMedal('apex_breaker');
      this.cb.onToast(this.i18n.t('toastApexCleared'), 'success');
    }

    if (enc.anomalyType === 'pursuer') {
      this.blockedTotal += 1;
      this.recordDossier('pursuer', true);
      if (enc.victimSafe) {
        this._incrementStreak();
        this.score += Math.round(450 * this._getStreakMultiplier());
        this.unlockMedal('hero_save');
        this.cb.onToast(this.i18n.t('toastHeroSave'), 'success');
      } else {
        this.streak = 0;
        this.abandonedTotal += 1;
        this.morale = Math.max(0, this.morale - 15);
        this.cb.onToast(this.i18n.t('toastAbandoned', { name: this.i18n.pick(enc.archetype.name) }), 'warning');
      }
    } else if (enc.anomalyType) {
      this.blockedTotal += 1;
      this._incrementStreak();
      const basePts = this.mode === 'inspection' ? 350 : 260;
      this.score += Math.round(basePts * this._getStreakMultiplier() * this._diff().scoreMult * this._map().scoreMult);
      this.recordDossier(enc.anomalyType, true);
      if (this.mode === 'inspection' && enc.catchReasonKey === 'inspReasonPhoneImpostor' && this.inspCalledRoom) {
        this.unlockMedal('phone_ghost');
      }
      if (this.mode === 'inspection' && enc.catchReasonKey) {
        this.cb.onToast(
          this.i18n.t('inspCaughtReason', { reason: this.i18n.t(enc.catchReasonKey) }),
          'success'
        );
      } else {
        const aName = this.i18n.pick(ANOMALY_TYPES[enc.anomalyType].name);
        this.cb.onToast(this.i18n.t('toastBlocked', { name: aName }), 'success');
      }

      if (this.cabinPassengers.length > 0 && Math.random() < 0.45) {
        const p = this.cabinPassengers[0];
        this.cb.onFeed(this.i18n.t('passengerRelief', { name: this.i18n.pick(p.name) }), 'passenger');
      }
    } else {
      if (enc.rig.root.visible) {
        if (this.cabinPassengers.length >= MAX_CABIN_CAPACITY) {
          this.cb.onToast(this.i18n.t('toastRefusedFull'), 'info');
        } else {
          this.streak = 0;
          this.abandonedTotal += 1;
          this.morale = Math.max(0, this.morale - (this.hasPassenger('nurse') ? 10 : 20));
          this.score = Math.max(0, this.score - 100);
          this.cb.onToast(this.i18n.t('toastAbandoned', { name: this.i18n.pick(enc.archetype.name) }), 'warning');
          if (this.cabinPassengers.length > 0) {
            const p = this.cabinPassengers[0];
            this.cb.onFeed(this.i18n.t('passengerPanicAbandon', { name: this.i18n.pick(p.name) }), 'danger');
          }
        }
      }
    }

    if (triggerPry && enc.anomalyType) {
      this.state = 'DOOR_PRY';
      this.doorPryEntityId = enc.actualFollowerId || enc.anomalyType;
      this.doorPryMax = this.difficulty === 'nightmare' ? 2.1 : 2.6;
      this.doorPryTimer = this.doorPryMax;
      this.doorPryClicks = 0;
      this.doorPryNeeded = this.difficulty === 'nightmare' ? 6 : 4;
      this.scene3D.setDoorTarget(0.32);
      this.scene3D.setEmergencyRed(true);
      this.scene3D.triggerDoorBang();
      this.audio.playDoorJamScreech();
      this.emitHUD();
      return;
    }

    this._beginDescent();
  }

  emitHUD() {
    const totalWeight = this.cabinPassengers.reduce((sum, p) => sum + p.weightKg, 0);
    let distanceMeters = null;
    const showProximity =
      (this.state === 'ENCOUNTER' || this.state === 'DOOR_OPENING' || this.state === 'DOOR_CLOSING') &&
      this.encounter &&
      (this.mode !== 'inspection' || !this.encounter.rig.waitingAtLine || this.inspExpiredLunging);
    if (showProximity) {
      const activeZ = this.encounter.stalkerRig && this.encounter.victimSafe ? this.encounter.stalkerZ : this.encounter.z;
      distanceMeters = Math.max(0, Number((-activeZ - 1.15).toFixed(1)));
    }
    const thermalProf = this._getThermalProfile(this.encounter);
    this.cb.onHUDUpdate({
      state: this.state,
      mode: this.mode,
      mapId: this.mapId,
      difficulty: this.difficulty,
      floor: this.floor,
      rescuedTotal: this.rescuedTotal,
      blockedTotal: this.blockedTotal,
      abandonedTotal: this.abandonedTotal,
      score: this.score,
      streak: this.streak,
      streakMult: this._getStreakMultiplier(),
      stressLevel: this.stressLevel,
      morale: this.morale,
      oxygen: this.oxygen,
      steamActive: this.steamActive,
      thermalActive: this.thermalActive,
      thermalSig: thermalProf.sig,
      thermalLabel: this.i18n.t(thermalProf.key),
      reserveBatteryReady: this.reserveBatteryReady,
      objectives: this.objectives,
      isApexFloor: this.isApexFloor,
      distanceMeters,
      guardSaveUsed: this.guardSaveUsed,
      cabinPassengers: this.cabinPassengers,
      cabinWeight: totalWeight,
      uvBattery: this.uvBattery,
      empCharges: this.empCharges,
      uvActive: this.uvActive,
      mirrorActive: this.mirrorActive,
      cctvActive: this.cctvActive,
      zoomActive: this.zoomActive,
      intercomCooldown: this.intercomCooldown,
      powerOut: this.powerOut,
      breakerProgress: this.breakerProgress,
      doorJammed: this.doorJammed,
      jamProgress: this.jamClicksNeeded > 0 ? this.jamClicksDone / this.jamClicksNeeded : 0,
      cableSnap: this.state === 'CABLE_SNAP' ? this.cableSnapTimer / this.cableSnapMax : 0,
      doorPry: this.state === 'DOOR_PRY' ? {
        timeFrac: this.doorPryTimer / this.doorPryMax,
        progress: this.doorPryClicks / this.doorPryNeeded
      } : null,
      bustedAmbush: this.mode === 'inspection' && this.inspExpiredLunging && Boolean(this.encounter?.anomalyType),
      inspection: this.mode === 'inspection' ? {
        active: (this.state === 'ENCOUNTER' || this.state === 'DOOR_CLOSING') && Boolean(this.inspPaperwork),
        codeword: this.i18n.pick(this.codeword),
        caseIndex: this.inspCaseIndex,
        caseTotal: this.inspCaseTotal,
        paperwork: this.inspPaperwork,
        bioScanned: this.inspBioScanned,
        uvSealScanned: this.inspUvSealScanned,
        askedId: this.inspAskedId,
        askedCode: this.inspAskedCode,
        calledRoom: this.inspCalledRoom,
        verdict: this.inspVerdict
      } : null
    });
  }
}

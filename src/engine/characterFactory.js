import * as THREE from 'three';
import {
  create25DHumanoidTexture,
  create25DUVOverlayTexture,
  create25DPuppeteerTexture,
  create25DStalkerTexture,
  create25DCrawlerTexture
} from './spriteFactory25D.js';
import { LAYER_SHARED, LAYER_MAIN_ONLY, LAYER_MIRROR_ONLY } from './scene.js';

let cachedUVParasiteTex = null;
let cachedUVSporeTex = null;
let cachedPuppeteerTex = null;
let cachedStalkerTex = null;
let cachedCrawlerTex = null;

function getUVTex(isSpore) {
  if (isSpore) {
    if (!cachedUVSporeTex) cachedUVSporeTex = create25DUVOverlayTexture(true);
    return cachedUVSporeTex;
  }
  if (!cachedUVParasiteTex) cachedUVParasiteTex = create25DUVOverlayTexture(false);
  return cachedUVParasiteTex;
}

function getPuppeteerTex() {
  if (!cachedPuppeteerTex) cachedPuppeteerTex = create25DPuppeteerTexture();
  return cachedPuppeteerTex;
}

function setLayerRecursive(obj, layer) {
  obj.layers.set(layer);
  obj.traverse((child) => {
    child.layers.set(layer);
  });
}

function createSoftMistTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(225, 245, 250, 0.7)');
  g.addColorStop(0.5, 'rgba(210, 235, 245, 0.25)');
  g.addColorStop(1, 'rgba(210, 235, 245, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

let cachedMistTex = null;
function getMistTex() {
  if (!cachedMistTex) cachedMistTex = createSoftMistTexture();
  return cachedMistTex;
}

function createDropShadowDisc(radius = 0.42) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(0,0,0,0.68)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.32)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false
  });
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.1, radius * 1.35), mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.016;
  return disc;
}

/**
 * Builds a rich 2.5D HD-2D Layered Paper-Noir Cutout Humanoid Rig!
 * Stands cleanly inside the 3D atmospheric corridor with real lighting, ground shadow,
 * Rear CCTV back-of-head sprite, 3D Mirror Demon alternate layer, UV veins/spores,
 * living human blinking & breath mist, and FLIR thermal shading support.
 */
export function createHumanoidRig(archetype, anomalyType = null, options = {}) {
  const root = new THREE.Group();
  const isMonster = Boolean(anomalyType);
  const mirrorVariant = options.mirrorVariant || (Math.random() > 0.4 ? 'demon' : 'invisible');
  const isTall = anomalyType === 'tall_man';
  const isPhantom = anomalyType === 'thermal_phantom';

  // Ground drop shadow anchoring the 2.5D cutout into the corridor floor
  const shadowDisc = createDropShadowDisc(isTall ? 0.48 : 0.42);
  root.add(shadowDisc);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const spriteW = isTall ? 1.24 : 1.18;
  const spriteH = isTall ? 2.48 : anomalyType === 'manager_b1' ? 2.14 : 1.96;

  // Front & Back illustrated 2.5D textures
  const frontTex = create25DHumanoidTexture(archetype, anomalyType, {
    ...options,
    variant: 'front'
  });
  const backTex = create25DHumanoidTexture(archetype, anomalyType, {
    ...options,
    variant: 'back'
  });

  // Main Front Cutout Plane (faces +Z toward elevator player & receives real 3D lighting!)
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTex,
    transparent: true,
    alphaTest: isPhantom ? 0.04 : 0.16,
    opacity: isPhantom ? 0.34 : 1.0,
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.FrontSide
  });
  frontMat.userData.is25DSprite = true;

  const frontCard = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), frontMat);
  frontCard.position.set(0, spriteH / 2, 0.014);
  frontCard.castShadow = !isPhantom;
  bodyGroup.add(frontCard);

  // Rear Cutout Plane (faces -Z toward Rear Night-Vision CCTV — shows back hair/backpack OR ENT-17 Back-Face!)
  const backMat = new THREE.MeshStandardMaterial({
    map: backTex,
    transparent: true,
    alphaTest: isPhantom ? 0.04 : 0.16,
    opacity: isPhantom ? 0.34 : 1.0,
    roughness: 0.74,
    metalness: 0.04,
    side: THREE.FrontSide
  });
  backMat.userData.is25DSprite = true;

  const backCard = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), backMat);
  backCard.rotation.y = Math.PI;
  backCard.position.set(0, spriteH / 2, -0.014);
  bodyGroup.add(backCard);

  // Subtle 2.5D card edge thickness rim (gives authentic tactile diorama cutout depth when panning!)
  if (!isPhantom) {
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x090b0f,
      transparent: true,
      alphaTest: 0.2,
      map: frontTex,
      side: THREE.DoubleSide
    });
    const rimCard = new THREE.Mesh(new THREE.PlaneGeometry(spriteW * 1.015, spriteH * 1.008), rimMat);
    rimCard.position.set(0, spriteH / 2, 0.0);
    bodyGroup.add(rimCard);
  }

  // ==================== SPECIAL ANOMALY 2.5D LAYERS ====================
  let mirrorDemonCard = null;
  let puppeteerMirrorCard = null;
  let puppeteerUVMat = null;
  const uvMaterials = [];

  // 1) MIRROR MIMIC: Vanishes OR transforms into crimson-eyed Mirror Demon in the 3D Mirror!
  if (anomalyType === 'mirror_mimic') {
    setLayerRecursive(bodyGroup, LAYER_MAIN_ONLY);
    setLayerRecursive(shadowDisc, LAYER_MAIN_ONLY);
    if (mirrorVariant === 'demon') {
      const demonTex = create25DHumanoidTexture(archetype, 'mirror_mimic', {
        ...options,
        variant: 'mirror_demon'
      });
      const demonMat = new THREE.MeshStandardMaterial({
        map: demonTex,
        emissive: new THREE.Color(0x3a050b),
        emissiveIntensity: 0.45,
        transparent: true,
        alphaTest: 0.16,
        roughness: 0.65
      });
      mirrorDemonCard = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), demonMat);
      mirrorDemonCard.position.set(0, spriteH / 2, 0.02);
      setLayerRecursive(mirrorDemonCard, LAYER_MIRROR_ONLY);
      root.add(mirrorDemonCard);
    }
  }

  // 2) DOPPELGÄNGER: Subtle crimson horror aura visible ONLY inside the 3D Mirror!
  if (anomalyType === 'doppelganger') {
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff1e34,
      transparent: true,
      opacity: 0.3,
      depthWrite: false
    });
    const doppelAura = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.48), glowMat);
    doppelAura.position.set(0, spriteH * 0.78, 0.032);
    setLayerRecursive(doppelAura, LAYER_MIRROR_ONLY);
    bodyGroup.add(doppelAura);
  }

  // 3) THERMAL PHANTOM: Fiery glowing silhouette visible in 3D Mirror!
  if (isPhantom) {
    const phMirrorMat = new THREE.MeshBasicMaterial({
      map: frontTex,
      color: 0xff5a20,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const phMirror = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), phMirrorMat);
    phMirror.position.set(0, spriteH / 2, 0.028);
    setLayerRecursive(phMirror, LAYER_MIRROR_ONLY);
    bodyGroup.add(phMirror);
  }

  // 4) SHADOW PUPPET: Towering crimson-eyed puppeteer looms behind child in Mirror & UV!
  if (anomalyType === 'shadow_puppet') {
    const pupTex = getPuppeteerTex();
    const pupMirrorMat = new THREE.MeshBasicMaterial({
      map: pupTex,
      transparent: true,
      alphaTest: 0.08,
      opacity: 0.96
    });
    puppeteerMirrorCard = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 2.52), pupMirrorMat);
    puppeteerMirrorCard.position.set(0, 1.32, -0.22);
    setLayerRecursive(puppeteerMirrorCard, LAYER_MIRROR_ONLY);
    bodyGroup.add(puppeteerMirrorCard);

    puppeteerUVMat = new THREE.MeshBasicMaterial({
      map: pupTex,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const pupUVCard = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 2.52), puppeteerUVMat);
    pupUVCard.position.set(0, 1.32, -0.24);
    setLayerRecursive(pupUVCard, LAYER_MAIN_ONLY);
    bodyGroup.add(pupUVCard);
    uvMaterials.push(puppeteerUVMat);
  }

  // 5) UV PARASITE & ENT-18 SPORE CARRIER: Glowing bioluminescent UV overlay layer!
  if (anomalyType === 'uv_parasite' || anomalyType === 'spore_carrier') {
    const uvMat = new THREE.MeshBasicMaterial({
      map: getUVTex(anomalyType === 'spore_carrier'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const uvCard = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), uvMat);
    uvCard.position.set(0, spriteH / 2, 0.03);
    bodyGroup.add(uvCard);
    uvMaterials.push(uvMat);
  }

  // ==================== LIVING 2.5D MICRO-DETAILS ====================
  // Real human blinking eyelids + warm exhaled breath mist; monsters get blackout red eyes!
  let blinkLid = null;
  let breathCloud = null;
  let blackoutEyes = null;

  if (!isMonster) {
    blinkLid = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.045),
      new THREE.MeshBasicMaterial({ color: archetype.skinTone })
    );
    blinkLid.position.set(0, spriteH * 0.788, 0.028);
    blinkLid.visible = false;
    bodyGroup.add(blinkLid);

    breathCloud = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.14),
      new THREE.MeshBasicMaterial({
        map: getMistTex(),
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    breathCloud.position.set(0.03, spriteH * 0.70, 0.08);
    bodyGroup.add(breathCloud);
  } else if (anomalyType !== 'faceless' && anomalyType !== 'manager_b1') {
    blackoutEyes = new THREE.Group();
    const glintMat = new THREE.MeshBasicMaterial({
      color: isPhantom ? 0xff5a24 : 0xff2838,
      transparent: true,
      opacity: 0
    });
    const gL = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), glintMat);
    const gR = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), glintMat);
    const eyeY = anomalyType === 'elongated' ? spriteH * 0.87 : isTall ? spriteH * 0.83 : spriteH * 0.786;
    gL.position.set(-0.055, eyeY, 0.032);
    gR.position.set(0.055, eyeY, 0.032);
    blackoutEyes.add(gL, gR);
    blackoutEyes.userData.mat = glintMat;
    bodyGroup.add(blackoutEyes);
  }

  // Rising atmospheric wisps/spores around high-threat anomalies
  let shadowWisps = null;
  if (
    anomalyType === 'strobe_stalker' ||
    anomalyType === 'tall_man' ||
    anomalyType === 'manager_b1' ||
    anomalyType === 'elongated' ||
    anomalyType === 'spore_carrier' ||
    anomalyType === 'thermal_phantom'
  ) {
    const wispCount = 24;
    const wPos = new Float32Array(wispCount * 3);
    for (let i = 0; i < wispCount; i++) {
      wPos[i * 3] = (Math.random() - 0.5) * 0.72;
      wPos[i * 3 + 1] = 0.25 + Math.random() * 1.7;
      wPos[i * 3 + 2] = (Math.random() - 0.5) * 0.22;
    }
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
    const wispColor =
      anomalyType === 'manager_b1'
        ? 0xd99b26
        : anomalyType === 'spore_carrier'
        ? 0x38ff8c
        : anomalyType === 'thermal_phantom'
        ? 0xff5a22
        : 0x15111a;
    shadowWisps = new THREE.Points(
      wGeo,
      new THREE.PointsMaterial({
        color: wispColor,
        size: anomalyType === 'spore_carrier' ? 0.068 : 0.085,
        transparent: true,
        opacity: 0.62,
        depthWrite: false
      })
    );
    bodyGroup.add(shadowWisps);
  }

  let bustedTexCache = null;
  const idCardMesh = { visible: Boolean(options.holdingIdCard) };

  const rig = {
    root,
    bodyGroup,
    frontCard,
    backCard,
    idCardMesh,
    isMonster,
    anomalyType,
    archetype,
    walkPhase: Math.random() * Math.PI * 2,
    blinkTimer: 1.5 + Math.random() * 2.5,
    enraged: false,
    waitingAtLine: false,
    busted: false,
    inBlackout: false,

    triggerBustedForm() {
      if (this.busted) return;
      this.busted = true;
      this.enraged = true;
      this.waitingAtLine = false;
      this.idCardMesh.visible = false;
      if (!bustedTexCache) {
        bustedTexCache = create25DHumanoidTexture(archetype, anomalyType || 'mirror_mimic', {
          ...options,
          variant: 'busted'
        });
      }
      frontMat.map = bustedTexCache;
      frontMat.opacity = 1.0;
      frontMat.emissive = new THREE.Color(0x5a040a);
      frontMat.emissiveIntensity = 0.68;
      frontMat.needsUpdate = true;
    },

    update(dt, speed, zPos, uvBeamIntensity, elapsed) {
      const isMoving = speed > 0.08;
      if (isMoving) {
        this.walkPhase += dt * speed * 4.8;
      }

      // Classic expressive 2.5D paper-cutout gait: rhythmic hop, lean tilt & breathing squash-stretch!
      if (this.busted) {
        bodyGroup.position.y = Math.abs(Math.sin(elapsed * 18)) * 0.09;
        bodyGroup.rotation.z = Math.sin(elapsed * 24) * 0.11;
        bodyGroup.scale.set(1.06 + Math.sin(elapsed * 20) * 0.04, 1.04, 1);
      } else if (isMoving) {
        if (anomalyType === 'tall_man' || anomalyType === 'manager_b1') {
          // Eerie gliding hover with zero walk bounce!
          bodyGroup.position.y = Math.sin(elapsed * 2.4) * 0.025;
          bodyGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.02;
        } else {
          const hop = Math.abs(Math.cos(this.walkPhase)) * 0.068;
          const sway = Math.sin(this.walkPhase) * 0.055;
          bodyGroup.position.y = hop;
          bodyGroup.rotation.z = sway;
          bodyGroup.scale.set(1 - hop * 0.35, 1 + hop * 0.4, 1);
        }
      } else {
        // Subtle living idle breathing & subtle weight shift
        const breathe = Math.sin(elapsed * 2.4) * 0.015;
        bodyGroup.position.y *= 0.85;
        bodyGroup.scale.set(1 - breathe * 0.4, 1 + breathe, 1);

        // Uncanny micro-tell on disguised anomalies vs calm human idle sway!
        if (isMonster) {
          const twitch = Math.sin(elapsed * 2.9 + 0.8) * Math.sin(elapsed * 8.1);
          if (twitch > 0.92) {
            bodyGroup.rotation.z = 0.09;
          } else {
            bodyGroup.rotation.z *= 0.82;
          }
        } else {
          bodyGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.014;
        }
      }

      // Elongated anomaly stretches taller as it gets closer!
      if (anomalyType === 'elongated') {
        const stretch = THREE.MathUtils.clamp((zPos + 10.5) / 6.5, 0, 1);
        bodyGroup.scale.y = 1 + stretch * 0.34;
        bodyGroup.scale.x = 1 - stretch * 0.14;
      }

      // Strobe stalker jagged glitch teleport jitter
      if (anomalyType === 'strobe_stalker') {
        const jitterAmt = this.enraged ? 0.18 : 0.08;
        bodyGroup.position.x = (Math.random() - 0.5) * jitterAmt;
      } else {
        bodyGroup.position.x *= 0.8;
      }

      // Mirror Demon & Puppeteer hover motion
      if (mirrorDemonCard) {
        mirrorDemonCard.position.y = spriteH / 2 + Math.sin(elapsed * 4.2) * 0.035;
        mirrorDemonCard.rotation.z = Math.sin(elapsed * 5.2) * 0.06;
      }
      if (puppeteerMirrorCard) {
        puppeteerMirrorCard.position.y = 1.32 + Math.sin(elapsed * 2.8) * 0.05;
      }

      // Human blink + breath mist cloud
      if (blinkLid) {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          blinkLid.visible = true;
          if (this.blinkTimer <= -0.13) {
            blinkLid.visible = false;
            this.blinkTimer = 2.0 + Math.random() * 3.2;
          }
        }
      }
      if (breathCloud) {
        const bCycle = (elapsed * 0.46) % 1;
        if (bCycle < 0.45 && zPos > -7.5) {
          const prog = bCycle / 0.45;
          breathCloud.material.opacity = Math.sin(prog * Math.PI) * 0.34;
          breathCloud.position.set(0.03 + prog * 0.08, spriteH * 0.69 + prog * 0.09, 0.09 + prog * 0.22);
          breathCloud.scale.setScalar(0.55 + prog * 1.15);
        } else {
          breathCloud.material.opacity = 0;
        }
      }
      if (blackoutEyes) {
        blackoutEyes.userData.mat.opacity = this.inBlackout ? 0.8 + Math.sin(elapsed * 9) * 0.18 : 0;
      }

      // Rising wisps / emerald bio-spores
      if (shadowWisps) {
        const arr = shadowWisps.geometry.attributes.position.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] += dt * 0.45;
          arr[i] += Math.sin(elapsed * 3 + i) * dt * 0.08;
          if (arr[i + 1] > 2.15) {
            arr[i + 1] = 0.25;
            arr[i] = (Math.random() - 0.5) * 0.65;
          }
        }
        shadowWisps.geometry.attributes.position.needsUpdate = true;
      }

      // UV beam reveal intensity
      if (uvMaterials.length > 0) {
        const distFactor = THREE.MathUtils.clamp((zPos + 15) / 10, 0.25, 1);
        const targetOp = uvBeamIntensity * distFactor * 0.96;
        for (const m of uvMaterials) {
          m.opacity += (targetOp - m.opacity) * Math.min(1, dt * 10);
        }
      }
    }
  };

  return rig;
}

/**
 * 2.5D Illustrated 4-armed, 4-eyed Shadow Stalker (Pursuer Event!)
 */
export function createShadowStalkerRig() {
  const root = new THREE.Group();
  root.add(createDropShadowDisc(0.6));

  if (!cachedStalkerTex) cachedStalkerTex = create25DStalkerTexture();
  const mat = new THREE.MeshStandardMaterial({
    map: cachedStalkerTex,
    emissive: new THREE.Color(0x160a1e),
    emissiveIntensity: 0.45,
    transparent: true,
    alphaTest: 0.14,
    roughness: 0.85,
    side: THREE.DoubleSide
  });
  mat.userData.is25DSprite = true;

  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 2.08), mat);
  card.position.set(0, 1.04, 0);
  root.add(card);

  let phase = 0;
  return {
    root,
    card,
    update(dt, speed, _zPos, _uv, elapsed) {
      phase += dt * speed * 5.6;
      card.position.y = 1.02 + Math.abs(Math.sin(phase)) * 0.18;
      card.rotation.z = Math.sin(phase) * 0.12;
      card.scale.set(1 + Math.sin(elapsed * 18) * 0.04, 1 - Math.abs(Math.sin(phase)) * 0.06, 1);
    }
  };
}

/**
 * ENT-13: 2.5D Illustrated Upside-Down Ceiling Crawler!
 */
export function createCeilingCrawlerRig() {
  const root = new THREE.Group();
  if (!cachedCrawlerTex) cachedCrawlerTex = create25DCrawlerTexture();
  const mat = new THREE.MeshStandardMaterial({
    map: cachedCrawlerTex,
    transparent: true,
    alphaTest: 0.14,
    roughness: 0.78,
    side: THREE.DoubleSide
  });
  mat.userData.is25DSprite = true;

  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 1.24), mat);
  card.position.set(0, 2.15, 0);
  root.add(card);

  let phase = 0;
  return {
    root,
    card,
    idCardMesh: { visible: false },
    waitingAtLine: false,
    enraged: false,
    inBlackout: false,
    triggerBustedForm() {},
    update(dt, speed, zPos, _uv, elapsed) {
      phase += dt * speed * 6.5;
      const dropProgress = THREE.MathUtils.clamp((zPos + 3.4) / 2.2, 0, 1);
      card.position.y = THREE.MathUtils.lerp(2.18, 1.48, dropProgress) + Math.sin(phase) * 0.05;
      card.rotation.z = Math.sin(elapsed * 14) * 0.11;
    }
  };
}

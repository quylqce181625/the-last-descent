import * as THREE from 'three';
import { createFaceTexture, createUVVeinsTexture, createBackFaceTexture } from './textures.js';
import { LAYER_SHARED, LAYER_MAIN_ONLY, LAYER_MIRROR_ONLY } from './scene.js';

let cachedUVTexture = null;
function getUVTexture() {
  if (!cachedUVTexture) cachedUVTexture = createUVVeinsTexture();
  return cachedUVTexture;
}

let cachedBackFaceTexture = null;
function getBackFaceTexture() {
  if (!cachedBackFaceTexture) cachedBackFaceTexture = createBackFaceTexture();
  return cachedBackFaceTexture;
}

let cachedBreathMistTex = null;
function getBreathMistTexture() {
  if (!cachedBreathMistTex) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(225, 245, 250, 0.65)');
    g.addColorStop(0.55, 'rgba(210, 235, 245, 0.22)');
    g.addColorStop(1, 'rgba(210, 235, 245, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    cachedBreathMistTex = new THREE.CanvasTexture(c);
  }
  return cachedBreathMistTex;
}

function setLayerRecursive(obj, layer) {
  obj.layers.set(layer);
  obj.traverse((child) => {
    child.layers.set(layer);
  });
}

/**
 * Builds a rich articulated 3D humanoid figure (either a real human survivor or a horror entity)
 */
export function createHumanoidRig(archetype, anomalyType = null, options = {}) {
  const root = new THREE.Group();
  const isMonster = Boolean(anomalyType);
  const mirrorVariant = options.mirrorVariant || (Math.random() > 0.4 ? 'demon' : 'invisible');

  // Shared materials
  const coatMat = new THREE.MeshStandardMaterial({
    color: archetype.coatColor,
    roughness: 0.82,
    metalness: 0.05
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: archetype.pantsColor,
    roughness: 0.88
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x131315,
    roughness: 0.7
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: archetype.skinTone,
    roughness: 0.65
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: archetype.hairColor,
    roughness: 0.9
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: archetype.accentColor,
    roughness: 0.6
  });

  // Determine main face texture (real humans & injured/panicked survivors show live panic facial expressions!)
  let mainFaceStyle = options.panicked || options.injured ? 'panicked' : 'human';
  if (anomalyType === 'faceless') mainFaceStyle = 'faceless';
  else if (anomalyType === 'elongated') mainFaceStyle = 'elongated';
  else if (anomalyType === 'tall_man' || anomalyType === 'inverted' || anomalyType === 'peeker') mainFaceStyle = 'hollow';
  else if (anomalyType === 'strobe_stalker' || anomalyType === 'sound_hunter') mainFaceStyle = 'strobe';
  const gaitStyle = options.injured ? 'limp' : options.panicked ? 'hurried' : 'normal';

  const faceTex = createFaceTexture(mainFaceStyle, archetype.skinTone, archetype.faceSeed);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.62
  });
  let demonFaceTexCache = null;

  // Body hierarchy
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Pelvis / hip anchor at y = 0.88
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.88;
  bodyGroup.add(pelvis);

  const hipBlock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.22), pantsMat);
  hipBlock.castShadow = true;
  pelvis.add(hipBlock);

  // Legs (left / right)
  function buildLeg(xOffset) {
    const hip = new THREE.Group();
    hip.position.set(xOffset, -0.04, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.44, 10), pantsMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.40, 10), pantsMat);
    shin.position.y = -0.20;
    shin.castShadow = true;
    knee.add(shin);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.24), shoeMat);
    foot.position.set(0, -0.41, 0.05);
    foot.castShadow = true;
    knee.add(foot);

    return { hip, knee };
  }
  const leftLeg = buildLeg(-0.11);
  const rightLeg = buildLeg(0.11);

  // Spine / Torso (sculpted shoulders + waist taper + coat lapels so characters look sleek, not blocky!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.08;
  pelvis.add(torsoGroup);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.56, 12), coatMat);
  chest.scale.set(1.06, 1, 0.66);
  chest.position.y = 0.28;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torsoGroup.add(chest);

  // Rounded Shoulder Caps (seamless silhouette!)
  const shoulderCapL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), coatMat);
  shoulderCapL.position.set(-0.24, 0.50, 0);
  const shoulderCapR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), coatMat);
  shoulderCapR.position.set(0.24, 0.50, 0);
  torsoGroup.add(shoulderCapL, shoulderCapR);

  // Collar / Shirt V-neck detail & Belt
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.26), accentMat);
  collar.position.set(0, 0.49, 0.015);
  torsoGroup.add(collar);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 12), shoeMat);
  belt.scale.set(1.05, 1, 0.68);
  belt.position.y = 0.03;
  torsoGroup.add(belt);

  // Nurse Stethoscope detail!
  if (archetype.id === 'nurse') {
    const steth = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.012, 8, 16, Math.PI * 1.1),
      new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.4, metalness: 0.6 })
    );
    steth.position.set(0, 0.46, 0.11);
    steth.rotation.x = 0.35;
    steth.rotation.z = Math.PI;
    torsoGroup.add(steth);
  }

  // Coat skirt hem
  const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.18, 12), coatMat);
  coatHem.scale.set(1.06, 1, 0.68);
  coatHem.position.y = -0.02;
  torsoGroup.add(coatHem);

  // Special Injured Survivor visual (real human who escaped a monster — false-positive red-herring smudge!)
  if (options.injured) {
    const bloodMat = new THREE.MeshStandardMaterial({ color: 0x6b0b12, roughness: 0.45 });
    const smudge1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.255), bloodMat);
    smudge1.position.set(0.10, 0.34, 0.005);
    torsoGroup.add(smudge1);
    const bandage = new THREE.Mesh(
      new THREE.BoxGeometry(0.225, 0.06, 0.232),
      new THREE.MeshStandardMaterial({ color: 0xe4dfd5, roughness: 0.85 })
    );
    bandage.position.set(0, 0.09, 0.0);
    // Placed slightly tilted across forehead on headGroup after it's built — store flag on torsoGroup
    torsoGroup.userData.injured = true;
  }

  // Special VIP Survivor badge (golden lapel pin!)
  if (options.vip) {
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    pin.position.set(-0.11, 0.44, 0.13);
    torsoGroup.add(pin);
  }

  // Accessories
  if (archetype.accessory === 'backpack') {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.18), accentMat);
    pack.position.set(0, 0.30, -0.19);
    pack.castShadow = true;
    torsoGroup.add(pack);
  }

  // Arms
  function buildArm(xOffset, side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 0.50, 0);
    torsoGroup.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.34, 10), coatMat);
    upperArm.position.y = -0.16;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.33;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.30, 10), coatMat);
    forearm.position.y = -0.15;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    hand.position.y = -0.32;
    elbow.add(hand);

    if (side === 1 && archetype.accessory === 'briefcase') {
      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.28, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.7 })
      );
      bag.position.set(0.04, -0.46, 0.02);
      bag.castShadow = true;
      elbow.add(bag);
    }

    return { shoulder, elbow, upperArm, forearm };
  }
  const leftArm = buildArm(-0.27, -1);
  const rightArm = buildArm(0.27, 1);

  // Neck & Head
  const neckGroup = new THREE.Group();
  neckGroup.position.y = 0.57;
  torsoGroup.add(neckGroup);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.12, 10), skinMat);
  neckMesh.position.y = 0.05;
  neckGroup.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.20;
  neckGroup.add(headGroup);

  // Sculpted organic rounded cranium + textured face mask (much less blocky than a plain cube!)
  const headSkull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), skinMat);
  headSkull.scale.set(0.92, 1.12, 0.96);
  headSkull.castShadow = true;
  headGroup.add(headSkull);

  // Curved front face shell hugging sculpted 3D cranium (+Z) — zero flat-card edges or nose clipping!
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(0.1285, 16, 12, Math.PI * 0.22, Math.PI * 0.56, Math.PI * 0.20, Math.PI * 0.62),
    faceMat
  );
  facePlane.scale.set(0.92, 1.12, 0.96);
  headGroup.add(facePlane);

  // Subtle 3D ears for human silhouette
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), skinMat);
  earL.scale.set(0.45, 1.1, 0.7);
  earL.position.set(-0.112, 0.0, 0.0);
  const earR = earL.clone();
  earR.position.x = 0.112;
  headGroup.add(earL, earR);

  // Sculpted hair cap wrapping crown & back of cranium cleanly above eyebrows
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.133, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.50),
    hairMat
  );
  hairTop.scale.set(0.96, 1.10, 1.0);
  hairTop.position.set(0, 0.026, -0.022);
  headGroup.add(hairTop);

  // ENT-17 BACK-FACE ANOMALY: Terrifying second grinning face hidden on the BACK of the head (-Z)!
  // Completely invisible from front/mirror/UV — ONLY visible on the Upper-Left 3D Rear CCTV Monitor!
  if (anomalyType === 'back_face') {
    const backFaceMat = new THREE.MeshBasicMaterial({ map: getBackFaceTexture() });
    const backFaceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.26), backFaceMat);
    backFaceMesh.position.set(0, 0.01, -0.135);
    backFaceMesh.rotation.y = Math.PI; // Faces backward (-Z) straight toward Rear CCTV camera!
    headGroup.add(backFaceMesh);

    // Extra creeping spines protruding from upper back (only visible from behind on CCTV!)
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x380c12, roughness: 0.6 });
    for (let s = 0; s < 3; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.24, 6), spineMat);
      spike.position.set((s - 1) * 0.08, 0.44 - s * 0.04, -0.18);
      spike.rotation.x = -1.25;
      torsoGroup.add(spike);
    }
  }

  // ENT-16 SHADOW PUPPET (Weeping Child + Towering Dark Puppeteer looming behind them in Mirror/UV/CCTV!)
  let puppeteerGroup = null;
  if (anomalyType === 'shadow_puppet') {
    // Shrink the front bait figure to child-size!
    bodyGroup.scale.set(0.68, 0.64, 0.68);
    // Cute tattered teddy bear held in right hand
    const bear = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b4b32, roughness: 0.95 })
    );
    bear.position.set(0, -0.34, 0.06);
    rightArm.elbow.add(bear);

    // Towering pitch-black Shadow Puppeteer hovering right behind the child!
    // Revealed clearly in Mirror Layer + UV + Rear CCTV!
    puppeteerGroup = new THREE.Group();
    puppeteerGroup.position.set(0, 0, -0.68);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x09050e,
      transparent: true,
      opacity: 0.92
    });
    const pTorso = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.25, 8), shadowMat);
    pTorso.position.y = 1.25;
    puppeteerGroup.add(pTorso);

    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), shadowMat);
    pHead.position.y = 2.28;
    puppeteerGroup.add(pHead);

    // Glowing violet-red eyes peering down over the child's head
    const pEyeMat = new THREE.MeshBasicMaterial({ color: 0xff2266 });
    const pEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), pEyeMat);
    const pEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), pEyeMat);
    pEyeL.position.set(-0.065, 2.28, 0.18);
    pEyeR.position.set(0.065, 2.28, 0.18);
    puppeteerGroup.add(pEyeL, pEyeR);

    // Puppeteer strings connecting to the child's shoulders
    const stringMat = new THREE.MeshBasicMaterial({ color: 0xd946ef, transparent: true, opacity: 0.7 });
    [-0.18, 0.18].forEach((sx) => {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.4, 5), stringMat);
      str.position.set(sx, 1.62, 0.34);
      str.rotation.x = 0.45;
      puppeteerGroup.add(str);
    });

    // Puppeteer is hidden from Main Camera until UV hits OR visible in 3D Mirror!
    setLayerRecursive(puppeteerGroup, LAYER_MIRROR_ONLY);
    root.add(puppeteerGroup);

    // Also add UV-reactive puppeteer silhouette on Layer 0 so shining UV reveals it directly too!
    const uvPuppetMat = new THREE.MeshBasicMaterial({
      color: 0xd946ef,
      transparent: true,
      opacity: 0,
      wireframe: true
    });
    const uvPuppetEcho = new THREE.Mesh(new THREE.ConeGeometry(0.40, 2.28, 8), uvPuppetMat);
    uvPuppetEcho.position.set(0, 1.25, -0.68);
    root.add(uvPuppetEcho);
    uvMaterials.push(uvPuppetMat);
  }

  if (archetype.accessory === 'cap') {
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.09, 12), coatMat);
    capCrown.position.set(0, 0.14, 0);
    headGroup.add(capCrown);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.14), coatMat);
    brim.position.set(0, 0.10, 0.12);
    headGroup.add(brim);
  } else if (archetype.accessory === 'hardhat') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      accentMat
    );
    dome.position.set(0, 0.09, 0);
    headGroup.add(dome);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 14), accentMat);
    rim.position.set(0, 0.09, 0.02);
    headGroup.add(rim);
  } else if (archetype.accessory === 'nurse_cap') {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), accentMat);
    cap.position.set(0, 0.15, -0.02);
    headGroup.add(cap);
  }

  // ================= SPECIAL LAYER & ANOMALY OVERLAYS =================
  const uvMaterials = [];
  let mirrorDemonHead = null;

  // 1) UV PARASITE: Bioluminescent veins/stitches/eyes revealed ONLY when UV beam shines!
  if (anomalyType === 'uv_parasite') {
    const uvTex = getUVTexture();
    const uvChestMat = new THREE.MeshBasicMaterial({
      map: uvTex,
      color: 0xe64dff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const uvChestOverlay = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.26), uvChestMat);
    uvChestOverlay.position.y = 0.28;
    torsoGroup.add(uvChestOverlay);
    uvMaterials.push(uvChestMat);

    const uvFaceMat = new THREE.MeshBasicMaterial({
      map: uvTex,
      color: 0xff33aa,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const uvFaceOverlay = new THREE.Mesh(
      new THREE.SphereGeometry(0.1315, 16, 12, Math.PI * 0.22, Math.PI * 0.56, Math.PI * 0.20, Math.PI * 0.62),
      uvFaceMat
    );
    uvFaceOverlay.scale.set(0.92, 1.12, 0.96);
    headGroup.add(uvFaceOverlay);
    uvMaterials.push(uvFaceMat);

    // Extra glowing UV tendrils sprouting from shoulders when scanned
    const tendrilMat = new THREE.MeshBasicMaterial({
      color: 0xd026ff,
      transparent: true,
      opacity: 0
    });
    for (let i = -1; i <= 1; i += 2) {
      const tendril = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.42, 6), tendrilMat);
      tendril.position.set(i * 0.25, 0.62, 0.04);
      tendril.rotation.z = -i * 0.55;
      torsoGroup.add(tendril);
    }
    uvMaterials.push(tendrilMat);
  }

  // 2) MIRROR MIMIC: Uses Three.js Layers!
  if (anomalyType === 'mirror_mimic') {
    if (mirrorVariant === 'invisible') {
      // Main camera sees the entire human normally; Mirror camera sees NOTHING!
      setLayerRecursive(bodyGroup, LAYER_MAIN_ONLY);
    } else {
      // Main camera sees normal head; Mirror camera sees a terrifying crimson-eyed stretched demon head!
      setLayerRecursive(headGroup, LAYER_MAIN_ONLY);

      const demonFaceTex = createFaceTexture('mirror_demon', '#a8a8a2', 0);
      const demonFaceMat = new THREE.MeshBasicMaterial({ map: demonFaceTex });
      const demonSkinMat = new THREE.MeshBasicMaterial({ color: 0x3b3838 });

      mirrorDemonHead = new THREE.Group();
      mirrorDemonHead.position.y = 0.24;
      const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.26), [
        demonSkinMat, demonSkinMat, demonSkinMat, demonSkinMat, demonFaceMat, demonSkinMat
      ]);
      mirrorDemonHead.add(dHead);

      // Glowing red aura eyes in mirror
      const aura = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45, 0.55),
        new THREE.MeshBasicMaterial({
          color: 0xaa0014,
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        })
      );
      aura.position.z = 0.14;
      mirrorDemonHead.add(aura);

      setLayerRecursive(mirrorDemonHead, LAYER_MIRROR_ONLY);
      neckGroup.add(mirrorDemonHead);
    }
  }

  // 3) TALL MAN: Scale vertically & hunch over
  if (anomalyType === 'tall_man') {
    bodyGroup.scale.set(0.84, 1.44, 0.84);
    torsoGroup.rotation.x = 0.26;
    headGroup.rotation.x = -0.22;
  }

  // 4) INVERTED: Body rotated 180° (facing away!) while head is twisted 180° staring right at the player!
  if (anomalyType === 'inverted') {
    bodyGroup.rotation.y = Math.PI;
    headGroup.rotation.y = Math.PI;
  }

  // 5) STROBE STALKER: Darker shadow silhouette with glitch jitter
  if (anomalyType === 'strobe_stalker') {
    coatMat.color.setHex(0x121016);
    pantsMat.color.setHex(0x0b0a0e);
    skinMat.color.setHex(0x3a3740);
  }

  // 5b) ENT-18 SPORE CARRIER: Translucent emerald bio-spore sacs along shoulders & torso (flare bright under UV!)
  const sporePods = [];
  if (anomalyType === 'spore_carrier') {
    const podOffsets = [
      [-0.22, 0.54, 0.04, 0.075],
      [0.21, 0.49, 0.06, 0.068],
      [-0.14, 0.36, 0.14, 0.055],
      [0.16, 0.57, -0.04, 0.072],
      [0.0, 0.42, -0.14, 0.08]
    ];
    podOffsets.forEach(([px, py, pz, pr]) => {
      const podMat = new THREE.MeshStandardMaterial({
        color: 0x265c3a,
        emissive: 0x26ff78,
        emissiveIntensity: 0.28,
        roughness: 0.35
      });
      const pod = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 10), podMat);
      pod.position.set(px, py, pz);
      torsoGroup.add(pod);
      sporePods.push({ mesh: pod, mat: podMat, baseScale: 1 });
    });
  }

  // 5c) ENT-19 THERMAL PHANTOM: Semi-transparent scorched ash silhouette + glowing magma chest core!
  let magmaCore = null;
  if (anomalyType === 'thermal_phantom') {
    [coatMat, pantsMat, skinMat, hairMat, accentMat, faceMat].forEach((m) => {
      m.transparent = true;
      m.opacity = 0.34;
    });
    coatMat.color.setHex(0x281e1c);
    skinMat.color.setHex(0x3d2a24);
    magmaCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff4a1c, transparent: true, opacity: 0.55 })
    );
    magmaCore.position.set(0, 0.34, 0.03);
    torsoGroup.add(magmaCore);
    // Visible fiery outline in 3D Mirror!
    const mirrorCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff3b14, transparent: true, opacity: 0.78 })
    );
    mirrorCore.position.set(0, 0.34, 0.04);
    setLayerRecursive(mirrorCore, LAYER_MIRROR_ONLY);
    torsoGroup.add(mirrorCore);
  }

  // 6) DIRECTOR OF FLOOR B1 (Secret Entity): Tall tailored black suit + glowing amber eyes
  if (anomalyType === 'manager_b1') {
    coatMat.color.setHex(0x0d0e12);
    pantsMat.color.setHex(0x090a0d);
    accentMat.color.setHex(0xd49b2a);
    bodyGroup.scale.set(1.05, 1.16, 1.05);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffb732 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
    eyeL.position.set(-0.042, 0.015, 0.116);
    eyeR.position.set(0.042, 0.015, 0.116);
    headGroup.add(eyeL, eyeR);
  }

  // Subtle DOPPELGÄNGER mirror tell: slight red tint flicker in mirror layer
  let doppelMirrorGlow = null;
  if (anomalyType === 'doppelganger') {
    doppelMirrorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.36),
      new THREE.MeshBasicMaterial({
        color: 0xff1e2e,
        transparent: true,
        opacity: 0.32,
        depthWrite: false
      })
    );
    doppelMirrorGlow.position.set(0, 0, 0.13);
    setLayerRecursive(doppelMirrorGlow, LAYER_MIRROR_ONLY);
    headGroup.add(doppelMirrorGlow);
  }

  // 3D Resident ID Badge held in left hand (visible during Inspection Mode!)
  const idCardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.075, 0.008),
    new THREE.MeshStandardMaterial({ color: 0xe9edf0, roughness: 0.4 })
  );
  idCardMesh.position.set(0, -0.35, 0.05);
  idCardMesh.visible = Boolean(options.holdingIdCard);
  leftArm.elbow.add(idCardMesh);

  // Real human subtle blinking eyelids + warm exhaled breath mist (cold anomalies exhale NOTHING!)
  let blinkLid = null;
  let breathCloud = null;
  let blackoutEyes = null;
  if (!isMonster) {
    blinkLid = new THREE.Mesh(
      new THREE.PlaneGeometry(0.15, 0.032),
      new THREE.MeshStandardMaterial({ color: archetype.skinTone, roughness: 0.65 })
    );
    blinkLid.position.set(0, 0.016, 0.121);
    blinkLid.visible = false;
    headGroup.add(blinkLid);

    breathCloud = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.11),
      new THREE.MeshBasicMaterial({
        map: getBreathMistTexture(),
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    breathCloud.position.set(0.02, -0.055, 0.16);
    headGroup.add(breathCloud);
  } else if (anomalyType !== 'faceless' && anomalyType !== 'manager_b1') {
    // Eerie dim predator eye glints that shimmer faintly in blackouts!
    blackoutEyes = new THREE.Group();
    const glintMat = new THREE.MeshBasicMaterial({
      color: anomalyType === 'thermal_phantom' ? 0xff5a24 : 0xff2c3c,
      transparent: true,
      opacity: 0
    });
    const gL = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), glintMat);
    const gR = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), glintMat);
    gL.position.set(-0.042, 0.015, 0.124);
    gR.position.set(0.042, 0.015, 0.124);
    blackoutEyes.add(gL, gR);
    blackoutEyes.userData.mat = glintMat;
    headGroup.add(blackoutEyes);
  }

  // Eerie dark shadow wisps rising off apex anomalies (or emerald spores for ENT-18!)
  let shadowWisps = null;
  if (
    anomalyType === 'strobe_stalker' ||
    anomalyType === 'tall_man' ||
    anomalyType === 'manager_b1' ||
    anomalyType === 'elongated' ||
    anomalyType === 'spore_carrier' ||
    anomalyType === 'thermal_phantom'
  ) {
    const wispCount = 26;
    const wPos = new Float32Array(wispCount * 3);
    for (let i = 0; i < wispCount; i++) {
      wPos[i * 3] = (Math.random() - 0.5) * 0.6;
      wPos[i * 3 + 1] = 0.2 + Math.random() * 1.7;
      wPos[i * 3 + 2] = (Math.random() - 0.5) * 0.45;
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
        size: anomalyType === 'spore_carrier' ? 0.065 : 0.085,
        transparent: true,
        opacity: anomalyType === 'spore_carrier' ? 0.65 : 0.58,
        depthWrite: false
      })
    );
    bodyGroup.add(shadowWisps);
  }

  const rig = {
    root,
    bodyGroup,
    pelvis,
    torsoGroup,
    neckGroup,
    neckMesh,
    headGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    idCardMesh,
    blinkLid,
    shadowWisps,
    uvMaterials,
    mirrorDemonHead,
    isMonster,
    anomalyType,
    archetype,
    walkPhase: Math.random() * Math.PI * 2,
    blinkTimer: 1.4 + Math.random() * 2.5,
    enraged: false,
    waitingAtLine: false,
    busted: false,
    waving: !isMonster || anomalyType === 'mirror_mimic' || anomalyType === 'uv_parasite' || anomalyType === 'doppelganger',

    triggerBustedForm() {
      // Impostor drops its human disguise and reveals horrifying demon face as it charges!
      if (this.busted) return;
      this.busted = true;
      this.enraged = true;
      this.waitingAtLine = false;
      this.idCardMesh.visible = false;
      if (!demonFaceTexCache) demonFaceTexCache = createFaceTexture('mirror_demon', '#a8a8a2', 0);
      faceMat.map = demonFaceTexCache;
      faceMat.emissive = new THREE.Color(0x660008);
      faceMat.emissiveIntensity = 0.85;
      faceMat.needsUpdate = true;
      leftArm.shoulder.rotation.x = -1.75;
      rightArm.shoulder.rotation.x = -1.75;
    },

    update(dt, speed, zPos, uvBeamIntensity, elapsed) {
      const isMoving = speed > 0.08;
      if (isMoving) {
        this.walkPhase += dt * speed * 4.4;
      }
      const stride = isMoving ? Math.sin(this.walkPhase) : 0;
      const bob = isMoving ? Math.abs(Math.cos(this.walkPhase)) * 0.045 : Math.sin(elapsed * 2.2) * 0.012;

      // Subtle living chest breathing heave (human & mimics except flatline feel alive)
      chest.scale.z = 1 + Math.sin(elapsed * 2.6) * (isMonster ? 0.01 : 0.032);

      // Natural human eye blinking + rhythmic living breath mist cloud!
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
        const bCycle = (elapsed * 0.48) % 1;
        if (bCycle < 0.42 && zPos > -7.5) {
          const prog = bCycle / 0.42;
          breathCloud.material.opacity = Math.sin(prog * Math.PI) * 0.26;
          breathCloud.position.set(0, -0.05 + prog * 0.07, 0.16 + prog * 0.22);
          breathCloud.scale.setScalar(0.65 + prog * 1.35);
        } else {
          breathCloud.material.opacity = 0;
        }
      }
      if (blackoutEyes) {
        const darkGlow = this.inBlackout ? 0.78 + Math.sin(elapsed * 9) * 0.18 : 0;
        blackoutEyes.userData.mat.opacity = darkGlow;
      }
      if (sporePods.length > 0) {
        sporePods.forEach((p, idx) => {
          const pulse = 1 + Math.sin(elapsed * 4.5 + idx) * 0.14;
          p.mesh.scale.setScalar(pulse);
          p.mat.emissiveIntensity = 0.25 + uvBeamIntensity * 2.1;
        });
      }
      if (magmaCore) {
        magmaCore.scale.setScalar(1 + Math.sin(elapsed * 7) * 0.16);
      }

      // Drift dark shadow wisps upward around high-threat anomalies
      if (shadowWisps) {
        const arr = shadowWisps.geometry.attributes.position.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] += dt * 0.45;
          arr[i] += Math.sin(elapsed * 3 + i) * dt * 0.08;
          if (arr[i + 1] > 2.15) {
            arr[i + 1] = 0.2;
            arr[i] = (Math.random() - 0.5) * 0.55;
          }
        }
        shadowWisps.geometry.attributes.position.needsUpdate = true;
      }

      // Leg stride (Tall Man glides eerily! Standing idle returns legs to neutral)
      if (!isMoving) {
        pelvis.position.y = 0.88 + bob;
        leftLeg.hip.rotation.x *= 0.85;
        rightLeg.hip.rotation.x *= 0.85;
        leftLeg.knee.rotation.x *= 0.85;
        rightLeg.knee.rotation.x *= 0.85;
      } else if (anomalyType === 'tall_man' || anomalyType === 'manager_b1') {
        pelvis.position.y = 0.88 + Math.sin(elapsed * 2.5) * 0.015;
        leftLeg.hip.rotation.x = stride * 0.12;
        rightLeg.hip.rotation.x = -stride * 0.12;
      } else {
        const dirSign = anomalyType === 'inverted' ? -1 : 1;
        if (gaitStyle === 'limp') {
          // Injured survivor visibly favors one leg with an asymmetric limp!
          pelvis.position.y = 0.86 + Math.max(0, stride) * 0.055;
          torsoGroup.rotation.z = -0.08 + stride * 0.05;
          leftLeg.hip.rotation.x = stride * 0.28;
          rightLeg.hip.rotation.x = -stride * 0.52;
          leftLeg.knee.rotation.x = 0.12;
          rightLeg.knee.rotation.x = Math.max(0, stride * 0.65);
        } else if (gaitStyle === 'hurried') {
          // Panicked hurried lean-forward run!
          pelvis.position.y = 0.86 + bob * 1.35;
          torsoGroup.rotation.x = 0.18;
          leftLeg.hip.rotation.x = stride * 0.62 * dirSign;
          rightLeg.hip.rotation.x = -stride * 0.62 * dirSign;
          leftLeg.knee.rotation.x = Math.max(0, -stride * 0.72);
          rightLeg.knee.rotation.x = Math.max(0, stride * 0.72);
        } else {
          pelvis.position.y = 0.88 + bob;
          leftLeg.hip.rotation.x = stride * 0.45 * dirSign;
          rightLeg.hip.rotation.x = -stride * 0.45 * dirSign;
          leftLeg.knee.rotation.x = Math.max(0, -stride * 0.55);
          rightLeg.knee.rotation.x = Math.max(0, stride * 0.55);
        }
      }

      // Arm poses: Busted lunge / Holding ID card / Waving / Normal swing
      if (this.busted) {
        leftArm.shoulder.rotation.x = -1.75 + Math.sin(elapsed * 22) * 0.25;
        rightArm.shoulder.rotation.x = -1.75 - Math.sin(elapsed * 22) * 0.25;
        leftArm.elbow.rotation.x = -0.35;
        rightArm.elbow.rotation.x = -0.35;
        headGroup.rotation.z = Math.sin(elapsed * 28) * 0.28;
      } else if (this.waitingAtLine && idCardMesh.visible) {
        leftArm.shoulder.rotation.x = -1.25;
        leftArm.elbow.rotation.x = -0.65;
        rightArm.shoulder.rotation.x = Math.sin(elapsed * 1.5) * 0.05;
        rightArm.shoulder.rotation.z = 0;
        rightArm.elbow.rotation.x = -0.2;
      } else if (this.waving && zPos > -9.5 && zPos < -2.2 && isMoving) {
        rightArm.shoulder.rotation.x = -2.35;
        rightArm.shoulder.rotation.z = -0.35 + Math.sin(elapsed * 9) * 0.22;
        rightArm.elbow.rotation.x = -0.45;
        leftArm.shoulder.rotation.x = stride * 0.38;
        leftArm.elbow.rotation.x = -0.15;
      } else {
        rightArm.shoulder.rotation.x = -stride * 0.38;
        rightArm.shoulder.rotation.z = 0;
        rightArm.elbow.rotation.x = -0.15;
        leftArm.shoulder.rotation.x = stride * 0.38;
        leftArm.elbow.rotation.x = -0.15;
      }

      // Anomaly-specific live morphing & creepy animations!
      if (anomalyType === 'elongated') {
        // Starts transforming as it crosses z = -10.5 toward z = -3.0
        const progress = THREE.MathUtils.clamp((zPos + 10.5) / 6.5, 0, 1);
        neckMesh.scale.y = 1 + progress * 4.4;
        neckMesh.position.y = 0.05 + progress * 0.25;
        headGroup.position.y = 0.20 + progress * 0.48;
        headGroup.rotation.z = progress * 1.32 + Math.sin(elapsed * 16) * 0.06 * progress;
        leftArm.upperArm.scale.y = 1 + progress * 0.9;
        rightArm.upperArm.scale.y = 1 + progress * 0.9;
        leftArm.shoulder.rotation.x = -progress * 0.35;
        rightArm.shoulder.rotation.x = -progress * 0.35;
      } else if (anomalyType === 'faceless') {
        headGroup.rotation.z = Math.sin(elapsed * 1.8) * 0.28;
      } else if (anomalyType === 'echo_mimic') {
        // Occasional unnatural robotic micro-twitch
        if (Math.sin(elapsed * 13.7) > 0.93) {
          headGroup.rotation.z = (Math.random() - 0.5) * 0.45;
          headGroup.rotation.y = (Math.random() - 0.5) * 0.25;
        } else {
          headGroup.rotation.z *= 0.85;
          headGroup.rotation.y *= 0.85;
        }
      } else if (anomalyType === 'strobe_stalker') {
        // Jagged horror twitching
        const jitterAmt = this.enraged ? 0.22 : 0.10;
        bodyGroup.position.x = (Math.random() - 0.5) * jitterAmt;
        headGroup.rotation.z = (Math.random() - 0.5) * (this.enraged ? 0.9 : 0.45);
        torsoGroup.rotation.x = this.enraged ? 0.45 : 0.18;
        if (this.enraged) {
          leftArm.shoulder.rotation.x = -1.6;
          rightArm.shoulder.rotation.x = -1.6;
        }
      } else if (anomalyType === 'inverted') {
        headGroup.rotation.z = Math.sin(elapsed * 4.5) * 0.18;
      } else if (isMonster) {
        // Subtle uncanny valley micro-tell on disguised monsters: dead-still stare punctuated by a sharp neck snap!
        const twitchWave = Math.sin(elapsed * 2.7 + 1.1) * Math.sin(elapsed * 7.3);
        if (twitchWave > 0.92) {
          headGroup.rotation.z = 0.21;
          headGroup.rotation.y = -0.08;
        } else {
          headGroup.rotation.z *= 0.82;
          headGroup.rotation.y *= 0.85;
        }
      } else {
        // Natural human head look-around / calm breathing shift
        headGroup.rotation.y = Math.sin(elapsed * 2.1) * 0.14;
        headGroup.rotation.x = Math.sin(elapsed * 1.4) * 0.04;
      }

      // Mirror demon grins and tilts toward camera
      if (mirrorDemonHead) {
        mirrorDemonHead.rotation.z = Math.sin(elapsed * 5.2) * 0.15;
        mirrorDemonHead.scale.setScalar(1 + Math.sin(elapsed * 8) * 0.04);
      }

      // UV Parasite glowing reveal when hit by UV beam!
      if (uvMaterials.length > 0) {
        const distFactor = THREE.MathUtils.clamp((zPos + 15) / 10, 0.25, 1);
        const targetOpacity = uvBeamIntensity * distFactor * 0.95;
        for (const m of uvMaterials) {
          m.opacity += (targetOpacity - m.opacity) * Math.min(1, dt * 10);
        }
      }
    }
  };

  return rig;
}

/**
 * Builds the terrifying 4-armed, 4-eyed Shadow Stalker that chases survivors in the Pursuer event!
 */
export function createShadowStalkerRig() {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x09080c,
    roughness: 0.92,
    metalness: 0.1
  });
  const faceMat = new THREE.MeshBasicMaterial({
    map: createFaceTexture('stalker', '#09080c', 0)
  });

  const body = new THREE.Group();
  body.position.y = 1.05;
  root.add(body);

  // Hunched gaunt torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.65, 0.34), bodyMat);
  torso.rotation.x = 0.52;
  torso.castShadow = true;
  body.add(torso);

  // Head with 4 glowing amber eyes
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.32, 0.30), [
    bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat
  ]);
  head.position.set(0, 0.36, 0.28);
  body.add(head);

  // 4 Spindly claw-arms reaching forward
  const arms = [];
  const armOffsets = [
    [-0.32, 0.26, 0.05],
    [0.32, 0.26, 0.05],
    [-0.36, 0.02, -0.05],
    [0.36, 0.02, -0.05]
  ];
  armOffsets.forEach(([x, y, z], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.022, 1.05, 8), bodyMat);
    limb.position.y = -0.48;
    limb.rotation.x = -0.95;
    limb.castShadow = true;
    pivot.add(limb);
    body.add(pivot);
    arms.push({ pivot, phaseOffset: i * 1.4 });
  });

  // 2 Powerful runner legs
  const legs = [];
  [-0.18, 0.18].forEach((x, idx) => {
    const lp = new THREE.Group();
    lp.position.set(x, -0.25, -0.15);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.92, 8), bodyMat);
    leg.position.y = -0.42;
    lp.add(leg);
    body.add(lp);
    legs.push({ pivot: lp, sign: idx === 0 ? 1 : -1 });
  });

  let phase = 0;
  return {
    root,
    body,
    head,
    update(dt, speed, _zPos, _uv, elapsed) {
      phase += dt * speed * 5.2;
      body.position.y = 0.96 + Math.abs(Math.sin(phase)) * 0.18;
      head.rotation.z = Math.sin(elapsed * 18) * 0.16;

      arms.forEach((a) => {
        a.pivot.rotation.x = Math.sin(phase + a.phaseOffset) * 0.65 - 0.35;
        a.pivot.rotation.z = Math.cos(phase + a.phaseOffset) * 0.25;
      });
      legs.forEach((l) => {
        l.pivot.rotation.x = Math.sin(phase) * 0.85 * l.sign;
      });
    }
  };
}

/**
 * ENT-13: CEILING CRAWLER — Crawls upside-down along the 3D hallway ceiling in darkness!
 * Sweep your mouse flashlight UP toward the ceiling to spot it before it drops!
 */
export function createCeilingCrawlerRig() {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x2a262c,
    roughness: 0.78
  });
  const faceMat = new THREE.MeshBasicMaterial({
    map: createFaceTexture('hollow', '#9c9690', 0)
  });

  const body = new THREE.Group();
  // Clings right under the 2.75m hallway ceiling, upside-down!
  body.position.y = 2.42;
  root.add(body);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.86), skinMat);
  spine.castShadow = true;
  body.add(spine);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), [
    skinMat, skinMat, skinMat, skinMat, faceMat, skinMat
  ]);
  head.position.set(0, -0.14, 0.44);
  head.rotation.z = Math.PI; // Upside-down staring face!
  body.add(head);

  // 4 Spider-like bent human limbs clinging to ceiling tiles
  const limbs = [];
  const anchors = [
    [-0.22, 0.08, 0.28],
    [0.22, 0.08, 0.28],
    [-0.22, 0.08, -0.32],
    [0.22, 0.08, -0.32]
  ];
  anchors.forEach(([x, y, z], i) => {
    const piv = new THREE.Group();
    piv.position.set(x, y, z);
    const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.62, 7), skinMat);
    seg1.rotation.z = (x < 0 ? 1 : -1) * 0.95;
    seg1.position.set(x < 0 ? -0.22 : 0.22, 0.14, 0);
    piv.add(seg1);
    body.add(piv);
    limbs.push({ piv, idx: i });
  });

  let phase = 0;
  return {
    root,
    body,
    head,
    idCardMesh: { visible: false },
    waitingAtLine: false,
    enraged: false,
    triggerBustedForm() {},
    update(dt, speed, zPos, _uv, elapsed) {
      phase += dt * speed * 6.2;
      // Drops down sharply toward eye level right before doorway!
      const dropProgress = THREE.MathUtils.clamp((zPos + 3.4) / 2.2, 0, 1);
      body.position.y = THREE.MathUtils.lerp(2.42, 1.56, dropProgress);
      head.rotation.z = Math.PI + Math.sin(elapsed * 14) * 0.18;
      limbs.forEach((l) => {
        l.piv.rotation.y = Math.sin(phase + l.idx * 1.5) * 0.55;
      });
    }
  };
}

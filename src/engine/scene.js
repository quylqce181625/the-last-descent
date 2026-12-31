import * as THREE from 'three';
import {
  createBrushedSteelTexture,
  createHallwayFloorTexture,
  createHallwayWallTexture,
  createCeilingTexture,
  createApartmentDoorTexture,
  createFloorDisplayTexture,
  createExitSignTexture,
  createPlacardTexture,
  createMirrorOverlayTexture,
  createQuarantineStripeTexture,
  createHorrorScratchTexture,
  createWallFloorSignTexture,
  createCCTVOverlayTexture,
  createHospitalWallTexture,
  createHospitalFloorTexture,
  createHospitalCeilingTexture,
  createHospitalSignTexture,
  createReactorWallTexture,
  createReactorFloorTexture,
  createReactorCeilingTexture,
  createReactorSignTexture
} from './textures.js';

export const LAYER_SHARED = 0;
export const LAYER_MAIN_ONLY = 1;
export const LAYER_MIRROR_ONLY = 2;

export class ElevatorScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x020304);
    this.scene.fog = new THREE.FogExp2(0x020304, 0.128);

    // Main first-person camera inside the elevator
    this.camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.08,
      45
    );
    this.baseCamPos = new THREE.Vector3(0, 1.58, 0.88);
    this.camera.position.copy(this.baseCamPos);
    this.camera.layers.enable(LAYER_SHARED);
    this.camera.layers.enable(LAYER_MAIN_ONLY);
    this.camera.layers.disable(LAYER_MIRROR_ONLY);

    // Real-time 3D Elevator Mirror render target & camera
    this.mirrorTarget = new THREE.WebGLRenderTarget(384, 384, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter
    });
    this.mirrorCamera = new THREE.PerspectiveCamera(48, 1.0, 0.1, 35);
    this.mirrorCamera.position.set(0.28, 1.56, -0.42);
    this.mirrorCamera.lookAt(0, 1.26, -6.5);
    this.mirrorCamera.layers.enable(LAYER_SHARED);
    this.mirrorCamera.layers.disable(LAYER_MAIN_ONLY);
    this.mirrorCamera.layers.enable(LAYER_MIRROR_ONLY);

    // Real-time 3D REAR-HALLWAY NIGHT-VISION CCTV Monitor (framed tightly on visitor's back-of-head & hallway behind!)
    this.cctvTarget = new THREE.WebGLRenderTarget(320, 240, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter
    });
    this.cctvCamera = new THREE.PerspectiveCamera(48, 4 / 3, 0.1, 24);
    this.cctvCamera.position.set(-0.24, 2.08, -5.15);
    this.cctvCamera.lookAt(0, 1.46, -2.42);
    this.cctvCamera.layers.enable(LAYER_SHARED);
    this.cctvCamera.layers.enable(LAYER_MAIN_ONLY);
    this.cctvCamera.layers.disable(LAYER_MIRROR_ONLY);

    // Camera interaction & feel
    this.mouseX = 0;
    this.mouseY = 0;
    this.mirrorFocus = 0; // 0 = normal forward, 1 = zoomed toward mirror
    this.targetMirrorFocus = 0;
    this.cctvFocus = 0;   // 0 = normal forward, 1 = zoomed toward upper-left Rear CCTV monitor [C]!
    this.targetCctvFocus = 0;
    this.inspectZoom = 0; // 0 = normal, 1 = close-up face/body inspection zoom [V] / RMB
    this.targetInspectZoom = 0;
    this.shakeIntensity = 0;
    this.descentRumble = 0;
    this.jumpscareCamT = 0;
    this.jumpscareTargetPos = null;

    // Doors state (0 = closed, 1 = fully open)
    this.doorOpen = 0;
    this.doorTarget = 0;
    this.doorJamJitter = 0;

    // Lighting / power / UV / EMP / Map-specific environmental states
    this.mapId = 'tower'; // 'tower' | 'hospital' | 'reactor'
    this.powerOut = false;
    this.emergencyRed = false;
    this.uvOn = false;
    this.uvIntensity = 0;
    this.strobeIntensity = 0;
    this.safeFloorGlow = false;
    this.sunriseGlow = false;
    this.empFlashTimer = 0;
    this.doorLedColor = 0xf4a261;
    this.darknessLevel = 1.0; // Scales with difficulty (Normal/Hard/Nightmare)
    this.baseFogDensity = 0.135;
    this.steamIntensity = 0;  // Reactor B3 superheated steam burst (0..1)
    this.toxicLevel = 0;      // Hospital C bio-spore cloud (0..1)
    this.ventPulseTimer = 0;  // Hospital C Bio-Purge fan burst visual
    this.thermalOn = false;   // Reactor B3 FLIR Thermal Visor!
    this.thermalSig = 'warm'; // 'warm' | 'cold' | 'overheat'
    this._thermalBackup = new Map();

    // Sparks pool for door jam & door-bang near-miss horror claw!
    this.sparks = [];
    this.elapsed = 0;
    this.doorBangTimer = 0;
    this.descentLightStripY = 0;
    this.raycaster = new THREE.Raycaster();
    this.onWorldClick = null;

    // Entity container & rescued cabin passengers silhouettes
    this.entityGroup = new THREE.Group();
    this.scene.add(this.entityGroup);
    this.cabinPassengerGroup = new THREE.Group();
    this.scene.add(this.cabinPassengerGroup);

    this._buildEnvironment();
    this._buildLights();
    this._buildSparks();
    this._buildAtmosphereParticles();
    this._buildDoorBangClaws();
    this._bindEvents();
  }

  _buildEnvironment() {
    this.mapTextures = {
      tower: {
        floor: createHallwayFloorTexture(),
        wall: createHallwayWallTexture(),
        ceiling: createCeilingTexture(),
        sign: createExitSignTexture(),
        fogColor: 0x020304,
        cabinColor: 0xc9decb,
        hallColor: 0xc6d6c2,
        fixtureColor: 0xb8ceb4,
        exitColor: 0x22ff77,
        dustColor: 0xb9c7c0,
        cabinTint: 0xffffff
      },
      hospital: {
        floor: createHospitalFloorTexture(),
        wall: createHospitalWallTexture(),
        ceiling: createHospitalCeilingTexture(),
        sign: createHospitalSignTexture(),
        fogColor: 0x041114,
        cabinColor: 0xb8eef5,
        hallColor: 0x8de4f2,
        fixtureColor: 0x9cf3ff,
        exitColor: 0x2ad4ff,
        dustColor: 0x52ffa8,
        cabinTint: 0xd8f3f7
      },
      reactor: {
        floor: createReactorFloorTexture(),
        wall: createReactorWallTexture(),
        ceiling: createReactorCeilingTexture(),
        sign: createReactorSignTexture(),
        fogColor: 0x120804,
        cabinColor: 0xffcfa0,
        hallColor: 0xff9d4a,
        fixtureColor: 0xffa652,
        exitColor: 0xff7b22,
        dustColor: 0xffb35c,
        cabinTint: 0xdec4b0
      }
    };

    const steelWallTex = createBrushedSteelTexture('#32373c', false);
    const steelDoorTex = createBrushedSteelTexture('#3f464c', true);
    const floorTex = this.mapTextures.tower.floor;
    const wallTex = this.mapTextures.tower.wall;
    const ceilingTex = this.mapTextures.tower.ceiling;

    this.cabinWallMat = new THREE.MeshStandardMaterial({
      map: steelWallTex,
      roughness: 0.45,
      metalness: 0.65
    });
    const cabinWallMat = this.cabinWallMat;
    const cabinFloorMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c1f,
      roughness: 0.78,
      metalness: 0.2
    });
    const doorMat = new THREE.MeshStandardMaterial({
      map: steelDoorTex,
      roughness: 0.42,
      metalness: 0.72
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x171a1d,
      roughness: 0.55,
      metalness: 0.78
    });

    // ================= ELEVATOR CABIN =================
    // Dimensions: width 2.2 (-1.1..1.1), height 2.55 (0..2.55), depth 2.3 (-1.0..1.3)
    const cabinGroup = new THREE.Group();
    this.scene.add(cabinGroup);

    const cFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.5), cabinFloorMat);
    cFloor.rotation.x = -Math.PI / 2;
    cFloor.position.set(0, 0, 0.2);
    cFloor.receiveShadow = true;
    cabinGroup.add(cFloor);

    const cCeiling = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.5), trimMat);
    cCeiling.rotation.x = Math.PI / 2;
    cCeiling.position.set(0, 2.55, 0.2);
    cabinGroup.add(cCeiling);

    // Cabin light panel
    this.cabinLightPanelMat = new THREE.MeshStandardMaterial({
      color: 0xd8ead6,
      emissive: 0xc2dec4,
      emissiveIntensity: 1.1,
      roughness: 0.3
    });
    const cabinLightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.55), this.cabinLightPanelMat);
    cabinLightPanel.position.set(0, 2.52, 0.1);
    cabinGroup.add(cabinLightPanel);

    // Slowly spinning 3D Ceiling Ventilation Fan inside elevator cabin!
    this.ceilingFan = new THREE.Group();
    this.ceilingFan.position.set(0, 2.48, 0.12);
    const fanHubMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.5, metalness: 0.8 });
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), fanHubMat);
    this.ceilingFan.add(fanHub);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.06), fanHubMat);
      blade.rotation.y = (i * Math.PI) / 2;
      blade.position.set(Math.cos((i * Math.PI) / 2) * 0.17, 0, -Math.sin((i * Math.PI) / 2) * 0.17);
      this.ceilingFan.add(blade);
    }
    cabinGroup.add(this.ceilingFan);

    // Left & right cabin walls
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.55), cabinWallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-1.12, 1.275, 0.2);
    cabinGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.55), cabinWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(1.12, 1.275, 0.2);
    cabinGroup.add(rightWall);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.55), cabinWallMat);
    backWall.position.set(0, 1.275, 1.38);
    backWall.rotation.y = Math.PI;
    cabinGroup.add(backWall);

    // Handrails
    const railMat = new THREE.MeshStandardMaterial({ color: 0x777e84, roughness: 0.28, metalness: 0.88 });
    const leftRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 12), railMat);
    leftRail.rotation.x = Math.PI / 2;
    leftRail.position.set(-1.04, 0.98, 0.15);
    cabinGroup.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 12), railMat);
    rightRail.rotation.x = Math.PI / 2;
    rightRail.position.set(1.04, 0.98, 0.15);
    cabinGroup.add(rightRail);

    // Front doorway frame (doorway opening: x in [-0.66, 0.66], y in [0, 2.18])
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(0.50, 2.55, 0.14), trimMat);
    frontLeft.position.set(-0.91, 1.275, -0.96);
    cabinGroup.add(frontLeft);

    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(0.50, 2.55, 0.14), trimMat);
    frontRight.position.set(0.91, 1.275, -0.96);
    cabinGroup.add(frontRight);

    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.16), trimMat);
    frontTop.position.set(0, 2.38, -0.96);
    cabinGroup.add(frontTop);

    // 3D Diegetic Doorway Frame Status LED Strips (Amber / Green / Red / Cyan!)
    this.doorLedMat = new THREE.MeshBasicMaterial({ color: 0xf4a261 });
    const ledLeft = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.15, 0.028), this.doorLedMat);
    ledLeft.position.set(-0.675, 1.09, -0.89);
    const ledRight = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.15, 0.028), this.doorLedMat);
    ledRight.position.set(0.675, 1.09, -0.89);
    cabinGroup.add(ledLeft, ledRight);

    // Metal floor threshold sill
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.22), railMat);
    sill.position.set(0, 0.015, -0.98);
    cabinGroup.add(sill);

    // 3D Floor Display Panel above the doorway
    this.floorDisplay = createFloorDisplayTexture();
    const displayMat = new THREE.MeshBasicMaterial({ map: this.floorDisplay.texture });
    const displayMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.17), displayMat);
    displayMesh.position.set(0, 2.32, -0.875);
    cabinGroup.add(displayMesh);

    // Left Control Box & Safety Placard (diegetic details!)
    const panelBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.05), trimMat);
    panelBox.position.set(-0.88, 1.25, -0.88);
    cabinGroup.add(panelBox);

    // Glowing tactile buttons on left 3D panel (CLICKABLE IN 3D!)
    const btnColors = [0xd62828, 0x9b5de5, 0x2ec4b6, 0xf4a261];
    const btnActions = ['panel_close', 'panel_uv', 'panel_mirror', 'panel_emp'];
    this.panelButtons = [];
    this.panelButtonMeshes = [];
    btnColors.forEach((col, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.45,
        roughness: 0.3
      });
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 16), mat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(-0.88, 1.44 - i * 0.125, -0.85);
      btn.userData.panelAction = btnActions[i];
      btn.userData.baseZ = -0.85;
      btn.userData.pressTimer = 0;
      cabinGroup.add(btn);
      this.panelButtons.push(mat);
      this.panelButtonMeshes.push(btn);
    });

    const placardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.20),
      new THREE.MeshStandardMaterial({ map: createPlacardTexture(), roughness: 0.6 })
    );
    placardMesh.position.set(-0.88, 1.78, -0.885);
    cabinGroup.add(placardMesh);

    // ================= 3D UPPER-LEFT REAR-HALLWAY NIGHT-VISION CCTV MONITOR =================
    const cctvGroup = new THREE.Group();
    cctvGroup.position.set(-0.78, 1.76, -0.58);
    cctvGroup.rotation.y = 0.44;
    cctvGroup.rotation.x = 0.06;
    cabinGroup.add(cctvGroup);

    const cctvFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.38, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x121619, roughness: 0.45, metalness: 0.8 })
    );
    cctvGroup.add(cctvFrame);

    this.cctvScreenMat = new THREE.MeshBasicMaterial({
      map: this.cctvTarget.texture,
      color: 0xa8ffbe
    });
    const cctvPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.33), this.cctvScreenMat);
    cctvPlane.position.z = 0.032;
    cctvPlane.userData.clickAction = 'cctv';
    this.cctvClickMesh = cctvPlane;
    cctvGroup.add(cctvPlane);

    const cctvOverlay = new THREE.Mesh(
      new THREE.PlaneGeometry(0.43, 0.33),
      new THREE.MeshBasicMaterial({
        map: createCCTVOverlayTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    cctvOverlay.position.z = 0.035;
    cctvGroup.add(cctvOverlay);

    // ================= 3D ANGLED SECURITY MIRROR =================
    // Mounted on upper-right side so player always sees hallway reflections live!
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(0.77, 1.64, -0.58);
    mirrorGroup.rotation.y = -0.46; // angled cleanly toward player camera across aspect ratios
    mirrorGroup.rotation.x = 0.04;
    cabinGroup.add(mirrorGroup);

    const mirrorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.56, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.4, metalness: 0.85 })
    );
    mirrorGroup.add(mirrorFrame);

    // Mirror live render surface (horizontally flipped like a real mirror!)
    this.mirrorSurfaceMat = new THREE.MeshBasicMaterial({
      map: this.mirrorTarget.texture,
      side: THREE.DoubleSide
    });
    const mirrorPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.50), this.mirrorSurfaceMat);
    mirrorPlane.position.z = 0.022;
    mirrorPlane.scale.x = -1; // mirror flip!
    mirrorPlane.userData.clickAction = 'mirror';
    this.mirrorClickMesh = mirrorPlane;
    mirrorGroup.add(mirrorPlane);

    // Cracked glass & smudge overlay on top of mirror
    const mirrorOverlay = new THREE.Mesh(
      new THREE.PlaneGeometry(0.50, 0.50),
      new THREE.MeshBasicMaterial({
        map: createMirrorOverlayTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    mirrorOverlay.position.z = 0.025;
    mirrorGroup.add(mirrorOverlay);

    // Small status LED on mirror frame
    this.mirrorLedMat = new THREE.MeshBasicMaterial({ color: 0x39e58c });
    const mirrorLed = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), this.mirrorLedMat);
    mirrorLed.position.set(0.22, 0.24, 0.026);
    mirrorGroup.add(mirrorLed);

    // ================= SLIDING ELEVATOR DOORS =================
    this.leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.22, 0.06), doorMat);
    this.leftDoor.position.set(-0.34, 1.11, -1.02);
    this.leftDoor.castShadow = true;
    this.leftDoor.receiveShadow = true;
    cabinGroup.add(this.leftDoor);

    this.rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.22, 0.06), doorMat);
    this.rightDoor.position.set(0.34, 1.11, -1.02);
    this.rightDoor.castShadow = true;
    this.rightDoor.receiveShadow = true;
    cabinGroup.add(this.rightDoor);

    // Kinetic Shaft Light Strip visible through center seam while descending!
    this.shaftLightMat = new THREE.MeshBasicMaterial({
      color: 0xffd27d,
      transparent: true,
      opacity: 0
    });
    this.shaftLightStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.45), this.shaftLightMat);
    this.shaftLightStrip.position.set(0, 1.4, -1.06);
    cabinGroup.add(this.shaftLightStrip);

    // ================= 3D DEEP APARTMENT HALLWAY =================
    const hallGroup = new THREE.Group();
    this.scene.add(hallGroup);

    const hallLen = 19;
    const hallWidth = 3.0;
    const hallHeight = 2.75;

    this.hFloorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.08 });
    const hFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, hallLen),
      this.hFloorMat
    );
    hFloor.rotation.x = -Math.PI / 2;
    hFloor.position.set(0, 0, -1.05 - hallLen / 2);
    hFloor.receiveShadow = true;
    hallGroup.add(hFloor);

    this.hCeilingMat = new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.92 });
    const hCeiling = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, hallLen),
      this.hCeilingMat
    );
    hCeiling.rotation.x = Math.PI / 2;
    hCeiling.position.set(0, hallHeight, -1.05 - hallLen / 2);
    hallGroup.add(hCeiling);

    this.hWallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });
    const hWallMat = this.hWallMat;

    const hLeftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, hallHeight), hWallMat);
    hLeftWall.rotation.y = Math.PI / 2;
    hLeftWall.position.set(-hallWidth / 2, hallHeight / 2, -1.05 - hallLen / 2);
    hLeftWall.receiveShadow = true;
    hallGroup.add(hLeftWall);

    const hRightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, hallHeight), hWallMat);
    hRightWall.rotation.y = -Math.PI / 2;
    hRightWall.position.set(hallWidth / 2, hallHeight / 2, -1.05 - hallLen / 2);
    hRightWall.receiveShadow = true;
    hallGroup.add(hRightWall);

    // End wall in the deep shadows
    const hEndWall = new THREE.Mesh(
      new THREE.PlaneGeometry(hallWidth, hallHeight),
      new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.95 })
    );
    hEndWall.position.set(0, hallHeight / 2, -1.05 - hallLen);
    hallGroup.add(hEndWall);

    // Side apartment doors along the hallway for perspective depth
    const doorZPositions = [-3.6, -7.8, -12.0, -16.2];
    doorZPositions.forEach((zPos, idx) => {
      const leftDoorTex = createApartmentDoorTexture(`${40 + idx}A`);
      const rightDoorTex = createApartmentDoorTexture(`${40 + idx}B`);

      const dL = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 2.08),
        new THREE.MeshStandardMaterial({ map: leftDoorTex, roughness: 0.72 })
      );
      dL.rotation.y = Math.PI / 2;
      dL.position.set(-hallWidth / 2 + 0.02, 1.04, zPos);
      hallGroup.add(dL);

      const dR = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 2.08),
        new THREE.MeshStandardMaterial({ map: rightDoorTex, roughness: 0.72 })
      );
      dR.rotation.y = -Math.PI / 2;
      dR.position.set(hallWidth / 2 - 0.02, 1.04, zPos);
      hallGroup.add(dR);

      // Architectural ceiling beam ribs for crisp depth cues
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(hallWidth, 0.16, 0.22),
        trimMat
      );
      beam.position.set(0, hallHeight - 0.08, zPos + 1.8);
      hallGroup.add(beam);
    });

    // Fluorescent fixture housings on hallway ceiling
    this.hallFixtureMats = [];
    const fixtureZs = [-3.2, -8.5, -14.2];
    fixtureZs.forEach((zPos) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xdce7d8,
        emissive: 0xc2d8be,
        emissiveIntensity: 1.5
      });
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.18), mat);
      tube.position.set(0, hallHeight - 0.04, zPos);
      hallGroup.add(tube);
      this.hallFixtureMats.push(mat);
    });

    // Glowing Sector/EXIT sign hanging mid-hallway (swaps per map!)
    this.exitSignMat = new THREE.MeshBasicMaterial({ map: this.mapTextures.tower.sign });
    const exitSign = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.21, 0.05), this.exitSignMat);
    exitSign.position.set(-0.74, 2.40, -5.8);
    hallGroup.add(exitSign);

    // Subtle puddle / grime decals on hallway floor
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x101315,
      roughness: 0.12,
      metalness: 0.4,
      transparent: true,
      opacity: 0.55
    });
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.62, 16), puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(0.32, 0.008, -5.2);
    hallGroup.add(puddle);

    // ================= PER-MAP 3D ENVIRONMENTAL STORYTELLING PROPS =================
    this.mapPropGroups = {
      tower: new THREE.Group(),
      hospital: new THREE.Group(),
      reactor: new THREE.Group()
    };
    hallGroup.add(this.mapPropGroups.tower, this.mapPropGroups.hospital, this.mapPropGroups.reactor);

    // --- MAP 1: TOWER BLOCK #04 PROPS ---
    const suitcaseMat = new THREE.MeshStandardMaterial({ color: 0x4b382d, roughness: 0.72 });
    const suitcase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.62), suitcaseMat);
    suitcase.position.set(-0.92, 0.12, -4.3);
    suitcase.rotation.y = 0.48;
    suitcase.castShadow = true;
    this.mapPropGroups.tower.add(suitcase);

    const extBoxMat = new THREE.MeshStandardMaterial({
      color: 0xa32228,
      emissive: 0x2a0608,
      emissiveIntensity: 0.45,
      roughness: 0.42,
      metalness: 0.35
    });
    const extBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.32), extBoxMat);
    extBox.position.set(hallWidth / 2 - 0.08, 1.38, -4.8);
    this.mapPropGroups.tower.add(extBox);

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xd96526, roughness: 0.58 });
    const cautionCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 12), coneMat);
    cautionCone.position.set(0.84, 0.15, -5.8);
    cautionCone.rotation.z = 1.28;
    cautionCone.rotation.y = 0.6;
    cautionCone.castShadow = true;
    this.mapPropGroups.tower.add(cautionCone);

    const binMat = new THREE.MeshStandardMaterial({ color: 0x464e56, roughness: 0.48, metalness: 0.65 });
    const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.48, 12), binMat);
    trashBin.position.set(-0.88, 0.17, -6.9);
    trashBin.rotation.z = 1.48;
    trashBin.rotation.y = -0.35;
    this.mapPropGroups.tower.add(trashBin);

    // --- MAP 2: QUARANTINE HOSPITAL WARD C PROPS ---
    const gurneyGroup = new THREE.Group();
    gurneyGroup.position.set(-0.92, 0, -5.2);
    gurneyGroup.rotation.y = 0.28;
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x9fb3ba, roughness: 0.25, metalness: 0.85 });
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0xdbe9e8, roughness: 0.78 });
    const gurneyFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 1.45), chromeMat);
    gurneyFrame.position.y = 0.62;
    const gurneyMattress = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 1.38), sheetMat);
    gurneyMattress.position.y = 0.71;
    gurneyGroup.add(gurneyFrame, gurneyMattress);
    [[-0.24, -0.58], [0.24, -0.58], [-0.24, 0.58], [0.24, 0.58]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), chromeMat);
      leg.position.set(lx, 0.31, lz);
      gurneyGroup.add(leg);
    });
    this.mapPropGroups.hospital.add(gurneyGroup);

    // IV Drip Stand with glowing medical saline bag
    const ivGroup = new THREE.Group();
    ivGroup.position.set(0.98, 0, -4.4);
    const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.85, 8), chromeMat);
    ivPole.position.y = 0.92;
    const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 8), chromeMat);
    ivBase.position.y = 0.03;
    const ivBag = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.22, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x52ffa8, emissive: 0x198a52, emissiveIntensity: 0.85, roughness: 0.3 })
    );
    ivBag.position.set(-0.1, 1.66, 0);
    ivGroup.add(ivPole, ivBase, ivBag);
    this.mapPropGroups.hospital.add(ivGroup);

    // Wall-mounted Bio-Med Storage Cabinets
    const medCabMat = new THREE.MeshStandardMaterial({ color: 0xc2d8da, roughness: 0.45, metalness: 0.25 });
    const crossMat = new THREE.MeshBasicMaterial({ color: 0x22d884 });
    [-4.1, -9.2].forEach((cz) => {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.48), medCabMat);
      cab.position.set(hallWidth / 2 - 0.09, 1.48, cz);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.06), crossMat);
      crossV.position.set(hallWidth / 2 - 0.19, 1.48, cz);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.22), crossMat);
      crossH.position.set(hallWidth / 2 - 0.19, 1.48, cz);
      this.mapPropGroups.hospital.add(cab, crossV, crossH);
    });
    this.mapPropGroups.hospital.visible = false;

    // --- MAP 3: SUB-BASEMENT REACTOR B3 PROPS ---
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x6b452e, roughness: 0.48, metalness: 0.72 });
    const valveMat = new THREE.MeshStandardMaterial({ color: 0xd93829, emissive: 0x3b0b07, emissiveIntensity: 0.5, roughness: 0.4 });
    [-1, 1].forEach((side) => {
      // Twin pressurized coolant pipes running entire corridor length!
      [1.95, 2.25].forEach((py) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, hallLen, 10), pipeMat);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(side * (hallWidth / 2 - 0.14), py, -1.05 - hallLen / 2);
        this.mapPropGroups.reactor.add(pipe);
      });
      // Red pressure valve wheels
      [-4.2, -9.8].forEach((vz) => {
        const valve = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 14), valveMat);
        valve.rotation.y = Math.PI / 2;
        valve.position.set(side * (hallWidth / 2 - 0.22), 1.95, vz);
        this.mapPropGroups.reactor.add(valve);
      });
    });

    // Yellow & Crimson Industrial Chemical Drums
    const yellowDrumMat = new THREE.MeshStandardMaterial({ color: 0xc98a18, roughness: 0.46, metalness: 0.45 });
    const redDrumMat = new THREE.MeshStandardMaterial({ color: 0x8f241e, roughness: 0.5, metalness: 0.45 });
    const drum1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.76, 14), yellowDrumMat);
    drum1.position.set(-1.02, 0.38, -4.6);
    const drum2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.76, 14), redDrumMat);
    drum2.position.set(1.04, 0.38, -6.2);
    const drum3 = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.74, 14), yellowDrumMat);
    drum3.position.set(-0.98, 0.37, -8.5);
    this.mapPropGroups.reactor.add(drum1, drum2, drum3);

    // Volumetric Reactor Steam Clouds (billow during steam bursts!)
    this.steamClouds = [];
    this.steamMat = new THREE.MeshBasicMaterial({
      color: 0xffc899,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.75 + (i % 3) * 0.25, 10, 10), this.steamMat);
      puff.position.set((i % 2 === 0 ? -0.65 : 0.65), 0.8 + (i % 3) * 0.45, -2.8 - i * 1.4);
      this.mapPropGroups.reactor.add(puff);
      this.steamClouds.push(puff);
    }
    this.mapPropGroups.reactor.visible = false;

    // 5) Dangling broken ceiling wires swaying right in upper hallway view
    this.hangingWires = new THREE.Group();
    this.hangingWires.position.set(0.52, hallHeight, -3.5);
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.6 });
    [-0.08, 0.04, 0.14].forEach((wx, i) => {
      const wLen = 0.48 + i * 0.16;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, wLen, 6), wireMat);
      wire.position.set(wx, -wLen / 2, i * 0.05);
      wire.rotation.z = (i - 1) * 0.22;
      this.hangingWires.add(wire);
    });
    hallGroup.add(this.hangingWires);

    // Painted Quarantine Checkpoint Line at z = -2.42 (prominent in Inspection Mode!)
    this.quarantineLine = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.42),
      new THREE.MeshStandardMaterial({
        map: createQuarantineStripeTexture(),
        roughness: 0.72,
        transparent: true,
        opacity: 0.92
      })
    );
    this.quarantineLine.rotation.x = -Math.PI / 2;
    this.quarantineLine.position.set(0, 0.012, -2.42);
    this.quarantineLine.visible = false;
    hallGroup.add(this.quarantineLine);

    // Dynamic Hallway Floor Sign mounted on left corridor wall
    this.wallFloorSign = createWallFloorSignTexture();
    const wallSignMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.31),
      new THREE.MeshStandardMaterial({ map: this.wallFloorSign.texture, roughness: 0.65 })
    );
    wallSignMesh.rotation.y = Math.PI / 2;
    wallSignMesh.position.set(-hallWidth / 2 + 0.025, 1.85, -2.25);
    hallGroup.add(wallSignMesh);

    // Deep-floor horror claw/blood decals (revealed progressively on deep/cursed floors!)
    const scratchMat = new THREE.MeshStandardMaterial({
      map: createHorrorScratchTexture(),
      transparent: true,
      roughness: 0.5,
      depthWrite: false
    });
    this.horrorDecal1 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), scratchMat);
    this.horrorDecal1.rotation.y = -Math.PI / 2;
    this.horrorDecal1.position.set(hallWidth / 2 - 0.02, 1.32, -4.6);
    this.horrorDecal1.visible = false;
    hallGroup.add(this.horrorDecal1);

    this.horrorDecal2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), scratchMat);
    this.horrorDecal2.rotation.x = -Math.PI / 2;
    this.horrorDecal2.position.set(-0.35, 0.014, -3.5);
    this.horrorDecal2.visible = false;
    hallGroup.add(this.horrorDecal2);

    // Rotating Emergency Beacon Light housing inside cabin top-left
    this.beaconMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12),
      new THREE.MeshStandardMaterial({
        color: 0x551111,
        emissive: 0xff1e1e,
        emissiveIntensity: 0
      })
    );
    this.beaconMesh.position.set(-0.82, 2.48, -0.45);
    cabinGroup.add(this.beaconMesh);
  }

  _buildLights() {
    // Low moody chiaroscuro ambient so dark corridor genuinely feels oppressive!
    this.ambientLight = new THREE.AmbientLight(0x1a222b, 0.24);
    this.scene.add(this.ambientLight);

    // Cabin overhead light (cooler dimmer institutional tone)
    this.cabinLight = new THREE.PointLight(0xc9decb, 1.8, 5.8, 1.6);
    this.cabinLight.position.set(0, 2.38, 0.05);
    this.scene.add(this.cabinLight);

    // Cabin emergency red light (off by default)
    this.emergencyLight = new THREE.PointLight(0xff2211, 0, 5.8, 1.4);
    this.emergencyLight.position.set(0, 2.25, -0.5);
    this.scene.add(this.emergencyLight);

    // Hallway lights (Near, Mid, Far) — dimmer, moodier shadow pools!
    this.hallLights = [];
    const hallZ = [-3.2, -8.5, -14.2];
    const intensities = [2.45, 1.65, 0.85];
    hallZ.forEach((z, idx) => {
      const l = new THREE.PointLight(0xc6d6c2, intensities[idx], 9.2, 1.85);
      l.position.set(0, 2.52, z);
      if (idx < 2) {
        l.castShadow = true;
        l.shadow.mapSize.set(512, 512);
        l.shadow.bias = -0.002;
      }
      this.scene.add(l);
      this.hallLights.push({
        light: l,
        baseIntensity: intensities[idx],
        flickerPhase: Math.random() * 100
      });
    });

    // Player Mouse-Tracked Emergency Flashlight! Sweep across floor & ceiling to spot Ceiling Crawlers!
    this.flashlight = new THREE.SpotLight(0xfff1d6, 4.2, 17.5, Math.PI / 5.8, 0.54, 1.3);
    this.flashlight.position.set(-0.22, 1.45, 0.55);
    this.flashlight.target.position.set(0, 1.35, -7.0);
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlight.target);

    // Polished 3D Doorway Rim/Key Fill Light (makes 3D character contours & faces pop crisply off the dark corridor!)
    this.visitorRimLight = new THREE.PointLight(0x9ec8ff, 1.25, 6.2, 1.5);
    this.visitorRimLight.position.set(0.62, 2.15, -1.85);
    this.scene.add(this.visitorRimLight);

    // EMP Door Shockwave Electric Blue Light!
    this.empLight = new THREE.PointLight(0x2ad4ff, 0, 10, 1.2);
    this.empLight.position.set(0, 1.4, -1.25);
    this.scene.add(this.empLight);

    // Green tint from EXIT sign
    this.exitGlow = new THREE.PointLight(0x22ff77, 0.55, 4.0, 1.8);
    this.exitGlow.position.set(-0.78, 2.28, -5.75);
    this.scene.add(this.exitGlow);

    // UV Inspection SpotLight mounted on elevator frame pointing down the hallway
    this.uvLight = new THREE.SpotLight(0xa838ff, 0, 17, Math.PI / 5.2, 0.45, 1.2);
    this.uvLight.position.set(0, 1.65, -0.6);
    this.uvLight.target.position.set(0, 1.15, -7.5);
    this.scene.add(this.uvLight);
    this.scene.add(this.uvLight.target);

    // Volumetric-style UV Light Cone Mesh (visible misty violet beam when UV is active!)
    const coneGeo = new THREE.ConeGeometry(1.45, 8.2, 24, 1, true);
    coneGeo.translate(0, -4.1, 0);
    coneGeo.rotateX(Math.PI / 2);
    this.uvConeMat = new THREE.MeshBasicMaterial({
      color: 0x9b30ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.uvConeMesh = new THREE.Mesh(coneGeo, this.uvConeMat);
    this.uvConeMesh.position.set(0, 1.62, -0.78);
    this.scene.add(this.uvConeMesh);

    // Soft fill light for jumpscares
    this.jumpscareLight = new THREE.PointLight(0xff2a1a, 0, 4.5, 1.2);
    this.jumpscareLight.position.set(0, 1.62, 0.35);
    this.scene.add(this.jumpscareLight);

    // Subtle Night-Vision Rear Fill Light (only visible during CCTV render pass so Back-Face & rear hallway pop!)
    this.cctvNightLight = new THREE.PointLight(0x66ff99, 0, 14, 1.2);
    this.cctvNightLight.position.set(-0.4, 2.25, -6.5);
    this.scene.add(this.cctvNightLight);
  }

  _buildAtmosphereParticles() {
    // Floating dust motes drifting eerily inside the hallway & elevator light beams
    const count = 130;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2.7;
      positions[i * 3 + 1] = 0.25 + Math.random() * 2.25;
      positions[i * 3 + 2] = -12.5 + Math.random() * 13.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0xb9c7c0,
      size: 0.024,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    this.dustPoints = new THREE.Points(geo, this.dustMat);
    this.scene.add(this.dustPoints);
  }

  _buildDoorBangClaws() {
    // Creepy 3D clawed hands that slam against the gap when you barely block a monster!
    this.clawGroup = new THREE.Group();
    this.clawGroup.visible = false;
    const clawMat = new THREE.MeshStandardMaterial({
      color: 0x16141a,
      roughness: 0.75
    });

    [-1, 1].forEach((side) => {
      const hand = new THREE.Group();
      hand.position.set(side * 0.14, 1.38 + (side > 0 ? 0.14 : -0.08), -0.96);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.04), clawMat);
      hand.add(palm);
      for (let f = -1.5; f <= 1.5; f += 1) {
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.005, 0.14, 6), clawMat);
        finger.position.set(side * -0.055, f * 0.026, 0.045);
        finger.rotation.z = side * Math.PI * 0.42;
        finger.rotation.y = side * 0.45;
        hand.add(finger);
      }
      this.clawGroup.add(hand);
    });
    this.scene.add(this.clawGroup);
  }

  triggerDoorBang() {
    this.doorBangTimer = 0.62;
    this.clawGroup.visible = true;
    this.addShake(0.11);
    this.triggerDoorSparks();
  }

  triggerEMPBlast() {
    this.empFlashTimer = 0.55;
    this.addShake(0.12);
    this.triggerDoorSparks();
  }

  setDifficultyAtmosphere(diff) {
    if (diff === 'nightmare') {
      this.darknessLevel = 0.58;
      this.baseFogDensity = 0.165;
    } else if (diff === 'hard') {
      this.darknessLevel = 0.82;
      this.baseFogDensity = 0.135;
    } else {
      this.darknessLevel = 1.08;
      this.baseFogDensity = 0.105;
    }
    this.scene.fog.density = this.baseFogDensity;
  }

  setMapTheme(mapId = 'tower') {
    const id = this.mapTextures[mapId] ? mapId : 'tower';
    this.mapId = id;
    const theme = this.mapTextures[id];

    this.hFloorMat.map = theme.floor;
    this.hFloorMat.needsUpdate = true;
    this.hWallMat.map = theme.wall;
    this.hWallMat.needsUpdate = true;
    this.hCeilingMat.map = theme.ceiling;
    this.hCeilingMat.needsUpdate = true;
    this.exitSignMat.map = theme.sign;
    this.exitSignMat.needsUpdate = true;
    this.cabinWallMat.color.setHex(theme.cabinTint);

    this.exitGlow.color.setHex(theme.exitColor);
    if (this.visitorRimLight) {
      this.visitorRimLight.color.setHex(id === 'reactor' ? 0xffa658 : id === 'hospital' ? 0x72f0ff : 0xa4d0ff);
    }
    if (!this.thermalOn) {
      this.scene.background.setHex(theme.fogColor);
      this.scene.fog.color.setHex(theme.fogColor);
    }

    Object.entries(this.mapPropGroups).forEach(([k, grp]) => {
      grp.visible = k === id;
    });
  }

  setSteamBurst(intensity) {
    this.steamIntensity = Math.max(0, Math.min(1, intensity));
  }

  setToxicHaze(level) {
    this.toxicLevel = Math.max(0, Math.min(1, level));
  }

  triggerVentPurgeVisual() {
    this.ventPulseTimer = 0.9;
    this.addShake(0.05);
  }

  setThermalVision(active, signature = 'warm') {
    const next = Boolean(active);
    this.thermalSig = signature || 'warm';
    if (next === this.thermalOn) {
      if (next) this._applyEntityThermalMaterials();
      return;
    }
    this.thermalOn = next;
    if (next) {
      this.scene.background.setHex(0x060924);
      this.scene.fog.color.setHex(0x060924);
      this._applyEntityThermalMaterials();
    } else {
      this._restoreEntityThermalMaterials();
      const theme = this.mapTextures[this.mapId] || this.mapTextures.tower;
      this.scene.background.setHex(theme.fogColor);
      this.scene.fog.color.setHex(theme.fogColor);
    }
  }

  _applyEntityThermalMaterials() {
    const sigColor =
      this.thermalSig === 'molten'
        ? 0xff5a1f
        : this.thermalSig === 'overheat'
        ? 0xff2842
        : this.thermalSig === 'cold'
        ? 0x1d35a8
        : 0xffa622;
    const sigEmissive =
      this.thermalSig === 'molten'
        ? 0xffdd78
        : this.thermalSig === 'overheat'
        ? 0xff5a4a
        : this.thermalSig === 'cold'
        ? 0x101d66
        : 0xff8c1a;
    const emissiveStr =
      this.thermalSig === 'molten'
        ? 2.0
        : this.thermalSig === 'cold'
        ? 0.55
        : this.thermalSig === 'overheat'
        ? 1.45
        : 1.05;

    this.entityGroup.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        const isSprite = Boolean(m.userData?.is25DSprite);
        if (m.transparent && !isSprite && this.thermalSig !== 'molten') return;
        if (!this._thermalBackup.has(m)) {
          this._thermalBackup.set(m, {
            color: m.color ? m.color.getHex() : null,
            emissive: m.emissive ? m.emissive.getHex() : null,
            emissiveIntensity: m.emissiveIntensity ?? null,
            opacity: m.opacity ?? null
          });
        }
        if (this.thermalSig === 'molten' && m.transparent) m.opacity = 0.96;
        if (m.color) m.color.setHex(sigColor);
        if (m.emissive) {
          m.emissive.setHex(sigEmissive);
          m.emissiveIntensity = emissiveStr;
        }
      });
    });
  }

  _restoreEntityThermalMaterials() {
    this._thermalBackup.forEach((saved, m) => {
      if (saved.color !== null && m.color) m.color.setHex(saved.color);
      if (saved.emissive !== null && m.emissive) m.emissive.setHex(saved.emissive);
      if (saved.emissiveIntensity !== null && m.emissiveIntensity !== undefined) {
        m.emissiveIntensity = saved.emissiveIntensity;
      }
      if (saved.opacity !== null && m.opacity !== undefined) {
        m.opacity = saved.opacity;
      }
    });
    this._thermalBackup.clear();
  }

  syncCabinPassengers(passengers) {
    while (this.cabinPassengerGroup.children.length > 0) {
      this.cabinPassengerGroup.remove(this.cabinPassengerGroup.children[0]);
    }
    // Place polished 3D rescued passenger silhouettes along the back-side cabin periphery
    const slots = [
      [-0.82, 0.52, 0.45],
      [0.82, 0.52, -0.45],
      [-0.78, 0.96, 0.25],
      [0.78, 0.96, -0.25],
      [-0.42, 1.12, 0.1],
      [0.42, 1.12, -0.1]
    ];
    passengers.slice(0, slots.length).forEach((p, idx) => {
      const [sx, sz, rotY] = slots[idx];
      const fig = new THREE.Group();
      fig.position.set(sx, 0, sz);
      fig.rotation.y = rotY;
      const coatMat = new THREE.MeshStandardMaterial({ color: p.coatColor, roughness: 0.8 });
      const skinMat = new THREE.MeshStandardMaterial({ color: p.skinTone, roughness: 0.65 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 1.24, 12), coatMat);
      body.position.y = 0.85;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), skinMat);
      head.position.y = 1.60;
      fig.add(body, head);
      this.cabinPassengerGroup.add(fig);
    });
  }

  _buildSparks() {
    const geo = new THREE.BoxGeometry(0.025, 0.025, 0.08);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffc857 });
    this.sparkGroup = new THREE.Group();
    this.scene.add(this.sparkGroup);

    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      this.sparkGroup.add(m);
      this.sparks.push({
        mesh: m,
        vel: new THREE.Vector3(),
        life: 0
      });
    }
  }

  triggerDoorSparks() {
    for (const s of this.sparks) {
      s.mesh.visible = true;
      s.mesh.position.set((Math.random() - 0.5) * 0.25, 1.6 + Math.random() * 0.55, -0.92);
      s.vel.set(
        (Math.random() - 0.5) * 2.2,
        0.4 + Math.random() * 1.4,
        0.6 + Math.random() * 1.5
      );
      s.life = 0.22 + Math.random() * 0.32;
    }
  }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    this._onMouseMove = (e) => {
      this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    this._onTouchMove = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      const t = e.touches[0];
      this.mouseX = THREE.MathUtils.clamp((t.clientX / window.innerWidth) * 2 - 1, -1, 1);
      this.mouseY = THREE.MathUtils.clamp((t.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    this._onCanvasClick = (e) => {
      if (e.button !== 0 || !this.onWorldClick) return;
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      // 1) Check direct click on 3D Mirror!
      if (this.mirrorClickMesh) {
        const hitMirror = this.raycaster.intersectObject(this.mirrorClickMesh, false);
        if (hitMirror.length > 0) {
          this.onWorldClick('mirror');
          return;
        }
      }
      // 1b) Check direct click on 3D Rear CCTV Monitor!
      if (this.cctvClickMesh) {
        const hitCctv = this.raycaster.intersectObject(this.cctvClickMesh, false);
        if (hitCctv.length > 0) {
          this.onWorldClick('cctv');
          return;
        }
      }
      // 1c) Check direct click on 4 Tactile 3D Elevator Panel Buttons!
      if (this.panelButtonMeshes?.length) {
        const hitBtn = this.raycaster.intersectObjects(this.panelButtonMeshes, false);
        if (hitBtn.length > 0) {
          const b = hitBtn[0].object;
          b.userData.pressTimer = 0.22;
          this.onWorldClick(b.userData.panelAction);
          return;
        }
      }
      // 2) Check direct click on 3D Entity in hallway to toggle Close-Up Zoom!
      if (this.entityGroup.children.length > 0) {
        const hitEntity = this.raycaster.intersectObjects(this.entityGroup.children, true);
        if (hitEntity.length > 0) {
          this.onWorldClick('entity');
        }
      }
    };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('touchstart', this._onTouchMove, { passive: true });
    this.canvas.addEventListener('touchmove', this._onTouchMove, { passive: true });
    this.canvas.addEventListener('click', this._onCanvasClick);
  }

  setFloorDisplay(floorText, direction = 'down', color = '#ff3824') {
    this.floorDisplay.update(floorText, direction, color);
    if (this.wallFloorSign) {
      this.wallFloorSign.update(floorText);
    }
  }

  setQuarantineLineVisible(visible) {
    if (this.quarantineLine) this.quarantineLine.visible = visible;
  }

  setDeepHorrorDecals(intensityLevel) {
    if (this.horrorDecal1) this.horrorDecal1.visible = intensityLevel >= 1;
    if (this.horrorDecal2) this.horrorDecal2.visible = intensityLevel >= 2;
  }

  setInspectZoom(active) {
    this.targetInspectZoom = active ? 1 : 0;
    if (active) {
      this.targetMirrorFocus = 0;
      this.targetCctvFocus = 0;
    }
  }

  setDoorTarget(val) {
    this.doorTarget = Math.max(0, Math.min(1, val));
  }

  setMirrorFocus(active) {
    this.targetMirrorFocus = active ? 1 : 0;
    if (active) {
      this.targetInspectZoom = 0;
      this.targetCctvFocus = 0;
    }
  }

  setCctvFocus(active) {
    this.targetCctvFocus = active ? 1 : 0;
    if (active) {
      this.targetInspectZoom = 0;
      this.targetMirrorFocus = 0;
    }
  }

  setUV(active) {
    this.uvOn = active;
    if (this.panelButtons[1]) {
      this.panelButtons[1].emissiveIntensity = active ? 2.4 : 0.45;
    }
  }

  setPowerOut(out) {
    this.powerOut = out;
  }

  setEmergencyRed(active) {
    this.emergencyRed = active;
  }

  setStrobeIntensity(val) {
    this.strobeIntensity = val;
  }

  setSafeFloorGlow(active) {
    this.safeFloorGlow = active;
  }

  setSunriseGlow(active) {
    this.sunriseGlow = active;
  }

  setDoorLedColor(hex) {
    this.doorLedColor = hex;
    if (this.doorLedMat) this.doorLedMat.color.setHex(hex);
  }

  addShake(amount) {
    this.shakeIntensity = Math.min(0.18, Math.max(this.shakeIntensity, amount));
  }

  setDescentRumble(amount) {
    this.descentRumble = amount;
  }

  startJumpscareCamera(targetPos) {
    this.jumpscareCamT = 1.0;
    this.jumpscareTargetPos = targetPos ? targetPos.clone() : new THREE.Vector3(0, 1.56, -0.35);
    this.addShake(0.16);
  }

  resetCameraEffects() {
    this.jumpscareCamT = 0;
    this.jumpscareTargetPos = null;
    this.jumpscareLight.intensity = 0;
    this.shakeIntensity = 0;
    this.strobeIntensity = 0;
    this.safeFloorGlow = false;
    this.sunriseGlow = false;
    this.steamIntensity = 0;
    this.toxicLevel = 0;
    this.setThermalVision(false);
    this.setDoorLedColor(0xf4a261);
  }

  clearEntities() {
    this._restoreEntityThermalMaterials();
    while (this.entityGroup.children.length > 0) {
      this.entityGroup.remove(this.entityGroup.children[0]);
    }
  }

  update(dt, doorSpeed = 1.8) {
    this.elapsed += dt;

    // Smooth door sliding
    const diff = this.doorTarget - this.doorOpen;
    if (Math.abs(diff) > 0.001) {
      const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * doorSpeed);
      this.doorOpen += step;
    } else {
      this.doorOpen = this.doorTarget;
    }

    const jitter = this.doorJamJitter > 0 ? (Math.random() - 0.5) * 0.03 * this.doorJamJitter : 0;
    this.doorJamJitter = Math.max(0, this.doorJamJitter - dt * 2.5);

    const slideOffset = this.doorOpen * 0.63 + jitter;
    this.leftDoor.position.x = -0.34 - slideOffset;
    this.rightDoor.position.x = 0.34 + slideOffset;

    // Update sparks
    for (const s of this.sparks) {
      if (s.life > 0) {
        s.life -= dt;
        s.vel.y -= 7.5 * dt;
        s.mesh.position.addScaledVector(s.vel, dt);
        if (s.life <= 0) s.mesh.visible = false;
      }
    }

    // Update UV spotlight & volumetric cone smoothly
    const uvTarget = this.uvOn ? 1.0 : 0.0;
    this.uvIntensity += (uvTarget - this.uvIntensity) * Math.min(1, dt * 14);
    this.uvLight.intensity = this.uvIntensity * 16.5;
    // Mouse-tracked Emergency Flashlight + UV Aim (can look UP at ceiling!)
    const aimX = this.mouseX * 1.45;
    const aimY = THREE.MathUtils.clamp(1.38 - this.mouseY * 1.35, 0.25, 2.75);
    this.uvLight.target.position.set(aimX, aimY, -6.5);
    if (this.flashlight) {
      this.flashlight.target.position.set(aimX, aimY, -6.5);
      // Dim slightly when UV is active or flickering during outage
      const flashMult = this.powerOut ? 0.88 : this.uvOn ? 0.35 : 1.0;
      this.flashlight.intensity = 3.8 * flashMult;
    }
    if (this.empFlashTimer > 0 && this.empLight) {
      this.empFlashTimer -= dt;
      this.empLight.intensity = Math.max(0, this.empFlashTimer * 36) * (0.7 + Math.random() * 0.6);
    } else if (this.empLight) {
      this.empLight.intensity = 0;
    }
    if (this.uvConeMat && this.uvConeMesh) {
      this.uvConeMat.opacity = this.uvIntensity * 0.13;
      this.uvConeMesh.visible = this.uvIntensity > 0.02;
      this.uvConeMesh.lookAt(this.uvLight.target.position);
    }

    // Drift floating dust motes / hospital bio-spores / reactor embers!
    const theme = this.mapTextures[this.mapId] || this.mapTextures.tower;
    if (this.ventPulseTimer > 0) this.ventPulseTimer = Math.max(0, this.ventPulseTimer - dt);
    if (this.dustPoints) {
      const posArr = this.dustPoints.geometry.attributes.position.array;
      const windMult = this.ventPulseTimer > 0 ? 7.5 : 1.0;
      for (let i = 0; i < posArr.length; i += 3) {
        posArr[i] += Math.sin(this.elapsed * 0.6 + i) * dt * 0.03 * windMult;
        posArr[i + 1] += (this.mapId === 'reactor' ? 0.14 : Math.cos(this.elapsed * 0.5 + i * 0.7) * 0.025) * dt * windMult;
        if (this.ventPulseTimer > 0) posArr[i + 2] -= dt * 3.8;
        if (posArr[i + 1] > 2.5) posArr[i + 1] = 0.25;
        if (posArr[i + 1] < 0.2) posArr[i + 1] = 2.45;
        if (posArr[i + 2] < -12.5) posArr[i + 2] = 0.8;
      }
      this.dustPoints.geometry.attributes.position.needsUpdate = true;
      const dustHex = this.thermalOn
        ? 0x3b6bff
        : this.uvIntensity > 0.3
        ? 0xd999ff
        : this.toxicLevel > 0.25
        ? 0x38ff88
        : theme.dustColor;
      this.dustMat.color.setHex(dustHex);
      this.dustMat.opacity = this.toxicLevel > 0.2 ? 0.58 : this.mapId === 'reactor' ? 0.44 : 0.32;
    }

    // Reactor B3 volumetric steam plumes & dynamic fog density (Thermal cuts right through steam!)
    if (this.steamMat && this.steamClouds) {
      const visibleSteam = this.mapId === 'reactor' && !this.thermalOn ? this.steamIntensity : 0;
      this.steamMat.opacity = visibleSteam * 0.26;
      this.steamClouds.forEach((p, idx) => {
        p.position.y = 0.75 + ((this.elapsed * 0.55 + idx * 0.6) % 1.5);
        p.scale.setScalar(0.85 + visibleSteam * 0.55 + Math.sin(this.elapsed * 2 + idx) * 0.12);
      });
    }
    if (this.thermalOn) {
      this.scene.fog.density = 0.055; // Infrared cuts cleanly through smoke/steam!
    } else {
      const extraSteamFog = this.mapId === 'reactor' ? this.steamIntensity * 0.17 : 0;
      const extraToxicFog = this.mapId === 'hospital' ? this.toxicLevel * 0.085 : 0;
      this.scene.fog.density = this.baseFogDensity + extraSteamFog + extraToxicFog;
    }

    // Emergency beacon glow inside cabin
    if (this.beaconMesh) {
      const alertOn = this.powerOut || this.emergencyRed;
      this.beaconMesh.material.emissiveIntensity = alertOn ? (1.4 + Math.sin(this.elapsed * 11) * 1.1) : 0;
    }

    // Kinetic shaft light passing the closed door seam during descent!
    if (this.shaftLightStrip && this.shaftLightMat) {
      if (this.descentRumble > 0.1 && this.doorOpen < 0.08) {
        this.descentLightStripY += dt * 4.8;
        if (this.descentLightStripY > 2.4) this.descentLightStripY = -0.3;
        this.shaftLightStrip.position.y = this.descentLightStripY;
        this.shaftLightMat.opacity = 0.42;
      } else {
        this.shaftLightMat.opacity = 0;
      }
    }

    // Door-bang near-miss horror claws animation
    if (this.doorBangTimer > 0 && this.clawGroup) {
      this.doorBangTimer -= dt;
      this.clawGroup.position.z = Math.sin(this.elapsed * 42) * 0.025;
      this.clawGroup.position.y = Math.sin(this.elapsed * 30) * 0.02;
      if (this.doorBangTimer <= 0) {
        this.clawGroup.visible = false;
      }
    }

    // Subtle breathing on 3D cabin passengers, swaying ceiling wires, and spinning cabin fan!
    this.cabinPassengerGroup.children.forEach((fig, idx) => {
      fig.position.y = Math.sin(this.elapsed * 2.1 + idx * 1.3) * 0.012;
    });
    if (this.visitorRimLight) {
      this.visitorRimLight.intensity = this.powerOut || this.thermalOn ? 0.15 : 1.25 * Math.max(0.75, this.darknessLevel);
    }
    if (this.ceilingFan && !this.powerOut) {
      this.ceilingFan.rotation.y += dt * 1.85;
    }
    if (this.hangingWires) {
      this.hangingWires.rotation.z = Math.sin(this.elapsed * 1.4) * 0.09;
    }
    if (this.panelButtonMeshes) {
      this.panelButtonMeshes.forEach((b) => {
        if (b.userData.pressTimer > 0) {
          b.userData.pressTimer = Math.max(0, b.userData.pressTimer - dt);
          b.position.z = b.userData.baseZ - 0.015;
        } else {
          b.position.z = b.userData.baseZ;
        }
      });
    }
    if (this.doorLedMat) {
      if (this.empFlashTimer > 0) this.doorLedMat.color.setHex(0x2ad4ff);
      else if (this.powerOut || this.emergencyRed) {
        this.doorLedMat.color.setHex(Math.sin(this.elapsed * 14) > 0 ? 0xff2233 : 0x44080c);
      } else {
        this.doorLedMat.color.setHex(this.doorLedColor);
      }
    }

    // Lighting logic: FLIR Thermal vs Sunrise Finale vs Power Out vs Safe Floor vs Map-Themed Normal
    const t = this.elapsed;
    if (this.thermalOn) {
      this.cabinLight.color.setHex(0x2848ff);
      this.cabinLight.intensity = 1.65;
      this.cabinLightPanelMat.emissiveIntensity = 0.4;
      this.ambientLight.color.setHex(0x182a78);
      this.ambientLight.intensity = 0.95;
      this.emergencyLight.intensity = 0;
      this.hallLights.forEach((h, idx) => {
        h.light.color.setHex(0x2244cc);
        h.light.intensity = h.baseIntensity * 1.15;
        this.hallFixtureMats[idx].emissive.setHex(0x3a6aff);
        this.hallFixtureMats[idx].emissiveIntensity = 1.2;
      });
    } else if (this.sunriseGlow) {
      // Warm golden morning sunlight flooding Floor 1 lobby!
      this.cabinLight.color.setHex(0xffe9c2);
      this.cabinLight.intensity = 3.2;
      this.cabinLightPanelMat.emissiveIntensity = 1.4;
      this.ambientLight.color.setHex(0x383226);
      this.ambientLight.intensity = 1.25;
      this.emergencyLight.intensity = 0;
      this.hallLights.forEach((h, idx) => {
        h.light.color.setHex(0xffd280);
        h.light.intensity = h.baseIntensity * 2.4;
        this.hallFixtureMats[idx].emissive.setHex(0xffe4a8);
        this.hallFixtureMats[idx].emissiveIntensity = 2.2;
      });
    } else if (this.powerOut) {
      this.cabinLight.intensity = 0.08;
      this.cabinLightPanelMat.emissiveIntensity = 0.04;
      this.ambientLight.color.setHex(0x1a222b);
      this.ambientLight.intensity = 0.14;
      this.emergencyLight.intensity = 1.6 + Math.sin(t * 7.5) * 0.6;
      this.hallLights.forEach((h, idx) => {
        h.light.intensity = 0.04;
        this.hallFixtureMats[idx].emissiveIntensity = 0.02;
      });
    } else if (this.safeFloorGlow) {
      // Warm reassuring amber/blue rescue light on Safe Transfer Floors
      this.cabinLight.color.setHex(0xfff1dc);
      this.cabinLight.intensity = 2.6;
      this.cabinLightPanelMat.emissiveIntensity = 1.3;
      this.ambientLight.color.setHex(0x2d3238);
      this.ambientLight.intensity = 0.85;
      this.emergencyLight.intensity = 0;
      this.hallLights.forEach((h, idx) => {
        h.light.color.setHex(0xffe7c2);
        h.light.intensity = h.baseIntensity * 1.25;
        this.hallFixtureMats[idx].emissive.setHex(0xffdfa8);
        this.hallFixtureMats[idx].emissiveIntensity = 1.8;
      });
    } else {
      this.cabinLight.color.setHex(theme.cabinColor);
      const cabinFlicker = Math.sin(t * 37) > 0.96 ? 0.45 : 1.0;
      this.cabinLight.intensity = 1.85 * cabinFlicker * Math.max(0.75, this.darknessLevel);
      this.cabinLightPanelMat.emissiveIntensity = 0.95 * cabinFlicker;
      this.ambientLight.color.setHex(theme.fogColor === 0x020304 ? 0x1a222b : theme.hallColor);
      this.ambientLight.intensity = (this.mapId === 'tower' ? 0.24 : 0.34) * this.darknessLevel;
      this.emergencyLight.intensity = this.emergencyRed ? 1.7 + Math.sin(t * 10) * 1.0 : 0;

      this.hallLights.forEach((h, idx) => {
        h.light.color.setHex(theme.hallColor);
        this.hallFixtureMats[idx].emissive.setHex(theme.fixtureColor);
        let mult = this.darknessLevel;
        const n = Math.sin(t * 11 + h.flickerPhase) * Math.sin(t * 29 + h.flickerPhase * 1.7);
        if (this.strobeIntensity > 0) {
          mult = Math.sin(t * (30 + idx * 9)) > 0.2 ? 1.5 : 0.04;
        } else if (n > 0.84) {
          mult *= 0.22;
        }
        h.light.intensity = h.baseIntensity * mult;
        this.hallFixtureMats[idx].emissiveIntensity = 1.35 * mult;
      });
    }

    // Jumpscare red strobe light
    if (this.jumpscareCamT > 0) {
      this.jumpscareLight.intensity = 5.5 + Math.sin(t * 48) * 3.5;
    } else {
      this.jumpscareLight.intensity = 0;
    }

    // Camera parallax + Mirror Focus + CCTV Focus + Close-Up Inspect Zoom + Breathing + Shake
    this.mirrorFocus += (this.targetMirrorFocus - this.mirrorFocus) * Math.min(1, dt * 10);
    this.cctvFocus += (this.targetCctvFocus - this.cctvFocus) * Math.min(1, dt * 10);
    this.inspectZoom += (this.targetInspectZoom - this.inspectZoom) * Math.min(1, dt * 10);
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 0.32);

    const breatheY = Math.sin(t * 1.9) * 0.008;
    const totalShake = this.shakeIntensity + this.descentRumble * 0.015;
    const sx = (Math.random() - 0.5) * totalShake;
    const sy = (Math.random() - 0.5) * totalShake;

    if (this.jumpscareCamT > 0 && this.jumpscareTargetPos) {
      this.camera.position.set(
        this.baseCamPos.x + sx * 1.4,
        this.baseCamPos.y + sy * 1.4,
        this.baseCamPos.z - 0.25
      );
      this.camera.lookAt(
        this.jumpscareTargetPos.x + sx * 0.4,
        this.jumpscareTargetPos.y + sy * 0.4,
        this.jumpscareTargetPos.z
      );
      this.camera.fov = 52;
      this.camera.updateProjectionMatrix();
    } else {
      // Smooth 3D First-Person Parallax + Inspect Zoom + Mirror Glance + Rear CCTV Focus
      let targetPosX = this.baseCamPos.x + this.mouseX * (0.07 * (1 - this.inspectZoom * 0.5));
      let targetPosY = this.baseCamPos.y + breatheY - this.mouseY * 0.032;
      let targetPosZ = THREE.MathUtils.lerp(this.baseCamPos.z, 0.28, this.inspectZoom);

      targetPosX = THREE.MathUtils.lerp(targetPosX, 0.24, this.mirrorFocus);
      targetPosY = THREE.MathUtils.lerp(targetPosY, 1.62, this.mirrorFocus);
      targetPosZ = THREE.MathUtils.lerp(targetPosZ, 0.48, this.mirrorFocus);

      targetPosX = THREE.MathUtils.lerp(targetPosX, -0.32, this.cctvFocus);
      targetPosY = THREE.MathUtils.lerp(targetPosY, 1.72, this.cctvFocus);
      targetPosZ = THREE.MathUtils.lerp(targetPosZ, 0.36, this.cctvFocus);

      this.camera.position.set(targetPosX + sx, targetPosY + sy, targetPosZ);

      let lookX = this.mouseX * (0.62 * (1 - this.inspectZoom * 0.65));
      let lookY = THREE.MathUtils.lerp(1.48 - this.mouseY * 0.52, 1.54 - this.mouseY * 0.25, this.inspectZoom);
      let lookZ = -5.0;

      lookX = THREE.MathUtils.lerp(lookX, 0.62, this.mirrorFocus);
      lookY = THREE.MathUtils.lerp(lookY, 1.62, this.mirrorFocus);
      lookZ = THREE.MathUtils.lerp(lookZ, -0.58, this.mirrorFocus);

      lookX = THREE.MathUtils.lerp(lookX, -0.74, this.cctvFocus);
      lookY = THREE.MathUtils.lerp(lookY, 1.76, this.cctvFocus);
      lookZ = THREE.MathUtils.lerp(lookZ, -0.58, this.cctvFocus);
      this.camera.lookAt(lookX, lookY, lookZ);

      // Adapt base FOV slightly on narrower viewports so the doorway, CCTV & 3D mirror never crop
      const baseFov = this.camera.aspect < 1.35 ? 65 : 58;
      let desiredFov = THREE.MathUtils.lerp(baseFov, 35, this.inspectZoom);
      desiredFov = THREE.MathUtils.lerp(desiredFov, 42, this.mirrorFocus);
      desiredFov = THREE.MathUtils.lerp(desiredFov, 36, this.cctvFocus);
      if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
        this.camera.fov = desiredFov;
        this.camera.updateProjectionMatrix();
      }
    }

    // Mirror LED color feedback
    if (this.powerOut) {
      this.mirrorLedMat.color.setHex(0xff3322);
    } else if (this.mirrorFocus > 0.5) {
      this.mirrorLedMat.color.setHex(0x55eeff);
    } else {
      this.mirrorLedMat.color.setHex(0x39e58c);
    }
  }

  render() {
    // 1) Render live hallway into 3D Mirror RenderTarget (Layer 0 + Layer 2!)
    this.renderer.setRenderTarget(this.mirrorTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, this.mirrorCamera);

    // 2) Render live REAR-HALLWAY Night-Vision into 3D CCTV Monitor RenderTarget!
    if (this.cctvNightLight) this.cctvNightLight.intensity = 4.2;
    this.renderer.setRenderTarget(this.cctvTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, this.cctvCamera);
    if (this.cctvNightLight) this.cctvNightLight.intensity = 0;

    // 3) Render Main First-Person View (Layer 0 + Layer 1!)
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }
}

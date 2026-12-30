// ==================== TRUE 3D WEBGL ENGINE (THREE.JS) + 3D-TO-2D PROJECTED TACTICAL OVERLAY ====================

class ArenaRenderer3D {
  constructor(canvas3d, overlayCanvas2d) {
    this.canvas3d = canvas3d;
    this.overlayCanvas = overlayCanvas2d;
    this.overlayCtx = overlayCanvas2d ? overlayCanvas2d.getContext('2d') : null;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.available = false;
    this.currentTheme = null;
    this.cameraZoomOffset = 0; // Mouse wheel smooth 3D zoom (-5 .. +8)
    this.fovKick = 0; // Dynamic cinematic FOV punch on Parry / Ult / Forte / Finisher
    this.tpsYaw = 0; // Third-Person horizontal orbit angle (0 = behind player at -X looking toward +X!)
    this.tpsPitch = 0.20; // Heroic eye-level Third-Person elevation angle (radians)
    this.tpsManualTimer = 0; // Pauses auto-camera orbit briefly after player manually rotates camera
    this.lobbyPreviewEnt = null;
    this.camPos = null;
    this.camLook = null;
    this.camYawSway = 0;
    this.entityRigs = new Map();
    this.texCache = new Map();
    this.envAnimObjs = [];
    this.dynamicGroup = null;
    this.envGroup = null;
    this.fxGroup = null;

    if (typeof window === 'undefined' || !window.THREE || !canvas3d) {
      return;
    }

    try {
      const THREE = window.THREE;
      this.THREE = THREE;
      this.renderer = new THREE.WebGLRenderer({
        canvas: canvas3d,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      this.renderer.setSize(this.width, this.height, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.22;
      if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(46, Math.max(1, this.width) / Math.max(1, this.height), 0.5, 280);
      this.camPos = new THREE.Vector3(0, 10, 22);
      this.camLook = new THREE.Vector3(0, 2.2, 0);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);

      this.initSharedGeometries();
      this.initLighting();
      this.initSceneGroups();
      this.initParticleSystems();
      this.initVFXPools();
      this.buildEnvironment('konoha');

      this.available = true;
      window.addEventListener('resize', () => this.resize());
    } catch (err) {
      this.available = false;
      if (window.Telemetry) {
        window.Telemetry.recordError(`WebGL 3D Init Fallback: ${err.message || err}`, 'renderer3d.js', 'init');
      }
    }
  }

  isUltraQuality(game) {
    return !(game && game.settings && game.settings.graphicsQuality === 'balanced');
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    if (this.overlayCanvas) {
      this.overlayCanvas.width = this.width;
      this.overlayCanvas.height = this.height;
    }
    if (this.available && this.renderer && this.camera) {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      this.renderer.setSize(this.width, this.height, false);
      this.camera.aspect = Math.max(1, this.width) / Math.max(1, this.height);
      this.camera.updateProjectionMatrix();
    }
  }

  adjustZoom(delta) {
    this.cameraZoomOffset = Math.max(-5.5, Math.min(9.5, this.cameraZoomOffset + delta));
  }

  orbitCamera(dYaw = 0, dPitch = 0) {
    this.tpsYaw += dYaw;
    this.tpsPitch = Math.max(0.08, Math.min(0.82, this.tpsPitch + dPitch));
    this.tpsManualTimer = 2.4;
  }

  resetTpsCamera(yaw = 0) {
    this.tpsYaw = yaw;
    this.tpsPitch = 0.20;
    this.tpsManualTimer = 0;
    this.tpsSnapNext = true;
  }

  // ==================== PROCEDURAL STUDIO TEXTURES (TOON RAMP, SOFT GLOW SPRITES & FEATHERED SLASH RIBBONS) ====================
  getToonGradientMap() {
    if (this._toonGrad) return this._toonGrad;
    const T = this.THREE;
    // Crisp 4-step anime cel-shading ramp (deep shadow -> mid shadow -> lit tone -> crisp highlight)
    const data = new Uint8Array([
      78, 78, 92, 255,
      148, 148, 162, 255,
      222, 224, 232, 255,
      255, 255, 255, 255
    ]);
    const tex = new T.DataTexture(data, 4, 1, T.RGBAFormat);
    tex.minFilter = T.NearestFilter;
    tex.magFilter = T.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    this._toonGrad = tex;
    return tex;
  }

  getInkOutlineMaterial() {
    if (this._inkOutlineMat) return this._inkOutlineMat;
    const T = this.THREE;
    this._inkOutlineMat = new T.MeshBasicMaterial({
      color: 0x050814,
      side: T.BackSide
    });
    return this._inkOutlineMat;
  }

  getSoftGlowTexture() {
    if (this._softGlowTex) return this._softGlowTex;
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 64;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.24, 'rgba(255, 255, 255, 0.88)');
    g.addColorStop(0.55, 'rgba(255, 255, 255, 0.28)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    const tex = new this.THREE.CanvasTexture(cv);
    this._softGlowTex = tex;
    return tex;
  }

  getPetalSparkTexture() {
    if (this._petalTex) return this._petalTex;
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 64;
    const c = cv.getContext('2d');
    c.translate(32, 32);
    c.rotate(-0.45);
    const g = c.createRadialGradient(0, 0, 1, 0, 0, 26);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.82)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2);
    c.fill();
    const tex = new this.THREE.CanvasTexture(cv);
    this._petalTex = tex;
    return tex;
  }

  getSlashRibbonTexture() {
    if (this._slashRibbonTex) return this._slashRibbonTex;
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 256, 256);
    c.translate(128, 128);
    // Razor-sharp glowing crescent ribbon with white-hot leading edge & feathered wispy tail!
    for (let layer = 0; layer < 3; layer++) {
      const outerR = 118 - layer * 5;
      const innerR = layer === 0 ? 64 : (layer === 1 ? 82 : 98);
      const grad = c.createRadialGradient(0, 0, innerR, 0, 0, outerR);
      if (layer === 0) {
        grad.addColorStop(0.0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.45, 'rgba(255,255,255,0.22)');
        grad.addColorStop(0.84, 'rgba(255,255,255,0.78)');
        grad.addColorStop(1.0, 'rgba(255,255,255,0)');
      } else if (layer === 1) {
        grad.addColorStop(0.0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.52)');
        grad.addColorStop(0.92, 'rgba(255,255,255,0.95)');
        grad.addColorStop(1.0, 'rgba(255,255,255,0)');
      } else {
        grad.addColorStop(0.0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.75, 'rgba(255,255,255,1.0)');
        grad.addColorStop(1.0, 'rgba(255,255,255,0)');
      }
      c.fillStyle = grad;
      c.beginPath();
      c.arc(0, 0, outerR, -1.18, 1.18, false);
      c.arc(14, 0, innerR, 1.05, -1.05, true);
      c.closePath();
      c.fill();
    }
    const tex = new this.THREE.CanvasTexture(cv);
    this._slashRibbonTex = tex;
    return tex;
  }

  triggerFovKick(delta = -5.0) {
    this.fovKick = Math.max(-9, Math.min(8, delta));
  }

  // Map 2.5D simulation coords (x: 0..1750, y: groundMinY..groundMaxY, z: altitude) -> True 3D World (wx, wy, wz)
  toWorld(x, y, z, game) {
    const midX = (game ? game.arenaWidth : 1750) * 0.5;
    const minY = game ? game.groundMinY : 380;
    const maxY = game ? game.groundMaxY : 630;
    const midY = (minY + maxY) * 0.5;
    return {
      x: (x - midX) * 0.055,
      y: Math.max(0, z || 0) * 0.055,
      z: (y - midY) * 0.095
    };
  }

  projectToScreen(wx, wy, wz) {
    const v = this._projVec || (this._projVec = new this.THREE.Vector3());
    v.set(wx, wy, wz).project(this.camera);
    const sx = (v.x * 0.5 + 0.5) * this.width;
    const sy = (-v.y * 0.5 + 0.5) * this.height;
    return { x: sx, y: sy, visible: v.z >= -1 && v.z <= 1 };
  }

  initSharedGeometries() {
    const T = this.THREE;
    this.geo = {
      box: new T.BoxGeometry(1, 1, 1),
      sphere: new T.SphereGeometry(1, 20, 16),
      headSphere: new T.SphereGeometry(1, 24, 18),
      sphereLow: new T.SphereGeometry(1, 12, 10),
      cone: new T.ConeGeometry(1, 1, 8),
      cyl: new T.CylinderGeometry(1, 1, 1, 14),
      taperTorso: new T.CylinderGeometry(0.58, 0.36, 1.12, 12),
      pelvis: new T.CylinderGeometry(0.38, 0.44, 0.36, 10),
      limbTaper: new T.CylinderGeometry(0.18, 0.13, 1.0, 10),
      octa: new T.OctahedronGeometry(1, 0),
      ring: new T.RingGeometry(0.75, 1.0, 32),
      disc: new T.CircleGeometry(1, 32),
      slashArc: new T.RingGeometry(0.58, 1.0, 24, 1, -1.2, 2.4),
      slashPlane: new T.PlaneGeometry(2.6, 2.6),
      torus: new T.TorusGeometry(1, 0.09, 10, 28),
      torusThin: new T.TorusGeometry(1, 0.042, 8, 26),
      skyDome: new T.SphereGeometry(155, 28, 18)
    };
    this.geo.ring.rotateX(-Math.PI / 2);
    this.geo.disc.rotateX(-Math.PI / 2);
  }

  initLighting() {
    const T = this.THREE;
    this.hemiLight = new T.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.64);
    this.scene.add(this.hemiLight);

    this.dirLight = new T.DirectionalLight(0xfef08a, 1.12);
    this.dirLight.position.set(22, 36, 20);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 4;
    this.dirLight.shadow.camera.far = 115;
    const d = 48;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = 26;
    this.dirLight.shadow.camera.bottom = -26;
    this.dirLight.shadow.bias = -0.0006;
    this.scene.add(this.dirLight);

    // Crisp Anime Back-Rim Directional Light so 3D silhouettes pop cleanly!
    this.rimLight = new T.DirectionalLight(0x38bdf8, 0.88);
    this.rimLight.position.set(-22, 18, -26);
    this.scene.add(this.rimLight);

    // Subtle Warm Front Fill so anime faces stay bright & expressive without washing out cel shading!
    this.frontFillLight = new T.DirectionalLight(0xe0f2fe, 0.24);
    this.frontFillLight.position.set(4, 10, 28);
    this.scene.add(this.frontFillLight);

    this.playerLight = new T.PointLight(0x38bdf8, 2.3, 20, 1.5);
    this.playerLight.position.set(0, 3.2, 0);
    this.scene.add(this.playerLight);

    this.actionLight = new T.PointLight(0xf43f5e, 0, 26, 1.45);
    this.actionLight.position.set(0, 4.2, 0);
    this.scene.add(this.actionLight);

    // Real-Time 3D Dynamic Combat Flash Light (casts colored bursts on Parry, Reactions, Echo Procs & Ults!)
    this.impactLight = new T.PointLight(0xfde047, 0, 30, 1.35);
    this.impactLight.position.set(0, 3.8, 0);
    this.scene.add(this.impactLight);
  }

  triggerImpactLight(x, y, z = 28, color = '#fde047', intensity = 5.2, game = null) {
    if (!this.available || !this.impactLight) return;
    const w = this.toWorld(x, y, z, game || window.Game);
    this.impactLight.position.set(w.x, Math.max(2.2, w.y + 2.4), w.z);
    this.impactLight.color.set(color || '#fde047');
    this.impactLight.intensity = Math.max(this.impactLight.intensity, intensity);
  }

  // ==================== PROCEDURAL ANIME FACE, ARMOR FABRIC, SKY DOME & FLOOR PBR TEXTURES ====================
  getAnimeFaceTexture(key, opts = {}) {
    if (this.texCache.has(key)) return this.texCache.get(key);
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const c = cv.getContext('2d');

    const skin = opts.skin || '#fde6c4';
    const skinShade = opts.skinShade || '#ebb98b';
    const eyeCol = opts.eyeColor || '#38bdf8';
    const browCol = opts.browColor || '#1e293b';
    const maskStyle = opts.maskStyle || 'none'; // 'none' | 'bandage' | 'visor' | 'anbu' | 'demon' | 'rinnegan' | 'serpent'
    const markStyle = opts.markStyle || 'none'; // 'kaito' | 'ren' | 'yami' | 'raika' | 'akane'

    // Base smooth anime skin with subtle chin/cheek warm shading
    const bg = c.createLinearGradient(0, 40, 0, 225);
    bg.addColorStop(0, skin);
    bg.addColorStop(0.72, skin);
    bg.addColorStop(1, skinShade);
    c.fillStyle = bg;
    c.fillRect(0, 0, 256, 256);

    // Soft anime cheek blush (centered at u=0.5 => x=128 facing +X!)
    if (maskStyle === 'none' || maskStyle === 'rinnegan') {
      for (const cx of [108, 148]) {
        const bl = c.createRadialGradient(cx, 145, 1, cx, 145, 11);
        bl.addColorStop(0, 'rgba(244, 114, 182, 0.24)');
        bl.addColorStop(1, 'rgba(244, 114, 182, 0)');
        c.fillStyle = bl;
        c.beginPath(); c.arc(cx, 145, 11, 0, Math.PI * 2); c.fill();
      }
    }

    if (maskStyle === 'visor') {
      // Crimson Valkyrie Mecha Helmet Faceplate + Glowing Crimson HUD Visor
      c.fillStyle = '#18181b';
      c.fillRect(0, 0, 256, 256);
      const vGrad = c.createLinearGradient(96, 120, 160, 138);
      vGrad.addColorStop(0, '#dc2626');
      vGrad.addColorStop(0.5, '#fde047');
      vGrad.addColorStop(1, '#dc2626');
      c.fillStyle = vGrad;
      c.beginPath();
      c.moveTo(96, 124); c.lineTo(128, 134); c.lineTo(160, 124);
      c.lineTo(155, 136); c.lineTo(128, 144); c.lineTo(101, 136);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ef4444';
      c.lineWidth = 2;
      c.strokeRect(102, 152, 52, 18);
    } else if (maskStyle === 'anbu') {
      // Porcelain Cyber-Shinobi Mask with glowing violet eye slits
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.ellipse(128, 134, 34, 42, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#a855f7';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(106, 116); c.lineTo(120, 148);
      c.moveTo(150, 116); c.lineTo(136, 148);
      c.stroke();
      c.fillStyle = '#0f172a';
      c.fillRect(104, 124, 18, 9);
      c.fillRect(134, 124, 18, 9);
      c.fillStyle = '#e879f9';
      c.fillRect(109, 127, 9, 4);
      c.fillRect(138, 127, 9, 4);
    } else {
      // High-Detail Anime Eyes (Centered at x=113 & x=143, y=130)
      for (const side of [-1, 1]) {
        const ex = 128 + side * 15;
        const ey = 130;
        // Sclera
        c.fillStyle = maskStyle === 'demon' ? '#18181b' : '#ffffff';
        c.beginPath();
        c.ellipse(ex, ey, 8.2, 6.2, side * -0.08, 0, Math.PI * 2);
        c.fill();

        if (maskStyle === 'rinnegan') {
          c.fillStyle = '#c084fc';
          c.beginPath(); c.arc(ex, ey, 5.8, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#3b0764';
          c.lineWidth = 1.2;
          for (const rr of [2, 3.8, 5.5]) {
            c.beginPath(); c.arc(ex, ey, rr, 0, Math.PI * 2); c.stroke();
          }
        } else {
          // Glowing multi-tone iris
          const ig = c.createRadialGradient(ex, ey + 1, 1, ex, ey, 5.6);
          ig.addColorStop(0, '#ffffff');
          ig.addColorStop(0.28, eyeCol);
          ig.addColorStop(1, '#090b12');
          c.fillStyle = ig;
          c.beginPath(); c.arc(ex, ey, 5.4, 0, Math.PI * 2); c.fill();
          // Pupil (slit for serpent, round for anime hero)
          c.fillStyle = '#090b12';
          if (maskStyle === 'serpent') {
            c.fillRect(ex - 1, ey - 4.5, 2, 9);
          } else {
            c.beginPath(); c.arc(ex, ey, 2.2, 0, Math.PI * 2); c.fill();
          }
          // Specular anime white catchlight
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(ex - 1.8, ey - 1.9, 1.7, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(ex + 1.8, ey + 1.8, 0.9, 0, Math.PI * 2); c.fill();
        }

        // Crisp upper anime eyelash
        c.strokeStyle = '#090b12';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(ex, ey + 1, 8.4, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();

        // Expressive angled eyebrow
        c.strokeStyle = browCol;
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(ex - side * 8, ey - 10);
        c.lineTo(ex + side * 7, ey - 8.5);
        c.stroke();
      }

      // Subtle anime nose & confident smirk
      c.fillStyle = 'rgba(120, 53, 15, 0.35)';
      c.beginPath(); c.moveTo(128, 138); c.lineTo(126.5, 143); c.lineTo(129.5, 143); c.closePath(); c.fill();
      c.strokeStyle = '#7c2d12';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(122, 152);
      c.quadraticCurveTo(128, 155, 134, 151.5);
      c.stroke();

      // Character-Specific Face Markings
      if (markStyle === 'kaito') {
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 1.5;
        for (const side of [-1, 1]) {
          for (const dy of [-2, 2]) {
            c.beginPath();
            c.moveTo(128 + side * 20, 142 + dy);
            c.lineTo(128 + side * 27, 141 + dy);
            c.stroke();
          }
        }
      } else if (markStyle === 'ren') {
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(113, 137); c.lineTo(111, 147); c.moveTo(143, 137); c.lineTo(145, 147); c.stroke();
      } else if (markStyle === 'yami') {
        c.fillStyle = '#e879f9';
        c.beginPath(); c.moveTo(128, 114); c.lineTo(131, 118); c.lineTo(128, 122); c.lineTo(125, 118); c.closePath(); c.fill();
      } else if (markStyle === 'raika') {
        c.fillStyle = '#fde047';
        c.beginPath(); c.moveTo(128, 110); c.lineTo(132, 116); c.lineTo(128, 121); c.lineTo(124, 116); c.closePath(); c.fill();
      } else if (markStyle === 'akane') {
        c.strokeStyle = '#dc2626';
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(138, 119); c.lineTo(148, 144); c.stroke();
      }

      // Lower Face Bandage Wrap (Kirigami / Mist Shinobi)
      if (maskStyle === 'bandage') {
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 141, 256, 115);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 2;
        for (let y = 148; y < 220; y += 11) {
          c.beginPath(); c.moveTo(75, y); c.lineTo(181, y + 6); c.stroke();
        }
      }
    }

    const tex = new this.THREE.CanvasTexture(cv);
    if (this.THREE.sRGBEncoding) tex.encoding = this.THREE.sRGBEncoding;
    this.texCache.set(key, tex);
    return tex;
  }

  getOutfitTexture(key, baseCol, trimCol, accentCol, style = 'shinobi') {
    if (this.texCache.has(key)) return this.texCache.get(key);
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const c = cv.getContext('2d');

    // Woven armor/fabric gradient
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, baseCol);
    g.addColorStop(0.55, baseCol);
    g.addColorStop(1, '#090b12');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);

    // Subtle fabric weave micro-grid
    c.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    c.lineWidth = 1;
    for (let i = 0; i < 256; i += 12) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke();
      c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke();
    }

    // Layered armor plates / Haori kimono V-lapel across front
    c.strokeStyle = trimCol;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(92, 0); c.lineTo(128, 128); c.lineTo(164, 0);
    c.stroke();

    // Glowing Elemental Resonance Trim Lines
    c.strokeStyle = accentCol;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(86, 0); c.lineTo(128, 138); c.lineTo(170, 0);
    c.stroke();

    if (style === 'samurai' || style === 'boss') {
      // Horizontal segmented Yoroi armor lamellae
      c.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      c.lineWidth = 3;
      for (let y = 52; y < 235; y += 34) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke();
      }
    }

    // Ornamental waist sash border
    c.fillStyle = trimCol;
    c.fillRect(0, 198, 256, 22);
    c.fillStyle = accentCol;
    c.fillRect(0, 206, 256, 6);

    const tex = new this.THREE.CanvasTexture(cv);
    tex.wrapS = this.THREE.RepeatWrapping;
    tex.wrapT = this.THREE.ClampToEdgeWrapping;
    if (this.THREE.sRGBEncoding) tex.encoding = this.THREE.sRGBEncoding;
    this.texCache.set(key, tex);
    return tex;
  }

  createSkyDomeTexture(theme) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const c = cv.getContext('2d');
    const palettes = {
      konoha: ['#07091e', '#17194a', '#31256b', '#5b2b6e'],
      forest: ['#030d12', '#09242b', '#114445', '#1d5d50'],
      valley: ['#100409', '#2b0914', '#5c1421', '#991b1b'],
      astral: ['#050214', '#16093b', '#3b1578', '#6b21a8'],
      eclipse: ['#090308', '#240812', '#521515', '#92400e'],
      crimson_citadel: ['#0b0206', '#29060e', '#5e0f1c', '#991b1b']
    };
    const [top, mid1, mid2, horiz] = palettes[theme] || palettes.konoha;
    const grad = c.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(0.38, mid1);
    grad.addColorStop(0.66, mid2);
    grad.addColorStop(0.84, horiz);
    grad.addColorStop(1, top);
    c.fillStyle = grad;
    c.fillRect(0, 0, 512, 256);

    // Luminous anime nebula / aurora ribbons across upper sky
    c.globalCompositeOperation = 'lighter';
    const nebCols = {
      konoha: ['rgba(56,189,248,0.16)', 'rgba(244,114,182,0.14)'],
      forest: ['rgba(52,211,153,0.18)', 'rgba(34,211,238,0.14)'],
      valley: ['rgba(249,115,22,0.18)', 'rgba(239,68,68,0.16)'],
      astral: ['rgba(192,132,252,0.22)', 'rgba(56,189,248,0.16)'],
      eclipse: ['rgba(251,191,36,0.20)', 'rgba(239,68,68,0.16)'],
      crimson_citadel: ['rgba(244,63,94,0.22)', 'rgba(251,191,36,0.12)']
    };
    const [n1, n2] = nebCols[theme] || nebCols.konoha;
    for (let i = 0; i < 6; i++) {
      const cx = (i * 92 + 40) % 512;
      const cy = 78 + Math.sin(i * 1.6) * 28;
      const rg = c.createRadialGradient(cx, cy, 8, cx, cy, 88);
      rg.addColorStop(0, i % 2 === 0 ? n1 : n2);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg;
      c.beginPath(); c.ellipse(cx, cy, 98, 34, 0.15, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';

    const tex = new this.THREE.CanvasTexture(cv);
    if (this.THREE.sRGBEncoding) tex.encoding = this.THREE.sRGBEncoding;
    return tex;
  }

  initSceneGroups() {
    const T = this.THREE;
    this.envGroup = new T.Group();
    this.worldObjGroup = new T.Group();
    this.entityGroup = new T.Group();
    this.fxGroup = new T.Group();
    this.scene.add(this.envGroup);
    this.scene.add(this.worldObjGroup);
    this.scene.add(this.entityGroup);
    this.scene.add(this.fxGroup);
  }

  initParticleSystems() {
    const T = this.THREE;
    // 1. Combat Spark & Smoke 3D GPU Point Cloud (220 max, 1 draw call!)
    this.maxCombatPts = 220;
    const pGeo = new T.BufferGeometry();
    this.combatPos = new Float32Array(this.maxCombatPts * 3);
    this.combatCol = new Float32Array(this.maxCombatPts * 3);
    pGeo.setAttribute('position', new T.BufferAttribute(this.combatPos, 3));
    pGeo.setAttribute('color', new T.BufferAttribute(this.combatCol, 3));
    const pMat = new T.PointsMaterial({
      size: 1.25,
      map: this.getSoftGlowTexture(),
      alphaTest: 0.02,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    this.combatPoints = new T.Points(pGeo, pMat);
    this.combatPoints.frustumCulled = false;
    this.fxGroup.add(this.combatPoints);

    // 2. 3D Ambient Weather (Soft Stylized Petals / Embers / Stardust Sprites — ZERO square pixels!)
    this.weatherCount = 150;
    const wGeo = new T.BufferGeometry();
    this.weatherPos = new Float32Array(this.weatherCount * 3);
    this.weatherVel = [];
    for (let i = 0; i < this.weatherCount; i++) {
      this.weatherPos[i * 3] = (Math.random() - 0.5) * 110;
      this.weatherPos[i * 3 + 1] = 0.5 + Math.random() * 24;
      this.weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 38;
      this.weatherVel.push({
        vx: -0.04 - Math.random() * 0.08,
        vy: -0.02 - Math.random() * 0.04,
        vz: (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2
      });
    }
    wGeo.setAttribute('position', new T.BufferAttribute(this.weatherPos, 3));
    this.weatherMat = new T.PointsMaterial({
      color: 0xfda4af,
      map: this.getPetalSparkTexture(),
      alphaTest: 0.02,
      size: 0.78,
      transparent: true,
      opacity: 0.85,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    this.weatherPoints = new T.Points(wGeo, this.weatherMat);
    this.weatherPoints.frustumCulled = false;
    this.scene.add(this.weatherPoints);
  }

  initVFXPools() {
    const T = this.THREE;
    const slashTex = this.getSlashRibbonTexture();
    // Pooled 3D Feathered Crescent Slash Ribbons (White-Hot Anime Blade Arcs!)
    this.slashPool = [];
    for (let i = 0; i < 24; i++) {
      const m = new T.Mesh(
        this.geo.slashPlane,
        new T.MeshBasicMaterial({
          color: 0x38bdf8,
          map: slashTex,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.95,
          blending: T.AdditiveBlending,
          depthWrite: false
        })
      );
      m.visible = false;
      this.fxGroup.add(m);
      this.slashPool.push(m);
    }

    // Pooled 3D Shockwave Rings
    this.shockPool = [];
    for (let i = 0; i < 20; i++) {
      const m = new T.Mesh(
        this.geo.ring,
        new T.MeshBasicMaterial({
          color: 0x38bdf8,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.9,
          blending: T.AdditiveBlending,
          depthWrite: false
        })
      );
      m.visible = false;
      this.fxGroup.add(m);
      this.shockPool.push(m);
    }

    // Pooled 3D Ground Zones (Danger Telegraph, Kamui, Sanctuary, Lava)
    this.zonePool = [];
    for (let i = 0; i < 16; i++) {
      const grp = new T.Group();
      const outer = new T.Mesh(
        this.geo.ring,
        new T.MeshBasicMaterial({ color: 0xef4444, side: T.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
      );
      const inner = new T.Mesh(
        this.geo.disc,
        new T.MeshBasicMaterial({ color: 0xef4444, side: T.DoubleSide, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false })
      );
      inner.position.y = 0.02;
      grp.add(outer);
      grp.add(inner);
      grp.userData = { outer, inner };
      grp.visible = false;
      this.fxGroup.add(grp);
      this.zonePool.push(grp);
    }

    // Pooled 3D Projectiles (Orbs / Fireballs / Slash Waves)
    this.projPool = [];
    for (let i = 0; i < 40; i++) {
      const grp = new T.Group();
      const core = new T.Mesh(
        this.geo.sphereLow,
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95, blending: T.AdditiveBlending })
      );
      const halo = new T.Mesh(
        this.geo.torusThin,
        new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, blending: T.AdditiveBlending })
      );
      const tail = new T.Mesh(
        this.geo.cone,
        new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.65, blending: T.AdditiveBlending, depthWrite: false })
      );
      tail.rotation.z = Math.PI / 2;
      grp.add(core);
      grp.add(halo);
      grp.add(tail);
      grp.userData = { core, halo, tail };
      grp.visible = false;
      this.fxGroup.add(grp);
      this.projPool.push(grp);
    }

    // Pooled 3D Loot Orbs
    this.orbPool = [];
    for (let i = 0; i < 32; i++) {
      const m = new T.Mesh(
        this.geo.octa,
        new T.MeshBasicMaterial({ color: 0x34d399, blending: T.AdditiveBlending, transparent: true, opacity: 0.92 })
      );
      m.scale.set(0.32, 0.32, 0.32);
      m.visible = false;
      this.fxGroup.add(m);
      this.orbPool.push(m);
    }

    // Pooled 3D Lightning Lines
    this.boltPool = [];
    for (let i = 0; i < 20; i++) {
      const bGeo = new T.BufferGeometry();
      const pos = new Float32Array(12 * 3);
      bGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const line = new T.Line(
        bGeo,
        new T.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95, blending: T.AdditiveBlending })
      );
      line.visible = false;
      this.fxGroup.add(line);
      this.boltPool.push(line);
    }

    // Pooled 3D Substitution Logs (compact dark cedar log — never blocks TPS camera lens!)
    this.logPool = [];
    for (let i = 0; i < 8; i++) {
      const logMesh = new T.Mesh(
        this.geo.cyl,
        new T.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.88, metalness: 0.04 })
      );
      logMesh.scale.set(0.22, 0.76, 0.22);
      logMesh.rotation.z = Math.PI / 2;
      logMesh.castShadow = true;
      logMesh.visible = false;
      this.fxGroup.add(logMesh);
      this.logPool.push(logMesh);
    }

    // Pooled 3D Afterimages (Translucent Glowing 3D Shinobi Phantom Silhouettes!)
    this.afterimagePool = [];
    for (let i = 0; i < 20; i++) {
      const grp = new T.Group();
      grp.rotation.order = 'YXZ';
      const mat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false });
      const body = new T.Mesh(this.geo.taperTorso, mat);
      body.position.y = 1.6;
      const head = new T.Mesh(this.geo.sphereLow, mat);
      head.scale.setScalar(0.42);
      head.position.y = 2.65;
      const cape = new T.Mesh(this.geo.box, mat);
      cape.scale.set(0.08, 1.35, 0.72);
      cape.position.set(-0.52, 1.45, 0);
      cape.rotation.z = 0.42;
      const legF = new T.Mesh(this.geo.box, mat);
      legF.scale.set(0.22, 0.95, 0.22);
      legF.position.set(0.24, 0.56, 0.18);
      legF.rotation.z = 0.48;
      const legB = new T.Mesh(this.geo.box, mat);
      legB.scale.set(0.22, 0.95, 0.22);
      legB.position.set(-0.28, 0.54, -0.18);
      legB.rotation.z = -0.52;
      grp.add(body, head, cape, legF, legB);
      grp.userData = { mat };
      grp.visible = false;
      this.fxGroup.add(grp);
      this.afterimagePool.push(grp);
    }

    // 3D Ground Lock-On / Soft-Target Tactical Ring under Locked or Active Enemy!
    const tRingGrp = new T.Group();
    const tOuterMat = new T.MeshBasicMaterial({
      color: 0x22d3ee, side: T.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false
    });
    const tOuter = new T.Mesh(this.geo.ring, tOuterMat);
    tOuter.position.y = 0.08;
    const tInnerMat = new T.MeshBasicMaterial({
      color: 0xfef08a, side: T.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false
    });
    const tInner = new T.Mesh(this.geo.ring, tInnerMat);
    tInner.scale.setScalar(0.68);
    tInner.position.y = 0.09;
    const ticks = new T.Group();
    ticks.position.y = 0.11;
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2;
      const tick = new T.Mesh(this.geo.cone, tOuterMat);
      tick.scale.set(0.11, 0.26, 0.06);
      tick.position.set(Math.cos(ang) * 1.15, 0.03, Math.sin(ang) * 1.15);
      tick.rotation.set(0, -ang, Math.PI / 2);
      ticks.add(tick);
    }
    tRingGrp.add(tOuter, tInner, ticks);
    tRingGrp.userData = { outerMat: tOuterMat, innerMat: tInnerMat, outer: tOuter, inner: tInner, ticks };
    tRingGrp.visible = false;
    this.fxGroup.add(tRingGrp);
    this.targetGroundRing = tRingGrp;

    // Pooled 3D Ground Impact Scorch Craters (cooling battle marks on the temple flagstones!)
    this.scorchPool = [];
    for (let i = 0; i < 14; i++) {
      const sGrp = new T.Group();
      const charMat = new T.MeshBasicMaterial({
        color: 0x05070e, side: T.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false
      });
      const charDisc = new T.Mesh(this.geo.disc, charMat);
      charDisc.position.y = 0.035;
      const emberMat = new T.MeshBasicMaterial({
        color: 0xf97316, side: T.DoubleSide, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false
      });
      const emberRing = new T.Mesh(this.geo.ring, emberMat);
      emberRing.scale.setScalar(0.82);
      emberRing.position.y = 0.045;
      sGrp.add(charDisc, emberRing);
      sGrp.userData = { charMat, emberMat };
      sGrp.visible = false;
      this.fxGroup.add(sGrp);
      this.scorchPool.push(sGrp);
    }

    // Reusable 3D World Interactive Props (Glitch Shrine, Ops Crates, Exfil Pads, Advance Gate, Signal Zone)
    this.shrineMesh = this.createShrine3D();
    this.shrineMesh.visible = false;
    this.worldObjGroup.add(this.shrineMesh);

    this.cratePool = [];
    for (let i = 0; i < 8; i++) {
      const cm = this.createCrate3D();
      cm.visible = false;
      this.worldObjGroup.add(cm);
      this.cratePool.push(cm);
    }

    this.exfilPadMesh = this.createBeaconPad3D(0x34d399, 7.5);
    this.exfilPadMesh.visible = false;
    this.worldObjGroup.add(this.exfilPadMesh);

    this.paidExfilPadMesh = this.createBeaconPad3D(0x22d3ee, 6.2);
    this.paidExfilPadMesh.visible = false;
    this.worldObjGroup.add(this.paidExfilPadMesh);

    this.signalPadMesh = this.createBeaconPad3D(0x38bdf8, 6.8);
    this.signalPadMesh.visible = false;
    this.worldObjGroup.add(this.signalPadMesh);

    this.advanceGateMesh = this.createAdvanceGate3D();
    this.advanceGateMesh.visible = false;
    this.worldObjGroup.add(this.advanceGateMesh);

    // Pooled 3D Battlefield Weapon Pickups (Rotating Glowing Weapon Pedestal + Sky Beacon!)
    this.fieldWeaponPool = [];
    for (let i = 0; i < 6; i++) {
      const fwMesh = this.createFieldWeapon3D();
      fwMesh.visible = false;
      this.worldObjGroup.add(fwMesh);
      this.fieldWeaponPool.push(fwMesh);
    }
  }

  createFieldWeapon3D() {
    const T = this.THREE;
    const grp = new T.Group();
    const ringMat = new T.MeshBasicMaterial({ color: 0xfde047, side: T.DoubleSide, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
    const ring = new T.Mesh(this.geo.ring, ringMat);
    ring.scale.setScalar(2.4);
    ring.position.y = 0.08;

    const beamMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, blending: T.AdditiveBlending, depthWrite: false });
    const beam = new T.Mesh(this.geo.cyl, beamMat);
    beam.scale.set(0.32, 13, 0.32);
    beam.position.y = 6.5;

    const spinner = new T.Group();
    spinner.position.y = 2.1;
    const bladeMat = new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x22d3ee, emissiveIntensity: 1.1, metalness: 0.85, roughness: 0.18 });
    const guardMat = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.2 });
    const blade = new T.Mesh(this.geo.box, bladeMat);
    blade.scale.set(0.24, 2.35, 0.08);
    blade.position.y = 0.45;
    const tip = new T.Mesh(this.geo.cone, bladeMat);
    tip.scale.set(0.16, 0.52, 0.08);
    tip.position.y = 1.88;
    const guard = new T.Mesh(this.geo.box, guardMat);
    guard.scale.set(0.88, 0.16, 0.24);
    guard.position.y = -0.68;
    const hilt = new T.Mesh(this.geo.cyl, new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
    hilt.scale.set(0.08, 0.65, 0.08);
    hilt.position.y = -1.06;
    const auraRing = new T.Mesh(this.geo.torusThin, ringMat);
    auraRing.scale.setScalar(1.15);
    spinner.add(blade, tip, guard, hilt, auraRing);
    spinner.rotation.z = -0.35;

    grp.add(ring, beam, spinner);
    grp.userData = { ring, ringMat, beamMat, spinner, bladeMat, auraRing };
    return grp;
  }

  createShrine3D() {
    const T = this.THREE;
    const grp = new T.Group();
    const base = new T.Mesh(this.geo.ring, new T.MeshBasicMaterial({ color: 0xd946ef, side: T.DoubleSide, transparent: true, opacity: 0.75, blending: T.AdditiveBlending }));
    base.scale.setScalar(2.4);
    base.position.y = 0.06;
    const crystal = new T.Mesh(this.geo.octa, new T.MeshStandardMaterial({ color: 0xf0abfc, emissive: 0xd946ef, emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.2 }));
    crystal.scale.set(0.95, 1.65, 0.95);
    crystal.position.y = 3.0;
    const r1 = new T.Mesh(this.geo.torusThin, new T.MeshBasicMaterial({ color: 0x22e5ff, blending: T.AdditiveBlending }));
    r1.scale.setScalar(1.9);
    r1.position.y = 3.0;
    const r2 = new T.Mesh(this.geo.torusThin, new T.MeshBasicMaterial({ color: 0xf43f5e, blending: T.AdditiveBlending }));
    r2.scale.setScalar(1.55);
    r2.position.y = 3.0;
    grp.add(base, crystal, r1, r2);
    grp.userData = { crystal, r1, r2 };
    return grp;
  }

  createCrate3D() {
    const T = this.THREE;
    const grp = new T.Group();
    const bodyMat = new T.MeshStandardMaterial({ color: 0x111827, metalness: 0.65, roughness: 0.36 });
    const frameMat = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.25 });
    const trimMat = new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.15, metalness: 0.4, roughness: 0.25 });
    // Sculpted Reinforced Tactical Supply Case (base hull + recessed lid + 4 corner bumpers + glowing status bars)
    const body = new T.Mesh(this.geo.box, bodyMat);
    body.scale.set(2.35, 1.15, 1.48);
    body.position.y = 0.62;
    body.castShadow = true;
    const lid = new T.Mesh(this.geo.box, frameMat);
    lid.scale.set(2.44, 0.28, 1.56);
    lid.position.y = 1.32;
    const glowStripF = new T.Mesh(this.geo.box, trimMat);
    glowStripF.scale.set(1.75, 0.14, 1.58);
    glowStripF.position.y = 1.18;
    const lockPlate = new T.Mesh(this.geo.box, trimMat);
    lockPlate.scale.set(0.38, 0.44, 1.62);
    lockPlate.position.y = 0.96;
    for (const cx of [-1.14, 1.14]) {
      for (const cz of [-0.70, 0.70]) {
        const bumper = new T.Mesh(this.geo.box, frameMat);
        bumper.scale.set(0.24, 1.38, 0.24);
        bumper.position.set(cx, 0.72, cz);
        grp.add(bumper);
      }
    }
    const baseGlow = new T.Mesh(
      this.geo.ring,
      new T.MeshBasicMaterial({ color: 0x38bdf8, side: T.DoubleSide, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false })
    );
    baseGlow.scale.setScalar(1.95);
    baseGlow.position.y = 0.05;
    const flare = new T.Mesh(
      this.geo.cyl,
      new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.34, blending: T.AdditiveBlending, depthWrite: false })
    );
    flare.scale.set(0.55, 15, 0.55);
    flare.position.y = 8.2;
    flare.visible = false;
    grp.add(body, lid, glowStripF, lockPlate, baseGlow, flare);
    grp.userData = { bodyMat, trimMat, flare, baseGlow };
    return grp;
  }

  createBeaconPad3D(hexColor, radius) {
    const T = this.THREE;
    const grp = new T.Group();
    const ring = new T.Mesh(this.geo.ring, new T.MeshBasicMaterial({ color: hexColor, side: T.DoubleSide, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
    ring.scale.setScalar(radius);
    ring.position.y = 0.08;
    const disc = new T.Mesh(this.geo.disc, new T.MeshBasicMaterial({ color: hexColor, side: T.DoubleSide, transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false }));
    disc.scale.setScalar(radius);
    disc.position.y = 0.04;
    const pillar = new T.Mesh(this.geo.cyl, new T.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.26, blending: T.AdditiveBlending, depthWrite: false }));
    pillar.scale.set(0.95, 18, 0.95);
    pillar.position.y = 9;
    const progRing = new T.Mesh(this.geo.ring, new T.MeshBasicMaterial({ color: 0xfde047, side: T.DoubleSide, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    progRing.scale.setScalar(radius * 0.65);
    progRing.position.y = 0.12;
    progRing.visible = false;
    grp.add(ring, disc, pillar, progRing);
    grp.userData = { ring, pillar, progRing, baseRadius: radius };
    return grp;
  }

  createAdvanceGate3D() {
    const T = this.THREE;
    const grp = new T.Group();
    const portal = new T.Mesh(this.geo.torus, new T.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xef4444, emissiveIntensity: 1.2, metalness: 0.7, roughness: 0.25 }));
    portal.scale.setScalar(2.8);
    portal.position.y = 3.2;
    const base = new T.Mesh(this.geo.ring, new T.MeshBasicMaterial({ color: 0xf59e0b, side: T.DoubleSide, transparent: true, opacity: 0.75, blending: T.AdditiveBlending }));
    base.scale.setScalar(5.5);
    base.position.y = 0.06;
    grp.add(portal, base);
    grp.userData = { portal };
    return grp;
  }

  // ==================== PROCEDURAL 3D ARENA FLOOR PBR TEXTURES & MULTI-THEME 3D WORLD ====================
  createArenaFloorTextures(theme) {
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 1024;
    const c = cv.getContext('2d');

    const rcv = document.createElement('canvas');
    rcv.width = 512;
    rcv.height = 512;
    const rc = rcv.getContext('2d');

    const bgCols = {
      konoha: ['#182034', '#1d2740', '#111626', '#e5c158'],
      forest: ['#0d1f23', '#122a30', '#081417', '#34d399'],
      valley: ['#220f17', '#2b131e', '#14080e', '#f43f5e'],
      astral: ['#140d2c', '#1c123c', '#0b071b', '#c084fc'],
      eclipse: ['#1a0910', '#240e18', '#0f0509', '#f59e0b'],
      crimson_citadel: ['#1c080e', '#260c14', '#100408', '#ef4444']
    };
    const [base, alt, grout, accent] = bgCols[theme] || bgCols.konoha;

    c.fillStyle = grout;
    c.fillRect(0, 0, 1024, 1024);
    rc.fillStyle = '#929292';
    rc.fillRect(0, 0, 512, 512);

    // Authentic Kyoto Running-Bond Basalt Flagstones (subtle tonal variation, ZERO harsh checkerboard!)
    const tileW = 256;
    const tileH = 256;
    for (let y = 0; y < 4; y++) {
      const rowOff = (y % 2) * 128;
      for (let x = -1; x < 5; x++) {
        const px = x * tileW + rowOff;
        const py = y * tileH;
        const hash = Math.abs((x * 17 + y * 31) % 5);
        const g = c.createLinearGradient(px, py, px + tileW, py + tileH);
        g.addColorStop(0, hash < 2 ? alt : base);
        g.addColorStop(1, base);
        c.fillStyle = g;
        c.fillRect(px + 3, py + 3, tileW - 6, tileH - 6);

        // Subtle brushed stone grain speckles (eliminates flat plastic look!)
        for (let s = 0; s < 20; s++) {
          const sx = px + 12 + Math.abs((x * 53 + y * 31 + s * 47) % (tileW - 24));
          const sy = py + 12 + Math.abs((x * 29 + y * 67 + s * 61) % (tileH - 24));
          c.fillStyle = s % 2 === 0 ? 'rgba(255, 255, 255, 0.024)' : 'rgba(0, 0, 0, 0.065)';
          c.fillRect(sx, sy, 14 + (s % 16), 3 + (s % 5));
        }

        // Delicate flagstone bevel & recessed mortar seam
        c.strokeStyle = 'rgba(255, 255, 255, 0.045)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(px + 5, py + tileH - 5);
        c.lineTo(px + 5, py + 5);
        c.lineTo(px + tileW - 5, py + 5);
        c.stroke();

        c.strokeStyle = 'rgba(0, 0, 0, 0.28)';
        c.beginPath();
        c.moveTo(px + tileW - 5, py + 5);
        c.lineTo(px + tileW - 5, py + tileH - 5);
        c.lineTo(px + 5, py + tileH - 5);
        c.stroke();

        // Subtle stone roughness variation (matte weathered slate with light rain sheen)
        rc.fillStyle = hash < 2 ? '#6e6e6e' : '#7d7d7d';
        rc.fillRect(Math.floor(px / 2) + 2, Math.floor(py / 2) + 2, 124, 124);
      }
    }

    // Subtle Architectural Bronze/Runic Border Vein (refined, never loud!)
    c.strokeStyle = accent;
    c.globalAlpha = 0.11;
    c.lineWidth = 3;
    c.strokeRect(10, 10, 1004, 1004);
    c.globalAlpha = 1;

    const map = new this.THREE.CanvasTexture(cv);
    map.wrapS = this.THREE.RepeatWrapping;
    map.wrapT = this.THREE.RepeatWrapping;
    map.repeat.set(14, 5);
    if (this.THREE.sRGBEncoding) map.encoding = this.THREE.sRGBEncoding;

    const roughnessMap = new this.THREE.CanvasTexture(rcv);
    roughnessMap.wrapS = this.THREE.RepeatWrapping;
    roughnessMap.wrapT = this.THREE.RepeatWrapping;
    roughnessMap.repeat.set(14, 5);

    return { map, roughnessMap };
  }

  buildEnvironment(theme) {
    if (this.currentTheme === theme && this.envGroup.children.length > 0) return;
    this.currentTheme = theme;
    this.envAnimObjs = [];
    const T = this.THREE;

    const sharedGeoSet = new Set(Object.values(this.geo || {}));
    const sharedTexSet = new Set([this._softGlowTex, this._petalTex, this._slashRibbonTex, this._toonGrad].filter(Boolean));
    const disposedMats = new Set();
    while (this.envGroup.children.length > 0) {
      const child = this.envGroup.children[0];
      child.traverse((obj) => {
        if (obj.geometry && !sharedGeoSet.has(obj.geometry) && typeof obj.geometry.dispose === 'function') {
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              if (m.map && !sharedTexSet.has(m.map) && typeof m.map.dispose === 'function') m.map.dispose();
              if (m.roughnessMap && !sharedTexSet.has(m.roughnessMap) && typeof m.roughnessMap.dispose === 'function') m.roughnessMap.dispose();
              if (typeof m.dispose === 'function') m.dispose();
            }
          });
        }
      });
      this.envGroup.remove(child);
    }

    const themeCfg = {
      konoha: { sky: 0x13163b, fog: 0x1e1b4b, moon: 0xfef08a, gate: 0x991b1b, mtn: 0x16143a, weather: 0xfda4af, dirCol: 0xfef3c7, hemiSky: 0x93c5fd, rimCol: 0x38bdf8, rayCol: 0xfef08a },
      forest: { sky: 0x061b21, fog: 0x0d2e33, moon: 0xa7f3d0, gate: 0x0f4c46, mtn: 0x092428, weather: 0x34d399, dirCol: 0xd1fae5, hemiSky: 0x6ee7b7, rimCol: 0x22d3ee, rayCol: 0x34d399 },
      valley: { sky: 0x200710, fog: 0x3b0b18, moon: 0xef4444, gate: 0x7f1d1d, mtn: 0x290812, weather: 0xfb7185, dirCol: 0xfca5a5, hemiSky: 0xfda4af, rimCol: 0xf97316, rayCol: 0xf97316 },
      astral: { sky: 0x0c0524, fog: 0x21104a, moon: 0xf3e8ff, gate: 0x7e22ce, mtn: 0x170c38, weather: 0xe879f9, dirCol: 0xe9d5ff, hemiSky: 0xc084fc, rimCol: 0xe879f9, rayCol: 0xc084fc },
      eclipse: { sky: 0x14050c, fog: 0x381214, moon: 0x09090b, gate: 0xb45309, mtn: 0x240912, weather: 0xfbbf24, dirCol: 0xfde68a, hemiSky: 0xf59e0b, rimCol: 0xfbbf24, rayCol: 0xf59e0b },
      crimson_citadel: { sky: 0x170409, fog: 0x3d0914, moon: 0xdc2626, gate: 0x991b1b, mtn: 0x24060d, weather: 0xf43f5e, dirCol: 0xfecaca, hemiSky: 0xf87171, rimCol: 0xf43f5e, rayCol: 0xef4444 }
    };
    const cfg = themeCfg[theme] || themeCfg.konoha;
    this.baseThemeCfg = cfg;
    if (this.enrageEnvBlend === undefined) this.enrageEnvBlend = 0;

    this.scene.background = new T.Color(cfg.sky);
    this.scene.fog = new T.FogExp2(cfg.fog, 0.0068);
    this.dirLight.color.setHex(cfg.dirCol);
    this.hemiLight.color.setHex(cfg.hemiSky);
    if (this.rimLight) this.rimLight.color.setHex(cfg.rimCol);
    this.weatherMat.color.setHex(cfg.weather);

    // 0. Painted 3D Atmospheric Gradient & Nebula Sky Dome (Centered 360° for Third-Person Orbit!)
    const skyTex = this.createSkyDomeTexture(theme);
    const skyDome = new T.Mesh(
      this.geo.skyDome,
      new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, fog: false, depthWrite: false })
    );
    skyDome.position.set(0, 12, 0);
    this.envGroup.add(skyDome);

    // 1. High-Res Textured 3D Temple Stone Floor with Specular Roughness Map
    const { map: floorTex, roughnessMap: floorRough } = this.createArenaFloorTextures(theme);
    const floor = new T.Mesh(
      new T.PlaneGeometry(138, 46),
      new T.MeshStandardMaterial({ map: floorTex, roughnessMap: floorRough, roughness: 0.72, metalness: 0.28 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 1);
    floor.receiveShadow = true;
    this.envGroup.add(floor);

    // Center Arena Glowing Temple Magic Seal Ring on Floor
    const arenaSeal = new T.Mesh(
      this.geo.ring,
      new T.MeshBasicMaterial({ color: cfg.rimCol, side: T.DoubleSide, transparent: true, opacity: 0.28, blending: T.AdditiveBlending, depthWrite: false })
    );
    arenaSeal.scale.setScalar(10.5);
    arenaSeal.position.set(0, 0.03, 0);
    this.envGroup.add(arenaSeal);
    this.envAnimObjs.push({ obj: arenaSeal, kind: 'spinY', speed: 0.16 });

    // 2. Back Perimeter Stone Wall, Carved Pillars & Glowing Resonance Conduit Curb
    const wall = new T.Mesh(
      new T.BoxGeometry(128, 2.3, 2.2),
      new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.3 })
    );
    wall.position.set(0, 1.15, -13.5);
    wall.receiveShadow = true;
    wall.castShadow = true;
    this.envGroup.add(wall);

    const trim = new T.Mesh(
      new T.BoxGeometry(128, 0.24, 0.28),
      new T.MeshBasicMaterial({ color: cfg.weather })
    );
    trim.position.set(0, 2.35, -12.35);
    this.envGroup.add(trim);

    // Volumetric Atmospheric God-Ray Light Shafts streaming behind the Torii Gates
    const rayGeo = new T.PlaneGeometry(9.5, 42);
    const rayMat = new T.MeshBasicMaterial({
      color: cfg.rayCol,
      transparent: true,
      opacity: 0.065,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    for (let i = -2; i <= 2; i++) {
      const ray = new T.Mesh(rayGeo, rayMat);
      ray.position.set(i * 22 + 6, 17, -23);
      ray.rotation.z = -0.26;
      this.envGroup.add(ray);
      this.envAnimObjs.push({ obj: ray, kind: 'breatheOpacity', base: 0.06, amp: 0.028, phase: i * 1.1 });
    }

    // 3. Row of 7 Massive 3D Torii Gates with Animated Swaying Lanterns & Theme Foliage/Spires
    const gateMat = new T.MeshStandardMaterial({ color: cfg.gate, roughness: 0.42, metalness: 0.26 });
    const darkCapMat = new T.MeshStandardMaterial({ color: 0x090b12, roughness: 0.5, metalness: 0.35 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.95, metalness: 0.7 });
    const lanternMat = new T.MeshBasicMaterial({ color: 0xfef08a });
    const lanternHaloMat = new T.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.34, blending: T.AdditiveBlending, depthWrite: false });

    for (let i = -3; i <= 3; i++) {
      const gx = i * 17;
      const g = new T.Group();
      g.position.set(gx, 0, -16.5);

      const pL = new T.Mesh(this.geo.cyl, gateMat);
      pL.scale.set(0.46, 11.6, 0.46);
      pL.position.set(-3.2, 5.8, 0);
      pL.castShadow = true;

      const pR = new T.Mesh(this.geo.cyl, gateMat);
      pR.scale.set(0.46, 11.6, 0.46);
      pR.position.set(3.2, 5.8, 0);
      pR.castShadow = true;

      // Stone plinth pedestals at base of pillars
      for (const sx of [-3.2, 3.2]) {
        const plinth = new T.Mesh(this.geo.box, darkCapMat);
        plinth.scale.set(1.3, 1.1, 1.3);
        plinth.position.set(sx, 0.55, 0);
        g.add(plinth);
      }

      const topBeam = new T.Mesh(this.geo.box, gateMat);
      topBeam.scale.set(10.0, 0.95, 1.15);
      topBeam.position.set(0, 11.4, 0);

      const topCap = new T.Mesh(this.geo.box, darkCapMat);
      topCap.scale.set(10.8, 0.34, 1.34);
      topCap.position.set(0, 12.02, 0);

      const midBeam = new T.Mesh(this.geo.box, gateMat);
      midBeam.scale.set(8.2, 0.65, 0.72);
      midBeam.position.set(0, 9.2, 0);

      const plaque = new T.Mesh(this.geo.box, goldMat);
      plaque.scale.set(1.05, 1.45, 0.85);
      plaque.position.set(0, 10.25, 0);

      // Animated Swaying Hanging Lantern Pivot
      const lanternPivot = new T.Group();
      lanternPivot.position.set(0, 9.0, 0.12);
      const cord = new T.Mesh(this.geo.cyl, darkCapMat);
      cord.scale.set(0.05, 1.0, 0.05);
      cord.position.y = -0.5;
      const lantern = new T.Mesh(this.geo.sphereLow, lanternMat);
      lantern.scale.set(0.46, 0.68, 0.46);
      lantern.position.y = -1.25;
      const halo = new T.Mesh(this.geo.sphereLow, lanternHaloMat);
      halo.scale.setScalar(1.15);
      halo.position.y = -1.25;
      lanternPivot.add(cord, lantern, halo);
      this.envAnimObjs.push({ obj: lanternPivot, kind: 'swayZ', amp: 0.14, speed: 1.8, phase: i * 0.9 });

      g.add(pL, pR, topBeam, topCap, midBeam, plaque, lanternPivot);
      this.envGroup.add(g);

      // Theme-Specific Perimeter Landmarks between Gates!
      if (i < 3) {
        const lx = gx + 8.5;
        if (theme === 'konoha') {
          // Glowing 3D Sakura Cherry Blossom Trees
          const tree = new T.Group();
          tree.position.set(lx, 0, -15.4);
          const trunk = new T.Mesh(this.geo.cyl, new T.MeshStandardMaterial({ color: 0x3f2318, roughness: 0.85 }));
          trunk.scale.set(0.42, 6.2, 0.42);
          trunk.position.y = 3.1;
          const blossomMat = new T.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0xbe185d, emissiveIntensity: 0.28, roughness: 0.65 });
          for (const [bx, by, bz, br] of [[0, 6.8, 0, 2.8], [-1.7, 5.8, 0.5, 2.0], [1.8, 6.0, -0.4, 2.1]]) {
            const puff = new T.Mesh(this.geo.sphereLow, blossomMat);
            puff.scale.set(br, br * 0.72, br);
            puff.position.set(bx, by, bz);
            tree.add(puff);
          }
          tree.add(trunk);
          this.envGroup.add(tree);
        } else if (theme === 'forest') {
          // Tall Bioluminescent Jade Bamboo Clusters
          const bamMat = new T.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.35, roughness: 0.45 });
          for (let b = -1; b <= 1; b++) {
            const stalk = new T.Mesh(this.geo.cyl, bamMat);
            stalk.scale.set(0.22, 13 + (b % 2) * 3, 0.22);
            stalk.position.set(lx + b * 0.9, 6.5, -15.5 + b * 0.4);
            stalk.rotation.z = b * 0.06;
            this.envGroup.add(stalk);
          }
        } else if (theme === 'crimson_citadel' || theme === 'valley') {
          // Obsidian / Mecha Energy Pylons with Crimson Conduits
          const pylon = new T.Group();
          pylon.position.set(lx, 0, -15.8);
          const body = new T.Mesh(this.geo.box, darkCapMat);
          body.scale.set(1.5, 9.5, 1.5);
          body.position.y = 4.75;
          const core = new T.Mesh(this.geo.box, new T.MeshBasicMaterial({ color: cfg.rimCol }));
          core.scale.set(0.32, 8.6, 1.58);
          core.position.y = 4.75;
          pylon.add(body, core);
          this.envGroup.add(pylon);
        } else if (theme === 'astral' || theme === 'eclipse') {
          // Floating Astral Star-Spire Obelisks (Dojo / Ch.V) & Obsidian Solar Eclipse Pillars (Ch.VI)!
          const spireGrp = new T.Group();
          spireGrp.position.set(lx, 0, -15.4);
          const ped = new T.Mesh(this.geo.box, darkCapMat);
          ped.scale.set(1.6, 1.8, 1.6);
          ped.position.y = 0.9;
          const crystal = new T.Mesh(
            this.geo.octa,
            new T.MeshStandardMaterial({
              color: theme === 'astral' ? 0x581c87 : 0x1c1917,
              emissive: cfg.rimCol,
              emissiveIntensity: 0.95,
              metalness: 0.75,
              roughness: 0.18
            })
          );
          crystal.scale.set(0.92, 2.75, 0.92);
          crystal.position.y = 5.4;
          const halo = new T.Mesh(
            this.geo.torusThin,
            new T.MeshBasicMaterial({ color: cfg.rayCol, transparent: true, opacity: 0.72, blending: T.AdditiveBlending })
          );
          halo.scale.setScalar(1.75);
          halo.position.y = 5.4;
          halo.rotation.x = 1.1;
          spireGrp.add(ped, crystal, halo);
          this.envGroup.add(spireGrp);
          this.envAnimObjs.push({ obj: crystal, kind: 'floatY', baseY: 5.4, amp: 0.48, speed: 1.9, phase: i * 1.1 });
          this.envAnimObjs.push({ obj: crystal, kind: 'spinY', speed: 0.75 });
          this.envAnimObjs.push({ obj: halo, kind: 'spinZ', speed: 1.1 });
        }
      }
    }

    // 3b. 8 Sculpted Traditional Japanese Stone Tōrō Lanterns lining the Courtyard (carved roofs, glowing paper cores & warm aura!)
    const stoneMat = new T.MeshStandardMaterial({ color: 0x263144, roughness: 0.78, metalness: 0.16 });
    const roofStoneMat = new T.MeshStandardMaterial({ color: 0x161d2c, roughness: 0.65, metalness: 0.28 });
    const paperCoreMat = new T.MeshBasicMaterial({ color: cfg.rayCol });
    const toroHaloMat = new T.SpriteMaterial({
      map: this.getSoftGlowTexture(),
      color: cfg.rayCol,
      transparent: true,
      opacity: 0.58,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    const lanternXs = [-34, -12, 12, 34];
    for (const bz of [-11.6, 12.8]) {
      lanternXs.forEach((bx, bIdx) => {
        const toro = new T.Group();
        toro.position.set(bx, 0, bz);
        // Stepped stone foundation plinth
        const base1 = new T.Mesh(this.geo.box, roofStoneMat);
        base1.scale.set(1.42, 0.36, 1.42);
        base1.position.y = 0.18;
        const base2 = new T.Mesh(this.geo.box, stoneMat);
        base2.scale.set(1.04, 0.34, 1.04);
        base2.position.y = 0.52;
        // Carved stone pillar shaft
        const shaft = new T.Mesh(this.geo.cyl, stoneMat);
        shaft.scale.set(0.32, 1.75, 0.32);
        shaft.position.y = 1.54;
        // Flared fire-box platform (Chūdai)
        const platform = new T.Mesh(this.geo.box, roofStoneMat);
        platform.scale.set(1.18, 0.24, 1.18);
        platform.position.y = 2.48;
        // Glowing warm paper fire-box core + 4 stone corner posts
        const core = new T.Mesh(this.geo.box, paperCoreMat);
        core.scale.set(0.68, 0.86, 0.68);
        core.position.y = 3.02;
        for (const px of [-0.38, 0.38]) {
          for (const pz of [-0.38, 0.38]) {
            const post = new T.Mesh(this.geo.box, roofStoneMat);
            post.scale.set(0.12, 0.94, 0.12);
            post.position.set(px, 3.04, pz);
            toro.add(post);
          }
        }
        // Sweeping Pagoda Stone Roof (Kasa) + Lotus Finial (Hōju)
        const roof = new T.Mesh(this.geo.cone, roofStoneMat);
        roof.scale.set(1.38, 0.72, 1.38);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 3.84;
        const finial = new T.Mesh(this.geo.octa, goldMat);
        finial.scale.set(0.18, 0.34, 0.18);
        finial.position.y = 4.32;
        // Volumetric Soft Radial Glow Sprite (zero hard polygon edges!)
        const glowSpr = new T.Sprite(toroHaloMat);
        glowSpr.scale.set(4.4, 4.4, 1);
        glowSpr.position.y = 3.05;
        toro.add(base1, base2, shaft, platform, core, roof, finial, glowSpr);
        this.envGroup.add(toro);
        this.envAnimObjs.push({ obj: glowSpr, kind: 'toroGlow', baseScale: 4.4, phase: bx * 0.27 + bz + bIdx });
      });
    }

    // 4. Background 3D Pagodas / Floating Animated Astral Crystal Monoliths
    const pagMat = new T.MeshStandardMaterial({ color: cfg.mtn, roughness: 0.72, metalness: 0.22 });
    for (let i = -2; i <= 2; i++) {
      const px = i * 26 + 9;
      const pz = -34 - Math.abs(i) * 4;
      if (theme === 'astral' || theme === 'eclipse') {
        const monoGrp = new T.Group();
        monoGrp.position.set(px, 14 + (i % 2) * 4, pz);
        const mono = new T.Mesh(
          this.geo.octa,
          new T.MeshStandardMaterial({
            color: theme === 'astral' ? 0x3b1578 : 0x29110d,
            emissive: theme === 'astral' ? 0x9333ea : 0xf59e0b,
            emissiveIntensity: 0.72,
            roughness: 0.2,
            metalness: 0.75
          })
        );
        mono.scale.set(3.2, 9.5, 3.2);
        const mOrb = new T.Mesh(this.geo.torusThin, new T.MeshBasicMaterial({ color: cfg.rimCol, transparent: true, opacity: 0.65, blending: T.AdditiveBlending }));
        mOrb.scale.setScalar(5.4);
        mOrb.rotation.x = 1.2;
        monoGrp.add(mono, mOrb);
        this.envGroup.add(monoGrp);
        this.envAnimObjs.push({ obj: monoGrp, kind: 'floatY', baseY: monoGrp.position.y, amp: 1.4, speed: 1.1, phase: i * 1.2 });
        this.envAnimObjs.push({ obj: mono, kind: 'spinY', speed: 0.45 });
      } else {
        const pGrp = new T.Group();
        pGrp.position.set(px, 0, pz);
        const core = new T.Mesh(this.geo.box, pagMat);
        core.scale.set(5.5, 19, 5.5);
        core.position.y = 9.5;
        pGrp.add(core);
        for (let t = 0; t < 3; t++) {
          const roof = new T.Mesh(this.geo.cone, pagMat);
          roof.scale.set(6.8 - t * 0.9, 2.3, 6.8 - t * 0.9);
          roof.rotation.y = Math.PI / 4;
          roof.position.y = 8 + t * 5.2;
          pGrp.add(roof);
        }
        const win = new T.Mesh(this.geo.box, goldMat);
        win.scale.set(1.6, 1.8, 5.7);
        win.position.y = 11.5;
        pGrp.add(win);
        this.envGroup.add(pGrp);
      }
    }

    // 5. Full 360° Distant Mountain Ring + Grand East Boss Shrine Citadel & South Courtyard Curb (Third-Person Framing!)
    const mtnMat = new T.MeshStandardMaterial({ color: cfg.mtn, roughness: 0.92, flatShading: true });
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const dist = 76 + (i % 3) * 14;
      const mh = 22 + Math.abs(Math.sin(i * 1.7)) * 26;
      const mr = 14 + Math.abs(Math.cos(i * 2.1)) * 10;
      const mtn = new T.Mesh(this.geo.cone, mtnMat);
      mtn.scale.set(mr, mh, mr);
      mtn.position.set(Math.cos(ang) * dist, mh * 0.45 - 2, Math.sin(ang) * dist);
      this.envGroup.add(mtn);
    }

    // South Courtyard Low Stone Curb + Glowing Stone Lanterns (keeps Side-View open while framing Third-Person right flank!)
    const southCurb = new T.Mesh(
      new T.BoxGeometry(128, 0.95, 1.4),
      new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.3 })
    );
    southCurb.position.set(0, 0.48, 16.4);
    this.envGroup.add(southCurb);
    const southTrim = new T.Mesh(
      new T.BoxGeometry(128, 0.16, 0.22),
      new T.MeshBasicMaterial({ color: cfg.rimCol })
    );
    southTrim.position.set(0, 1.0, 15.72);
    this.envGroup.add(southTrim);
    for (let i = -3; i <= 3; i++) {
      const post = new T.Group();
      post.position.set(i * 17, 0, 16.4);
      const baseP = new T.Mesh(this.geo.box, darkCapMat);
      baseP.scale.set(0.95, 2.5, 0.95); baseP.position.y = 1.25;
      const lamp = new T.Mesh(this.geo.octa, lanternMat);
      lamp.scale.setScalar(0.38); lamp.position.y = 2.85;
      const cap = new T.Mesh(this.geo.cone, gateMat);
      cap.scale.set(0.95, 0.55, 0.95); cap.rotation.y = Math.PI / 4; cap.position.y = 3.45;
      post.add(baseP, lamp, cap);
      this.envGroup.add(post);
    }

    // Grand Colossal East Horizon Torii Gate & Citadel Shrine (Epic Third-Person Focal Landmark Straight Ahead at +X!)
    for (const [endX, isEast] of [[56, true], [-58, false]]) {
      const endGate = new T.Group();
      endGate.position.set(endX, 0, 0);
      endGate.rotation.y = Math.PI / 2;
      const sc = isEast ? 1.48 : 1.15;
      const pL = new T.Mesh(this.geo.cyl, gateMat);
      pL.scale.set(0.55 * sc, 13 * sc, 0.55 * sc); pL.position.set(-5.2 * sc, 6.5 * sc, 0);
      const pR = new T.Mesh(this.geo.cyl, gateMat);
      pR.scale.set(0.55 * sc, 13 * sc, 0.55 * sc); pR.position.set(5.2 * sc, 6.5 * sc, 0);
      const topB = new T.Mesh(this.geo.box, gateMat);
      topB.scale.set(15.5 * sc, 1.1 * sc, 1.25 * sc); topB.position.set(0, 12.8 * sc, 0);
      const capB = new T.Mesh(this.geo.box, darkCapMat);
      capB.scale.set(16.6 * sc, 0.42 * sc, 1.48 * sc); capB.position.set(0, 13.5 * sc, 0);
      const midB = new T.Mesh(this.geo.box, gateMat);
      midB.scale.set(12.8 * sc, 0.72 * sc, 0.85 * sc); midB.position.set(0, 10.2 * sc, 0);
      const plq = new T.Mesh(this.geo.box, goldMat);
      plq.scale.set(1.35 * sc, 1.8 * sc, 1.0 * sc); plq.position.set(0, 11.4 * sc, 0);
      endGate.add(pL, pR, topB, capB, midB, plq);
      this.envGroup.add(endGate);
    }

    // Distant Illuminated Grand Sanctuary Pagoda behind East Torii (+X = 72)
    const eastPag = new T.Group();
    eastPag.position.set(74, 0, 0);
    const eCore = new T.Mesh(this.geo.box, pagMat);
    eCore.scale.set(9, 28, 9); eCore.position.y = 14;
    eastPag.add(eCore);
    for (let t = 0; t < 4; t++) {
      const r = new T.Mesh(this.geo.cone, pagMat);
      r.scale.set(11 - t * 1.4, 3.2, 11 - t * 1.4);
      r.rotation.y = Math.PI / 4;
      r.position.y = 10 + t * 6.5;
      eastPag.add(r);
    }
    const eGlow = new T.Mesh(this.geo.box, goldMat);
    eGlow.scale.set(9.3, 2.8, 2.8); eGlow.position.y = 16;
    eastPag.add(eGlow);
    this.envGroup.add(eastPag);

    // 6. Giant 3D Glowing Moon Sphere (Positioned along East-North horizon so visible in BOTH Third-Person and Side-View!)
    const moon = new T.Mesh(
      this.geo.sphere,
      new T.MeshBasicMaterial({ color: cfg.moon, fog: false })
    );
    moon.scale.setScalar(11.5);
    moon.position.set(82, 34, -36);
    this.envGroup.add(moon);

    const moonGlow = new T.Mesh(
      this.geo.sphereLow,
      new T.MeshBasicMaterial({
        color: theme === 'eclipse' ? 0xf59e0b : cfg.moon,
        transparent: true,
        opacity: 0.22,
        blending: T.AdditiveBlending,
        fog: false,
        depthWrite: false
      })
    );
    moonGlow.scale.setScalar(15.8);
    moonGlow.position.copy(moon.position);
    this.envGroup.add(moonGlow);

    if (theme === 'eclipse' || theme === 'astral' || theme === 'crimson_citadel') {
      const mRing = new T.Mesh(
        this.geo.torus,
        new T.MeshBasicMaterial({
          color: theme === 'eclipse' ? 0xfbbf24 : (theme === 'astral' ? 0xc084fc : 0xfca5a5),
          transparent: true,
          opacity: 0.88,
          blending: T.AdditiveBlending,
          fog: false
        })
      );
      mRing.scale.setScalar(theme === 'eclipse' ? 12.8 : 18.5);
      mRing.position.copy(moon.position);
      mRing.rotation.set(theme === 'astral' ? 1.25 : 0.15, 0.25, -0.2);
      this.envGroup.add(mRing);
      this.envAnimObjs.push({ obj: mRing, kind: 'spinZ', speed: theme === 'eclipse' ? 0.35 : 0.22 });
    }

    // 7. 750-Star Full-360° Sky Starfield
    const starGeo = new T.BufferGeometry();
    const sPos = new Float32Array(750 * 3);
    for (let i = 0; i < 750; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 92 + Math.random() * 48;
      sPos[i * 3] = Math.cos(ang) * rad;
      sPos[i * 3 + 1] = 16 + Math.random() * 88;
      sPos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    starGeo.setAttribute('position', new T.BufferAttribute(sPos, 3));
    const stars = new T.Points(starGeo, new T.PointsMaterial({
      color: 0xe0f2fe,
      map: this.getSoftGlowTexture(),
      alphaTest: 0.02,
      size: 1.05,
      transparent: true,
      opacity: 0.9,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false
    }));
    this.envGroup.add(stars);
  }

  getEquippedWeaponStyle(ent, game) {
    if (ent.isBoss) return 'boss';
    if ((ent.isPlayer || ent.isClone) && game && game.equippedWeapon && game.equippedWeapon !== 'none') {
      const id = game.equippedWeapon;
      if (id === 'wpn_crimson_greatsword') return 'greatsword';
      if (id === 'wpn_eclipse_halberd') return 'spirit_spear';
      if (id === 'wpn_void_crescent') return 'twin_daggers';
      if (id === 'wpn_celestial_jade') return 'chakram';
      if (id === 'wpn_crimson_scythe') return 'scythe';
      if (id === 'wpn_thunder_edge') return 'thunder_blade';
      return 'katana';
    }
    return ent.weaponType || 'katana';
  }

  // ==================== TRUE 3D ARTICULATED ANIME HERO, BOSS & ENEMY RIGS ====================
  buildWeaponMesh3D(ent, game, isOffhand = false) {
    const T = this.THREE;
    const grp = new T.Group();

    // Unarmed / Bare-Handed Mode: No weapon mesh in player/clone hands!
    const isUnarmedRig = (ent.isPlayer || ent.isClone) && (!game || !game.equippedWeapon || game.equippedWeapon === 'none');
    if (isUnarmedRig) {
      grp.userData = { bladeTrail: null, trailMat: null, isUnarmed: true, weaponStyle: 'unarmed' };
      return grp;
    }

    let wpn = null;
    if ((ent.isPlayer || ent.isClone) && game && game.equippedWeapon && window.GAME_DATA && window.GAME_DATA.weapons) {
      wpn = window.GAME_DATA.weapons.find(w => w.id === game.equippedWeapon) || null;
    }
    const wStyle = this.getEquippedWeaponStyle(ent, game);

    const bossColorMap = {
      zabuza_boss: ['#cbd5e1', '#38bdf8'],
      orochi_boss: ['#e9d5ff', '#a855f7'],
      pain_boss: ['#1e1b4b', '#c084fc'],
      madara_boss: ['#312e81', '#e879f9'],
      astral_empress: ['#f5d0fe', '#c084fc'],
      eclipse_overlord: ['#fbbf24', '#ef4444'],
      crimson_valkyrie: ['#fecdd3', '#ef4444']
    };
    const bCols = ent.isBoss ? (bossColorMap[ent.bossType] || ['#e2e8f0', '#ef4444']) : null;

    const bladeHex = bCols
      ? bCols[0]
      : ((wpn && wpn.id !== 'wpn_katana_default')
        ? wpn.bladeColor
        : (ent.charId === 'ren' ? '#f43f5e' : (ent.primaryColor || '#e2e8f0')));
    const glowHex = bCols ? bCols[1] : (wpn ? wpn.glowColor : (ent.primaryColor || '#38bdf8'));

    const forgeLv = ((ent.isPlayer || ent.isClone) && game && game.getWeaponForgeLevel && game.equippedWeapon && game.equippedWeapon !== 'none')
      ? game.getWeaponForgeLevel(game.equippedWeapon)
      : 0;
    const bladeEmissive = 0.72 + forgeLv * 0.26;
    const bladeMat = new T.MeshStandardMaterial({ color: bladeHex, emissive: glowHex, emissiveIntensity: bladeEmissive, metalness: 0.88, roughness: Math.max(0.08, 0.16 - forgeLv * 0.015) });
    const edgeGlowMat = new T.MeshBasicMaterial({ color: forgeLv >= 4 ? '#fde047' : glowHex, transparent: true, opacity: Math.min(1, 0.86 + forgeLv * 0.03), blending: T.AdditiveBlending });
    const hiltMat = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.35 });
    const guardMat = new T.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.88, roughness: 0.2 });

    // Glowing Dynamic 3D Feathered Crescent Blade Energy Trail Strip!
    const trailMat = new T.MeshBasicMaterial({
      color: glowHex,
      map: this.getSlashRibbonTexture(),
      side: T.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    const bladeTrail = new T.Mesh(this.geo.slashPlane, trailMat);
    bladeTrail.position.set(1.2, 0.05, 0);
    bladeTrail.scale.set(1.45, 1.45, 1);
    bladeTrail.rotation.set(0.25, 0, -0.35);
    grp.add(bladeTrail);

    if (ent.isBoss) {
      if (ent.bossType === 'zabuza_boss') {
        // Kubikiribocho Executioner Cleaver with cutout notch
        const hilt = new T.Mesh(this.geo.cyl, hiltMat);
        hilt.scale.set(0.09, 1.25, 0.09); hilt.rotation.z = Math.PI / 2; hilt.position.x = -0.35;
        const blade = new T.Mesh(this.geo.box, bladeMat);
        blade.scale.set(3.4, 0.72, 0.11); blade.position.x = 1.9;
        const notch = new T.Mesh(this.geo.torusThin, guardMat);
        notch.scale.setScalar(0.24); notch.position.set(2.55, 0.12, 0);
        const edge = new T.Mesh(this.geo.box, edgeGlowMat);
        edge.scale.set(3.45, 0.12, 0.13); edge.position.set(1.9, -0.34, 0);
        grp.add(hilt, blade, notch, edge);
      } else if (ent.bossType === 'astral_empress') {
        // Starlight Crescent Scepter-Halberd
        const shaft = new T.Mesh(this.geo.cyl, hiltMat);
        shaft.scale.set(0.06, 3.3, 0.06); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.85;
        const crescent = new T.Mesh(this.geo.torus, bladeMat);
        crescent.scale.setScalar(0.75); crescent.position.set(2.65, 0, 0);
        const core = new T.Mesh(this.geo.octa, edgeGlowMat);
        core.scale.set(0.26, 0.42, 0.26); core.position.set(2.65, 0, 0);
        grp.add(shaft, crescent, core);
      } else if (ent.bossType === 'pain_boss') {
        // Black Chakra Receiver Lance with Gravity Rings
        const lance = new T.Mesh(this.geo.cyl, hiltMat);
        lance.scale.set(0.075, 3.2, 0.075); lance.rotation.z = Math.PI / 2; lance.position.x = 1.0;
        const tip = new T.Mesh(this.geo.cone, bladeMat);
        tip.scale.set(0.18, 0.95, 0.18); tip.rotation.z = -Math.PI / 2; tip.position.x = 2.95;
        for (const rx of [1.2, 1.85]) {
          const r = new T.Mesh(this.geo.torusThin, edgeGlowMat);
          r.scale.setScalar(0.32); r.rotation.y = Math.PI / 2; r.position.x = rx;
          grp.add(r);
        }
        grp.add(lance, tip);
      } else {
        // Colossal Sovereign Greatsword / Valkyrie Plasma Halberd
        const hilt = new T.Mesh(this.geo.cyl, hiltMat);
        hilt.scale.set(0.085, 1.1, 0.085); hilt.rotation.z = Math.PI / 2; hilt.position.x = -0.32;
        const guard = new T.Mesh(this.geo.box, guardMat);
        guard.scale.set(0.24, 0.92, 0.36); guard.position.x = 0.22;
        const blade = new T.Mesh(this.geo.box, bladeMat);
        blade.scale.set(3.2, 0.48, 0.11); blade.position.x = 1.88;
        const tip = new T.Mesh(this.geo.cone, bladeMat);
        tip.scale.set(0.3, 0.85, 0.12); tip.rotation.z = -Math.PI / 2; tip.position.x = 3.88;
        const fuller = new T.Mesh(this.geo.box, edgeGlowMat);
        fuller.scale.set(2.85, 0.13, 0.14); fuller.position.x = 1.85;
        grp.add(hilt, guard, blade, tip, fuller);
      }
    } else if (wStyle === 'scythe') {
      // Huyết Nguyệt Đoạt Hồn Đao: Sweeping Crimson Reaper Scythe with glowing crescent edge!
      const shaft = new T.Mesh(this.geo.cyl, hiltMat);
      shaft.scale.set(0.06, 3.25, 0.06); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.72;
      const pommel = new T.Mesh(this.geo.octa, guardMat);
      pommel.scale.setScalar(0.16); pommel.position.x = -0.95;
      const collar = new T.Mesh(this.geo.torusThin, guardMat);
      collar.scale.setScalar(0.24); collar.rotation.y = Math.PI / 2; collar.position.x = 2.25;
      const cBlade1 = new T.Mesh(this.geo.box, bladeMat);
      cBlade1.scale.set(1.55, 0.34, 0.09); cBlade1.position.set(2.15, -0.58, 0); cBlade1.rotation.z = -0.55;
      const cBlade2 = new T.Mesh(this.geo.cone, bladeMat);
      cBlade2.scale.set(0.22, 1.35, 0.09); cBlade2.position.set(1.38, -1.26, 0); cBlade2.rotation.z = 2.15;
      const cEdge = new T.Mesh(this.geo.box, edgeGlowMat);
      cEdge.scale.set(1.52, 0.09, 0.12); cEdge.position.set(2.05, -0.72, 0); cEdge.rotation.z = -0.55;
      const spike = new T.Mesh(this.geo.cone, edgeGlowMat);
      spike.scale.set(0.14, 0.65, 0.08); spike.rotation.z = -Math.PI / 2; spike.position.set(2.68, 0.05, 0);
      grp.add(shaft, pommel, collar, cBlade1, cBlade2, cEdge, spike);
    } else if (wStyle === 'thunder_blade') {
      // Thiên Lôi Tuyệt Ảnh Kiếm: High-Voltage Arc Katana with Floating Lightning Ring!
      const hilt = new T.Mesh(this.geo.cyl, hiltMat);
      hilt.scale.set(0.06, 0.78, 0.06); hilt.rotation.z = Math.PI / 2; hilt.position.x = -0.22;
      const tsuba = new T.Mesh(this.geo.octa, guardMat);
      tsuba.scale.set(0.16, 0.36, 0.32); tsuba.position.x = 0.18;
      const blade = new T.Mesh(this.geo.box, bladeMat);
      blade.scale.set(2.55, 0.2, 0.065); blade.position.x = 1.48;
      const tip = new T.Mesh(this.geo.cone, bladeMat);
      tip.scale.set(0.13, 0.56, 0.065); tip.rotation.z = -Math.PI / 2; tip.position.x = 3.02;
      const boltEdge = new T.Mesh(this.geo.box, edgeGlowMat);
      boltEdge.scale.set(2.5, 0.075, 0.09); boltEdge.position.set(1.48, -0.09, 0);
      const arcRing = new T.Mesh(this.geo.torusThin, edgeGlowMat);
      arcRing.scale.setScalar(0.32); arcRing.rotation.y = Math.PI / 2; arcRing.position.x = 1.15;
      grp.add(hilt, tsuba, blade, tip, boltEdge, arcRing);
    } else if (wStyle === 'greatsword') {
      const hilt = new T.Mesh(this.geo.cyl, hiltMat);
      hilt.scale.set(0.075, 0.95, 0.075); hilt.rotation.z = Math.PI / 2; hilt.position.x = -0.28;
      const pommel = new T.Mesh(this.geo.octa, guardMat);
      pommel.scale.setScalar(0.15); pommel.position.x = -0.78;
      const guard = new T.Mesh(this.geo.box, guardMat);
      guard.scale.set(0.24, 0.95, 0.34); guard.position.x = 0.22;
      const blade = new T.Mesh(this.geo.box, bladeMat);
      blade.scale.set(3.15, 0.54, 0.11); blade.position.x = 1.88;
      const tip = new T.Mesh(this.geo.cone, bladeMat);
      tip.scale.set(0.32, 0.82, 0.12); tip.rotation.z = -Math.PI / 2; tip.position.x = 3.85;
      const core = new T.Mesh(this.geo.box, new T.MeshBasicMaterial({ color: 0xfef08a }));
      core.scale.set(2.55, 0.13, 0.15); core.position.x = 1.82;
      grp.add(hilt, pommel, guard, blade, tip, core);
    } else if (wStyle === 'spirit_spear') {
      const shaft = new T.Mesh(this.geo.cyl, hiltMat);
      shaft.scale.set(0.055, 3.05, 0.055); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.65;
      const butt = new T.Mesh(this.geo.cone, guardMat);
      butt.scale.set(0.1, 0.35, 0.1); butt.rotation.z = Math.PI / 2; butt.position.x = -1.0;
      const tip = new T.Mesh(this.geo.cone, bladeMat);
      tip.scale.set(0.24, 1.25, 0.16); tip.rotation.z = -Math.PI / 2; tip.position.x = 2.75;
      const collar = new T.Mesh(this.geo.torusThin, guardMat);
      collar.scale.setScalar(0.24); collar.rotation.y = Math.PI / 2; collar.position.x = 2.08;
      const prong1 = new T.Mesh(this.geo.cone, edgeGlowMat);
      prong1.scale.set(0.1, 0.65, 0.08); prong1.rotation.z = -1.1; prong1.position.set(2.35, 0.28, 0);
      const prong2 = new T.Mesh(this.geo.cone, edgeGlowMat);
      prong2.scale.set(0.1, 0.65, 0.08); prong2.rotation.z = -2.05; prong2.position.set(2.35, -0.28, 0);
      grp.add(shaft, butt, tip, collar, prong1, prong2);
    } else if (wStyle === 'twin_daggers') {
      const hilt = new T.Mesh(this.geo.cyl, hiltMat);
      hilt.scale.set(0.05, 0.55, 0.05); hilt.rotation.z = Math.PI / 2; hilt.position.x = -0.1;
      const guard = new T.Mesh(this.geo.box, guardMat);
      guard.scale.set(0.1, 0.34, 0.14); guard.position.x = 0.16;
      const d1 = new T.Mesh(this.geo.cone, bladeMat);
      d1.scale.set(0.15, isOffhand ? 1.4 : 1.65, 0.07);
      d1.rotation.z = isOffhand ? Math.PI / 2 : -Math.PI / 2;
      d1.position.set(isOffhand ? -0.82 : 0.98, 0.04, 0);
      const aura = new T.Mesh(this.geo.box, edgeGlowMat);
      aura.scale.set(1.2, 0.05, 0.09);
      aura.position.set(isOffhand ? -0.7 : 0.85, 0.04, 0);
      grp.add(hilt, guard, d1, aura);
    } else if (wStyle === 'chakram') {
      const ring = new T.Mesh(this.geo.torus, bladeMat);
      ring.scale.setScalar(0.82); ring.position.set(0.95, 0, 0);
      const inner = new T.Mesh(this.geo.torusThin, edgeGlowMat);
      inner.scale.setScalar(0.55); inner.position.set(0.95, 0, 0);
      for (let b = 0; b < 4; b++) {
        const ang = (b * Math.PI) / 2;
        const fin = new T.Mesh(this.geo.cone, edgeGlowMat);
        fin.scale.set(0.14, 0.42, 0.06);
        fin.position.set(0.95 + Math.cos(ang) * 0.96, Math.sin(ang) * 0.96, 0);
        fin.rotation.z = ang - Math.PI / 2;
        grp.add(fin);
      }
      grp.add(ring, inner);
    } else {
      // Sleek Multi-Part 3D Anime Katana with Luminous Plasma Edge & Tapered Point
      const hilt = new T.Mesh(this.geo.cyl, hiltMat);
      hilt.scale.set(0.055, 0.72, 0.055); hilt.rotation.z = Math.PI / 2; hilt.position.x = -0.22;
      const tsuba = new T.Mesh(this.geo.cyl, guardMat);
      tsuba.scale.set(0.24, 0.08, 0.24); tsuba.rotation.z = Math.PI / 2; tsuba.position.x = 0.16;
      const blade = new T.Mesh(this.geo.box, bladeMat);
      blade.scale.set(2.25, 0.14, 0.05); blade.position.x = 1.32;
      const tip = new T.Mesh(this.geo.cone, bladeMat);
      tip.scale.set(0.09, 0.42, 0.05); tip.rotation.z = -Math.PI / 2; tip.position.x = 2.65;
      const edge = new T.Mesh(this.geo.box, edgeGlowMat);
      edge.scale.set(2.2, 0.045, 0.07); edge.position.set(1.32, -0.06, 0);
      grp.add(hilt, tsuba, blade, tip, edge);
    }

    // 3D Weapon Forge Visual Evolution (+1..+5): Luminous Forge Aura Ring & Orbiting Masterwork Crystals!
    let forgeAuraGrp = null;
    if (!isOffhand && forgeLv >= 1) {
      forgeAuraGrp = new T.Group();
      forgeAuraGrp.position.set(1.25, 0, 0);
      const auraCol = forgeLv >= 5 ? 0xfde047 : (forgeLv >= 3 ? 0xfb923c : glowHex);
      const auraMat = new T.MeshBasicMaterial({
        color: auraCol,
        transparent: true,
        opacity: Math.min(0.88, 0.34 + forgeLv * 0.11),
        blending: T.AdditiveBlending,
        depthWrite: false
      });
      const forgeRing = new T.Mesh(this.geo.torusThin, auraMat);
      forgeRing.scale.setScalar(0.24 + forgeLv * 0.035);
      forgeRing.rotation.y = Math.PI / 2;
      forgeAuraGrp.add(forgeRing);
      if (forgeLv >= 2) {
        const moteCount = Math.min(4, forgeLv);
        for (let m = 0; m < moteCount; m++) {
          const a = (m * Math.PI * 2) / moteCount;
          const mote = new T.Mesh(this.geo.octa, auraMat);
          mote.scale.setScalar(0.08 + forgeLv * 0.012);
          mote.position.set(0.35 * ((m % 2) ? 1 : -1), Math.sin(a) * 0.34, Math.cos(a) * 0.34);
          forgeAuraGrp.add(mote);
        }
      }
      grp.add(forgeAuraGrp);
    }

    grp.userData = { bladeTrail, trailMat, weaponStyle: wStyle, forgeAuraGrp, forgeLv };
    return grp;
  }

  createEntityRig(ent, game) {
    const T = this.THREE;
    const root = new T.Group();
    const scale = ent.isBoss ? 1.46 : (ent.isClone ? 0.92 : 1.1);

    const accentColor = ent.primaryColor || '#38bdf8';
    const trimHex = ent.scarfColor || '#991b1b';
    const outfitTexKey = `outfit_${ent.isBoss ? (ent.bossType || 'boss') : (ent.enemyType || ent.charId)}_${ent.outfitColor}_${trimHex}`;
    const outfitTex = this.getOutfitTexture(
      outfitTexKey,
      ent.outfitColor || '#1e293b',
      trimHex,
      accentColor,
      ent.isBoss ? 'boss' : (ent.charId === 'akane' || ent.enemyType === 'elite_samurai' ? 'samurai' : 'shinobi')
    );

    const toonMap = this.getToonGradientMap();
    const inkMat = this.getInkOutlineMaterial();
    const addInkOutline = (mesh, pad = 1.055) => {
      const shell = new T.Mesh(mesh.geometry, inkMat);
      shell.scale.copy(mesh.scale).multiplyScalar(pad);
      shell.position.copy(mesh.position);
      shell.rotation.copy(mesh.rotation);
      return shell;
    };

    // Stylized Anime Cel-Shaded Materials (Cloth, Hair, Skin) contrasted against Metallic PBR Armor & Gold Trim!
    const outfitMat = new T.MeshToonMaterial({ map: outfitTex, gradientMap: toonMap });
    const scarfMat = new T.MeshToonMaterial({ color: trimHex, gradientMap: toonMap, side: T.DoubleSide });
    const hairMat = new T.MeshToonMaterial({ color: ent.hairColor || '#fde047', gradientMap: toonMap });
    const legMat = new T.MeshToonMaterial({ color: 0x0f172a, gradientMap: toonMap });
    const armorMat = new T.MeshStandardMaterial({
      color: ent.isBoss ? 0x7f1d1d : (ent.charId === 'akane' ? 0x991b1b : (ent.charId === 'raika' ? 0x065f46 : 0x1e293b)),
      emissive: accentColor,
      emissiveIntensity: 0.24,
      metalness: 0.78,
      roughness: 0.24
    });
    const goldTrimMat = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.32, metalness: 0.88, roughness: 0.2 });
    const coreMat = new T.MeshBasicMaterial({ color: accentColor });

    // Procedural Expressive Anime Face Texture
    const eyeHexStr = (ent.charId === 'ren' || ent.charId === 'akane' || ent.isBoss)
      ? '#ef4444'
      : (ent.charId === 'yami' ? '#e879f9' : (ent.charId === 'raika' ? '#10b981' : (ent.charId === 'sora' ? '#22d3ee' : '#38bdf8')));
    let maskStyle = 'none';
    let markStyle = 'none';
    let skinHex = '#f5cfa8';
    if (ent.isBoss) {
      if (ent.bossType === 'zabuza_boss') maskStyle = 'bandage';
      else if (ent.bossType === 'orochi_boss') { maskStyle = 'serpent'; skinHex = '#e2e8f0'; }
      else if (ent.bossType === 'pain_boss') maskStyle = 'rinnegan';
      else if (ent.bossType === 'crimson_valkyrie') maskStyle = 'visor';
      else if (ent.bossType === 'eclipse_overlord' || ent.bossType === 'madara_boss') maskStyle = 'demon';
    } else if (!ent.isPlayer && ent.enemyType === 'rogue_jonin') {
      maskStyle = 'anbu';
    } else if (ent.isPlayer || ent.isClone) {
      markStyle = ent.charId;
    }

    const faceTexKey = `face_${ent.isBoss ? ent.bossType : (ent.enemyType || ent.charId)}_${maskStyle}_${eyeHexStr}`;
    const faceTex = this.getAnimeFaceTexture(faceTexKey, {
      skin: skinHex,
      eyeColor: ent.bossType === 'orochi_boss' ? '#facc15' : (ent.bossType === 'astral_empress' ? '#e879f9' : eyeHexStr),
      browColor: ent.hairColor || '#1e293b',
      maskStyle,
      markStyle
    });
    const headFaceMat = maskStyle === 'visor'
      ? new T.MeshStandardMaterial({ map: faceTex, roughness: 0.22, metalness: 0.82 })
      : new T.MeshToonMaterial({ map: faceTex, gradientMap: toonMap });
    const neckSkinMat = new T.MeshToonMaterial({ color: maskStyle === 'visor' ? 0x18181b : skinHex, gradientMap: toonMap });

    const bodyPivot = new T.Group();
    bodyPivot.rotation.order = 'YXZ';
    bodyPivot.scale.setScalar(scale);
    root.add(bodyPivot);

    // 1. Sleeker Heroic Articulated Legs (1:6.5 Athletic Anime Warrior Proportions!)
    const makeLeg = (zOff) => {
      const hip = new T.Group();
      hip.position.set(0, 1.24, zOff);

      const thigh = new T.Mesh(this.geo.limbTaper, legMat);
      thigh.scale.set(0.96, 0.64, 0.96);
      thigh.position.y = -0.32;
      thigh.castShadow = true;

      const kneePad = new T.Mesh(this.geo.sphereLow, armorMat);
      kneePad.scale.set(0.16, 0.13, 0.15);
      kneePad.position.set(0.08, -0.62, 0);

      const kneePivot = new T.Group();
      kneePivot.position.set(0, -0.62, 0);

      const shin = new T.Mesh(this.geo.limbTaper, armorMat);
      shin.scale.set(0.80, 0.58, 0.80);
      shin.position.y = -0.29;
      shin.castShadow = true;

      const boot = new T.Mesh(this.geo.box, legMat);
      boot.scale.set(0.42, 0.16, 0.21);
      boot.position.set(0.10, -0.58, 0);
      const bootTrim = new T.Mesh(this.geo.box, goldTrimMat);
      bootTrim.scale.set(0.19, 0.055, 0.23);
      bootTrim.position.set(0.21, -0.55, 0);

      kneePivot.add(shin, boot, bootTrim);
      hip.add(thigh, kneePad, kneePivot);
      hip.userData = { kneePivot };
      return hip;
    };
    const leftLeg = makeLeg(-0.19);
    const rightLeg = makeLeg(0.19);
    bodyPivot.add(leftLeg, rightLeg);

    // 2. Sculpted Pelvis, 4-Piece Animated Armored Hakama Tasset Flaps, Layered Torso Haori & Collar
    const pelvis = new T.Mesh(this.geo.pelvis, legMat);
    pelvis.position.y = 1.24;
    bodyPivot.add(pelvis);

    const tassets = [];
    const tassetConfigs = [
      { x: 0.32, z: 0, rx: 0, rz: -0.18, sx: 0.075, sy: 0.58, sz: 0.40 },
      { x: -0.32, z: 0, rx: 0, rz: 0.22, sx: 0.075, sy: 0.64, sz: 0.44 },
      { x: 0, z: -0.34, rx: -0.18, rz: 0, sx: 0.40, sy: 0.60, sz: 0.075 },
      { x: 0, z: 0.34, rx: 0.18, rz: 0, sx: 0.40, sy: 0.60, sz: 0.075 }
    ];
    for (const tc of tassetConfigs) {
      const tp = new T.Group();
      tp.position.set(tc.x, 1.26, tc.z);
      const plate = new T.Mesh(this.geo.box, outfitMat);
      plate.scale.set(tc.sx, tc.sy, tc.sz);
      plate.position.y = -tc.sy * 0.48;
      plate.castShadow = true;
      const trimEdge = new T.Mesh(this.geo.box, goldTrimMat);
      trimEdge.scale.set(tc.sx * 1.15, 0.055, tc.sz * 1.05);
      trimEdge.position.y = -tc.sy * 0.92;
      tp.add(plate, trimEdge);
      tp.rotation.set(tc.rx, 0, tc.rz);
      tp.userData = { baseRx: tc.rx, baseRz: tc.rz };
      bodyPivot.add(tp);
      tassets.push(tp);
    }

    const torso = new T.Mesh(this.geo.taperTorso, outfitMat);
    torso.scale.set(0.92, 1.04, 0.92);
    torso.position.y = 1.84;
    torso.castShadow = true;
    bodyPivot.add(torso, addInkOutline(torso, 1.05));

    // Sculpted Obi Belt + Buckle + Optional Katana Scabbard at Hip
    const obi = new T.Mesh(this.geo.cyl, scarfMat);
    obi.scale.set(0.43, 0.24, 0.43);
    obi.position.y = 1.24;
    const buckle = new T.Mesh(this.geo.box, goldTrimMat);
    buckle.scale.set(0.12, 0.18, 0.24);
    buckle.position.set(0.42, 1.24, 0);
    bodyPivot.add(obi, buckle);

    const isUnarmedRig = (ent.isPlayer || ent.isClone) && (!game || !game.equippedWeapon || game.equippedWeapon === 'none');
    const rigWeaponStyle = isUnarmedRig ? 'unarmed' : this.getEquippedWeaponStyle(ent, game);
    if (!ent.isBoss && !isUnarmedRig && (rigWeaponStyle === 'katana' || rigWeaponStyle === 'thunder_blade')) {
      const saya = new T.Mesh(this.geo.cyl, legMat);
      saya.scale.set(0.055, 1.85, 0.055);
      saya.rotation.set(0, 0, 1.25);
      saya.position.set(-0.32, 1.15, -0.44);
      bodyPivot.add(saya);
    }

    // Raised High Anime Collar + Layered Chestplate + Glowing Resonance Core
    const collar = new T.Mesh(this.geo.cyl, scarfMat);
    collar.scale.set(0.38, 0.22, 0.38);
    collar.position.y = 2.28;
    const chestPlate = new T.Mesh(this.geo.box, armorMat);
    chestPlate.scale.set(0.28, 0.52, 0.64);
    chestPlate.position.set(0.28, 1.84, 0);
    const core = new T.Mesh(this.geo.octa, coreMat);
    core.scale.set(0.15, 0.24, 0.13);
    core.position.set(0.46, 1.84, 0);
    bodyPivot.add(collar, chestPlate, core);

    // Layered Double-Tier Shoulder Pauldrons with Metallic Trim
    for (const sz of [-0.56, 0.56]) {
      const pGrp = new T.Group();
      pGrp.position.set(0, 2.2, sz);
      const pTop = new T.Mesh(this.geo.sphereLow, armorMat);
      pTop.scale.set(0.35, 0.22, 0.34);
      pTop.castShadow = true;
      const pTrim = new T.Mesh(this.geo.torusThin, goldTrimMat);
      pTrim.scale.setScalar(0.32);
      pTrim.rotation.x = Math.PI / 2;
      pTrim.position.y = -0.06;
      const pFlange = new T.Mesh(this.geo.box, armorMat);
      pFlange.scale.set(0.36, 0.08, 0.34);
      pFlange.position.set(0, -0.14, sz > 0 ? 0.12 : -0.12);
      pFlange.rotation.x = sz > 0 ? 0.45 : -0.45;
      pGrp.add(pTop, pTrim, pFlange);
      bodyPivot.add(pGrp);
    }

    // 3. 3-Segment Physics Flowing 3D Scarf / Twin Split Haori Coat-Tails
    const capeSeg1 = new T.Group();
    capeSeg1.position.set(-0.42, 2.18, 0);
    const cMesh1 = new T.Mesh(this.geo.box, scarfMat);
    cMesh1.scale.set(0.88, 0.11, 0.72);
    cMesh1.position.set(-0.42, -0.14, 0);
    cMesh1.rotation.z = 0.32;
    capeSeg1.add(cMesh1);

    const capeSeg2 = new T.Group();
    capeSeg2.position.set(-0.82, -0.28, 0);
    const cMesh2 = new T.Mesh(this.geo.box, scarfMat);
    cMesh2.scale.set(0.92, 0.09, 0.62);
    cMesh2.position.set(-0.44, -0.18, 0);
    cMesh2.rotation.z = 0.42;
    capeSeg2.add(cMesh2);

    const capeSeg3 = new T.Group();
    capeSeg3.position.set(-0.84, -0.34, 0);
    for (const tz of [-0.17, 0.17]) {
      const tail = new T.Mesh(this.geo.box, scarfMat);
      tail.scale.set(0.75, 0.07, 0.24);
      tail.position.set(-0.34, -0.14, tz);
      tail.rotation.z = 0.48;
      const tipTrim = new T.Mesh(this.geo.box, goldTrimMat);
      tipTrim.scale.set(0.14, 0.08, 0.25);
      tipTrim.position.set(-0.68, -0.3, tz);
      tipTrim.rotation.z = 0.48;
      capeSeg3.add(tail, tipTrim);
    }
    capeSeg2.add(capeSeg3);
    capeSeg1.add(capeSeg2);
    bodyPivot.add(capeSeg1);

    // 4. Articulated Left & Right Arms with Elbow Pivots, Armored Bracers & Off-Hand Gear
    const makeArm = (zOff, isRight) => {
      const shoulder = new T.Group();
      shoulder.position.set(isRight ? 0.08 : 0.0, 2.14, zOff);
      // YXZ Euler order: rotation.z raises/extends arm forward (+X), rotation.y sweeps horizontally (+Z right to -Z left)!
      shoulder.rotation.order = 'YXZ';

      const upper = new T.Mesh(this.geo.limbTaper, outfitMat);
      upper.scale.set(0.82, 0.48, 0.82);
      upper.position.y = -0.24;
      upper.castShadow = true;

      const elbowPivot = new T.Group();
      elbowPivot.position.set(0, -0.46, 0);

      const forearm = new T.Mesh(this.geo.limbTaper, armorMat);
      forearm.scale.set(0.76, 0.44, 0.76);
      forearm.position.y = -0.21;
      const cuff = new T.Mesh(this.geo.torusThin, goldTrimMat);
      cuff.scale.setScalar(0.14);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.36;
      const hand = new T.Mesh(this.geo.sphereLow, neckSkinMat);
      hand.scale.setScalar(0.12);
      hand.position.y = -0.45;

      elbowPivot.add(forearm, cuff, hand);
      shoulder.add(upper, elbowPivot);
      shoulder.userData = { elbowPivot };
      return shoulder;
    };

    const leftArm = makeArm(-0.58, false);
    const rightArm = makeArm(0.58, true);

    const weaponPivot = new T.Group();
    weaponPivot.position.set(0.1, -0.46, 0);
    weaponPivot.rotation.z = -1.2;
    const mainWeapon = this.buildWeaponMesh3D(ent, game, false);
    weaponPivot.add(mainWeapon);
    rightArm.userData.elbowPivot.add(weaponPivot);

    // Off-hand Twin Dagger for Yami (only when armed!), Martial-Arts Qi Knuckles when Unarmed, or Palm Orb!
    let fistAuraL = null;
    let fistAuraR = null;
    if (isUnarmedRig) {
      const knuckleMat = new T.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.42,
        blending: T.AdditiveBlending,
        depthWrite: false
      });
      fistAuraL = new T.Mesh(this.geo.sphereLow, knuckleMat);
      fistAuraL.scale.setScalar(0.18);
      fistAuraL.position.set(0.06, -0.46, 0);
      leftArm.userData.elbowPivot.add(fistAuraL);

      fistAuraR = new T.Mesh(this.geo.sphereLow, knuckleMat.clone());
      fistAuraR.scale.setScalar(0.18);
      fistAuraR.position.set(0.06, -0.46, 0);
      rightArm.userData.elbowPivot.add(fistAuraR);
    } else if (!ent.isBoss && rigWeaponStyle === 'twin_daggers') {
      const offPivot = new T.Group();
      offPivot.position.set(0.06, -0.46, 0);
      offPivot.add(this.buildWeaponMesh3D(ent, game, true));
      leftArm.userData.elbowPivot.add(offPivot);
    } else if (!ent.isBoss && (ent.charId === 'sora' || ent.charId === 'kaito')) {
      const palmOrb = new T.Mesh(this.geo.octa, new T.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.78, blending: T.AdditiveBlending }));
      palmOrb.scale.setScalar(0.16);
      palmOrb.position.set(0.1, -0.48, 0);
      leftArm.userData.elbowPivot.add(palmOrb);
    }
    bodyPivot.add(leftArm, rightArm);

    // 5. Sculpted Neck + Heroic Proportioned Cel-Shaded 3D Anime Head + Ink Outline + Multi-Layered Hair
    const neck = new T.Mesh(this.geo.cyl, neckSkinMat);
    neck.scale.set(0.14, 0.22, 0.14);
    neck.position.set(0.04, 2.46, 0);
    bodyPivot.add(neck);

    const headGrp = new T.Group();
    headGrp.rotation.order = 'YXZ';
    headGrp.position.set(0.05, 2.78, 0);
    headGrp.scale.setScalar(0.84);

    const head = new T.Mesh(this.geo.headSphere, headFaceMat);
    head.scale.set(0.44, 0.46, 0.42);
    head.castShadow = true;
    headGrp.add(head, addInkOutline(head, 1.055));

    // Shinobi Headband + Engraved Plate (skip for Valkyrie Mecha Helmet & Tsukuyomi Crown)
    if (!(ent.isBoss && (ent.bossType === 'crimson_valkyrie' || ent.bossType === 'astral_empress'))) {
      const band = new T.Mesh(this.geo.cyl, new T.MeshStandardMaterial({ color: ent.isBoss ? 0x090b12 : 0x1e293b, roughness: 0.55 }));
      band.scale.set(0.465, 0.13, 0.455);
      band.position.y = 0.16;
      const plate = new T.Mesh(this.geo.box, new T.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 }));
      plate.scale.set(0.1, 0.12, 0.34);
      plate.position.set(0.43, 0.16, 0);
      const gem = new T.Mesh(this.geo.box, coreMat);
      gem.scale.set(0.12, 0.05, 0.18);
      gem.position.set(0.44, 0.16, 0);
      headGrp.add(band, plate, gem);
    }

    // Helper for sculpted hair spikes + animated hair tail pivot
    const addSpike = (x, y, z, rx, ry, rz, sx, sy, mat = hairMat, parent = headGrp) => {
      const sp = new T.Mesh(this.geo.cone, mat);
      sp.scale.set(sx, sy, sx);
      sp.position.set(x, y, z);
      sp.rotation.set(rx, ry, rz);
      sp.castShadow = true;
      parent.add(sp);
      return sp;
    };

    const hairTailPivot = new T.Group();
    hairTailPivot.position.set(-0.42, 0.16, 0);
    headGrp.add(hairTailPivot);

    // Layered Hair Cap & Cheek Framing Locks (for anime silhouette!)
    if (!(ent.isBoss && ent.bossType === 'crimson_valkyrie')) {
      const cap = new T.Mesh(this.geo.sphere, hairMat);
      cap.scale.set(0.48, 0.38, 0.47);
      cap.position.set(-0.04, 0.21, 0);
      headGrp.add(cap);
      // Side anime cheek locks framing the face
      addSpike(0.18, -0.05, -0.36, -0.15, 0, 3.0, 0.13, 0.56);
      addSpike(0.18, -0.05, 0.36, 0.15, 0, 3.0, 0.13, 0.56);
    }

    if (ent.isBoss && ent.bossType === 'crimson_valkyrie') {
      // Sculpted Valkyrie Winged Mecha Helmet!
      const helm = new T.Mesh(this.geo.sphere, armorMat);
      helm.scale.set(0.51, 0.52, 0.48);
      helm.position.set(-0.02, 0.06, 0);
      headGrp.add(helm);
      for (const side of [-1, 1]) {
        addSpike(-0.05, 0.38, side * 0.44, side * 0.65, 0, 0.72, 0.14, 0.92, goldTrimMat);
        addSpike(-0.22, 0.22, side * 0.48, side * 0.85, 0, 0.95, 0.11, 0.72, coreMat);
      }
    } else if (ent.isBoss && ent.bossType === 'madara_boss') {
      // Massive Wild Spiked Obsidian Mane (Mukuro)
      for (let m = 0; m < 7; m++) {
        const ang = (m - 3) * 0.28;
        addSpike(-0.46, 0.26 - Math.abs(ang) * 0.2, Math.sin(ang) * 0.45, ang * 0.6, 0, 1.9 + Math.abs(ang) * 0.4, 0.24, 1.35, hairMat, hairTailPivot);
      }
      addSpike(0.28, 0.48, 0, 0, 0, -0.5, 0.24, 0.82);
    } else if (ent.charId === 'sora') {
      // Twin Cascading Animated Crystal Hair-Tails + Sculpted Bangs
      addSpike(-0.06, -0.36, -0.34, 0.22, 0, 2.75, 0.21, 1.25, hairMat, hairTailPivot);
      addSpike(-0.06, -0.36, 0.34, -0.22, 0, 2.75, 0.21, 1.25, hairMat, hairTailPivot);
      addSpike(0.32, 0.36, -0.14, -0.1, 0, -0.75, 0.15, 0.45);
      addSpike(0.32, 0.36, 0.14, 0.1, 0, -0.75, 0.15, 0.45);
    } else if (ent.charId === 'raika' || ent.charId === 'akane') {
      // High Flowing Battle Ponytail (Animated!) + Fiery/Emerald Bangs
      const tie = new T.Mesh(this.geo.torusThin, goldTrimMat);
      tie.scale.setScalar(0.16); tie.rotation.y = Math.PI / 2;
      hairTailPivot.add(tie);
      addSpike(-0.28, 0.02, 0, 0, 0, 2.25, 0.26, 1.55, hairMat, hairTailPivot);
      addSpike(-0.24, -0.22, -0.1, 0.12, 0, 2.5, 0.18, 1.15, hairMat, hairTailPivot);
      addSpike(0.3, 0.42, 0, 0, 0, -0.55, 0.2, 0.56);
      addSpike(-0.1, 0.56, 0, 0, 0, 0.28, 0.22, 0.65);
    } else if (ent.charId === 'yami') {
      // Asymmetrical Void Assassin Hair + Glowing Neon Magenta Lock
      addSpike(-0.1, -0.12, 0, 0, 0, 2.35, 0.28, 0.96, hairMat, hairTailPivot);
      addSpike(0.28, 0.36, 0.2, 0.22, 0, -0.72, 0.16, 0.64, new T.MeshBasicMaterial({ color: 0xf0abfc }));
      addSpike(0.22, 0.48, -0.14, -0.18, 0, -0.45, 0.2, 0.58);
    } else {
      // Kaito / Ren / Nagami Sculpted Spiky Anime Hair + Animated Headband Ribbon Tails!
      const tipMat = (ent.charId === 'ren' && !ent.isBoss)
        ? new T.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x991b1b, emissiveIntensity: 0.45 })
        : hairMat;
      addSpike(-0.36, 0.42, 0, 0, 0, 0.85, 0.26, 0.88, tipMat);
      addSpike(-0.08, 0.66, 0, 0, 0, 0.18, 0.26, 0.92);
      addSpike(0.24, 0.56, 0, 0, 0, -0.46, 0.24, 0.74);
      addSpike(-0.18, 0.48, -0.3, -0.45, 0, 0.45, 0.22, 0.7);
      addSpike(-0.18, 0.48, 0.3, 0.45, 0, 0.45, 0.22, 0.7);
      // Animated Headband Tails streaming behind head
      const ribMat = new T.MeshBasicMaterial({ color: ent.isBoss ? 0xef4444 : 0x38bdf8, side: T.DoubleSide });
      for (const rz of [-0.1, 0.1]) {
        const rib = new T.Mesh(this.geo.box, ribMat);
        rib.scale.set(0.75, 0.06, 0.09);
        rib.position.set(-0.36, -0.04, rz);
        rib.rotation.z = 0.28;
        hairTailPivot.add(rib);
      }
    }

    // 6. Enemy Archetype Accessories
    let guardDome = null;
    if (!ent.isPlayer && !ent.isBoss && ent.enemyType) {
      if (ent.enemyType === 'archer') {
        const hat = new T.Mesh(this.geo.cone, new T.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 }));
        hat.scale.set(1.02, 0.48, 1.02); hat.position.y = 0.48;
        headGrp.add(hat);
      } else if (ent.enemyType === 'elite_samurai') {
        addSpike(0.18, 0.65, -0.26, -0.35, 0, -0.25, 0.11, 0.72, goldTrimMat);
        addSpike(0.18, 0.65, 0.26, 0.35, 0, -0.25, 0.11, 0.72, goldTrimMat);
        guardDome = new T.Mesh(
          this.geo.sphere,
          new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26, blending: T.AdditiveBlending, depthWrite: false })
        );
        guardDome.scale.setScalar(1.9); guardDome.position.y = 1.65; guardDome.visible = false;
        bodyPivot.add(guardDome);
      } else if (ent.enemyType === 'bomber') {
        const bomb = new T.Mesh(this.geo.sphereLow, new T.MeshStandardMaterial({ color: 0x292524, emissive: 0xef4444, emissiveIntensity: 0.45 }));
        bomb.scale.setScalar(0.55); bomb.position.set(-0.62, 1.72, 0);
        bodyPivot.add(bomb);
      }
    }

    bodyPivot.add(headGrp);

    // 7. Signature Orbiting 3D Halo / Iconic Boss Back Constructs (All 7 Bosses + All 6 Heroes!)
    let haloGrp = null;
    if (ent.isBoss) {
      haloGrp = new T.Group();
      haloGrp.position.set(-0.56, 2.2, 0);
      const bRing = new T.Mesh(this.geo.torusThin, new T.MeshBasicMaterial({ color: ent.scarfColor || '#ef4444', blending: T.AdditiveBlending }));
      bRing.scale.setScalar(1.52); bRing.rotation.y = Math.PI / 2;
      haloGrp.add(bRing);

      // 6 Orbiting Truth-Seeking / Sovereign Orbs
      const orbMat = new T.MeshStandardMaterial({ color: 0x090b12, emissive: 0xfde047, emissiveIntensity: 0.75, metalness: 0.85 });
      for (let o = 0; o < 6; o++) {
        const a = (o * Math.PI) / 3;
        const orb = new T.Mesh(this.geo.sphereLow, orbMat);
        orb.scale.setScalar(0.2);
        orb.position.set(0, Math.sin(a) * 1.52, Math.cos(a) * 1.52);
        haloGrp.add(orb);
      }

      if (ent.bossType === 'crimson_valkyrie') {
        // 6-Blade Articulated Crimson Mecha Jet-Wings!
        const wMat = new T.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0xef4444, emissiveIntensity: 0.85, metalness: 0.78 });
        const glowTip = new T.MeshBasicMaterial({ color: 0xfde047, blending: T.AdditiveBlending });
        for (const side of [-1, 1]) {
          for (let k = 0; k < 3; k++) {
            const wing = new T.Mesh(this.geo.box, wMat);
            wing.scale.set(0.16, 0.24, 2.55 - k * 0.28);
            wing.position.set(-0.32, 0.55 - k * 0.45, side * (1.35 + k * 0.2));
            wing.rotation.x = side * (0.3 - k * 0.16);
            const jet = new T.Mesh(this.geo.box, glowTip);
            jet.scale.set(0.2, 0.08, 2.35 - k * 0.28);
            jet.position.copy(wing.position);
            jet.rotation.copy(wing.rotation);
            haloGrp.add(wing, jet);
          }
        }
      } else if (ent.bossType === 'astral_empress') {
        // Royal Astral Crescent Crown + Sweeping Starlight Energy Wings
        const crown = new T.Mesh(this.geo.torusThin, goldTrimMat);
        crown.scale.setScalar(0.46); crown.position.set(0.05, 0.62, 0); crown.rotation.x = 1.25;
        headGrp.add(crown);
        const wingMat = new T.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.42, blending: T.AdditiveBlending, side: T.DoubleSide });
        for (const side of [-1, 1]) {
          for (let k = 0; k < 2; k++) {
            const aw = new T.Mesh(this.geo.cone, wingMat);
            aw.scale.set(0.32, 2.8 - k * 0.5, 0.9);
            aw.position.set(-0.2, 0.4 - k * 0.5, side * (1.2 + k * 0.25));
            aw.rotation.set(side * (1.15 - k * 0.22), 0, 0.4);
            haloGrp.add(aw);
          }
        }
      } else if (ent.bossType === 'eclipse_overlord') {
        // Giant Blazing Black-Sun Eclipse Corona + Horned Crown
        const sunCore = new T.Mesh(this.geo.sphereLow, new T.MeshBasicMaterial({ color: 0x09090b }));
        sunCore.scale.setScalar(0.95);
        const corona = new T.Mesh(this.geo.torus, new T.MeshBasicMaterial({ color: 0xfbbf24, blending: T.AdditiveBlending }));
        corona.scale.setScalar(1.18); corona.rotation.y = Math.PI / 2;
        haloGrp.add(sunCore, corona);
        for (let s = 0; s < 8; s++) {
          const ang = (s * Math.PI) / 4;
          const flare = new T.Mesh(this.geo.cone, new T.MeshBasicMaterial({ color: 0xf97316, blending: T.AdditiveBlending }));
          flare.scale.set(0.18, 0.95, 0.18);
          flare.position.set(0, Math.sin(ang) * 1.65, Math.cos(ang) * 1.65);
          flare.rotation.x = -ang + Math.PI / 2;
          haloGrp.add(flare);
        }
        addSpike(0.15, 0.72, -0.28, -0.45, 0, -0.25, 0.12, 0.88, goldTrimMat);
        addSpike(0.15, 0.72, 0.28, 0.45, 0, -0.25, 0.12, 0.88, goldTrimMat);
      } else if (ent.bossType === 'orochi_boss') {
        // Twin Glowing Purple 3D Serpent Energy Constructs behind shoulders
        const serpMat = new T.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.72, blending: T.AdditiveBlending });
        for (const side of [-1, 1]) {
          const sNeck = new T.Mesh(this.geo.torus, serpMat);
          sNeck.scale.setScalar(0.85);
          sNeck.position.set(-0.2, 0.55, side * 1.15);
          const sHead = new T.Mesh(this.geo.cone, goldTrimMat);
          sHead.scale.set(0.28, 0.75, 0.28);
          sHead.rotation.z = -Math.PI / 2;
          sHead.position.set(0.35, 1.15, side * 1.15);
          haloGrp.add(sNeck, sHead);
        }
      } else if (ent.bossType === 'madara_boss') {
        // Susanoo Spectral Rib Horns
        const susMat = new T.MeshBasicMaterial({ color: 0xe879f9, blending: T.AdditiveBlending });
        addSpike(0.15, 0.75, -0.28, -0.45, 0, -0.25, 0.13, 0.92, susMat);
        addSpike(0.15, 0.75, 0.28, 0.45, 0, -0.25, 0.13, 0.92, susMat);
      }
      bodyPivot.add(haloGrp);
    } else if (ent.isPlayer || ent.isClone) {
      // Every Hero gets a Signature 3D Elemental Resonance Back Ornament!
      haloGrp = new T.Group();
      haloGrp.position.set(-0.46, 2.04, 0);
      if (ent.charId === 'sora') {
        const iMat = new T.MeshBasicMaterial({ color: 0x67e8f9, blending: T.AdditiveBlending });
        for (let c = 0; c < 4; c++) {
          const a = (c * Math.PI) / 2;
          const cr = new T.Mesh(this.geo.octa, iMat);
          cr.scale.set(0.16, 0.36, 0.16);
          cr.position.set(Math.cos(a) * 1.18, Math.sin(a) * 0.38, Math.sin(a) * 1.18);
          haloGrp.add(cr);
        }
      } else if (ent.charId === 'kaito') {
        const tMat = new T.MeshBasicMaterial({ color: 0x38bdf8, blending: T.AdditiveBlending });
        for (let c = 0; c < 3; c++) {
          const a = (c * Math.PI * 2) / 3;
          const spark = new T.Mesh(this.geo.octa, tMat);
          spark.scale.set(0.14, 0.26, 0.14);
          spark.position.set(0, Math.sin(a) * 1.05, Math.cos(a) * 1.05);
          haloGrp.add(spark);
        }
      } else if (ent.charId === 'ren') {
        const fMat = new T.MeshBasicMaterial({ color: 0xf43f5e, blending: T.AdditiveBlending });
        const fRing = new T.Mesh(this.geo.torusThin, fMat);
        fRing.scale.setScalar(0.95); fRing.rotation.y = Math.PI / 2;
        haloGrp.add(fRing);
      } else {
        const hCol = ent.charId === 'yami' ? 0xd946ef : (ent.charId === 'raika' ? 0x34d399 : 0xef4444);
        const hRing = new T.Mesh(this.geo.torusThin, new T.MeshBasicMaterial({ color: hCol, blending: T.AdditiveBlending }));
        hRing.scale.setScalar(1.08); hRing.rotation.y = Math.PI / 2;
        haloGrp.add(hRing);
      }
      bodyPivot.add(haloGrp);
    }

    // 7b. Soft Grounded 3D Contact Shadow Disc beneath EVERY Entity (prevents floating look & scales with altitude!)
    const contactShadow = new T.Mesh(
      this.geo.disc,
      new T.MeshBasicMaterial({
        color: 0x020617,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.46,
        depthWrite: false
      })
    );
    contactShadow.scale.setScalar(ent.isBoss ? 1.85 : (ent.isClone ? 0.92 : 1.12));
    contactShadow.position.y = 0.024;
    root.add(contactShadow);

    // 8. Ground Resonance Ring for Player & Clones + Boss Enrage Storm Ring
    let baseRing = null;
    if (ent.isPlayer || ent.isClone) {
      baseRing = new T.Mesh(
        this.geo.ring,
        new T.MeshBasicMaterial({
          color: ent.isClone ? 0xa855f7 : 0x38bdf8,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.8,
          blending: T.AdditiveBlending,
          depthWrite: false
        })
      );
      baseRing.scale.setScalar(ent.isPlayer ? 1.8 : 1.25);
      baseRing.position.y = 0.06;
      root.add(baseRing);
    }

    let enrageRing = null;
    if (ent.isBoss) {
      enrageRing = new T.Mesh(
        this.geo.ring,
        new T.MeshBasicMaterial({
          color: 0xef4444,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.78,
          blending: T.AdditiveBlending,
          depthWrite: false
        })
      );
      enrageRing.scale.setScalar(3.3);
      enrageRing.position.y = 0.07;
      enrageRing.visible = false;
      root.add(enrageRing);
    }

    // 9. Frozen / Time-Stop Translucent 3D Ice Crystal Cage
    const freezeCage = new T.Mesh(
      this.geo.octa,
      new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthWrite: false })
    );
    freezeCage.scale.set(1.25, 2.25, 1.25);
    freezeCage.position.y = 1.65;
    freezeCage.visible = false;
    bodyPivot.add(freezeCage);

    this.entityGroup.add(root);
    return {
      root,
      bodyPivot,
      leftLeg,
      rightLeg,
      leftKnee: leftLeg.userData.kneePivot,
      rightKnee: rightLeg.userData.kneePivot,
      leftArm,
      rightArm,
      leftElbow: leftArm.userData.elbowPivot,
      rightElbow: rightArm.userData.elbowPivot,
      weaponPivot,
      bladeTrail: mainWeapon.userData.bladeTrail,
      trailMat: mainWeapon.userData.trailMat,
      forgeAuraGrp: mainWeapon.userData.forgeAuraGrp || null,
      weaponForgeLv: mainWeapon.userData.forgeLv || 0,
      contactShadow,
      capeSeg1,
      capeSeg2,
      capeSeg3,
      hairTailPivot,
      tassets,
      headGrp,
      haloGrp,
      baseRing,
      enrageRing,
      guardDome,
      freezeCage,
      outfitMat,
      armorMat,
      charId: ent.charId,
      bossType: ent.bossType || null,
      isUnarmed: isUnarmedRig,
      weaponStyle: rigWeaponStyle,
      fistAuraL,
      fistAuraR,
      equippedWeapon: game ? (game.equippedWeapon || 'none') : 'none',
      yaw: ent.dir >= 0 ? 0 : Math.PI,
      stridePhase: 0,
      lastWorldX: null,
      lastWorldZ: null,
      bankAngle: 0,
      leanPitch: 0,
      capeLagY: 0,
      lastStepHalf: 0
    };
  }

  disposeEntityRig(rig) {
    if (!rig || !rig.root) return;
    const disposed = new Set();
    rig.root.traverse((obj) => {
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && m !== this._inkOutlineMat && !disposed.has(m)) {
            disposed.add(m);
            if (typeof m.dispose === 'function') m.dispose();
          }
        });
      }
    });
    this.entityGroup.remove(rig.root);
  }

  syncEntityRig(ent, game) {
    let rig = this.entityRigs.get(ent);
    const curWpnId = (game && game.equippedWeapon) || 'none';
    const curForgeLv = ((ent.isPlayer || ent.isClone) && game && game.getWeaponForgeLevel && curWpnId !== 'none')
      ? game.getWeaponForgeLevel(curWpnId)
      : 0;
    const needRebuild = rig && (
      rig.charId !== ent.charId ||
      rig.bossType !== (ent.bossType || null) ||
      ((ent.isPlayer || ent.isClone) && (rig.equippedWeapon !== curWpnId || (rig.weaponForgeLv || 0) !== curForgeLv))
    );
    if (needRebuild) {
      this.disposeEntityRig(rig);
      this.entityRigs.delete(ent);
      rig = null;
    }
    if (!rig) {
      rig = this.createEntityRig(ent, game);
      this.entityRigs.set(ent, rig);
    }

    const pos = this.toWorld(ent.x, ent.y, ent.z, game);
    const prevWX = rig.lastWorldX !== null ? rig.lastWorldX : pos.x;
    const prevWZ = rig.lastWorldZ !== null ? rig.lastWorldZ : pos.z;
    const stepDist = Math.hypot(pos.x - prevWX, pos.z - prevWZ);
    rig.lastWorldX = pos.x;
    rig.lastWorldZ = pos.z;
    if (stepDist > 0.002 && stepDist < 2.5) {
      rig.stridePhase = (rig.stridePhase || 0) + stepDist * 2.55;
    }

    rig.root.position.set(pos.x, pos.y, pos.z);
    rig.root.visible = true;

    // Smooth 360° 3D turning yaw + Turn Banking & Centrifugal Inertia!
    const targetYaw = (typeof ent.facingAngle === 'number' && !Number.isNaN(ent.facingAngle))
      ? -ent.facingAngle
      : (ent.dir >= 0 ? 0 : Math.PI);
    let diff = targetYaw - rig.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const yawStep = diff * 0.28;
    rig.yaw += yawStep;

    // High-Fluidity Keyframed 3D Anime Kinematics (Distance-Driven Stride + Banking + Windup->Whip->Follow-Through!)
    const t = ent.animTime || 0;
    const isRun = ent.state === 'run';
    const isDash = ent.state === 'dash';
    const isUlt = ent.state === 'ult';
    const isAtk = ent.state === 'attack' || ent.state === 'heavy' || ent.state === 'skill';
    const isWindup = !ent.isPlayer && (ent.state === 'windup' || (ent.attackWindupTimer || 0) > 0);
    const isAir = (ent.z || 0) > 12;
    const spdRatio = Math.max(0, Math.min(1.35, ent.moveSpeedRatio !== undefined ? ent.moveSpeedRatio : (isRun ? 1.0 : 0)));
    const runBlend = isRun ? Math.max(0.2, Math.min(1.25, spdRatio)) : (ent.state === 'idle' ? Math.min(0.45, spdRatio) : 0);
    const isSprint = isRun && (ent.isSprinting || spdRatio > 1.04);

    // Rhythmic Footstep Dust Puffs + Subtle Stone Footstep SFX on temple flagstones!
    if (ent.isPlayer && isRun && !isAir && spdRatio > 0.52) {
      const halfStep = Math.floor(rig.stridePhase / Math.PI);
      if (halfStep !== rig.lastStepHalf) {
        rig.lastStepHalf = halfStep;
        if (window.VFX && window.VFX.particles && window.VFX.particles.length < 180) {
          window.VFX.spawnSmokePuff(ent.x, ent.y, 1, isSprint ? 3 : 2, 'rgba(203, 213, 225, 0.5)');
        }
        if (window.SFX && window.SFX.playFootstep) {
          window.SFX.playFootstep(isSprint);
        }
      }
      // Subtle 3D Sprint / Dash Wind-Streak Trails streaming behind the hero!
      if ((isSprint || isDash) && Math.random() < (isDash ? 0.85 : 0.38) && window.VFX && window.VFX.particles && window.VFX.particles.length < 185) {
        const ang = typeof ent.facingAngle === 'number' ? ent.facingAngle : (ent.dir >= 0 ? 0 : Math.PI);
        const side = (Math.random() - 0.5) * 28;
        window.VFX.particles.push({
          type: 'streak',
          x: ent.x - Math.cos(ang) * 18 - Math.sin(ang) * side,
          y: ent.y - Math.sin(ang) * 11 + Math.cos(ang) * side * 0.55,
          z: (ent.z || 0) + 18 + Math.random() * 34,
          vx: -Math.cos(ang) * (isDash ? 5.2 : 2.6),
          vy: -Math.sin(ang) * (isDash ? 2.8 : 1.4),
          vz: (Math.random() - 0.5) * 0.6,
          size: isDash ? 4.2 : 2.8,
          color: isDash ? (ent.primaryColor || '#38bdf8') : '#e2e8f0',
          life: 0.16,
          maxLife: 0.16,
          gravity: 0
        });
      }
    }

    // Normalized action progress p in [0..1]
    const rawP = isAtk
      ? Math.max(0, Math.min(1, 1 - (ent.stateTimer || 0) / Math.max(0.06, ent.stateMaxTimer || 0.28)))
      : 0;
    // Punchy anime whip-slash curve: brief windup (0..0.16), explosive strike (0.16..0.52), smooth follow-through (0.52..1.0)
    const whipCurve = (p) => {
      if (p < 0.16) return (p / 0.16) * -0.14;
      const k = Math.min(1, (p - 0.16) / 0.38);
      const easeOut = 1 - Math.pow(1 - k, 3);
      return -0.14 + easeOut * 1.14;
    };
    const w = whipCurve(rawP);
    const lerp = (a, b, f) => a + (b - a) * f;
    const smoothTo = (obj, prop, target, alpha = 0.42) => {
      if (obj) obj[prop] += (target - obj[prop]) * alpha;
    };

    const isStaggered = (ent.hitStunTimer || 0) > 0;
    const isBroken = (ent.brokenTimer || 0) > 0;
    let torsoTwist = 0;
    let extraBob = 0;
    let extraTilt = 0;
    let legLTarget = 0.08;
    let legRTarget = -0.06;
    let kneeLTarget = -0.14;
    let kneeRTarget = -0.14;

    // Distance-Driven Hip + Knee Stride Kinematics (ZERO foot skating!)
    const strideSin = Math.sin(rig.stridePhase);
    const strideCos = Math.cos(rig.stridePhase);
    const legAng = runBlend > 0.04
      ? strideSin * (isSprint ? 1.02 : 0.84) * Math.min(1, runBlend)
      : (isAir ? 0.42 : 0);

    if (isDash) {
      // Explosive Aerodynamic Shinobi Dash Lunge!
      legRTarget = 0.88;
      kneeRTarget = -0.95;
      legLTarget = -0.92;
      kneeLTarget = -0.32;
    } else if (runBlend > 0.04) {
      legLTarget = -legAng;
      legRTarget = legAng;
      // Natural trailing knee tuck on swing phase + slight impact flex on plant!
      kneeLTarget = -0.12 - Math.max(0, strideCos) * (isSprint ? 1.25 : 1.02) * Math.min(1, runBlend);
      kneeRTarget = -0.12 - Math.max(0, -strideCos) * (isSprint ? 1.25 : 1.02) * Math.min(1, runBlend);
      // Organic pelvic counter-rotation during run/sprint
      torsoTwist = strideSin * (isSprint ? 0.16 : 0.11) * Math.min(1, runBlend);
    } else if (isAir) {
      legLTarget = -0.42; legRTarget = 0.48;
      kneeLTarget = -0.78; kneeRTarget = -0.52;
    } else {
      // Living Athletic Combat-Ready Idle Stance (gentle weight shift & knee poise!)
      const breathe = Math.sin(t * 3.2);
      legLTarget = 0.10;
      legRTarget = -0.10;
      kneeLTarget = -0.14 + breathe * 0.025;
      kneeRTarget = -0.14 + breathe * 0.025;
      torsoTwist = -0.14 + Math.sin(t * 1.9) * 0.04;
    }

    // Target arm/weapon poses
    let lArmX = 0, lArmY = 0, lArmZ = 0, lElbZ = 0.28;
    let rArmX = 0, rArmY = 0, rArmZ = 0.35, rElbZ = 0.32;
    let wpnZ = -1.05;
    let wpnX = 0;
    const blend = isAtk ? 0.58 : 0.32;

    if (rig.isUnarmed) {
      if (isAtk) {
        const step = ent.state === 'heavy' ? 5 : (ent.state === 'skill' ? 5 : (ent.comboStep || 1));
        if (step === 1) {
          // 1: Left Straight Jab (chamber -> snap forward + torso twist right!)
          const ext = Math.max(0, Math.min(1, w));
          torsoTwist = lerp(0.32, -0.44, ext);
          lArmZ = lerp(0.45, 1.56, ext);
          lArmY = lerp(0.28, -0.14, ext);
          lElbZ = lerp(1.48, 0.06, ext);
          rArmZ = 0.68; rArmY = -0.18; rElbZ = 1.42;
          legLTarget = 0.42; legRTarget = -0.36; kneeLTarget = -0.32; kneeRTarget = -0.18;
          extraTilt = -0.14 * ext;
        } else if (step === 2) {
          // 2: Right Straight Cross (snaps straight across with opposite hip drive!)
          const ext = Math.max(0, Math.min(1, w));
          torsoTwist = lerp(-0.36, 0.52, ext);
          rArmZ = lerp(0.42, 1.60, ext);
          rArmY = lerp(-0.28, 0.16, ext);
          rElbZ = lerp(1.50, 0.06, ext);
          lArmZ = 0.58; lArmY = 0.24; lElbZ = 1.45;
          legRTarget = 0.45; legLTarget = -0.38; kneeRTarget = -0.35; kneeLTarget = -0.20;
          extraTilt = -0.18 * ext;
        } else if (step === 3) {
          // 3: Wide Sweeping Horizontal Right Hook (sweeps across horizontally, NOT up-down!)
          torsoTwist = lerp(-0.55, 0.68, w);
          rArmZ = 1.46;
          rArmY = lerp(-1.28, 1.05, w);
          rElbZ = 0.92;
          lArmZ = 0.62; lArmY = 0.35; lElbZ = 1.42;
          legRTarget = 0.35; legLTarget = -0.35; kneeLTarget = -0.32; kneeRTarget = -0.28;
          extraTilt = -0.12;
        } else if (step === 4) {
          // 4: High Martial-Arts Rising Kick + Uppercut Launcher!
          const ext = Math.max(0, Math.min(1, w));
          torsoTwist = lerp(-0.35, 0.45, ext);
          legRTarget = lerp(-0.25, 1.55, ext);
          kneeRTarget = lerp(-1.1, -0.08, ext);
          legLTarget = -0.28; kneeLTarget = -0.22;
          rArmZ = lerp(0.55, 1.92, ext);
          rArmY = lerp(-0.45, 0.35, ext);
          rElbZ = lerp(1.2, 0.45, ext);
          lArmZ = 0.25; lArmY = 0.55; lElbZ = 1.1;
          extraBob = 0.26 * Math.sin(rawP * Math.PI);
          extraTilt = 0.22 * ext;
        } else {
          // 5 / Heavy / Skill: Coiled Double-Palm Qi Blast Thrust!
          const coil = rawP < 0.24 ? rawP / 0.24 : 1;
          const thrust = rawP < 0.24 ? 0 : Math.min(1, (rawP - 0.24) / 0.36);
          const easeT = 1 - Math.pow(1 - thrust, 3);
          torsoTwist = 0;
          lArmZ = rawP < 0.24 ? lerp(0.5, -0.25, coil) : lerp(-0.25, 1.58, easeT);
          rArmZ = lArmZ;
          lArmY = rawP < 0.24 ? 0.32 : lerp(0.32, -0.12, easeT);
          rArmY = rawP < 0.24 ? -0.32 : lerp(-0.32, 0.12, easeT);
          lElbZ = rawP < 0.24 ? 1.52 : lerp(1.52, 0.08, easeT);
          rElbZ = lElbZ;
          legLTarget = 0.55; legRTarget = -0.48; kneeLTarget = -0.45; kneeRTarget = -0.18;
          extraTilt = rawP < 0.24 ? 0.16 * coil : lerp(0.16, -0.28, easeT);
        }
      } else if (isWindup) {
        // Dramatic Coiled-Back Melee Telegraph Windup (visually readable for skill-based Perfect Dodge!)
        const wProg = 1 - Math.max(0, (ent.attackWindupTimer || 0) / Math.max(0.1, ent.attackWindupMax || 0.36));
        torsoTwist = -0.68 * (0.6 + wProg * 0.4);
        rArmZ = 2.38 + wProg * 0.24;
        rArmY = -0.78;
        rElbZ = 0.28;
        wpnZ = -1.25;
        lArmZ = 1.45; lArmY = 0.45; lElbZ = 0.65;
        legRTarget = -0.35; legLTarget = 0.42; kneeRTarget = -0.35; kneeLTarget = -0.32;
        extraTilt = 0.16;
      } else if (isUlt) {
        lArmZ = 1.95; rArmZ = 1.95; lArmY = -0.35; rArmY = 0.35; lElbZ = 0.35; rElbZ = 0.35;
      } else if (isDash) {
        // Aerodynamic Shinobi Dash Arms (swept sleekly back!)
        lArmZ = -0.78; lArmY = 0.25; lElbZ = 0.42;
        rArmZ = -0.85; rArmY = -0.25; rElbZ = 0.42;
      } else {
        // Agile Martial-Arts Guard Stance & Athletic Sprint Pump!
        const pump = runBlend > 0.05;
        lArmZ = pump ? (isSprint ? -0.45 + legAng * 0.55 : legAng * 0.88) : 0.72 + Math.sin(t * 3.4) * 0.06;
        rArmZ = pump ? (isSprint ? -0.45 - legAng * 0.55 : -legAng * 0.88) : 0.58 - Math.sin(t * 3.4) * 0.06;
        lArmY = pump ? 0.12 : 0.24;
        rArmY = pump ? -0.12 : -0.24;
        lElbZ = pump ? (isSprint ? 0.65 : 1.05) : 1.32 + Math.sin(t * 3.2) * 0.05;
        rElbZ = pump ? (isSprint ? 0.65 : 1.05) : 1.24 + Math.sin(t * 3.2) * 0.05;
      }
      if (rig.fistAuraL && rig.fistAuraR) {
        const fistScale = isAtk ? 0.34 : 0.17;
        const fistOp = isAtk ? 0.85 : 0.36;
        rig.fistAuraL.scale.setScalar(fistScale);
        rig.fistAuraR.scale.setScalar(fistScale);
        rig.fistAuraL.material.opacity = fistOp;
        rig.fistAuraR.material.opacity = fistOp;
      }
    } else {
      // ==================== ARMED 5-HIT KEYFRAMED WEAPON COMBO (HORIZONTAL, REVERSE, THRUST, RISING, 360° SPIN!) ====================
      if (isAtk) {
        const step = ent.state === 'heavy' ? 6 : (ent.state === 'skill' ? 7 : (ent.comboStep || 1));
        if (step === 1) {
          // Hit 1: Wide Horizontal Right-to-Left Slash!
          torsoTwist = lerp(-0.48, 0.58, w);
          rArmZ = 1.48;
          rArmY = lerp(-1.38, 1.32, w);
          rElbZ = 0.16;
          wpnZ = -1.35;
          wpnX = 0.25;
          lArmZ = -0.25; lArmY = 0.45; lElbZ = 0.95;
          legRTarget = 0.42; legLTarget = -0.35; kneeRTarget = -0.32; kneeLTarget = -0.22;
          extraTilt = -0.18;
        } else if (step === 2) {
          // Hit 2: Fast Reverse Backhand Left-to-Right Horizontal Slash!
          torsoTwist = lerp(0.55, -0.52, w);
          rArmZ = 1.42;
          rArmY = lerp(1.30, -1.35, w);
          rElbZ = 0.20;
          wpnZ = -1.38;
          wpnX = -0.25;
          lArmZ = 0.35; lArmY = -0.35; lElbZ = 0.85;
          legLTarget = 0.44; legRTarget = -0.36; kneeLTarget = -0.34; kneeRTarget = -0.22;
          extraTilt = -0.16;
        } else if (step === 3) {
          // Hit 3: Piercing Forward Lunge Thrust!
          const ext = Math.max(0, Math.min(1, w));
          torsoTwist = lerp(-0.35, 0.28, ext);
          rArmZ = lerp(0.28, 1.54, ext);
          rArmY = lerp(-0.22, 0.06, ext);
          rElbZ = lerp(1.42, 0.05, ext);
          wpnZ = lerp(-1.1, -1.56, ext);
          lArmZ = -0.45; lArmY = 0.35; lElbZ = 0.65;
          legRTarget = 0.58; legLTarget = -0.48; kneeRTarget = -0.44; kneeLTarget = -0.18;
          extraTilt = lerp(0.05, -0.30, ext);
        } else if (step === 4) {
          // Hit 4: Rising Diagonal Launcher Cut (Low-Left -> High-Right)!
          torsoTwist = lerp(0.52, -0.48, w);
          rArmZ = lerp(0.62, 2.28, w);
          rArmY = lerp(1.15, -0.95, w);
          rElbZ = 0.18;
          wpnZ = -1.32;
          lArmZ = lerp(0.45, -0.35, w); lArmY = 0.25; lElbZ = 0.82;
          legLTarget = 0.38; legRTarget = -0.25; kneeLTarget = -0.28; kneeRTarget = -0.18;
          extraBob = 0.24 * Math.sin(rawP * Math.PI);
          extraTilt = lerp(-0.22, 0.12, w);
        } else if (step === 5 || step === 7) {
          // Hit 5 / Skill: Full 360° Whirlwind Horizontal Cleave!
          const spinEase = 1 - Math.pow(1 - Math.min(1, rawP * 1.15), 2.4);
          torsoTwist = spinEase * Math.PI * 2;
          rArmZ = 1.52;
          rArmY = -0.25;
          rElbZ = 0.12;
          wpnZ = -1.45;
          lArmZ = 1.15; lArmY = -0.65; lElbZ = 0.55;
          legRTarget = 0.45; legLTarget = -0.42; kneeRTarget = -0.38; kneeLTarget = -0.32;
          extraBob = 0.18 * Math.sin(rawP * Math.PI);
          extraTilt = -0.22;
        } else {
          // Heavy Attack: Dramatic Overhead Diagonal Cleave (Windup High -> Slam Low-Left!)
          const wind = rawP < 0.28 ? rawP / 0.28 : 1;
          const slam = rawP < 0.28 ? 0 : 1 - Math.pow(1 - Math.min(1, (rawP - 0.28) / 0.38), 3);
          torsoTwist = rawP < 0.28 ? lerp(0, -0.58, wind) : lerp(-0.58, 0.72, slam);
          rArmZ = rawP < 0.28 ? lerp(1.2, 2.52, wind) : lerp(2.52, 0.58, slam);
          rArmY = rawP < 0.28 ? lerp(-0.2, -0.68, wind) : lerp(-0.68, 1.05, slam);
          rElbZ = rawP < 0.28 ? 0.35 : 0.14;
          wpnZ = -1.35;
          lArmZ = rawP < 0.28 ? 1.85 : 0.35; lArmY = 0.35; lElbZ = 0.48;
          legRTarget = 0.52; legLTarget = -0.45; kneeRTarget = -0.42; kneeLTarget = -0.22;
          extraBob = rawP < 0.28 ? 0.22 * wind : -0.14 * slam;
          extraTilt = rawP < 0.28 ? 0.18 * wind : -0.32 * slam;
        }
      } else if (isWindup) {
        // Dramatic Coiled-Back Melee Telegraph Windup (visually readable for skill-based Perfect Dodge!)
        const wProg = 1 - Math.max(0, (ent.attackWindupTimer || 0) / Math.max(0.1, ent.attackWindupMax || 0.36));
        torsoTwist = -0.68 * (0.6 + wProg * 0.4);
        rArmZ = 2.38 + wProg * 0.24;
        rArmY = -0.78;
        rElbZ = 0.28;
        wpnZ = -1.25;
        lArmZ = 1.45; lArmY = 0.45; lElbZ = 0.65;
        legRTarget = -0.35; legLTarget = 0.42; kneeRTarget = -0.35; kneeLTarget = -0.32;
        extraTilt = 0.16;
      } else if (isUlt) {
        torsoTwist = Math.sin(t * 7) * 0.25;
        rArmZ = 2.25; rArmY = -0.35; rElbZ = 0.22; wpnZ = -1.15;
        lArmZ = 1.75; lArmY = 0.45; lElbZ = 0.35;
      } else if (isDash) {
        // Aerodynamic Shinobi Sword Dash (blade swept sleekly behind back!)
        lArmZ = 0.75; lArmY = 0.25; lElbZ = 0.85;
        rArmZ = -0.92; rArmY = -0.35; rElbZ = 0.25; wpnZ = -0.75;
      } else {
        // Ready Shinobi Sword Stance & Fluid Anime Sprint Carry!
        const moving = runBlend > 0.05;
        lArmZ = moving ? (isSprint ? -0.32 + legAng * 0.48 : legAng * 0.82) : 0.22 + Math.sin(t * 3.2) * 0.04;
        lArmY = moving ? 0.08 : 0.18;
        lElbZ = moving ? (isSprint ? 0.58 : 0.82) : 0.42 + Math.sin(t * 3.2) * 0.04;
        rArmZ = moving ? (isSprint ? -0.58 - legAng * 0.22 : -legAng * 0.35 + 0.15) : 0.38 + Math.sin(t * 3.2) * 0.04;
        rArmY = moving ? (isSprint ? -0.45 : -0.30) : -0.32;
        rElbZ = moving ? (isSprint ? 0.32 : 0.55) : 0.52 + Math.sin(t * 3.2) * 0.03;
        wpnZ = moving ? (isSprint ? -0.68 : -0.88) : -1.06;
      }
    }

    // Apply Smooth Torso Yaw + Twist, Turn Banking, Distance-Synced Bob, Lean, Legs & Arms!
    rig.bodyPivot.rotation.y = rig.yaw + torsoTwist;

    // Smooth Dynamic Turn Banking (body leans organically INTO curves!) + Subtle Idle Weight Shift
    const targetBank = isBroken
      ? 0
      : (isAtk ? 0 : (runBlend > 0.08
        ? Math.max(-0.34, Math.min(0.34, -yawStep * 2.8 * Math.min(1, runBlend + 0.25)))
        : Math.sin(t * 1.9) * 0.025));
    rig.bankAngle = (rig.bankAngle || 0) + (targetBank - (rig.bankAngle || 0)) * 0.22;
    rig.bodyPivot.rotation.x = rig.bankAngle;

    // Distance-Synced Running Bounce (peaks mid-stride, dips cleanly on foot plant!)
    const bob = isBroken
      ? -0.42 + Math.sin(t * 24) * 0.04
      : (isDash
        ? -0.26
        : (runBlend > 0.04
          ? Math.abs(strideSin) * (isSprint ? 0.20 : 0.14) * Math.min(1, runBlend) - (isSprint ? 0.08 : 0.03)
          : (isUlt ? 0.62 + Math.sin(t * 8) * 0.14 : Math.sin(t * 3.2) * 0.05))) + extraBob;
    rig.bodyPivot.position.y += (bob - rig.bodyPivot.position.y) * 0.38;

    // Smooth Forward Pitch Lean (idle -> jog -> deep shinobi sprint -> dash burst!)
    const targetLean = isBroken
      ? -0.46
      : (isStaggered
        ? 0.36
        : (isDash
          ? -0.52
          : (isWindup
            ? 0.16
            : (isUlt
              ? 0.08
              : (isAtk
                ? extraTilt
                : (runBlend > 0.04 ? -(isSprint ? 0.34 : 0.18) * Math.min(1.1, runBlend) : -0.02))))));
    rig.leanPitch = (rig.leanPitch || 0) + (targetLean - (rig.leanPitch || 0)) * 0.26;
    rig.bodyPivot.rotation.z = rig.leanPitch;

    smoothTo(rig.leftLeg.rotation, 'z', legLTarget, 0.48);
    smoothTo(rig.rightLeg.rotation, 'z', legRTarget, 0.48);
    if (rig.leftKnee) smoothTo(rig.leftKnee.rotation, 'z', kneeLTarget, 0.48);
    if (rig.rightKnee) smoothTo(rig.rightKnee.rotation, 'z', kneeRTarget, 0.48);

    smoothTo(rig.leftArm.rotation, 'x', lArmX, blend);
    smoothTo(rig.leftArm.rotation, 'y', lArmY, blend);
    smoothTo(rig.leftArm.rotation, 'z', lArmZ, blend);
    if (rig.leftElbow) smoothTo(rig.leftElbow.rotation, 'z', lElbZ, blend);

    smoothTo(rig.rightArm.rotation, 'x', rArmX, blend);
    smoothTo(rig.rightArm.rotation, 'y', rArmY, blend);
    smoothTo(rig.rightArm.rotation, 'z', rArmZ, blend);
    if (rig.rightElbow) smoothTo(rig.rightElbow.rotation, 'z', rElbZ, blend);

    if (rig.weaponPivot && rig.weaponStyle !== 'chakram') {
      smoothTo(rig.weaponPivot.rotation, 'z', wpnZ, blend);
      smoothTo(rig.weaponPivot.rotation, 'x', wpnX, blend);
    }

    // Dynamic Glowing 3D Blade Energy Trail Strip (peaks sharply during whip-strike!)
    if (rig.trailMat && rig.bladeTrail) {
      const inStrike = isAtk && rawP >= 0.12 && rawP <= 0.78;
      const showTrail = inStrike || isUlt || isDash;
      const targetOp = isUlt ? 0.78 : (inStrike ? Math.sin(((rawP - 0.12) / 0.66) * Math.PI) * 0.72 : (isDash ? 0.28 : 0));
      rig.trailMat.opacity += (targetOp - rig.trailMat.opacity) * 0.45;
      rig.bladeTrail.visible = rig.trailMat.opacity > 0.03;
      if (rig.bladeTrail.visible) {
        rig.bladeTrail.rotation.z = -0.55 + rawP * 0.85;
        if (showTrail && rig.weaponStyle === 'chakram') {
          rig.weaponPivot.rotation.z = t * 18;
        }
      }
    }

    // Subtle Head Stabilization (counter-balances body forward lean & looks into turns!)
    if (rig.headGrp) {
      const targetHeadZ = -rig.leanPitch * 0.62 + Math.sin(t * 3.2) * 0.025;
      const targetHeadY = Math.max(-0.28, Math.min(0.28, yawStep * 1.4));
      smoothTo(rig.headGrp.rotation, 'z', targetHeadZ, 0.28);
      smoothTo(rig.headGrp.rotation, 'y', targetHeadY, 0.25);
    }

    // 3-Segment Physics Flowing Cape & Split Coat-Tails (with Centrifugal Turn Whip!)
    const speedFlare = isDash ? 0.68 : (isSprint ? 0.48 : (runBlend > 0.05 ? 0.28 * Math.min(1, runBlend) : (isUlt ? 0.42 : 0)));
    const targetCapeY = Math.max(-0.55, Math.min(0.55, yawStep * 2.6));
    rig.capeLagY = (rig.capeLagY || 0) + (targetCapeY - (rig.capeLagY || 0)) * 0.2;
    rig.capeSeg1.rotation.z = Math.sin(t * 10) * 0.14 + speedFlare;
    rig.capeSeg1.rotation.y = rig.capeLagY;
    rig.capeSeg2.rotation.z = Math.sin(t * 10 - 1.05) * 0.22 + speedFlare * 0.38;
    rig.capeSeg2.rotation.y = rig.capeLagY * 0.65;
    if (rig.capeSeg3) {
      rig.capeSeg3.rotation.z = Math.sin(t * 10 - 2.1) * 0.30 + speedFlare * 0.28;
    }

    // Animated Flowing Hair Ponytail / Twin-Tails / Headband Ribbons (streams & whips with velocity!)
    if (rig.hairTailPivot) {
      rig.hairTailPivot.rotation.z = Math.sin(t * 9.5 - 0.6) * 0.14 + speedFlare * 0.65;
      rig.hairTailPivot.rotation.y = Math.sin(t * 5.2) * 0.07 + rig.capeLagY * 0.85;
    }

    // Dynamic Flaring Armor Hakama Tasset Flaps
    if (rig.tassets && rig.tassets.length) {
      const flare = isDash ? 0.32 : (isRun ? 0.18 : (isUlt ? 0.28 : 0.03));
      rig.tassets.forEach((tp, idx) => {
        const wave = Math.sin(t * 12 + idx * 1.4) * 0.06;
        tp.rotation.x = tp.userData.baseRx + (tp.userData.baseRx !== 0 ? Math.sign(tp.userData.baseRx) * (flare + wave) : 0);
        tp.rotation.z = tp.userData.baseRz + (tp.userData.baseRz !== 0 ? Math.sign(tp.userData.baseRz) * (flare + wave) : 0);
      });
    }

    // Signature Halo / Wings / Serpents / Boss Orbs Animation
    if (rig.haloGrp) {
      if (ent.isBoss && (ent.bossType === 'crimson_valkyrie' || ent.bossType === 'astral_empress')) {
        // Wing flutter breathing instead of cartwheeling!
        rig.haloGrp.rotation.x = 0;
        rig.haloGrp.rotation.z = Math.sin(t * 5.5) * 0.09;
        rig.haloGrp.scale.setScalar(1 + Math.sin(t * 6.5) * 0.045);
      } else if (ent.isBoss && ent.bossType === 'orochi_boss') {
        rig.haloGrp.rotation.x = 0;
        rig.haloGrp.rotation.y = Math.sin(t * 3.5) * 0.18;
        rig.haloGrp.position.y = 2.2 + Math.sin(t * 4.5) * 0.14;
      } else if (ent.charId === 'sora') {
        rig.haloGrp.rotation.x = 0;
        rig.haloGrp.rotation.y = t * 3.0;
      } else {
        rig.haloGrp.rotation.x = t * (ent.isBoss ? 1.85 : 2.35);
      }
    }

    // Grounded Contact Shadow tracks exact floor height & shrinks smoothly when airborne!
    if (rig.contactShadow) {
      const altFade = Math.max(0.32, 1 - pos.y * 0.075);
      const baseSh = ent.isBoss ? 1.85 : (ent.isClone ? 0.92 : 1.12);
      rig.contactShadow.position.y = Math.max(0.022, 0.024 - pos.y);
      rig.contactShadow.scale.setScalar(baseSh * altFade);
      rig.contactShadow.material.opacity = 0.46 * altFade;
    }

    // Animate 3D Forged Weapon Orbiting Aura (+1..+5)
    if (rig.forgeAuraGrp) {
      rig.forgeAuraGrp.rotation.x = t * (3.2 + (rig.weaponForgeLv || 1) * 0.8);
    }

    // Gear Set Ground Ring Color on Player
    if (rig.baseRing && ent.isPlayer) {
      const gsCols = { set_ronin: 0x38bdf8, set_tempest: 0x22d3ee, set_crimson: 0xf43f5e, set_aegis: 0xa855f7, set_delta_ghost: 0x34d399 };
      const ringCol = ent.chakraOrbs >= 4 ? 0xfbbf24 : (gsCols[game.equippedGearSet] || 0x38bdf8);
      rig.baseRing.material.color.setHex(ringCol);
      rig.baseRing.position.y = Math.max(0.05, 0.05 - pos.y);
      rig.baseRing.rotation.y = t * 1.4;
    }

    // Status Overlays: Crisp Hit-Flash on ALL Hits (including hyper-armor Bosses!), Micro-Recoil, Enrage Aura, Guard Dome, Freeze Cage
    if (ent.hitFlashTimer > 0) {
      const fl = Math.min(1, ent.hitFlashTimer / 0.11);
      rig.bodyPivot.rotation.z += 0.18 * fl;
    }
    if (rig.outfitMat) {
      const mats = rig.armorMat ? [rig.outfitMat, rig.armorMat] : [rig.outfitMat];
      if (ent.hitFlashTimer > 0 || ent.hitStunTimer > 0.08) {
        const isGoldFlash = ent.hitFlashColor === 'gold';
        const intensity = ent.hitFlashTimer > 0 ? (0.45 + Math.min(1, ent.hitFlashTimer / 0.11) * 0.75) : 0.7;
        mats.forEach((m) => { m.emissive.setHex(isGoldFlash ? 0xfde047 : 0xffffff); m.emissiveIntensity = intensity; });
      } else if (isWindup) {
        const wPulse = 0.55 + Math.sin(t * 28) * 0.32;
        mats.forEach((m) => { m.emissive.setHex(0xff2244); m.emissiveIntensity = wPulse; });
      } else if (ent.isBoss && ent.enraged) {
        const inten = 0.42 + Math.sin(t * 11) * 0.24;
        mats.forEach((m) => { m.emissive.setHex(0xef4444); m.emissiveIntensity = inten; });
      } else if (ent.isPlayer && ent.forteGauge >= 100) {
        const inten = 0.22 + Math.sin(t * 8) * 0.12;
        mats.forEach((m) => { m.emissive.setHex(0xfbbf24); m.emissiveIntensity = inten; });
      } else {
        rig.outfitMat.emissive.setHex(0x000000);
        rig.outfitMat.emissiveIntensity = 0;
        if (rig.armorMat) {
          rig.armorMat.emissive.set(ent.primaryColor || '#38bdf8');
          rig.armorMat.emissiveIntensity = 0.26;
        }
      }
    }
    if (rig.enrageRing) {
      rig.enrageRing.visible = !!(ent.isBoss && ent.enraged);
      if (rig.enrageRing.visible) {
        const pulse = 3.15 + Math.sin(t * 9) * 0.32;
        rig.enrageRing.scale.setScalar(pulse);
        rig.enrageRing.rotation.y = -t * 2.2;
        rig.enrageRing.position.y = Math.max(0.06, 0.06 - pos.y);
        rig.enrageRing.material.color.setHex(Math.sin(t * 12) > 0 ? 0xef4444 : 0xf59e0b);
        rig.enrageRing.material.opacity = 0.62 + Math.sin(t * 10) * 0.2;
      }
    }
    if (rig.guardDome) rig.guardDome.visible = ent.guardTimer > 0;
    if (rig.freezeCage) {
      rig.freezeCage.visible = ent.freezeTimer > 0 || ent.timeStopTimer > 0;
      if (rig.freezeCage.visible) {
        rig.freezeCage.material.color.setHex(ent.timeStopTimer > 0 ? 0xd946ef : 0x22d3ee);
      }
    }
  }

  // ==================== MAIN 3D FRAME RENDER ====================
  render(game) {
    if (!this.available) return;
    const T = this.THREE;
    const ultra = this.isUltraQuality(game);
    const now = performance.now() * 0.001;

    // 1. Keep 3D Environment synced with current bgTheme (or Selected Campaign Chapter in Lobby!)
    const activeTheme = (!game.running && game.getOpsSectorConfig && game.isCampaignOps && game.isCampaignOps())
      ? (game.getOpsSectorConfig(game.selectedCampaignChapter || 1).bgTheme || 'konoha')
      : (game.bgTheme || 'konoha');
    this.buildEnvironment(activeTheme);
    this.renderer.shadowMap.enabled = ultra;
    // Dynamic 3D Boss Enrage Atmosphere Shift (smoothly tints fog/rim/embers crimson during Boss Phase 2!)
    const hasEnragedBoss = (game.enemies || []).some(e => !e.dead && e.isBoss && e.enraged);
    this.enrageEnvBlend = (this.enrageEnvBlend || 0) + ((hasEnragedBoss ? 1 : 0) - (this.enrageEnvBlend || 0)) * 0.05;
    if (this.baseThemeCfg && this.scene && this.scene.fog) {
      const b = this.enrageEnvBlend;
      const baseFog = this._tmpBaseFog || (this._tmpBaseFog = new T.Color());
      const rageFog = this._tmpRageFog || (this._tmpRageFog = new T.Color(0x450a14));
      baseFog.setHex(this.baseThemeCfg.fog);
      this.scene.fog.color.copy(baseFog).lerp(rageFog, b * 0.72);
      if (this.rimLight) {
        const baseRim = this._tmpBaseRim || (this._tmpBaseRim = new T.Color());
        const rageRim = this._tmpRageRim || (this._tmpRageRim = new T.Color(0xff2a4b));
        baseRim.setHex(this.baseThemeCfg.rimCol);
        this.rimLight.color.copy(baseRim).lerp(rageRim, b * 0.85);
      }
      if (this.weatherMat) {
        const baseW = this._tmpBaseW || (this._tmpBaseW = new T.Color());
        const rageW = this._tmpRageW || (this._tmpRageW = new T.Color(0xf97316));
        baseW.setHex(this.baseThemeCfg.weather);
        this.weatherMat.color.copy(baseW).lerp(rageW, b * 0.85);
      }
    }
    for (const anim of (this.envAnimObjs || [])) {
      if (anim.kind === 'swayZ') {
        anim.obj.rotation.z = Math.sin(now * anim.speed + anim.phase) * anim.amp;
      } else if (anim.kind === 'spinY') {
        anim.obj.rotation.y = now * anim.speed;
      } else if (anim.kind === 'spinZ') {
        anim.obj.rotation.z = now * anim.speed;
      } else if (anim.kind === 'floatY') {
        anim.obj.position.y = anim.baseY + Math.sin(now * anim.speed + anim.phase) * anim.amp;
      } else if (anim.kind === 'breatheOpacity' && anim.obj.material) {
        anim.obj.material.opacity = anim.base + Math.sin(now * 1.4 + anim.phase) * anim.amp;
      } else if (anim.kind === 'flicker') {
        const f = Math.sin(now * 13.5 + anim.phase) * 0.14 + Math.cos(now * 21.0 + anim.phase * 1.7) * 0.08;
        anim.obj.scale.set(0.46 + f * 0.25, 0.96 + f * 0.95, 0.46 + f * 0.25);
        anim.obj.position.y = anim.baseY + f * 0.22;
        anim.obj.rotation.y = now * 2.6 + anim.phase;
      } else if (anim.kind === 'toroGlow') {
        const pulse = 1 + Math.sin(now * 4.5 + anim.phase) * 0.08 + Math.cos(now * 9.2 + anim.phase) * 0.04;
        const s = (anim.baseScale || 4.4) * pulse;
        anim.obj.scale.set(s, s, 1);
      }
    }

    // ==================== LIVE 3D ANIMATED SHOWCASE LOBBY (WHEN ON START SCREEN!) ====================
    if (!game.running) {
      // Build/Update live showcase hero matching currently selected character + forged weapon!
      const selCharId = game.selectedCharId || 'kaito';
      const chData = (window.GAME_DATA && window.GAME_DATA.characters && window.GAME_DATA.characters[selCharId]) || {
        id: 'kaito', primaryColor: '#38bdf8', secondaryColor: '#facc15', hairColor: '#fde047', outfitColor: '#f97316', scarfColor: '#1e3a8a', weaponType: 'katana'
      };
      if (!this.lobbyPreviewEnt || this.lobbyPreviewEnt.charId !== selCharId) {
        this.lobbyPreviewEnt = {
          id: '__lobby_hero__',
          isPlayer: true,
          isClone: false,
          isBoss: false,
          charId: selCharId,
          primaryColor: chData.primaryColor,
          secondaryColor: chData.secondaryColor,
          hairColor: chData.hairColor,
          outfitColor: chData.outfitColor,
          scarfColor: chData.scarfColor,
          weaponType: chData.weaponType,
          x: (game.arenaWidth || 1750) * 0.5,
          y: ((game.groundMinY || 380) + (game.groundMaxY || 630)) * 0.5,
          z: 0,
          dir: 1,
          facingAngle: 1.05,
          state: 'idle',
          animTime: 0,
          moveSpeedRatio: 0,
          chakraOrbs: 0,
          forteGauge: 0,
          hitFlashTimer: 0,
          hitStunTimer: 0,
          brokenTimer: 0,
          guardTimer: 0,
          freezeTimer: 0,
          timeStopTimer: 0
        };
      }
      this.lobbyPreviewEnt.animTime = now;
      this.lobbyPreviewEnt.facingAngle = 1.05 + Math.sin(now * 0.42) * 0.14;
      this.syncEntityRig(this.lobbyPreviewEnt, game);
      for (const [ent, rig] of this.entityRigs.entries()) {
        if (ent !== this.lobbyPreviewEnt) {
          this.disposeEntityRig(rig);
          this.entityRigs.delete(ent);
        }
      }
      // Hide combat VFX pools cleanly in showcase lobby while keeping ambient petals/embers alive!
      if (this.targetGroundRing) this.targetGroundRing.visible = false;
      this.syncWorldObjects3D({ mode: 'lobby', enemies: [], opsCrates: [], fieldWeapons: [] }, now);
      this.syncVFX3D({ projectiles: [], bgTheme: activeTheme, enemies: [] }, now);

      // Cinematic Hero Showcase Camera: frames the live 3D Hero cleanly on the open RIGHT stage (~73% X) while translucent glass Command Column floats on the LEFT!
      const orbit = Math.sin(now * 0.28) * 0.15;
      const lobbyCamTgt = this._lobbyCamTgt || (this._lobbyCamTgt = new T.Vector3());
      const lobbyLookTgt = this._lobbyLookTgt || (this._lobbyLookTgt = new T.Vector3());
      lobbyCamTgt.set(-1.6 + Math.sin(orbit) * 1.4, 2.75 + Math.sin(now * 0.55) * 0.10, 8.6 + Math.cos(orbit) * 0.55);
      lobbyLookTgt.set(-2.35, 1.92, -0.35);
      this.camPos.lerp(lobbyCamTgt, 0.08);
      this.camLook.lerp(lobbyLookTgt, 0.08);
      if (Math.abs(this.camera.fov - 42) > 0.1) {
        this.camera.fov += (42 - this.camera.fov) * 0.12;
        this.camera.updateProjectionMatrix();
      }
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);

      this.playerLight.position.set(1.6, 4.4, 3.6);
      this.playerLight.color.set(chData.primaryColor || '#38bdf8');
      this.playerLight.intensity = 0.72;
      this.actionLight.intensity *= 0.85;
      if (this.impactLight) this.impactLight.intensity = 0;

      this.renderer.render(this.scene, this.camera);
      if (this.overlayCtx) this.overlayCtx.clearRect(0, 0, this.width, this.height);
      return;
    }

    // 2. Dynamic 3D Camera (Heroic Eye-Level Over-the-Shoulder TPS + 3 Presets + Wheel Zoom + 3D Shake!)
    const camMode = (game.settings && game.settings.camera3dMode) || 'tps';
    const presets = {
      tps: { dist: 11.4, height: 3.65, fov: 54, lookY: 2.35, shoulder: 1.15, lookAhead: 6.2 },
      action: { offY: 9.2, offZ: 21.5, fov: 46, lookY: 2.3 },
      tactical: { offY: 14.0, offZ: 26.5, fov: 44, lookY: 1.6 },
      wide: { offY: 17.0, offZ: 32.5, fov: 50, lookY: 1.4 }
    };
    const pr = presets[camMode] || presets.tps;
    this.fovKick *= 0.86;
    if (Math.abs(this.fovKick) < 0.05) this.fovKick = 0;
    const moveFovBoost = (game.player && camMode === 'tps')
      ? (game.player.state === 'dash' ? 5.8 : (game.player.isSprinting ? 3.2 : 0))
      : 0;
    const targetFov = pr.fov + this.fovKick + moveFovBoost;
    if (Math.abs(this.camera.fov - targetFov) > 0.08) {
      this.camera.fov += (targetFov - this.camera.fov) * 0.16;
      this.camera.updateProjectionMatrix();
    }

    if (this.tpsManualTimer > 0) this.tpsManualTimer = Math.max(0, this.tpsManualTimer - 0.016);

    let zoomMult = 1.0;
    let desiredCamX = 0;
    let desiredCamY = 9;
    let desiredCamZ = 20;
    let focusX = 0;
    let focusY = pr.lookY;
    let focusZ = 0;

    if (game.player) {
      const pw = this.toWorld(game.player.x, game.player.y, game.player.z, game);
      if (game.bulletTimeTimer > 0) zoomMult = 0.84;
      else if (game.player.state === 'ult') zoomMult = 0.86;
      else if (game.player.state === 'heavy') zoomMult = 0.92;

      // Dynamic Player 3D Point Light (balanced soft rim so cel-shaded hero pops cleanly without blowing out colors!)
      this.playerLight.position.set(pw.x, pw.y + 4.4, pw.z + 1.2);
      this.playerLight.color.set(game.player.forteGauge >= 100 ? '#fde047' : (game.player.primaryColor || '#38bdf8'));
      this.playerLight.intensity = game.player.forteGauge >= 100 ? 1.85 : 0.85;

      const focusTarget = (game.lockedTarget && !game.lockedTarget.dead) ? game.lockedTarget : null;

      if (camMode === 'tps') {
        // ==================== TRUE THIRD-PERSON OVER-THE-SHOULDER CAMERA (GÓC NHÌN THỨ 3) ====================
        // Smart Auto-Orbit: smoothly keeps camera behind player facing the locked Boss/enemy (unless manually orbiting!)
        if (this.tpsManualTimer <= 0) {
          let desiredAngle = null;
          if (focusTarget) {
            const tw = this.toWorld(focusTarget.x, focusTarget.y, focusTarget.z, game);
            const distToTarget = Math.hypot(tw.x - pw.x, tw.z - pw.z);
            if (distToTarget > 2.2) {
              desiredAngle = Math.atan2(tw.z - pw.z, tw.x - pw.x);
            }
          } else if (game.player.state === 'run' && typeof game.player.facingAngle === 'number') {
            // Subtle gentle follow behind forward/curved movement (never fights walking straight backward with S!)
            let moveDiff = game.player.facingAngle - this.tpsYaw;
            while (moveDiff > Math.PI) moveDiff -= Math.PI * 2;
            while (moveDiff < -Math.PI) moveDiff += Math.PI * 2;
            if (Math.abs(moveDiff) < Math.PI * 0.68) {
              desiredAngle = game.player.facingAngle;
            }
          }
          if (desiredAngle !== null) {
            let aDiff = desiredAngle - this.tpsYaw;
            while (aDiff > Math.PI) aDiff -= Math.PI * 2;
            while (aDiff < -Math.PI) aDiff += Math.PI * 2;
            this.tpsYaw += aDiff * (focusTarget ? 0.055 : 0.018);
          }
        }

        const bossPullback = (focusTarget && focusTarget.isBoss) ? 1.85 : 0;
        const effDist = Math.max(8.2, Math.min(24, (pr.dist + bossPullback + this.cameraZoomOffset) * zoomMult));
        const cosY = Math.cos(this.tpsYaw);
        const sinY = Math.sin(this.tpsYaw);
        const rightX = -sinY;
        const rightZ = cosY;

        // Place camera behind player (-forward) + slight right-shoulder offset + elevation!
        const shoulder = pr.shoulder || 0.95;
        desiredCamX = pw.x - cosY * effDist + rightX * shoulder;
        desiredCamZ = pw.z - sinY * effDist + rightZ * shoulder;
        desiredCamY = Math.max(2.6, pw.y + pr.height + Math.sin(this.tpsPitch) * effDist * 0.42);

        // Clamp softly inside outer courtyard walls so camera never clips outside the temple!
        desiredCamX = Math.max(-54, Math.min(54, desiredCamX));
        desiredCamZ = Math.max(-14.2, Math.min(18.5, desiredCamZ));

        // Look ahead past the hero's shoulder toward the battlefield / locked Boss!
        focusX = pw.x + cosY * pr.lookAhead + rightX * (shoulder * 0.45);
        focusY = pr.lookY + pw.y * 0.55;
        focusZ = pw.z + sinY * pr.lookAhead + rightZ * (shoulder * 0.45);
        if (focusTarget) {
          const tw = this.toWorld(focusTarget.x, focusTarget.y, focusTarget.z, game);
          focusX = focusX * 0.68 + tw.x * 0.32;
          focusY = focusY * 0.78 + (tw.y + 2.2) * 0.22;
          focusZ = focusZ * 0.68 + tw.z * 0.32;
        }
      } else {
        // Side-View / Tactical / Wide Presets
        focusX = pw.x;
        focusY = pr.lookY + pw.y * 0.4;
        focusZ = pw.z * 0.55;
        if (focusTarget) {
          const tw = this.toWorld(focusTarget.x, focusTarget.y, focusTarget.z, game);
          focusX = focusX * 0.78 + tw.x * 0.22;
          focusZ = focusZ * 0.8 + tw.z * 0.2;
        }
        const desiredYaw = game.player.dir * 0.085;
        this.camYawSway += (desiredYaw - this.camYawSway) * 0.06;

        const effDistZ = Math.max(12, (pr.offZ + this.cameraZoomOffset) * zoomMult);
        const effDistY = Math.max(5.5, (pr.offY + this.cameraZoomOffset * 0.35) * zoomMult);
        desiredCamX = Math.max(-44, Math.min(44, focusX + Math.sin(this.camYawSway) * effDistZ * 0.55));
        desiredCamY = effDistY;
        desiredCamZ = focusZ + Math.cos(this.camYawSway) * effDistZ;
      }
    }

    if (this.tpsSnapNext && camMode === 'tps') {
      this.tpsSnapNext = false;
      this.camPos.set(desiredCamX, desiredCamY, desiredCamZ);
      this.camLook.set(focusX, focusY, focusZ);
    } else {
      const posAlpha = camMode === 'tps' ? 0.16 : 0.14;
      const lookAlpha = camMode === 'tps' ? 0.18 : 0.16;
      this.camPos.x += (desiredCamX - this.camPos.x) * posAlpha;
      this.camPos.y += (desiredCamY - this.camPos.y) * posAlpha;
      this.camPos.z += (desiredCamZ - this.camPos.z) * posAlpha;

      this.camLook.x += (focusX - this.camLook.x) * lookAlpha;
      this.camLook.y += (focusY - this.camLook.y) * lookAlpha;
      this.camLook.z += (focusZ - this.camLook.z) * lookAlpha;
    }

    // 3D Camera Shake
    let sx = 0;
    let sy = 0;
    if (game.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * game.shakeIntensity * 0.11;
      sy = (Math.random() - 0.5) * game.shakeIntensity * 0.11;
    }
    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camLook.x, this.camLook.y, this.camLook.z);

    // 3. Sync All Active Entities into 3D Scene + Clean Up Dead Entities
    const activeEntities = new Set();
    if (game.player && !game.player.dead) {
      activeEntities.add(game.player);
      this.syncEntityRig(game.player, game);
    }
    for (const c of (game.clones || [])) {
      if (!c.dead) {
        activeEntities.add(c);
        this.syncEntityRig(c, game);
      }
    }
    let activeBoss = null;
    for (const e of (game.enemies || [])) {
      if (!e.dead) {
        activeEntities.add(e);
        this.syncEntityRig(e, game);
        if (e.isBoss && !activeBoss) activeBoss = e;
      }
    }
    for (const [ent, rig] of this.entityRigs.entries()) {
      if (!activeEntities.has(ent)) {
        this.disposeEntityRig(rig);
        this.entityRigs.delete(ent);
      }
    }

    // Dynamic Action/Boss Point Light
    if (activeBoss) {
      const bw = this.toWorld(activeBoss.x, activeBoss.y, activeBoss.z, game);
      this.actionLight.position.set(bw.x, bw.y + 4.2, bw.z + 1.5);
      this.actionLight.color.set(activeBoss.enraged ? '#ef4444' : (activeBoss.scarfColor || '#f43f5e'));
      this.actionLight.intensity = activeBoss.enraged ? 3.5 : 1.8;
    } else {
      this.actionLight.intensity *= 0.85;
    }

    if (this.impactLight && this.impactLight.intensity > 0.04) {
      this.impactLight.intensity *= 0.82;
      if (this.impactLight.intensity < 0.05) this.impactLight.intensity = 0;
    }

    // 4. Sync 3D Interactive World Objects (Glitch Shrine & Delta Ops)
    this.syncWorldObjects3D(game, now);

    // 5. Sync 3D Combat VFX Pools (Slashes, Shockwaves, Zones, Projectiles, Bolts, Orbs, Logs, Particles, Weather)
    this.syncVFX3D(game, now);

    // 6. Render True WebGL 3D Scene!
    this.renderer.render(this.scene, this.camera);

    // 7. Render Crisp 3D-Projected 2D Tactical Overlay (Parry Rings, Lock-On, HP Bars, Damage Numbers, Prompts, Offscreen Arrows & Speedlines!)
    this.renderProjected2DOverlay(game, ultra);
  }

  syncWorldObjects3D(game, now) {
    // Glitch Shrine
    if (game.glitchShrine && game.glitchShrine.active) {
      const sw = this.toWorld(game.glitchShrine.x, game.glitchShrine.y, 0, game);
      this.shrineMesh.position.set(sw.x, 0, sw.z);
      this.shrineMesh.visible = true;
      const u = this.shrineMesh.userData;
      u.crystal.rotation.y = now * 1.8;
      u.crystal.position.y = 3.0 + Math.sin(now * 3.2) * 0.35;
      u.r1.rotation.set(now * 1.5, now * 1.1, 0);
      u.r2.rotation.set(-now * 1.2, now * 1.9, 0.4);
    } else {
      this.shrineMesh.visible = false;
    }

    // Unified Campaign / Delta Ops World Objects
    const isOps = game.isCampaignOps ? game.isCampaignOps() : (game.mode === 'campaign' || game.mode === 'operations');
    const tierHex = { blue: 0x38bdf8, purple: 0xc084fc, gold: 0xfbbf24, red: 0xef4444 };
    const crates = isOps ? (game.opsCrates || []).filter(c => !c.opened) : [];
    for (let i = 0; i < this.cratePool.length; i++) {
      const cm = this.cratePool[i];
      const c = crates[i];
      if (!c) {
        cm.visible = false;
        continue;
      }
      const cw = this.toWorld(c.x, c.y, 0, game);
      cm.position.set(cw.x, 0, cw.z);
      cm.visible = true;
      const col = tierHex[c.tier] || 0x38bdf8;
      cm.userData.trimMat.color.setHex(col);
      cm.userData.trimMat.emissive.setHex(col);
      if (cm.userData.baseGlow && cm.userData.baseGlow.material) {
        cm.userData.baseGlow.material.color.setHex(col);
      }
      cm.userData.bodyMat.color.setHex(c.isAirdrop ? 0x3b0a14 : (c.locked ? 0x1e293b : 0x0f172a));
      cm.userData.flare.visible = !!c.isAirdrop;
    }

    // Extraction Beacon (Helipad)
    if (isOps && game.opsExtraction && game.opsExtraction.active) {
      const ex = game.opsExtraction;
      const ew = this.toWorld(ex.x, ex.y, 0, game);
      this.exfilPadMesh.position.set(ew.x, 0, ew.z);
      this.exfilPadMesh.visible = true;
      this.exfilPadMesh.userData.ring.rotation.y = now * 1.2;
      this.exfilPadMesh.userData.progRing.visible = !!ex.extracting;
      if (ex.extracting) {
        const pct = Math.max(0.05, Math.min(1, 1 - ex.timer / Math.max(0.1, ex.duration)));
        this.exfilPadMesh.userData.progRing.scale.setScalar(this.exfilPadMesh.userData.baseRadius * pct);
      }
    } else {
      this.exfilPadMesh.visible = false;
    }

    // Fast Paid Emergency Exfil
    if (isOps && game.opsPaidExfil && game.opsPaidExfil.active) {
      const pex = game.opsPaidExfil;
      const pw = this.toWorld(pex.x, pex.y, 0, game);
      this.paidExfilPadMesh.position.set(pw.x, 0, pw.z);
      this.paidExfilPadMesh.visible = true;
      this.paidExfilPadMesh.userData.ring.rotation.y = -now * 1.6;
      this.paidExfilPadMesh.userData.progRing.visible = !!pex.extracting;
      if (pex.extracting) {
        const pct = Math.max(0.05, Math.min(1, 1 - pex.timer / Math.max(0.1, pex.duration)));
        this.paidExfilPadMesh.userData.progRing.scale.setScalar(this.paidExfilPadMesh.userData.baseRadius * pct);
      }
    } else {
      this.paidExfilPadMesh.visible = false;
    }

    // Signal Decode Zone
    if (isOps && game.opsContract && !game.opsContract.done && game.opsContract.type === 'signal') {
      const sg = game.opsContract;
      const sw = this.toWorld(sg.x, sg.y, 0, game);
      this.signalPadMesh.position.set(sw.x, 0, sw.z);
      this.signalPadMesh.visible = true;
      const pct = Math.max(0.08, Math.min(1, sg.progress / Math.max(0.1, sg.target)));
      this.signalPadMesh.userData.progRing.visible = true;
      this.signalPadMesh.userData.progRing.scale.setScalar(this.signalPadMesh.userData.baseRadius * pct);
    } else {
      this.signalPadMesh.visible = false;
    }

    // Battlefield 3D Weapon Pickups (Rotating Glowing Weapon Pedestals!)
    const fws = (game.fieldWeapons || []).filter(fw => !fw.picked);
    for (let i = 0; i < (this.fieldWeaponPool || []).length; i++) {
      const fm = this.fieldWeaponPool[i];
      const fw = fws[i];
      if (!fw) {
        fm.visible = false;
        continue;
      }
      const fp = this.toWorld(fw.x, fw.y, 0, game);
      fm.position.set(fp.x, 0, fp.z);
      fm.visible = true;
      const u = fm.userData;
      const wData = (window.GAME_DATA && window.GAME_DATA.weapons || []).find(w => w.id === fw.weaponId);
      const colHex = (wData && wData.glowColor) || '#fde047';
      u.ringMat.color.set(colHex);
      u.beamMat.color.set(colHex);
      u.bladeMat.color.set((wData && wData.bladeColor) || colHex);
      u.bladeMat.emissive.set(colHex);
      u.spinner.rotation.y = now * 2.2 + i;
      u.spinner.position.y = 2.25 + Math.sin(now * 3.4 + i) * 0.35;
      u.ring.rotation.y = -now * 1.4;
    }

    // Advance Deeper Sector Gate
    if (isOps && game.opsAdvanceGate && game.opsAdvanceGate.active) {
      const ag = game.opsAdvanceGate;
      const aw = this.toWorld(ag.x, ag.y, 0, game);
      this.advanceGateMesh.position.set(aw.x, 0, aw.z);
      this.advanceGateMesh.visible = true;
      this.advanceGateMesh.userData.portal.rotation.z = now * 1.8;
    } else {
      this.advanceGateMesh.visible = false;
    }
  }

  syncVFX3D(game, now) {
    const VFX = window.VFX;
    if (!VFX) return;

    // 1. 3D Slash Arcs (True 360° Orientation aligned to facingAngle!)
    for (let i = 0; i < this.slashPool.length; i++) {
      const m = this.slashPool[i];
      const arc = VFX.slashArcs[i];
      if (!arc) {
        m.visible = false;
        continue;
      }
      const p = 1 - arc.life / arc.maxLife;
      const aw = this.toWorld(arc.x, arc.y, arc.z, game);
      m.position.set(aw.x, aw.y, aw.z);
      m.rotation.order = 'YXZ';
      const yaw = (typeof arc.angle === 'number' && !Number.isNaN(arc.angle))
        ? -arc.angle
        : (arc.dir >= 0 ? 0 : Math.PI);
      m.rotation.set(0.38, yaw, arc.tilt + p * 0.45);
      const r = Math.max(1.2, arc.radius * 0.056 * (0.85 + p * 0.35));
      m.scale.set(r, r, 1);
      m.material.color.set(arc.color || '#38bdf8');
      m.material.opacity = Math.max(0, 1 - p);
      m.visible = true;
    }

    // 2. 3D Shockwaves
    for (let i = 0; i < this.shockPool.length; i++) {
      const m = this.shockPool[i];
      const sw = VFX.shockwaves[i];
      if (!sw) {
        m.visible = false;
        continue;
      }
      const p = 1 - sw.life / sw.maxLife;
      const wPos = this.toWorld(sw.x, sw.y, 0, game);
      const r = Math.max(0.5, sw.maxRadius * 0.056 * (0.2 + p * 0.8));
      m.position.set(wPos.x, 0.12, wPos.z);
      m.scale.setScalar(r);
      m.material.color.set(sw.color || '#38bdf8');
      m.material.opacity = Math.max(0, 1 - p);
      m.visible = true;
    }

    // 3. 3D Ground Zones (Crisp Crimson NormalBlending Danger Telegraphs — never washes out to white!)
    const T = this.THREE;
    for (let i = 0; i < this.zonePool.length; i++) {
      const grp = this.zonePool[i];
      const gz = VFX.groundZones[i];
      if (!gz) {
        grp.visible = false;
        continue;
      }
      const zw = this.toWorld(gz.x, gz.y, 0, game);
      const r = Math.max(1, gz.radius * 0.056);
      grp.position.set(zw.x, 0.09 + i * 0.004, zw.z);
      grp.userData.outer.scale.setScalar(r);
      const isDanger = gz.type === 'danger_telegraph';
      const col = gz.type === 'sanctuary' ? '#34d399' : (gz.type === 'kamui' ? '#d946ef' : (isDanger ? '#ff1f40' : (gz.color || '#ef4444')));
      const outerMat = grp.userData.outer.material;
      const innerMat = grp.userData.inner.material;
      if (isDanger) {
        const prog = Math.max(0.06, Math.min(1, 1 - gz.life / Math.max(0.05, gz.maxLife)));
        const urgent = prog > 0.72;
        outerMat.blending = T.NormalBlending;
        innerMat.blending = T.NormalBlending;
        outerMat.color.set(urgent && Math.sin(now * 28) > 0 ? '#fde047' : '#ff2a4b');
        outerMat.opacity = 0.96;
        innerMat.color.set(urgent ? '#dc2626' : '#991b1b');
        grp.userData.inner.scale.setScalar(r * prog);
        innerMat.opacity = 0.34 + prog * 0.32;
      } else {
        outerMat.blending = T.AdditiveBlending;
        innerMat.blending = T.AdditiveBlending;
        outerMat.color.set(col);
        outerMat.opacity = 0.82;
        innerMat.color.set(col);
        grp.userData.inner.scale.setScalar(r * 0.92);
        innerMat.opacity = 0.24 + Math.sin(now * 6) * 0.07;
      }
      grp.visible = true;
    }

    // 4. 3D Projectiles (True 360° Heading Orientation along 3D Flight Vector!)
    const projs = game.projectiles || [];
    for (let i = 0; i < this.projPool.length; i++) {
      const grp = this.projPool[i];
      const pr = projs[i];
      if (!pr) {
        grp.visible = false;
        continue;
      }
      const pw = this.toWorld(pr.x, pr.y, pr.z, game);
      const r = Math.max(0.42, (pr.radius || 28) * 0.032);
      grp.position.set(pw.x, pw.y, pw.z);
      const projYaw = -Math.atan2((pr.vy || 0) * 0.095, (pr.vx || 0.001) * 0.055);
      grp.rotation.y = projYaw;
      const { core, halo, tail } = grp.userData;
      core.material.color.set(pr.color || '#38bdf8');
      if (pr.type === 'rasen_orb') {
        core.scale.setScalar(r * 1.15);
        halo.visible = true;
        halo.scale.setScalar(r * 1.45);
        halo.rotation.set(now * 9, now * 6, 0);
        tail.visible = false;
      } else if (pr.type === 'fireball' || pr.type === 'fire_dragon') {
        core.scale.setScalar(r);
        core.material.color.set('#fef08a');
        halo.visible = false;
        tail.visible = true;
        tail.scale.set(r * 0.8, r * 2.8, r * 0.8);
        tail.rotation.z = Math.PI / 2;
        tail.position.set(-r * 1.5, 0, 0);
      } else {
        core.scale.set(r * 0.35, r * 1.4, r * 0.9);
        halo.visible = true;
        halo.scale.setScalar(r * 1.2);
        halo.rotation.set(0, Math.PI / 2, now * 8);
        tail.visible = false;
      }
      grp.visible = true;
    }

    // 5. 3D Loot Orbs
    for (let i = 0; i < this.orbPool.length; i++) {
      const m = this.orbPool[i];
      const o = VFX.lootOrbs[i];
      if (!o) {
        m.visible = false;
        continue;
      }
      const ow = this.toWorld(o.x, o.y, o.z, game);
      m.position.set(ow.x, ow.y, ow.z);
      m.rotation.set(now * 3, now * 4, 0);
      m.material.color.set(o.color || '#34d399');
      m.visible = true;
    }

    // 6. 3D Lightning Bolts
    for (let i = 0; i < this.boltPool.length; i++) {
      const line = this.boltPool[i];
      const b = VFX.lightningBolts[i];
      if (!b || !b.segments || b.segments.length < 2) {
        line.visible = false;
        continue;
      }
      const posAttr = line.geometry.attributes.position;
      const arr = posAttr.array;
      const segs = b.segments;
      const count = Math.min(12, segs.length);
      for (let k = 0; k < 12; k++) {
        const s = segs[Math.min(k, count - 1)];
        const w = this.toWorld(s.x, s.y, s.z, game);
        arr[k * 3] = w.x;
        arr[k * 3 + 1] = w.y;
        arr[k * 3 + 2] = w.z;
      }
      posAttr.needsUpdate = true;
      line.material.color.set(b.color || '#38bdf8');
      line.material.opacity = Math.max(0, b.life / b.maxLife);
      line.visible = true;
    }

    // 7. 3D Substitution Logs
    for (let i = 0; i < this.logPool.length; i++) {
      const m = this.logPool[i];
      const lg = VFX.subLogs[i];
      if (!lg) {
        m.visible = false;
        continue;
      }
      const lw = this.toWorld(lg.x, lg.y, lg.z + 10, game);
      m.position.set(lw.x, lw.y, lw.z);
      m.rotation.x = lg.rot;
      m.visible = true;
    }

    // 8. 3D Afterimages (True 360° Phantom Dash Echoes!)
    for (let i = 0; i < this.afterimagePool.length; i++) {
      const grp = this.afterimagePool[i];
      const ai = VFX.afterimages[i];
      if (!ai) {
        grp.visible = false;
        continue;
      }
      const aw = this.toWorld(ai.x, ai.y, ai.z, game);
      grp.position.set(aw.x, aw.y, aw.z);
      const aiYaw = (typeof ai.angle === 'number' && !Number.isNaN(ai.angle))
        ? -ai.angle
        : (ai.dir >= 0 ? 0 : Math.PI);
      grp.rotation.set(0, aiYaw, -0.32);
      grp.userData.mat.color.set(ai.color || '#38bdf8');
      grp.userData.mat.opacity = Math.max(0, (ai.life / ai.maxLife) * 0.45);
      grp.visible = true;
    }

    // 8b. 3D Ground Lock-On / Soft-Target Tactical Ring under Locked or Active Enemy
    if (this.targetGroundRing) {
      const tgt = (game.lockedTarget && !game.lockedTarget.dead)
        ? game.lockedTarget
        : ((game.activeTargetEnemy && !game.activeTargetEnemy.dead) ? game.activeTargetEnemy : null);
      if (tgt) {
        const isHard = game.lockedTarget === tgt;
        const tw = this.toWorld(tgt.x, tgt.y, 0, game);
        const baseScale = (tgt.isBoss ? 2.65 : 1.78) * (1 + Math.sin(now * 6) * 0.055);
        this.targetGroundRing.position.set(tw.x, 0, tw.z);
        this.targetGroundRing.scale.setScalar(baseScale);
        const u = this.targetGroundRing.userData;
        u.outerMat.color.setHex(isHard ? 0xff2a55 : 0x22d3ee);
        u.outerMat.opacity = isHard ? 0.90 : 0.62;
        u.innerMat.opacity = isHard ? 0.50 : 0.25;
        u.outer.rotation.y = now * (isHard ? 2.4 : 1.4);
        u.ticks.rotation.y = -now * (isHard ? 2.6 : 1.5);
        this.targetGroundRing.visible = true;
      } else {
        this.targetGroundRing.visible = false;
      }
    }

    // 8c. Cooling 3D Ground Impact Scorch Craters
    const scorches = (VFX && VFX.scorchMarks) || [];
    for (let i = 0; i < (this.scorchPool || []).length; i++) {
      const grp = this.scorchPool[i];
      const sc = scorches[i];
      if (!sc) {
        grp.visible = false;
        continue;
      }
      const sw = this.toWorld(sc.x, sc.y, 0, game);
      const lifeRatio = Math.max(0, Math.min(1, sc.life / Math.max(0.1, sc.maxLife)));
      const rad = Math.max(1.1, sc.radius * 0.048);
      grp.position.set(sw.x, 0.005 * i, sw.z);
      grp.rotation.y = sc.rot || 0;
      grp.scale.setScalar(rad);
      grp.userData.charMat.opacity = Math.min(0.48, lifeRatio * 0.65);
      grp.userData.emberMat.color.set(sc.color || '#f97316');
      // Ember glow cools swiftly in first half while dark soot fades gradually!
      grp.userData.emberMat.opacity = Math.max(0, (lifeRatio - 0.35) * 0.85);
      grp.visible = true;
    }

    // 9. GPU Point Cloud Combat Particles
    const pts = VFX.particles || [];
    const tmpCol = this._tmpCol || (this._tmpCol = new this.THREE.Color());
    const nPts = Math.min(this.maxCombatPts, pts.length);
    for (let i = 0; i < this.maxCombatPts; i++) {
      if (i < nPts) {
        const pt = pts[i];
        const pw = this.toWorld(pt.x, pt.y, pt.z, game);
        this.combatPos[i * 3] = pw.x;
        this.combatPos[i * 3 + 1] = pw.y;
        this.combatPos[i * 3 + 2] = pw.z;
        tmpCol.set(pt.color || '#fde047');
        const fade = Math.max(0, pt.life / Math.max(0.05, pt.maxLife));
        this.combatCol[i * 3] = tmpCol.r * fade;
        this.combatCol[i * 3 + 1] = tmpCol.g * fade;
        this.combatCol[i * 3 + 2] = tmpCol.b * fade;
      } else {
        this.combatPos[i * 3] = 9999;
        this.combatPos[i * 3 + 1] = -999;
        this.combatPos[i * 3 + 2] = 9999;
      }
    }
    this.combatPoints.geometry.attributes.position.needsUpdate = true;
    this.combatPoints.geometry.attributes.color.needsUpdate = true;

    // 10. 3D Ambient Weather Drift (surges upward as blazing embers during Boss Phase 2 Enrage!)
    const hasEnragedBossW = (game.enemies || []).some(e => !e.dead && e.isBoss && e.enraged);
    const rising = hasEnragedBossW || ['valley', 'crimson_citadel', 'eclipse'].includes(game.bgTheme);
    const speedMultW = hasEnragedBossW ? 1.85 : 1.0;
    for (let i = 0; i < this.weatherCount; i++) {
      const v = this.weatherVel[i];
      this.weatherPos[i * 3] += v.vx * speedMultW;
      this.weatherPos[i * 3 + 1] += (rising ? Math.abs(v.vy) * 1.45 : v.vy) * speedMultW;
      this.weatherPos[i * 3 + 2] += Math.sin(now + v.phase) * 0.015;
      if (this.weatherPos[i * 3] < -55) this.weatherPos[i * 3] = 55;
      if (this.weatherPos[i * 3 + 1] < 0.2) this.weatherPos[i * 3 + 1] = 24;
      if (this.weatherPos[i * 3 + 1] > 25) this.weatherPos[i * 3 + 1] = 0.5;
    }
    this.weatherPoints.geometry.attributes.position.needsUpdate = true;
  }

  // ==================== CRISP 3D-PROJECTED 2D TACTICAL OVERLAY ====================
  renderProjected2DOverlay(game, ultra) {
    const ctx = this.overlayCtx;
    if (!ctx) return;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    const now = performance.now();

    // 0. Subtle Cinematic Lens Edge Vignette (anchors 3D contrast & frames combat like a studio title!)
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(3, 6, 14, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 1. Projected Enemy/Boss Lock-On Reticle, Golden Parry Rings, Stagger Halo, Elemental Aura & Mini HP Bars
    for (const ent of (game.enemies || [])) {
      if (ent.dead) continue;
      const ew = this.toWorld(ent.x, ent.y, ent.z, game);
      const chest = this.projectToScreen(ew.x, ew.y + (ent.isBoss ? 2.8 : 2.1), ew.z);
      const top = this.projectToScreen(ew.x, ew.y + (ent.isBoss ? 5.2 : 3.9), ew.z);
      if (!chest.visible) continue;

      // Target Lock-On Reticle
      if (game.lockedTarget === ent || (!game.lockedTarget && game.activeTargetEnemy === ent)) {
        const isHard = game.lockedTarget === ent;
        ctx.save();
        ctx.translate(chest.x, chest.y);
        ctx.rotate(now * 0.0045);
        ctx.strokeStyle = isHard ? '#ff3355' : 'rgba(34, 229, 255, 0.82)';
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = isHard ? 12 : 6;
        ctx.lineWidth = 2.4;
        ctx.strokeRect(-16, -16, 32, 32);
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Crisp Crimson Anime Blade-Glint on Melee Attack Windup (teaches exact Perfect Dodge timing!)
      if (ent.attackWindupTimer > 0 && ent.parryWindowTimer <= 0 && top.visible) {
        const wRatio = Math.max(0, Math.min(1, 1 - ent.attackWindupTimer / Math.max(0.1, ent.attackWindupMax || 0.36)));
        const gx = chest.x;
        const gy = top.y + 8;
        const spikeR = 14 + Math.sin(wRatio * Math.PI) * 26;
        const thin = Math.max(2, spikeR * 0.14);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(gx, gy);
        ctx.rotate(wRatio * 0.45);
        ctx.fillStyle = '#ff2244';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(0, -spikeR); ctx.lineTo(thin, -thin); ctx.lineTo(spikeR, 0); ctx.lineTo(thin, thin);
        ctx.lineTo(0, spikeR); ctx.lineTo(-thin, thin); ctx.lineTo(-spikeR, 0); ctx.lineTo(-thin, -thin);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        const ir = spikeR * 0.46;
        ctx.beginPath();
        ctx.moveTo(0, -ir); ctx.lineTo(thin * 0.55, -thin * 0.55); ctx.lineTo(ir, 0); ctx.lineTo(thin * 0.55, thin * 0.55);
        ctx.lineTo(0, ir); ctx.lineTo(-thin * 0.55, thin * 0.55); ctx.lineTo(-ir, 0); ctx.lineTo(-thin * 0.55, -thin * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Converging GOLDEN PARRY CIRCLES (Đàn Đao!)
      if (ent.parryWindowTimer > 0) {
        const pRatio = ent.parryWindowTimer / (ent.parryMaxDuration || 0.75);
        const innerR = 26;
        const outerR = innerR + pRatio * 54;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(chest.x, chest.y);
        ctx.strokeStyle = '#fde047';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3.6;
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

      // Stagger / Broken Halo
      if (ent.brokenTimer > 0 && top.visible) {
        ctx.save();
        ctx.translate(top.x, top.y - 10);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 7, now * 0.008, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Elemental Aura & Mini HP Bar
      if (top.visible) {
        if (!ent.isBoss || game.mode === 'campaign') {
          const barW = ent.isBoss ? 84 : 52;
          const barH = ent.isBoss ? 7 : 5;
          const bx = top.x - barW / 2;
          const by = top.y - 4;
          const pct = Math.max(0, Math.min(1, ent.hp / ent.maxHp));
          ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
          ctx.fillRect(bx - 1.5, by - 1.5, barW + 3, barH + 3);
          ctx.fillStyle = ent.isBoss ? '#f59e0b' : '#ef4444';
          ctx.fillRect(bx, by, barW * pct, barH);
        }
        if (ent.elementAura || ent.superconductTimer > 0) {
          const auraIcons = { fire: '🔥', lightning: '⚡', ice: '❄️', glitch: '🌌' };
          const iconText = ent.superconductTimer > 0
            ? `💔${ent.elementAura ? auraIcons[ent.elementAura] || '' : ''}`
            : (auraIcons[ent.elementAura] || '');
          if (iconText) {
            ctx.save();
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.beginPath();
            ctx.arc(top.x, top.y - 22, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillText(iconText, top.x, top.y - 21);
            ctx.restore();
          }
        }
      }
    }

    // 2. Projected Interactive World Markers (Sleek Frosted-Glass Tactical Pills instead of raw stroked text!)
    const drawWorldLabel = (gx, gy, alt, text, color) => {
      const wp = this.toWorld(gx, gy, alt, game);
      const sp = this.projectToScreen(wp.x, wp.y, wp.z);
      if (!sp.visible || sp.x < -120 || sp.x > w + 120) return;
      ctx.save();
      ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
      const tw = ctx.measureText(text).width;
      const pw = tw + 16;
      const ph = 20;
      const bx = sp.x - pw * 0.5;
      const by = sp.y - ph * 0.5 - 3;
      ctx.fillStyle = 'rgba(6, 10, 19, 0.78)';
      ctx.strokeStyle = color || '#38bdf8';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(bx, by, pw, ph, 4);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color || '#f8fafc';
      ctx.fillText(text, sp.x, by + ph * 0.5 + 0.5);
      ctx.restore();
    };

    if (game.glitchShrine && game.glitchShrine.active) {
      drawWorldLabel(game.glitchShrine.x, game.glitchShrine.y, 92, '[PHÍM G] CỔNG DỊ BIẾN (+45 💎 & GLITCH!)', '#f0abfc');
    }

    // Battlefield Dropped Weapons Labels
    for (const fw of (game.fieldWeapons || [])) {
      if (fw.picked) continue;
      const wData = (window.GAME_DATA && window.GAME_DATA.weapons || []).find(w => w.id === fw.weaponId);
      const near = game.player && Math.hypot(game.player.x - fw.x, game.player.y - fw.y) <= 155;
      const wLabel = wData ? `${wData.icon} ${wData.name} (${wData.rarity})` : '🗡️ Vũ Khí Dã Chiến';
      drawWorldLabel(fw.x, fw.y, 72, near ? `[PHÍM G] NHẶT ${wLabel.toUpperCase()}!` : wLabel, near ? '#fde047' : ((wData && wData.glowColor) || '#38bdf8'));
    }

    // Crisp Imminent Red-Zone Danger Countdown Marker (helps players time Perfect Dodge!)
    if (window.VFX && Array.isArray(window.VFX.groundZones)) {
      for (const gz of window.VFX.groundZones) {
        if (gz.type !== 'danger_telegraph') continue;
        const playerInZone = game.player && !game.player.dead && Math.hypot(game.player.x - gz.x, game.player.y - gz.y) <= gz.radius + 18;
        if (!playerInZone && gz.life > 0.55) continue;
        const zw = this.toWorld(gz.x, gz.y, 18, game);
        const sp = this.projectToScreen(zw.x, zw.y, zw.z);
        if (!sp.visible) continue;
        ctx.save();
        ctx.font = '900 11.5px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        const tag = playerInZone ? `⚠️ NÉ! ${Math.max(0, gz.life).toFixed(1)}s` : `! ${Math.max(0, gz.life).toFixed(1)}s`;
        const tw = ctx.measureText(tag).width + 14;
        ctx.fillStyle = playerInZone ? 'rgba(185, 28, 28, 0.92)' : 'rgba(127, 29, 29, 0.78)';
        ctx.strokeStyle = gz.life < 0.38 ? '#fde047' : '#fca5a5';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(sp.x - tw / 2, sp.y - 12, tw, 20, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = gz.life < 0.38 ? '#fde047' : '#ffffff';
        ctx.fillText(tag, sp.x, sp.y + 2);
        ctx.restore();
      }
    }
    if (game.isCampaignOps ? game.isCampaignOps() : (game.mode === 'campaign' || game.mode === 'operations')) {
      const tierTitles = { blue: 'Hòm Tiếp Tế', purple: 'Hòm Chiến Thuật', gold: 'Hòm Vàng', red: 'KÉT ĐỎ HVT' };
      const p = game.player;
      for (const c of (game.opsCrates || [])) {
        if (c.opened) continue;
        const near = p && Math.hypot(p.x - c.x, p.y - c.y) <= 150;
        const txt = c.locked
          ? `🔒 HẠ HỢP ĐỒNG ĐỂ MỞ (${tierTitles[c.tier] || 'KÉT'})`
          : (c.isAirdrop ? (near ? '🪂 [PHÍM G] MỞ HÒM KHÔNG VẬN ĐỎ!' : '🪂 HÒM KHÔNG VẬN KHÓI ĐỎ') : (near ? `[PHÍM G] MỞ ${tierTitles[c.tier].toUpperCase()}` : `📦 ${tierTitles[c.tier]}`));
        drawWorldLabel(c.x, c.y, 52, txt, c.locked ? '#fda4af' : (near ? '#fde047' : '#fbbf24'));
      }
      if (game.opsContract && !game.opsContract.done && game.opsContract.type === 'signal') {
        const sg = game.opsContract;
        const pct = Math.min(100, Math.round((sg.progress / Math.max(0.1, sg.target)) * 100));
        drawWorldLabel(sg.x, sg.y, 64, `📡 GIẢI MÃ TÌNH BÁO: ${pct}%`, '#67e8f9');
      }
      if (game.opsExtraction && game.opsExtraction.active) {
        const ex = game.opsExtraction;
        drawWorldLabel(ex.x, ex.y, 82, ex.extracting ? `🚁 RÚT QUÂN: ${Math.max(0, ex.timer).toFixed(1)}s — GIỮ TRỤ!` : '[PHÍM G] PHÁT PHÁO SÁNG RÚT QUÂN (MIỄN PHÍ)', ex.extracting ? '#fde047' : '#6ee7b7');
      }
      if (game.opsPaidExfil && game.opsPaidExfil.active) {
        const pex = game.opsPaidExfil;
        const hasKey = (game.opsBag || []).some(it => it.id === 'loot_red_keycard_master');
        drawWorldLabel(pex.x, pex.y, 78, pex.extracting ? `🚀 RÚT KHẨN CẤP: ${Math.max(0, pex.timer).toFixed(1)}s!` : `[PHÍM G] RÚT SIÊU TỐC (${hasKey ? 'MIỄN PHÍ THẺ ĐỎ' : `${pex.cost || 40} 💎`} • 2.0s)`, pex.extracting ? '#fde047' : '#67e8f9');
      }
      if (game.opsAdvanceGate && game.opsAdvanceGate.active) {
        const nextCfg = game.getOpsSectorConfig(game.opsSector + 1);
        drawWorldLabel(game.opsAdvanceGate.x, game.opsAdvanceGate.y, 92, `[PHÍM G] TIẾN SANG CHƯƠNG ${nextCfg.roman || (game.opsSector + 1)} (ĐỒ x${nextCfg.lootMult})`, '#fbbf24');
      }
    }

    // 3. Projected 4-Point Impact Hit Flares
    if (window.VFX && window.VFX.hitFlares && window.VFX.hitFlares.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const fl of window.VFX.hitFlares) {
        const fw = this.toWorld(fl.x, fl.y, fl.z, game);
        const sp = this.projectToScreen(fw.x, fw.y, fw.z);
        if (!sp.visible) continue;
        const p = 1 - fl.life / fl.maxLife;
        const alpha = Math.max(0, 1 - p);
        const r = fl.radius * (0.45 + p * 0.85);
        const thin = Math.max(2, r * 0.14 * alpha);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(fl.rot + p * 0.35);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fl.color;
        ctx.beginPath();
        ctx.moveTo(0, -r); ctx.lineTo(thin, -thin); ctx.lineTo(r, 0); ctx.lineTo(thin, thin);
        ctx.lineTo(0, r); ctx.lineTo(-thin, thin); ctx.lineTo(-r, 0); ctx.lineTo(-thin, -thin);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        const ir = r * 0.52;
        ctx.beginPath();
        ctx.moveTo(0, -ir); ctx.lineTo(thin * 0.6, -thin * 0.6); ctx.lineTo(ir, 0); ctx.lineTo(thin * 0.6, thin * 0.6);
        ctx.lineTo(0, ir); ctx.lineTo(-thin * 0.6, thin * 0.6); ctx.lineTo(-ir, 0); ctx.lineTo(-thin * 0.6, -thin * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 4. Projected Floating Damage Numbers (Pop-Scale Crits & Glitches!)
    if (!(game.settings && !game.settings.showDamageText) && window.VFX) {
      for (const ft of (window.VFX.floatingTexts || [])) {
        const fw = this.toWorld(ft.x, ft.y, ft.z, game);
        const sp = this.projectToScreen(fw.x, fw.y, fw.z);
        if (!sp.visible) continue;
        const age = 1 - ft.life / ft.maxLife;
        const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.45);
        const popScale = age < 0.14 ? (1.32 - age * 2.2) : 1.0;
        const isLongCallout = ft.text.length > 12;
        const drawY = isLongCallout ? Math.max(146, sp.y) : Math.max(82, sp.y);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sp.x, drawY);
        if ((ft.style === 'crit' || ft.style === 'glitch') && !isLongCallout) ctx.scale(popScale, popScale);
        if (ft.style === 'crit') {
          ctx.font = isLongCallout ? 'italic 900 15px "Segoe UI", sans-serif' : 'italic 900 24px "Segoe UI", sans-serif';
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = isLongCallout ? 3.2 : 4.2;
        } else if (ft.style === 'glitch') {
          ctx.font = isLongCallout ? 'italic 900 14px "Segoe UI", sans-serif' : 'italic 900 20px "Segoe UI", sans-serif';
          ctx.fillStyle = '#f472b6'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = isLongCallout ? 3 : 3.8;
        } else if (ft.style === 'status') {
          ctx.font = '800 14px "Segoe UI", sans-serif'; ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
        } else if (ft.style === 'heal') {
          ctx.font = isLongCallout ? '800 14px "Segoe UI", sans-serif' : '800 17px "Segoe UI", sans-serif';
          ctx.fillStyle = '#34d399'; ctx.strokeStyle = '#064e3b'; ctx.lineWidth = 3;
        } else {
          ctx.font = isLongCallout ? '800 14px "Segoe UI", sans-serif' : '800 17px "Segoe UI", sans-serif';
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#090d16'; ctx.lineWidth = 3;
        }
        ctx.textAlign = 'center';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }
    }

    // 5. Anime Action Speedlines (High Action + Crisp Peripheral Sprint/Dash Motion Lines!) & Radial Impact Flash
    const isSprintingOrDash = game.running && game.player && (game.player.state === 'dash' || game.player.isSprinting);
    const highAction = game.running && (game.bulletTimeTimer > 0 || (game.player && game.player.state === 'ult') || game.comboCount >= 30);
    if (ultra && (highAction || isSprintingOrDash)) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.hypot(cx, cy);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const isDashNow = game.player && game.player.state === 'dash';
      ctx.strokeStyle = game.bulletTimeTimer > 0
        ? 'rgba(56, 189, 248, 0.24)'
        : (highAction
          ? 'rgba(253, 224, 71, 0.16)'
          : (isDashNow ? 'rgba(56, 189, 248, 0.22)' : 'rgba(226, 232, 240, 0.11)'));
      ctx.lineWidth = isDashNow ? 2.2 : 1.7;
      const lineCount = highAction || isDashNow ? 24 : 18;
      const innerMin = highAction ? 0.64 : (isDashNow ? 0.68 : 0.78);
      for (let i = 0; i < lineCount; i++) {
        const ang = (i / lineCount) * Math.PI * 2 + Math.sin(now * 0.014 + i) * 0.035;
        const innerR = maxR * (innerMin + ((i * 37) % 10) * 0.015);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
        ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5b. 360° Third-Person Directional Hurt Arcs (immediately shows which direction an attack came from!)
    if (game.running && game.player && game.damageIndicators && game.damageIndicators.length > 0) {
      const pw = this.toWorld(game.player.x, game.player.y, 0, game);
      const cfX = this.camLook.x - this.camPos.x;
      const cfZ = this.camLook.z - this.camPos.z;
      const cfLen = Math.hypot(cfX, cfZ) || 1;
      const fX = cfX / cfLen;
      const fZ = cfZ / cfLen;
      const rX = -fZ;
      const rZ = fX;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const arcR = Math.min(w, h) * 0.24;
      for (const ind of game.damageIndicators) {
        const aw = this.toWorld(ind.x, ind.y, 0, game);
        const dx = aw.x - pw.x;
        const dz = aw.z - pw.z;
        const fwd = dx * fX + dz * fZ;
        const right = dx * rX + dz * rZ;
        // Screen angle: -PI/2 = top (ahead), 0 = right, +PI/2 = bottom (behind), PI = left
        const scrAng = Math.atan2(-fwd, right);
        const alpha = Math.max(0, Math.min(1, ind.life / Math.max(0.1, ind.maxLife)));
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ind.isBoss ? '#fbbf24' : '#ef4444';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 14;
        ctx.lineWidth = ind.isBoss ? 7 : 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, scrAng - 0.36, scrAng + 0.36);
        ctx.stroke();
        ctx.restore();
      }
    }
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

    // 6. Projected Offscreen Indicators (Enemies, Bosses, Airdrops, Exfils, Glitch Shrine)
    if (game.player && !game.player.dead) {
      const list = [];
      for (const e of (game.enemies || [])) {
        if (!e.dead) list.push({ x: e.x, y: e.y, kind: e.isBoss ? 'boss' : 'enemy' });
      }
      if (game.glitchShrine && game.glitchShrine.active) list.push({ x: game.glitchShrine.x, y: game.glitchShrine.y, kind: 'shrine' });
      for (const fw of (game.fieldWeapons || [])) {
        if (!fw.picked) list.push({ x: fw.x, y: fw.y, kind: 'weapon' });
      }
      if (game.isCampaignOps ? game.isCampaignOps() : (game.mode === 'campaign' || game.mode === 'operations')) {
        if (game.opsExtraction && game.opsExtraction.active) list.push({ x: game.opsExtraction.x, y: game.opsExtraction.y, kind: 'exfil' });
        if (game.opsPaidExfil && game.opsPaidExfil.active) list.push({ x: game.opsPaidExfil.x, y: game.opsPaidExfil.y, kind: 'paid_exfil' });
        for (const c of (game.opsCrates || [])) {
          if (!c.opened && (c.isAirdrop || c.tier === 'red' || c.tier === 'gold')) {
            list.push({ x: c.x, y: c.y, kind: c.isAirdrop ? 'airdrop' : 'crate' });
          }
        }
      }
      const camFwdX = this.camLook.x - this.camPos.x;
      const camFwdZ = this.camLook.z - this.camPos.z;
      const camLen = Math.hypot(camFwdX, camFwdZ) || 1;
      const cRightX = -camFwdZ / camLen;
      const cRightZ = camFwdX / camLen;
      for (const t of list) {
        const tw = this.toWorld(t.x, t.y, 40, game);
        const sp = this.projectToScreen(tw.x, tw.y, tw.z);
        if (sp.visible && sp.x >= 20 && sp.x <= w - 20 && sp.y >= 60 && sp.y <= h - 80) continue;
        const sideDot = (tw.x - this.camPos.x) * cRightX + (tw.z - this.camPos.z) * cRightZ;
        const isLeft = sideDot < 0;
        const indX = isLeft ? 22 : w - 22;
        const indY = Math.max(96, Math.min(h - 148, (sp.visible && Number.isFinite(sp.y)) ? sp.y : h * 0.5));
        const distM = Math.max(1, Math.round(Math.hypot(t.x - game.player.x, t.y - game.player.y) / 14));
        const color = (t.kind === 'boss' || t.kind === 'airdrop') ? '#ef4444' : (t.kind === 'exfil' ? '#34d399' : (t.kind === 'paid_exfil' ? '#22d3ee' : (t.kind === 'shrine' ? '#e879f9' : (t.kind === 'weapon' ? '#38bdf8' : '#fbbf24'))));
        ctx.save();
        ctx.translate(indX, indY);
        ctx.fillStyle = color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        const sz = (t.kind === 'boss' || t.kind === 'airdrop') ? 12 : 8;
        const ds = isLeft ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(ds * sz, 0);
        ctx.lineTo(-ds * sz * 0.75, -sz * 0.8);
        ctx.lineTo(-ds * sz * 0.75, sz * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = isLeft ? 'left' : 'right';
        ctx.fillStyle = '#f8fafc';
        const icon = t.kind === 'boss' ? '👑 ' : (t.kind === 'airdrop' ? '🪂 ' : (t.kind === 'exfil' ? '🚁 ' : (t.kind === 'paid_exfil' ? '🚀 ' : (t.kind === 'shrine' ? '🌀 ' : (t.kind === 'weapon' ? '🗡️ ' : (t.kind === 'crate' ? '📦 ' : ''))))));
        ctx.fillText(`${icon}${distM}m`, isLeft ? 16 : -16, 4);
        ctx.restore();
      }
    }
  }
}

window.ArenaRenderer3D = ArenaRenderer3D;

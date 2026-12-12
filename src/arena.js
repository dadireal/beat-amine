import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const ROOM_BOUNDS = {
  minX: -2.05,
  maxX: 2.05,
  minY: 0,
  maxY: 3.15,
  minZ: -1.45,
  maxZ: 1.35,
};

export const THEMES = ['sunny', 'sunset', 'neon'];

function createSmokedOakTextures() {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d');

  ctx.fillStyle = '#6e4e35';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, 512, 512);

  const colors = ['#6e4e35', '#78563c', '#856044', '#654730', '#7c593e'];
  const tile = 64;

  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const idx = ((x / tile) + (y / tile)) % colors.length;
      const horizontal = ((x / tile + y / tile) % 2) === 0;

      for (let sub = 0; sub < 2; sub++) {
        const sx = horizontal ? x : x + sub * 32;
        const sy = horizontal ? y + sub * 32 : y;
        const sw = horizontal ? 64 : 32;
        const sh = horizontal ? 32 : 64;

        ctx.fillStyle = colors[(idx + sub) % colors.length];
        ctx.fillRect(sx, sy, sw, sh);

        bCtx.fillStyle = sub === 0 ? '#9c9c9c' : '#8c8c8c';
        bCtx.fillRect(sx, sy, sw, sh);

        // Roughness variation 0.34 - 0.52 (87..133 in 0..255)
        rCtx.fillStyle = sub === 0 ? '#5c5c5c' : '#808080';
        rCtx.fillRect(sx, sy, sw, sh);

        ctx.strokeStyle = 'rgba(38, 22, 12, 0.22)';
        ctx.lineWidth = 1.2;
        for (let g = 5; g < (horizontal ? sh : sw); g += 7) {
          ctx.beginPath();
          if (horizontal) {
            ctx.moveTo(sx + 2, sy + g);
            ctx.lineTo(sx + sw - 2, sy + g);
          } else {
            ctx.moveTo(sx + g, sy + 2);
            ctx.lineTo(sx + g, sy + sh - 2);
          }
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(30, 16, 8, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, sy, sw, sh);

        bCtx.strokeStyle = '#383838';
        bCtx.lineWidth = 1.5;
        bCtx.strokeRect(sx, sy, sw, sh);
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 5);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5, 5);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 5);

  return { map, bumpMap, roughnessMap };
}

function createArchitecturalWallTextures() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#c0b8ae');
  grad.addColorStop(0.75, '#b8b0a6');
  grad.addColorStop(1, '#a39a8f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  // Subtle matte stucco micro-grain
  for (let i = 0; i < 3500; i++) {
    const gx = Math.random() * 512;
    const gy = Math.random() * 512;
    const v = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(20,18,16,0.035)';
    ctx.fillStyle = v;
    ctx.fillRect(gx, gy, 2, 2);
    bCtx.fillStyle = Math.random() > 0.5 ? '#8e8e8e' : '#727272';
    bCtx.fillRect(gx, gy, 2, 2);
  }

  // Corner AO gradient
  const sideAO = ctx.createLinearGradient(0, 0, 512, 0);
  sideAO.addColorStop(0, 'rgba(20, 22, 28, 0.24)');
  sideAO.addColorStop(0.16, 'rgba(20, 22, 28, 0)');
  sideAO.addColorStop(0.84, 'rgba(20, 22, 28, 0)');
  sideAO.addColorStop(1, 'rgba(20, 22, 28, 0.24)');
  ctx.fillStyle = sideAO;
  ctx.fillRect(0, 0, 512, 512);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  return { map, bumpMap };
}

function createModernRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Woven charcoal & warm ivory geometric area rug
  ctx.fillStyle = '#2b2d34';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven noise
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = (y / 4) % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Warm ivory geometric border & modern lines
  ctx.strokeStyle = '#d6cfc2';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.strokeStyle = 'rgba(214, 207, 194, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, 420, 420);

  // Diagonal architectural diamond motif
  ctx.strokeStyle = 'rgba(214, 207, 194, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 60);
  ctx.lineTo(452, 256);
  ctx.lineTo(256, 452);
  ctx.lineTo(60, 256);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(184, 146, 106, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(256, 120);
  ctx.lineTo(392, 256);
  ctx.lineTo(256, 392);
  ctx.lineTo(120, 256);
  ctx.closePath();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAminePosterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Crisp editorial gallery print with matte ivory matboard
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = '#d6cfc2';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 592);

  // Editorial header
  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AMINE OF THE MONTH', 256, 76);

  // Subtle IG gradient accent bar
  const barGrad = ctx.createLinearGradient(80, 0, 432, 0);
  barGrad.addColorStop(0, '#f58529');
  barGrad.addColorStop(0.5, '#dd2a7b');
  barGrad.addColorStop(1, '#515bd4');
  ctx.fillStyle = barGrad;
  ctx.fillRect(116, 104, 280, 5);

  // Portrait frame
  ctx.fillStyle = '#27272a';
  ctx.beginPath();
  ctx.arc(256, 286, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Crown icon
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.moveTo(202, 188);
  ctx.lineTo(214, 144);
  ctx.lineTo(238, 170);
  ctx.lineTo(256, 134);
  ctx.lineTo(274, 170);
  ctx.lineTo(298, 144);
  ctx.lineTo(310, 188);
  ctx.closePath();
  ctx.fill();

  // Stylized Amine silhouette portrait
  ctx.fillStyle = '#f1c29b';
  ctx.beginPath();
  ctx.arc(256, 288, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#18181b';
  ctx.fillRect(208, 270, 40, 20);
  ctx.fillRect(264, 270, 40, 20);
  ctx.fillRect(248, 276, 16, 6);

  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 312, 20, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Editorial badges
  ctx.fillStyle = '#be123c';
  ctx.fillRect(166, 434, 180, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText('999K ♥', 256, 458);

  ctx.fillStyle = '#52525b';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('SEEN 2m ago', 256, 530);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNameplateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);

  ctx.fillStyle = '#f5d076';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AMINE ★', 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindowTexture(theme = 'sunny') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 384);
  if (theme === 'sunset') {
    sky.addColorStop(0, '#3b2458');
    sky.addColorStop(0.5, '#c2415c');
    sky.addColorStop(1, '#f59e0b');
  } else if (theme === 'neon') {
    sky.addColorStop(0, '#060914');
    sky.addColorStop(0.55, '#17153b');
    sky.addColorStop(1, '#4c1d95');
  } else {
    sky.addColorStop(0, '#60a5fa');
    sky.addColorStop(0.6, '#bfdbfe');
    sky.addColorStop(1, '#fef3c7');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 384);

  const buildings = [
    [16, 200, 70, 184],
    [94, 160, 76, 224],
    [178, 220, 64, 164],
    [250, 140, 84, 244],
    [344, 195, 74, 189],
    [426, 175, 70, 209],
  ];
  for (let i = 0; i < buildings.length; i++) {
    const [x, y, w, h] = buildings[i];
    ctx.fillStyle = theme === 'neon' ? '#090d16' : i % 2 === 0 ? '#334155' : '#1e293b';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = theme === 'neon'
      ? (i % 2 === 0 ? 'rgba(34, 211, 238, 0.75)' : 'rgba(236, 72, 153, 0.75)')
      : theme === 'sunset'
        ? 'rgba(253, 186, 116, 0.65)'
        : 'rgba(254, 249, 195, 0.45)';
    for (let wy = y + 16; wy < 368; wy += 24) {
      for (let wx = x + 10; wx < x + w - 12; wx += 18) {
        ctx.fillRect(wx, wy, 8, 12);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSplatDecalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 34, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (i % 2) * 0.2;
    const r = 34 + (i % 3) * 10;
    ctx.beginPath();
    ctx.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 8 + (i % 3) * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createArena(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x181a20);
  scene.fog = new THREE.Fog(0x181a20, 12, 26);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.34;

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 45);

  // Subtle Bloom (only glowing sparks/bulbs bloom, NEVER walls or skin)
  let composer = null;
  let bloomPass = null;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.18, 0.25, 1.45);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  } catch {
    composer = null;
  }

  // Calibrated 3-point + practical lighting
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b2f26, 0.36);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff2de, 1.65);
  keyLight.position.set(3.6, 4.6, 2.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.radius = 2.5;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -3.6;
  keyLight.shadow.camera.right = 3.6;
  keyLight.shadow.camera.top = 4.2;
  keyLight.shadow.camera.bottom = -1.5;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x8ab4f8, 0.32);
  fillLight.position.set(-3.8, 2.2, 2.4);
  scene.add(fillLight);

  const baseRimColor = new THREE.Color(0xc7d2fe);
  const rimLight = new THREE.DirectionalLight(baseRimColor.clone(), 0.58);
  rimLight.position.set(0.2, 3.2, -2.2);
  scene.add(rimLight);

  const ragePointLight = new THREE.PointLight(0xffb703, 0, 9);
  ragePointLight.position.set(0, 1.8, -0.8);
  scene.add(ragePointLight);

  const baseLampIntensity = 1.35;
  const lampLight = new THREE.PointLight(0xffb566, baseLampIntensity, 3.8, 2.0);
  lampLight.position.set(-0.78, 1.06, -1.16);
  scene.add(lampLight);

  // Room Architecture
  const roomGroup = new THREE.Group();
  roomGroup.name = 'amine_office_room';
  scene.add(roomGroup);

  const { map: floorMap, bumpMap: floorBump, roughnessMap: floorRough } = createSmokedOakTextures();
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorMap,
    bumpMap: floorBump,
    bumpScale: 0.015,
    roughnessMap: floorRough,
    roughness: 1.0,
    metalness: 0.04,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 8.0), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.5);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Realistic woven charcoal-and-warm-ivory geometric area rug
  const rugMat = new THREE.MeshStandardMaterial({
    map: createModernRugTexture(),
    roughness: 0.94,
    metalness: 0.0,
  });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.65), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.004, 0.14);
  rug.receiveShadow = true;
  roomGroup.add(rug);

  const { map: wallMap, bumpMap: wallBump } = createArchitecturalWallTextures();
  const wallUpperMat = new THREE.MeshStandardMaterial({
    map: wallMap,
    bumpMap: wallBump,
    bumpScale: 0.006,
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.0,
  });
  const wainscotMat = new THREE.MeshStandardMaterial({
    color: 0x263042,
    roughness: 0.65,
    metalness: 0.04,
  });
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0x1f1b18,
    roughness: 0.55,
    metalness: 0.05,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe5e0d8,
    roughness: 0.48,
    metalness: 0.04,
  });

  // Back wall (z = -1.68)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 5.5), wallUpperMat);
  backWall.position.set(0, 2.75, -1.68);
  backWall.receiveShadow = true;
  roomGroup.add(backWall);

  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.95, 0.05), wainscotMat);
  backWainscot.position.set(0, 0.475, -1.655);
  backWainscot.receiveShadow = true;
  roomGroup.add(backWainscot);

  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.11, 0.07), baseboardMat);
  backBaseboard.position.set(0, 0.055, -1.645);
  roomGroup.add(backBaseboard);

  const backChairRail = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.05, 0.08), trimMat);
  backChairRail.position.set(0, 0.96, -1.64);
  roomGroup.add(backChairRail);

  const backCrown = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.14, 0.12), trimMat);
  backCrown.position.set(0, 4.13, -1.62);
  roomGroup.add(backCrown);

  // Acoustic Oak Slat Accent Wall behind desk (x in [-1.12, 1.12], y in [0.96, 3.7], z = -1.66)
  const acousticGroup = new THREE.Group();
  const feltPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 2.74, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.95, metalness: 0.0 })
  );
  feltPanel.position.set(0, 2.33, -1.665);
  feltPanel.receiveShadow = true;
  acousticGroup.add(feltPanel);

  const slatMat = new THREE.MeshStandardMaterial({ color: 0x8b6343, roughness: 0.55, metalness: 0.02 });
  const slatCount = 18;
  for (let i = 0; i < slatCount; i++) {
    const sx = -1.04 + (i / (slatCount - 1)) * 2.08;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.052, 2.72, 0.032), slatMat);
    slat.position.set(sx, 2.33, -1.642);
    slat.castShadow = true;
    slat.receiveShadow = true;
    acousticGroup.add(slat);
  }
  roomGroup.add(acousticGroup);

  // Side walls (x = +-2.28)
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 5.5), wallUpperMat);
    sideWall.position.set(side * 2.28, 2.75, 0.5);
    sideWall.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    sideWall.receiveShadow = true;
    roomGroup.add(sideWall);

    const sideWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, 8.0), wainscotMat);
    sideWainscot.position.set(side * 2.255, 0.475, 0.5);
    sideWainscot.receiveShadow = true;
    roomGroup.add(sideWainscot);

    const sideBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 8.0), baseboardMat);
    sideBaseboard.position.set(side * 2.245, 0.055, 0.5);
    roomGroup.add(sideBaseboard);

    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 8.0), trimMat);
    sideRail.position.set(side * 2.24, 0.96, 0.5);
    roomGroup.add(sideRail);

    const sideCrown = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 8.0), trimMat);
    sideCrown.position.set(side * 2.22, 4.13, 0.5);
    roomGroup.add(sideCrown);
  }

  // Ceiling (y = 4.2m)
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(9.0, 8.0),
    new THREE.MeshStandardMaterial({ color: 0xb0a89f, roughness: 0.92 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.2, 0.5);
  roomGroup.add(ceiling);

  // Recessed anodized charcoal aluminum window (no fake godRay!)
  const windowGroup = new THREE.Group();
  windowGroup.position.set(1.52, 2.15, -1.64);
  const aluFrameMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.35, metalness: 0.5 });
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.06, 0.06), aluFrameMat);
  windowGroup.add(winFrame);

  const winPaneMat = new THREE.MeshStandardMaterial({
    map: createWindowTexture('sunny'),
    emissive: new THREE.Color(0x7dd3fc),
    emissiveIntensity: 0.16,
    roughness: 0.2,
  });
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.92), winPaneMat);
  winPane.position.z = 0.032;
  windowGroup.add(winPane);

  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.94, 0.03), aluFrameMat);
  vBar.position.z = 0.042;
  windowGroup.add(vBar);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.03, 0.03), aluFrameMat);
  hBar.position.z = 0.042;
  windowGroup.add(hBar);
  roomGroup.add(windowGroup);

  // Props Container & Interactive Prop Registry
  const propsGroup = new THREE.Group();
  propsGroup.name = 'office_props_container';
  roomGroup.add(propsGroup);

  const propRegistry = new Map();
  function registerProp(name, pivot, anchorVec3, radius = 0.35, stiffness = 48, damping = 5.5) {
    pivot.traverse((c) => {
      c.userData.propName = name;
    });
    propRegistry.set(name, {
      name,
      pivot,
      anchor: anchorVec3.clone(),
      radius,
      stiffness,
      damping,
      rx: 0, ry: 0, rz: 0,
      vrx: 0, vry: 0, vrz: 0,
      px: 0, py: 0, pz: 0,
      vpx: 0, vpy: 0, vpz: 0,
    });
  }

  // Poster / Wall Frame
  const posterGroup = new THREE.Group();
  posterGroup.position.set(-1.38, 2.1, -1.62);
  roomGroup.add(posterGroup);

  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.88),
    new THREE.MeshStandardMaterial({ map: createAminePosterTexture(), roughness: 0.45 })
  );
  posterFace.position.z = 0.028;
  posterGroup.add(posterFace);

  const fallbackFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 1.0, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.4, metalness: 0.1 })
  );
  fallbackFrame.castShadow = true;
  posterGroup.add(fallbackFrame);
  registerProp('frame', posterGroup, new THREE.Vector3(-1.38, 2.1, -1.62), 0.52, 32, 4.2);

  // Wall Clock
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 2.66, -1.61);
  roomGroup.add(clockGroup);

  const fallbackClockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.05, 28),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.35 })
  );
  fallbackClockRim.rotation.x = Math.PI / 2;
  clockGroup.add(fallbackClockRim);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.2, 28),
    new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.45 })
  );
  clockFace.position.z = 0.028;
  clockGroup.add(clockFace);

  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.033;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.1, 0.008), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  hourHand.position.y = 0.04;
  hourPivot.add(hourHand);
  clockGroup.add(hourPivot);

  const minutePivot = new THREE.Group();
  minutePivot.position.z = 0.037;
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.145, 0.008), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  minuteHand.position.y = 0.06;
  minutePivot.add(minuteHand);
  clockGroup.add(minutePivot);

  const secondPivot = new THREE.Group();
  secondPivot.position.z = 0.041;
  const secondHand = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.16, 0.006), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
  secondHand.position.y = 0.065;
  secondPivot.add(secondHand);
  clockGroup.add(secondPivot);
  registerProp('clock', clockGroup, new THREE.Vector3(0, 2.66, -1.61), 0.32, 42, 4.8);

  // Nameplate ("AMINE ★")
  const nameplatePivot = new THREE.Group();
  nameplatePivot.position.set(0.42, 0.79, -0.92);
  propsGroup.add(nameplatePivot);

  const nameplateBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.095, 0.075),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.3 })
  );
  nameplateBase.rotation.x = -0.18;
  nameplateBase.castShadow = true;
  nameplatePivot.add(nameplateBase);

  const nameplateFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.082),
    new THREE.MeshStandardMaterial({ map: createNameplateTexture(), roughness: 0.35 })
  );
  nameplateFace.position.set(0, 0, 0.039);
  nameplateBase.add(nameplateFace);
  registerProp('nameplate', nameplatePivot, new THREE.Vector3(0.42, 0.79, -0.92), 0.24, 65, 6.0);

  // Procedural fallback props (replaced cleanly if office_props.glb loads)
  const fallbackPropsGroup = new THREE.Group();
  propsGroup.add(fallbackPropsGroup);

  const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x4e3222, roughness: 0.42, metalness: 0.05 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.58), deskWoodMat);
  deskTop.position.set(0, 0.71, -1.16);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  fallbackPropsGroup.add(deskTop);

  for (const lx of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.68, 0.48), baseboardMat);
    leg.position.set(lx, 0.34, -1.16);
    leg.castShadow = true;
    fallbackPropsGroup.add(leg);
  }

  const fallbackChairPivot = new THREE.Group();
  fallbackChairPivot.position.set(0, 0, -1.46);
  fallbackChairPivot.rotation.y = 0.18;
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.1), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 }));
  chairBack.position.set(0, 0.82, -0.14);
  chairBack.castShadow = true;
  fallbackChairPivot.add(chairBack);
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.46), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 }));
  chairSeat.position.set(0, 0.46, 0);
  fallbackChairPivot.add(chairSeat);
  fallbackPropsGroup.add(fallbackChairPivot);
  registerProp('chair', fallbackChairPivot, new THREE.Vector3(0, 0.55, -1.46), 0.45, 24, 3.8);

  // GLTF Props Loader
  const gltfLoader = new GLTFLoader();
  const glbPropsGroup = new THREE.Group();
  propsGroup.add(glbPropsGroup);

  async function loadProps(url = './assets/office_props.glb') {
    const cacheBusted = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
    try {
      const gltf = await gltfLoader.loadAsync(cacheBusted);
      const src = gltf.scene;
      src.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });

      while (glbPropsGroup.children.length > 0) {
        glbPropsGroup.remove(glbPropsGroup.children[0]);
      }

      const mountProp = (glbName, regName, x, y, z, rotY = 0, radius = 0.35, stiffness = 55, damping = 5.5) => {
        const node = src.getObjectByName(glbName);
        if (!node) return null;
        const pivot = new THREE.Group();
        pivot.position.set(x, y, z);
        pivot.rotation.y = rotY;
        const clone = node.clone(true);
        clone.position.set(0, 0, 0);
        clone.rotation.set(0, 0, 0);
        pivot.add(clone);
        glbPropsGroup.add(pivot);
        if (regName) {
          registerProp(regName, pivot, new THREE.Vector3(x, y + 0.15, z), radius, stiffness, damping);
        }
        return pivot;
      };

      const desk = mountProp('exec_desk', null, 0, 0, -1.16, 0);
      mountProp('exec_chair', 'chair', 0, 0, -1.46, 0.18, 0.48, 22, 3.5);
      mountProp('desk_lamp', 'lamp', -0.78, 0.75, -1.16, 0.35, 0.28, 52, 5.2);
      mountProp('monitor_set', 'monitor', 0.04, 0.75, -1.24, 0, 0.35, 62, 6.2);
      mountProp('coffee_mug', 'mug', -0.48, 0.75, -0.98, 0.5, 0.22, 70, 5.5);
      mountProp('trophy', 'trophy', 0.68, 0.75, -1.18, -0.28, 0.25, 58, 5.0);
      mountProp('bookshelf', 'bookshelf', -1.76, 0, -1.28, 0.14, 0.55, 42, 6.5);
      mountProp('tall_plant', 'plant', 1.74, 0, -1.18, -0.3, 0.45, 36, 4.2);

      const frameNode = src.getObjectByName('wall_frame');
      if (frameNode) {
        fallbackFrame.visible = false;
        const frameClone = frameNode.clone(true);
        frameClone.position.set(0, 0, 0);
        posterGroup.add(frameClone);
        registerProp('frame', posterGroup, new THREE.Vector3(-1.38, 2.1, -1.62), 0.52, 32, 4.2);
      }

      const clockNode = src.getObjectByName('wall_clock');
      if (clockNode) {
        fallbackClockRim.visible = false;
        const clockClone = clockNode.clone(true);
        clockClone.position.set(0, 0, 0);
        clockGroup.add(clockClone);
        registerProp('clock', clockGroup, new THREE.Vector3(0, 2.66, -1.61), 0.32, 42, 4.8);
      }

      if (desk) {
        fallbackPropsGroup.visible = false;
      }
      return true;
    } catch {
      return false;
    }
  }

  // Wall Splat Decals Pool (max 16)
  const splatTex = createSplatDecalTexture();
  const splats = [];
  const MAX_SPLATS = 16;

  function spawnWallSplat(point, normal, colorHex = 0xef4444) {
    if (!point || !normal) return;
    if (splats.length >= MAX_SPLATS) {
      const oldest = splats.shift();
      scene.remove(oldest.mesh);
      oldest.mesh.geometry.dispose();
      oldest.mesh.material.dispose();
    }

    const mat = new THREE.MeshBasicMaterial({
      map: splatTex,
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const size = 0.28 + Math.random() * 0.18;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.position.copy(point).addScaledVector(normal, 0.015);

    const lookTarget = mesh.position.clone().add(normal);
    mesh.lookAt(lookTarget);
    mesh.rotateZ(Math.random() * Math.PI * 2);
    scene.add(mesh);

    splats.push({ mesh, age: 0, maxAge: 10.0 });
  }

  // Prop Hit & Raycast API
  let lampFlickerTimer = 0;
  let clockSpinBoost = 0;

  function hitPropsAt(point, { radius = 1.15, impulse = new THREE.Vector3(), force = 6, source = 'weapon' } = {}) {
    if (!point) return { hitAny: false, hitNames: [], impactPoint: new THREE.Vector3() };

    const hitNames = [];
    const power = THREE.MathUtils.clamp(force / 6, 0.35, 2.4);

    for (const [name, p] of propRegistry.entries()) {
      const dist = p.anchor.distanceTo(point);
      if (dist <= radius + p.radius) {
        hitNames.push(name);
        const dirSign = p.anchor.x >= point.x ? 1 : -1;
        const falloff = THREE.MathUtils.clamp(1 - dist / (radius + p.radius + 0.25), 0.3, 1.0);
        const k = power * falloff;

        if (name === 'mug') {
          p.vrz += (Math.random() > 0.5 ? 1 : -1) * 9 * k;
          p.vrx += (Math.random() - 0.5) * 6 * k;
          p.vpy += 1.6 * k;
        } else if (name === 'lamp') {
          p.vrz += dirSign * 6.5 * k;
          p.vrx += -4.5 * k;
          lampFlickerTimer = 0.45;
        } else if (name === 'monitor') {
          p.vrx += -5.5 * k;
          p.vry += dirSign * 2.5 * k;
        } else if (name === 'trophy') {
          p.vry += dirSign * 14 * k;
          p.vrz += dirSign * 5.5 * k;
          p.vpy += 1.2 * k;
        } else if (name === 'nameplate') {
          p.vrx += -7.5 * k;
          p.vrz += dirSign * 4 * k;
          p.vpy += 1.1 * k;
        } else if (name === 'chair') {
          p.vry += dirSign * 12 * k;
          p.vpx += dirSign * 0.6 * k;
          p.vpz += -0.5 * k;
        } else if (name === 'plant') {
          p.vrz += dirSign * 5.5 * k;
          p.vrx += (Math.random() - 0.5) * 4.5 * k;
        } else if (name === 'bookshelf') {
          p.vrz += dirSign * 2.2 * k;
          p.vpx += dirSign * 0.35 * k;
        } else if (name === 'frame') {
          p.vrz += (Math.random() > 0.5 ? 1 : -1) * 4.2 * k;
        } else if (name === 'clock') {
          p.vrz += (Math.random() > 0.5 ? 1 : -1) * 3.8 * k;
          clockSpinBoost = Math.max(clockSpinBoost, 1.8 * k);
        }
      }
    }

    return {
      hitAny: hitNames.length > 0,
      hitNames,
      impactPoint: point.clone(),
    };
  }

  const propRayHelper = new THREE.Vector3();
  function raycastProps(raycasterObj) {
    if (!raycasterObj) return null;
    const targets = [propsGroup, posterGroup, clockGroup];
    const hits = raycasterObj.intersectObjects(targets, true);
    if (!hits || hits.length === 0) return null;

    for (const h of hits) {
      let curr = h.object;
      while (curr) {
        if (curr.userData && curr.userData.propName) {
          propRayHelper.copy(h.point);
          return {
            hit: true,
            point: propRayHelper.clone(),
            propName: curr.userData.propName,
          };
        }
        curr = curr.parent;
      }
    }
    return null;
  }

  // Camera, Focus, Zoom, Theme, Rage state
  const baseCamPos = new THREE.Vector3(0, 1.55, 5.2);
  const baseLookAt = new THREE.Vector3(0, 1.08, -0.15);
  const camFocusOffset = new THREE.Vector3(0, 0, 0);
  const targetFocusOffset = new THREE.Vector3(0, 0, 0);

  let impactZoom = 0;
  let shakeIntensity = 0;
  let shakeTime = 0;
  let rageTarget = 0;
  let rageMix = 0;
  let currentTheme = 'sunny';
  let clockTime = 0;
  let themeLampBase = baseLampIntensity;

  const raycaster = new THREE.Raycaster();
  const ndcVec = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const intersectOut = new THREE.Vector3();
  const projVec = new THREE.Vector3();

  function setTheme(themeId) {
    const id = THEMES.includes(themeId) ? themeId : 'sunny';
    currentTheme = id;

    winPaneMat.map = createWindowTexture(id);
    winPaneMat.needsUpdate = true;

    if (id === 'sunset') {
      scene.background.setHex(0x231622);
      scene.fog.color.setHex(0x231622);
      hemiLight.intensity = 0.34;
      keyLight.color.setHex(0xff8f44);
      keyLight.intensity = 1.55;
      fillLight.color.setHex(0x6366f1);
      fillLight.intensity = 0.36;
      baseRimColor.setHex(0xfbbf24);
      winPaneMat.emissive.setHex(0xf43f5e);
      winPaneMat.emissiveIntensity = 0.28;
      wallUpperMat.color.setHex(0xe5c8b5);
      themeLampBase = 1.65;
    } else if (id === 'neon') {
      scene.background.setHex(0x0b0d16);
      scene.fog.color.setHex(0x0b0d16);
      hemiLight.intensity = 0.26;
      keyLight.color.setHex(0xdbeafe);
      keyLight.intensity = 1.05;
      fillLight.color.setHex(0x22d3ee);
      fillLight.intensity = 0.58;
      baseRimColor.setHex(0xec4899);
      winPaneMat.emissive.setHex(0x22d3ee);
      winPaneMat.emissiveIntensity = 0.42;
      wallUpperMat.color.setHex(0x6b7280);
      themeLampBase = 1.8;
    } else {
      scene.background.setHex(0x181a20);
      scene.fog.color.setHex(0x181a20);
      hemiLight.intensity = 0.36;
      keyLight.color.setHex(0xfff2de);
      keyLight.intensity = 1.65;
      fillLight.color.setHex(0x8ab4f8);
      fillLight.intensity = 0.32;
      baseRimColor.setHex(0xc7d2fe);
      winPaneMat.emissive.setHex(0x7dd3fc);
      winPaneMat.emissiveIntensity = 0.16;
      wallUpperMat.color.setHex(0xffffff);
      themeLampBase = 1.35;
    }
  }

  function getTheme() {
    return currentTheme;
  }

  function resize() {
    const parent = canvas.parentElement;
    const width = (parent && parent.clientWidth) || window.innerWidth || 390;
    const height = (parent && parent.clientHeight) || window.innerHeight || 844;
    const aspect = width / Math.max(1, height);

    renderer.setSize(width, height, false);
    if (composer) {
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(width, height);
      if (bloomPass) {
        bloomPass.setSize(width, height);
      }
    }

    camera.aspect = aspect;

    if (aspect < 0.75) {
      const t = THREE.MathUtils.clamp((0.75 - aspect) / 0.35, 0, 1);
      camera.fov = THREE.MathUtils.lerp(50, 62, t);
      const dist = THREE.MathUtils.lerp(5.6, 6.75, t);
      baseCamPos.set(0, THREE.MathUtils.lerp(1.52, 1.58, t), dist);
      baseLookAt.set(0, THREE.MathUtils.lerp(1.1, 1.06, t), -0.15);
    } else if (aspect < 1.15) {
      const t = THREE.MathUtils.clamp((1.15 - aspect) / 0.4, 0, 1);
      camera.fov = THREE.MathUtils.lerp(43, 50, t);
      baseCamPos.set(0, 1.52, THREE.MathUtils.lerp(4.95, 5.6, t));
      baseLookAt.set(0, 1.12, -0.15);
    } else {
      camera.fov = 42;
      baseCamPos.set(0, 1.55, 4.95);
      baseLookAt.set(0, 1.12, -0.15);
    }

    camera.updateProjectionMatrix();
    camera.position.copy(baseCamPos);
    camera.lookAt(baseLookAt);
  }

  function addShake(intensity = 0.25) {
    shakeIntensity = Math.min(1.25, Math.max(shakeIntensity, intensity));
  }

  function triggerImpactZoom(strength = 0.25) {
    impactZoom = Math.min(0.65, Math.max(impactZoom, strength));
  }

  function setRageMode(active) {
    rageTarget = active ? 1 : 0;
  }

  function setCameraFocus(vec3) {
    if (!vec3) return;
    targetFocusOffset.set(
      THREE.MathUtils.clamp(vec3.x * 0.16, -0.35, 0.35),
      THREE.MathUtils.clamp((vec3.y - 0.85) * 0.12, -0.2, 0.28),
      0
    );
  }

  function triggerRoomBump(point, intensity = 5) {
    hitPropsAt(point || new THREE.Vector3(0, 1.0, -1.2), {
      radius: 2.5,
      force: intensity,
      source: 'bump',
    });
  }

  function update(dt) {
    const h = Math.min(dt, 0.05);
    clockTime += h;

    // Wall clock hands (+ spin boost when bumped)
    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    const mins = now.getMinutes() + secs / 60;
    const hrs = (now.getHours() % 12) + mins / 60;
    clockSpinBoost *= Math.exp(-3.5 * h);
    secondPivot.rotation.z = -(secs / 60) * Math.PI * 2 - clockSpinBoost * 8;
    minutePivot.rotation.z = -(mins / 60) * Math.PI * 2 - clockSpinBoost * 2.5;
    hourPivot.rotation.z = -(hrs / 12) * Math.PI * 2;

    // Lamp flicker on bump
    if (lampFlickerTimer > 0) {
      lampFlickerTimer = Math.max(0, lampFlickerTimer - h);
      lampLight.intensity = themeLampBase * (Math.random() > 0.35 ? 1.3 : 0.25);
    } else {
      lampLight.intensity = themeLampBase;
    }

    // Update all interactive prop springs
    for (const p of propRegistry.values()) {
      const k = p.stiffness;
      const d = p.damping;

      p.vrx += (-k * p.rx - d * p.vrx) * h;
      p.vrz += (-k * p.rz - d * p.vrz) * h;
      p.rx += p.vrx * h;
      p.rz += p.vrz * h;

      // Y rotation spins freely & damps (except chair which keeps a slight new angle or settles)
      if (p.name === 'chair' || p.name === 'trophy') {
        p.ry += p.vry * h;
        p.vry *= Math.exp(-3.5 * h);
      } else {
        p.vry += (-k * p.ry - d * p.vry) * h;
        p.ry += p.vry * h;
      }

      p.vpx += (-k * p.px - d * p.vpx) * h;
      p.vpy += (-k * 1.4 * p.py - d * p.vpy) * h;
      p.vpz += (-k * p.pz - d * p.vpz) * h;
      p.px += p.vpx * h;
      p.py = Math.max(0, p.py + p.vpy * h);
      p.pz += p.vpz * h;

      const baseRotY = p.name === 'chair' ? 0.18
        : p.name === 'lamp' ? 0.35
        : p.name === 'mug' ? 0.5
        : p.name === 'trophy' ? -0.28
        : p.name === 'bookshelf' ? 0.14
        : p.name === 'plant' ? -0.3
        : 0;

      p.pivot.rotation.set(
        THREE.MathUtils.clamp(p.rx, -0.55, 0.55),
        baseRotY + p.ry,
        THREE.MathUtils.clamp(p.rz, -0.55, 0.55)
      );

      // Keep base anchor offset + spring translation
      if (p.name === 'frame') {
        p.pivot.position.set(-1.38 + p.px, 2.1 + p.py, -1.62 + p.pz);
      } else if (p.name === 'clock') {
        p.pivot.position.set(0 + p.px, 2.66 + p.py, -1.61 + p.pz);
      } else if (p.name === 'nameplate') {
        p.pivot.position.set(0.42 + p.px, 0.79 + p.py, -0.92 + p.pz);
      }
    }

    // Splats fade out after 10s
    for (let i = splats.length - 1; i >= 0; i--) {
      const s = splats[i];
      s.age += h;
      if (s.age >= s.maxAge) {
        scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        splats.splice(i, 1);
      } else if (s.age > s.maxAge - 2.0) {
        s.mesh.material.opacity = 0.9 * ((s.maxAge - s.age) / 2.0);
      }
    }

    // Rage rim light transition
    rageMix = THREE.MathUtils.lerp(rageMix, rageTarget, 1 - Math.exp(-h * 6));
    if (rageMix > 0.01) {
      const pulse = 0.5 + 0.5 * Math.sin(clockTime * 11);
      const dynamicRageColor = new THREE.Color().lerpColors(
        new THREE.Color(0xff4500),
        new THREE.Color(0xffd166),
        pulse
      );
      rimLight.color.lerpColors(baseRimColor, dynamicRageColor, rageMix);
      rimLight.intensity = THREE.MathUtils.lerp(0.58, 2.1, rageMix);
      ragePointLight.intensity = rageMix * (1.2 + pulse * 0.7);
    } else {
      rimLight.color.copy(baseRimColor);
      rimLight.intensity = 0.58;
      ragePointLight.intensity = 0;
    }

    // Dynamic camera follow + impact zoom + shake
    camFocusOffset.lerp(targetFocusOffset, 1 - Math.exp(-h * 4.5));
    impactZoom *= Math.exp(-h * 8.5);

    let offsetX = camFocusOffset.x;
    let offsetY = camFocusOffset.y;
    const offsetZ = -impactZoom * 0.85;

    if (shakeIntensity > 0.001) {
      shakeTime += h * 58;
      offsetX += (Math.sin(shakeTime * 1.13) + Math.cos(shakeTime * 2.31)) * 0.055 * shakeIntensity;
      offsetY += (Math.cos(shakeTime * 1.47) + Math.sin(shakeTime * 2.71)) * 0.055 * shakeIntensity;
      shakeIntensity *= Math.exp(-h * 10.5);
    } else {
      shakeIntensity = 0;
    }

    camera.position.set(
      baseCamPos.x + offsetX,
      baseCamPos.y + offsetY,
      baseCamPos.z + offsetZ
    );
    camera.lookAt(
      baseLookAt.x + camFocusOffset.x * 0.65,
      baseLookAt.y + camFocusOffset.y * 0.65,
      baseLookAt.z
    );
  }

  function render() {
    if (composer) {
      try {
        composer.render();
        return;
      } catch {
        composer = null;
      }
    }
    renderer.render(scene, camera);
  }

  function screenToWorldOnPlane(ndcX, ndcY, planeZ = 0) {
    ndcVec.set(ndcX, ndcY);
    raycaster.setFromCamera(ndcVec, camera);
    plane.set(new THREE.Vector3(0, 0, 1), -planeZ);
    const hit = raycaster.ray.intersectPlane(plane, intersectOut);
    if (hit) {
      return hit.clone();
    }
    return new THREE.Vector3(ndcX * 2, 1.0, planeZ);
  }

  function worldToScreen(vec3) {
    projVec.copy(vec3).project(camera);
    const w = canvas.clientWidth || window.innerWidth || 1;
    const h = canvas.clientHeight || window.innerHeight || 1;
    return {
      x: (projVec.x * 0.5 + 0.5) * w,
      y: (-projVec.y * 0.5 + 0.5) * h,
      visible: projVec.z >= -1 && projVec.z <= 1,
    };
  }

  resize();

  return {
    scene,
    camera,
    renderer,
    loadProps,
    hitPropsAt,
    raycastProps,
    addShake,
    triggerImpactZoom,
    setRageMode,
    setTheme,
    getTheme,
    setCameraFocus,
    triggerRoomBump,
    spawnWallSplat,
    update,
    render,
    resize,
    screenToWorldOnPlane,
    worldToScreen,
  };
}

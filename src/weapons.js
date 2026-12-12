import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ROOM_BOUNDS } from './arena.js';

export const MAX_WEAPON_LEVEL = 5;

export const WEAPONS = [
  {
    id: 'hand',
    icon: '🤚',
    cost: 0,
    category: 'weapon',
    mode: 'hand',
    threatLevel: 0,
    baseDamage: 12,
    force: 6.8,
    nameAr: 'صفعة وسحب',
    nameEn: 'Slap & Fling',
    descAr: 'اضغط للصفع أو اسحب لرمي أمين وهزّه للعملات!',
    descEn: 'Tap to slap, drag to fling & shake for coins!',
  },
  {
    id: 'glove',
    icon: '🥊',
    cost: 0,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 1,
    baseDamage: 24,
    force: 12.0,
    nameAr: 'قفاز الملاكمة',
    nameEn: 'Power Glove',
    descAr: 'لكمة ثلاثية الأبعاد تدوّخ أمين!',
    descEn: 'Heavy 3D spring punch!',
  },
  {
    id: 'splat',
    icon: '🍅',
    cost: 20,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 0,
    baseDamage: 16,
    force: 5.5,
    nameAr: 'طماطم وفطيرة',
    nameEn: 'Splat Toss',
    descAr: 'ارمِ طماطم وفطائر كريمة على وجه أمين!',
    descEn: 'Splat tomatoes & cream pies on Amine!',
  },
  {
    id: 'office',
    icon: '📎',
    cost: 40,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 1,
    baseDamage: 20,
    force: 8.2,
    nameAr: 'أغراض الغرفة',
    nameEn: 'Room Barrage',
    descAr: 'ارمِ أكواباً ودباسات وحقائب بسرعة!',
    descEn: 'Rapid-fire mugs, staplers & briefcases!',
  },
  {
    id: 'bat',
    icon: '⚾',
    cost: 70,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 2,
    baseDamage: 42,
    force: 16.0,
    nameAr: 'مضرب البيسبول',
    nameEn: 'Home Run Bat',
    descAr: 'ضربة هوم رن تطيّر أمين بالجدران!',
    descEn: 'Home-run swing bouncing Amine off walls!',
  },
  {
    id: 'mallet',
    icon: '🔨',
    cost: 100,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 2,
    baseDamage: 40,
    force: 10.5,
    nameAr: 'المطرقة الكرتونية',
    nameEn: 'Toon Mallet',
    descAr: 'تسطّح أمين وتقذفه للأعلى!',
    descEn: 'Flattens & launches Amine sky-high!',
  },
  {
    id: 'anvil',
    icon: '🪨',
    cost: 140,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 2,
    baseDamage: 58,
    force: 12.0,
    nameAr: 'سندان 1000 طن',
    nameEn: '1000T Anvil',
    descAr: 'يسقط من السقف ويفطس أمين!',
    descEn: 'Drops from the ceiling with a cartoon CLANG!',
  },
  {
    id: 'bomb',
    icon: '💣',
    cost: 180,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 2,
    baseDamage: 68,
    force: 16.5,
    nameAr: 'قنبلة الـ Seen',
    nameEn: 'Seen-Zone Bomb',
    descAr: 'انفجار ضخم يطيّر شعر أمين!',
    descEn: "Massive blast that pops Amine's hair off!",
  },
  {
    id: 'taser',
    icon: '⚡',
    cost: 230,
    category: 'weapon',
    mode: 'hold',
    threatLevel: 2,
    baseDamage: 8,
    force: 1.6,
    nameAr: 'صاعق كهربائي',
    nameEn: 'Tesla Zap',
    descAr: 'اضغط مطولاً لصعق أمين ورفع الكومبو!',
    descEn: 'Hold to shock Amine & stack huge combos!',
  },
  {
    id: 'rocket',
    icon: '🚀',
    cost: 300,
    category: 'weapon',
    mode: 'tap',
    threatLevel: 2,
    baseDamage: 85,
    force: 18.0,
    nameAr: 'صاروخ الأنفولو',
    nameEn: 'Unfollow Rocket',
    descAr: 'صاروخ موجّه يطارد أمين وينفجر!',
    descEn: 'Homing cartoon rocket with fireworks!',
  },
  {
    id: 'clipper',
    icon: '💈',
    cost: 50,
    category: 'prank',
    mode: 'hold',
    threatLevel: 2,
    baseDamage: 4,
    force: 0.8,
    nameAr: 'ماكينة الحلاقة',
    nameEn: 'Hair Clipper',
    descAr: 'اضغط مطولاً على رأس أمين لحلق شعره بالكامل!',
    descEn: "Hold on Amine's head to shave him bald!",
  },
  {
    id: 'rope',
    icon: '🪢',
    cost: 60,
    category: 'prank',
    mode: 'toggle',
    threatLevel: 2,
    baseDamage: 0,
    force: 0,
    nameAr: 'حبل السقف',
    nameEn: 'Ceiling Rope',
    descAr: 'علّق أمين بالسقف واضربه كالبينياتا!',
    descEn: 'Hang Amine from the ceiling like a piñata!',
  },
  {
    id: 'chair',
    icon: '🪑',
    cost: 80,
    category: 'prank',
    mode: 'toggle',
    threatLevel: 1,
    baseDamage: 0,
    force: 0,
    nameAr: 'ربط بالكرسي',
    nameEn: 'Spin Chair',
    descAr: 'اربط أمين بالكرسي ولفّه حتى يدوخ!',
    descEn: 'Tie Amine to a swivel chair & spin him dizzy!',
  },
];

const WEAPON_MAP = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));

export function getUpgradeCost(weaponId, currentLevel = 1) {
  const w = WEAPON_MAP[weaponId];
  if (!w || w.mode === 'toggle' || currentLevel >= MAX_WEAPON_LEVEL) return null;
  return Math.round(Math.max(35, (w.cost || 30) * 0.7) * currentLevel);
}

export function createWeaponSystem({ scene, camera, boss, vfx, audio, arena, onHit }) {
  const root = new THREE.Group();
  root.name = 'weapons-root';
  scene.add(root);

  const activeItems = [];
  const prototypes = new Map();
  let weaponLevels = {};
  let gloveSide = 1;
  let splatToggle = 0;
  let zapTimer = 0;
  let wasZapActive = false;
  let clipperTimer = 0;
  let wasClipperActive = false;

  function setWeaponLevels(levelsObj) {
    weaponLevels = { ...(levelsObj || {}) };
  }

  function getLevel(weaponId) {
    return Math.min(MAX_WEAPON_LEVEL, Math.max(1, weaponLevels[weaponId] || 1));
  }

  // Shared fallback materials
  const redGlossMat = new THREE.MeshPhysicalMaterial({
    color: 0xef233c,
    roughness: 0.2,
    metalness: 0.08,
    clearcoat: 0.9,
  });
  const whiteTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    clearcoat: 0.6,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.85,
    roughness: 0.18,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.72,
    roughness: 0.38,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xc97b3e,
    roughness: 0.6,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x7c3f1d,
    roughness: 0.55,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.65,
    roughness: 0.25,
  });
  const skinGloveMat = new THREE.MeshPhysicalMaterial({
    color: 0xffb782,
    roughness: 0.3,
    clearcoat: 0.55,
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.85,
    flatShading: true,
  });
  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const tomatoMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    roughness: 0.18,
    clearcoat: 0.9,
  });
  const greenStemMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.5,
  });
  const taserYellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const cyanGlowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
  });
  const blackBombMat = new THREE.MeshPhysicalMaterial({
    color: 0x18181b,
    roughness: 0.2,
    metalness: 0.35,
    clearcoat: 0.95,
    emissive: 0x000000,
    emissiveIntensity: 0,
  });

  // --- GLB Loader (Blender weapons_pack.glb) ---
  async function loadAssets(url = './assets/weapons_pack.glb') {
    const names = [
      'slap_hand',
      'boxing_glove',
      'baseball_bat',
      'toon_mallet',
      'iron_anvil',
      'cartoon_bomb',
      'taser_gun',
      'office_rocket',
      'cream_pie',
      'tomato',
      'stapler',
      'briefcase',
    ];
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(`${url}?t=${Date.now()}`);
      for (const name of names) {
        const obj = gltf.scene.getObjectByName(name);
        if (obj) prototypes.set(name, obj);
      }
      if (prototypes.has('taser_gun')) {
        taserGunGroup.clear();
        const glbTaser = prototypes.get('taser_gun').clone(true);
        glbTaser.rotation.y = Math.PI;
        taserGunGroup.add(glbTaser);
      }
      return true;
    } catch {
      return false;
    }
  }

  function cloneAsset(name, fallbackBuilder) {
    const proto = prototypes.get(name);
    if (proto) {
      return proto.clone(true);
    }
    return fallbackBuilder();
  }

  // --- Procedural Fallback Builders ---
  function buildSlapHand() {
    const g = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.07), skinGloveMat);
    g.add(palm);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 4, 8), skinGloveMat);
      f.position.set(-0.085 + i * 0.056, 0.19, 0);
      g.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.09, 4, 8), skinGloveMat);
    thumb.position.set(-0.15, 0.02, 0.01);
    thumb.rotation.z = 0.65;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 12), whiteTrimMat);
    cuff.position.y = -0.15;
    g.add(thumb, cuff);
    return g;
  }

  function buildBoxingGlove(side) {
    const g = new THREE.Group();
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), redGlossMat);
    fist.scale.set(1.05, 0.95, 1.25);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), redGlossMat);
    thumb.position.set(-0.18 * side, -0.05, 0.04);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.16, 12), whiteTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.z = -0.22;
    g.add(fist, thumb, cuff);
    return g;
  }

  function buildTomato() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), tomatoMat);
    body.scale.set(1.12, 0.9, 1.12);
    g.add(body);
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 4), greenStemMat);
      const a = (i / 5) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.035, 0.11, Math.sin(a) * 0.035);
      leaf.rotation.z = Math.cos(a) * 1.1;
      leaf.rotation.x = Math.sin(a) * 1.1;
      g.add(leaf);
    }
    return g;
  }

  function buildCreamPie() {
    const g = new THREE.Group();
    const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.05, 16), chromeMat);
    const cream = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 10), whiteTrimMat);
    cream.scale.set(1.0, 0.55, 1.0);
    cream.position.y = 0.03;
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), redGlossMat);
    cherry.position.y = 0.115;
    g.add(tin, cream, cherry);
    return g;
  }

  function buildBaseballBat() {
    const g = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 10), ironMat);
    grip.position.y = 0.17;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.03, 0.72, 14), chromeMat);
    barrel.position.y = 0.7;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), chromeMat);
    cap.position.y = 1.06;
    g.add(grip, barrel, cap);
    return g;
  }

  function buildMallet() {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.92, 10), woodMat);
    handle.position.y = 0.46;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 16), redGlossMat);
    head.rotation.z = Math.PI / 2;
    head.position.y = 0.92;
    const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.06, 16), goldMat);
    capL.rotation.z = Math.PI / 2;
    capL.position.set(-0.28, 0.92, 0);
    const capR = capL.clone();
    capR.position.set(0.28, 0.92, 0);
    g.add(handle, head, capL, capR);
    return g;
  }

  function buildAnvil() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.36), ironMat);
    base.position.y = 0.07;
    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.24), ironMat);
    waist.position.y = 0.22;
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.3), ironMat);
    top.position.y = 0.38;
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 10), ironMat);
    horn.rotation.z = -Math.PI / 2;
    horn.position.set(0.38, 0.39, 0);
    g.add(base, waist, top, horn);
    return g;
  }

  function buildTaserGun() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.34), taserYellowMat);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.09), ironMat);
    grip.position.set(0, -0.11, 0.08);
    grip.rotation.x = 0.25;
    const prongL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), cyanGlowMat);
    prongL.rotation.x = Math.PI / 2;
    prongL.position.set(-0.032, 0.02, -0.2);
    const prongR = prongL.clone();
    prongR.position.set(0.032, 0.02, -0.2);
    g.add(body, grip, prongL, prongR);
    return g;
  }

  function buildOfficeRocket() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.38, 14), whiteTrimMat);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.18, 14), redGlossMat);
    nose.position.y = 0.28;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.08, 12), ironMat);
    nozzle.position.y = -0.22;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 8), goldMat);
    flame.rotation.x = Math.PI;
    flame.position.y = -0.32;
    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.11), redGlossMat);
      const a = (i / 4) * Math.PI * 2;
      fin.position.set(Math.sin(a) * 0.11, -0.12, Math.cos(a) * 0.11);
      fin.rotation.y = a;
      g.add(fin);
    }
    g.add(body, nose, nozzle, flame);
    return g;
  }

  // Persistent visible 3D Taser Gun (barrel points -Z, rotate Y=PI so Object3D.lookAt (+Z) aims forward)
  const taserGunGroup = new THREE.Group();
  const taserGunModel = cloneAsset('taser_gun', buildTaserGun);
  taserGunModel.rotation.y = Math.PI;
  taserGunGroup.add(taserGunModel);
  taserGunGroup.visible = false;
  root.add(taserGunGroup);

  // Persistent visible 3D Hair Clipper
  function buildHairClipper() {
    const g = new THREE.Group();
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a8a,
      roughness: 0.3,
      clearcoat: 0.7,
    });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.065), blueMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.055), chromeMat);
    guard.position.set(0, 0.14, 0);
    for (let i = -2; i <= 2; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.035, 0.012), chromeMat);
      tooth.position.set(i * 0.02, 0.175, 0);
      g.add(tooth);
    }
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), ledMat);
    led.position.set(0, 0.05, 0.035);
    g.add(body, guard, led);
    return g;
  }
  const clipperGroup = buildHairClipper();
  clipperGroup.visible = false;
  root.add(clipperGroup);

  function getBossCenter() {
    const p = boss.getPosition();
    return new THREE.Vector3(p.x, p.y + 0.82, p.z);
  }

  function resolveTargetPoint(hitInfo, worldPoint, propHit) {
    if (hitInfo?.point) {
      return new THREE.Vector3(hitInfo.point.x, hitInfo.point.y, hitInfo.point.z);
    }
    if (propHit?.point) {
      return new THREE.Vector3(propHit.point.x, propHit.point.y, propHit.point.z);
    }
    if (worldPoint) {
      return new THREE.Vector3(worldPoint.x, Math.max(0.18, worldPoint.y), worldPoint.z);
    }
    return getBossCenter();
  }

  function getCameraOffsetPoint(rightOffset, upOffset, forwardOffset) {
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    return camera.position
      .clone()
      .addScaledVector(right, rightOffset)
      .addScaledVector(up, upOffset)
      .addScaledVector(forward, forwardOffset);
  }

  function computeDamage(weapon, hitInfo) {
    const lv = getLevel(weapon.id);
    const mult = hitInfo?.zoneMultiplier ?? 1.0;
    const bonusCrit = lv >= 4 && Math.random() < 0.25;
    const isCrit = hitInfo?.part === 'head' || hitInfo?.part === 'hair' || bonusCrit;
    const dmgScale = 1 + (lv - 1) * 0.28;
    const forceScale = 1 + (lv - 1) * 0.12;
    return {
      damage: Math.max(1, Math.round(weapon.baseDamage * mult * dmgScale)),
      force: weapon.force * forceScale,
      lv,
      isCrit,
      part: hitInfo?.part || 'torso',
      zoneMultiplier: mult,
    };
  }

  function bumpPropsAt(point, { radius = 1.15, impulse, force = 6, source = 'weapon', playEffects = true } = {}) {
    if (!arena?.hitPropsAt || !point) return null;
    const res = arena.hitPropsAt(point, {
      radius,
      impulse: impulse || new THREE.Vector3(0, 0, -1),
      force,
      source,
    });
    if (res?.hitAny && playEffects) {
      audio.playPropClink?.();
      vfx.spawnImpact(res.impactPoint || point, { count: 7, color: 0xfef08a, isCrit: false });
    }
    return res;
  }

  // --- 1. HAND SLAP (3-phase: wind-up -> curved whip -> follow-through) ---
  function triggerHandSlap(hitInfo, swipeVelocity2D) {
    if (!hitInfo || !hitInfo.point) return false;
    const weapon = WEAPON_MAP.hand;
    const point = new THREE.Vector3(hitInfo.point.x, hitInfo.point.y, hitInfo.point.z);
    const { damage, force: baseForce, lv, isCrit, part, zoneMultiplier } = computeDamage(weapon, hitInfo);

    const vx = swipeVelocity2D?.x || 0;
    const vy = swipeVelocity2D?.y || 0;
    const swipeSpeed = Math.hypot(vx, vy);

    let dir;
    if (swipeSpeed > 0.05) {
      dir = new THREE.Vector3(vx * 0.012, -vy * 0.012 + 0.25, -0.45).normalize();
    } else {
      const center = getBossCenter();
      dir = center.sub(point);
      if (dir.lengthSq() < 0.001) dir.set(0, 0.2, -1);
      dir.y += 0.25;
      dir.z -= 0.4;
      dir.normalize();
    }

    const powerScale = Math.min(1.85, 1.0 + swipeSpeed * 0.0006);
    const force = baseForce * powerScale;
    const spin = new THREE.Vector3((Math.random() - 0.5) * 6, dir.x * 8, -dir.x * 5);

    const handMesh = cloneAsset('slap_hand', buildSlapHand);
    const sweepSide = dir.x >= 0 ? -1 : 1;
    const windPos = new THREE.Vector3(point.x + sweepSide * 0.62, point.y + 0.05, point.z + 0.36);
    const strikePos = new THREE.Vector3(point.x, point.y, point.z + 0.24);
    const followPos = new THREE.Vector3(point.x - sweepSide * 0.52, point.y + 0.14, point.z + 0.18);
    handMesh.position.copy(windPos);
    root.add(handMesh);

    const windDur = 0.05;
    const whipDur = 0.09;
    const followDur = 0.12;

    activeItems.push({
      mesh: handMesh,
      elapsed: 0,
      struck: false,
      update(dt) {
        this.elapsed += dt;
        if (this.elapsed < windDur) {
          // Phase 1: Quick wind-up & wrist cock
          const t = this.elapsed / windDur;
          this.mesh.position.copy(windPos);
          this.mesh.position.x += sweepSide * 0.12 * t;
          this.mesh.rotation.z = sweepSide * (-0.95 - 0.25 * t);
          this.mesh.rotation.y = sweepSide * 0.35 * t;
          this.mesh.scale.setScalar(0.95 + 0.12 * t);
        } else if (this.elapsed < windDur + whipDur) {
          // Phase 2: Fast curved arc whip
          const t = (this.elapsed - windDur) / whipDur;
          const ease = 1 - Math.pow(1 - t, 3);
          this.mesh.position.lerpVectors(windPos, strikePos, ease);
          this.mesh.position.z += Math.sin(t * Math.PI) * 0.14;
          this.mesh.rotation.z = sweepSide * (-1.2 + ease * 1.45);
          this.mesh.rotation.y = sweepSide * (0.35 - ease * 0.7);
          this.mesh.scale.setScalar(1.07 + Math.sin(t * Math.PI) * 0.12);
          if (!this.struck && t >= 0.65) {
            this.struck = true;
            boss.applyImpulse({
              point,
              direction: dir,
              force,
              part,
              spin,
              popHair: isCrit && Math.random() < 0.35,
              squash: isCrit ? 0.16 : 0.1,
              flashColor: isCrit ? 0xffd166 : 0xffffff,
              hitStyle: 'slap',
              weaponId: 'hand',
            });
            boss.addInjury?.(part, 'slap');
            vfx.spawnSlapArc(point, dir, isCrit);
            vfx.spawnImpact(point, {
              count: isCrit ? 16 : 11,
              color: isCrit ? 0xffd166 : 0xffffff,
              isCrit,
              powerTier: lv,
            });
            audio.playSlap(isCrit ? 1.25 : 1.0);
            audio.playBossGrunt(isCrit ? 'heavy' : 'hurt');
            arena.addShake(isCrit ? 0.32 : 0.18);
            onHit?.({
              weaponId: 'hand',
              damage,
              part,
              isCrit,
              point,
              zoneMultiplier,
              comboGain: 1,
            });
          }
        } else {
          // Phase 3: Follow-through fade
          const t = (this.elapsed - windDur - whipDur) / followDur;
          if (t >= 1) return false;
          this.mesh.position.lerpVectors(strikePos, followPos, t);
          this.mesh.rotation.z = sweepSide * (0.25 + t * 0.75);
          this.mesh.scale.setScalar(Math.max(0.01, 1.05 * (1 - t * 0.75)));
        }
        return true;
      },
    });
    return true;
  }

  // --- 2. POWER GLOVE (pull-back spring tension -> explosive punch -> oscillating retract) ---
  function spawnGlove(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.glove;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    gloveSide *= -1;
    const start = getCameraOffsetPoint(0.75 * gloveSide, -0.55, 0.85);
    const dir = target.clone().sub(start).normalize();
    const pullBackPos = start.clone().addScaledVector(dir, -0.35);

    const group = new THREE.Group();
    const gloveHead = new THREE.Group();
    const gloveModel = cloneAsset('boxing_glove', () => buildBoxingGlove(gloveSide));
    if (prototypes.has('boxing_glove')) {
      gloveModel.rotation.y = Math.PI;
    }
    gloveHead.add(gloveModel);
    group.add(gloveHead);

    const springCoils = [];
    const coilGeo = new THREE.TorusGeometry(0.08, 0.022, 6, 14);
    for (let i = 0; i < 8; i++) {
      const coil = new THREE.Mesh(coilGeo, chromeMat);
      group.add(coil);
      springCoils.push(coil);
    }
    root.add(group);

    const pullDur = 0.06;
    const punchDur = 0.07;
    const retractDur = 0.22;

    activeItems.push({
      mesh: group,
      gloveHead,
      springCoils,
      elapsed: 0,
      impacted: false,
      update(dt) {
        this.elapsed += dt;
        const total = pullDur + punchDur + retractDur;
        if (this.elapsed >= total) return false;

        const currentHeadPos = new THREE.Vector3();
        if (this.elapsed < pullDur) {
          // Phase 1: Pull back coiled spring tension
          const t = this.elapsed / pullDur;
          currentHeadPos.lerpVectors(start, pullBackPos, t);
          this.gloveHead.scale.set(1.08, 1.08, 0.82);
        } else if (this.elapsed < pullDur + punchDur) {
          // Phase 2: Explosive punch forward with stretch
          const t = (this.elapsed - pullDur) / punchDur;
          const ease = 1 - Math.pow(1 - t, 3);
          currentHeadPos.lerpVectors(pullBackPos, target, ease);
          this.gloveHead.scale.set(0.92, 0.92, 1.18);
        } else {
          if (!this.impacted) {
            this.impacted = true;
            const bossCenter = getBossCenter();
            const closeEnough = Boolean(hitInfo) || target.distanceTo(bossCenter) < 0.95;
            if (closeEnough) {
              const info = hitInfo || { part: 'torso', zoneMultiplier: 1.0 };
              const { damage, force, lv, isCrit, part, zoneMultiplier } = computeDamage(weapon, info);
              const hitDir = dir.clone();
              hitDir.y += 0.22;
              hitDir.normalize();

              boss.applyImpulse({
                point: target,
                direction: hitDir,
                force,
                part,
                spin: new THREE.Vector3((Math.random() - 0.5) * 8, hitDir.x * 10, -hitDir.x * 6),
                popHair: isCrit && Math.random() < 0.5,
                squash: 0.25,
                flashColor: 0xff4d6d,
                hitStyle: 'glove',
                weaponId: 'glove',
              });
              boss.addInjury?.(part, 'glove');
              if (isCrit && Math.random() < 0.5) {
                boss.setDizzy(1.8);
                audio.playBossGrunt('dizzy');
              } else {
                audio.playBossGrunt('heavy');
              }
              vfx.spawnImpact(target, { count: 18, color: 0xff4d6d, isCrit, powerTier: lv });
              audio.playPunch(isCrit ? 1.3 : 1.0);
              arena.addShake(0.46);
              onHit?.({
                weaponId: 'glove',
                damage,
                part,
                isCrit,
                point: target,
                zoneMultiplier,
                comboGain: 1,
              });
            } else {
              const propRes = bumpPropsAt(target, { radius: 1.1, impulse: dir, force: 9 });
              if (!propRes?.hitAny) {
                vfx.spawnDust(target, { x: 0, y: 1, z: 0 });
                audio.playThrow();
              }
            }
          }
          // Phase 3: Springy oscillating retraction
          const t = (this.elapsed - pullDur - punchDur) / retractDur;
          const osc = Math.sin(t * Math.PI * 3) * (1 - t) * 0.14;
          const alpha = Math.max(0, 1 - t * t + osc);
          currentHeadPos.lerpVectors(start, target, alpha);
          this.gloveHead.scale.setScalar(1);
        }

        this.gloveHead.position.copy(currentHeadPos);
        this.gloveHead.lookAt(
          currentHeadPos.x + dir.x,
          currentHeadPos.y + dir.y,
          currentHeadPos.z + dir.z
        );

        for (let i = 0; i < this.springCoils.length; i++) {
          const frac = (i + 0.5) / (this.springCoils.length + 1);
          const coil = this.springCoils[i];
          coil.position.lerpVectors(start, currentHeadPos, frac);
          coil.lookAt(currentHeadPos);
        }
        return true;
      },
    });
  }

  // --- 3. SPLAT TOSS (Tomato & Cream Pie) ---
  function spawnSplatToss(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.splat;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    const start = getCameraOffsetPoint((Math.random() - 0.5) * 0.7, -0.4, 0.85);
    const isPie = splatToggle % 2 === 1;
    splatToggle++;

    const mesh = isPie
      ? cloneAsset('cream_pie', buildCreamPie)
      : cloneAsset('tomato', buildTomato);
    const splatColor = isPie ? 0xf8fafc : 0xe11d48;
    mesh.position.copy(start);
    root.add(mesh);

    audio.playThrow();
    const toTarget = target.clone().sub(start);
    const flightTime = 0.24;
    const vel = new THREE.Vector3(
      toTarget.x / flightTime,
      toTarget.y / flightTime + 0.5 * 14.5 * flightTime,
      toTarget.z / flightTime
    );

    activeItems.push({
      mesh,
      vel,
      life: 0,
      maxLife: 1.4,
      update(dt) {
        this.life += dt;
        if (this.life >= this.maxLife) return false;

        this.vel.y -= 14.5 * dt;
        this.mesh.position.addScaledVector(this.vel, dt);
        this.mesh.rotation.x += 12 * dt;
        this.mesh.rotation.z += 9 * dt;

        const p = this.mesh.position;
        const bossCenter = getBossCenter();
        if (p.distanceTo(bossCenter) < 0.78) {
          const info = hitInfo || { part: 'head', zoneMultiplier: 1.3 };
          const { damage, force, isCrit, part, zoneMultiplier } = computeDamage(weapon, info);
          const dir = this.vel.clone().normalize();
          dir.y += 0.15;
          dir.normalize();

          boss.addFaceSplat?.(splatColor);
          boss.addInjury?.(part, 'splat');
          boss.applyImpulse({
            point: p.clone(),
            direction: dir,
            force,
            part,
            spin: new THREE.Vector3((Math.random() - 0.5) * 5, dir.x * 6, 0),
            popHair: false,
            squash: 0.12,
            flashColor: splatColor,
            hitStyle: 'splat',
            weaponId: 'splat',
          });
          vfx.spawnSplat(p, splatColor);
          audio.playSplat();
          audio.playBossGrunt('hurt');
          arena.addShake(0.22);
          onHit?.({
            weaponId: 'splat',
            damage,
            part,
            isCrit,
            point: p.clone(),
            zoneMultiplier,
            comboGain: 1,
          });
          return false;
        }

        let hitNormal = null;
        if (p.y <= ROOM_BOUNDS.minY + 0.08) {
          p.y = ROOM_BOUNDS.minY + 0.08;
          hitNormal = { x: 0, y: 1, z: 0 };
        } else if (p.x <= ROOM_BOUNDS.minX + 0.1) {
          p.x = ROOM_BOUNDS.minX + 0.1;
          hitNormal = { x: 1, y: 0, z: 0 };
        } else if (p.x >= ROOM_BOUNDS.maxX - 0.1) {
          p.x = ROOM_BOUNDS.maxX - 0.1;
          hitNormal = { x: -1, y: 0, z: 0 };
        } else if (p.z <= ROOM_BOUNDS.minZ + 0.1) {
          p.z = ROOM_BOUNDS.minZ + 0.1;
          hitNormal = { x: 0, y: 0, z: 1 };
        }

        if (hitNormal) {
          arena.spawnWallSplat?.(p, hitNormal, splatColor);
          bumpPropsAt(p, { radius: 0.95, impulse: this.vel, force: 5, playEffects: false });
          vfx.spawnSplat(p, splatColor);
          audio.playSplat();
          return false;
        }
        return true;
      },
    });
  }

  // --- 4. ROOM BARRAGE (Stapler, Briefcase, Mug, Paper) ---
  function buildOfficeProp() {
    const kind = Math.floor(Math.random() * 4);
    if (kind === 0) {
      const g = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), paperMat);
      g.add(ball);
      return { mesh: g, isPaper: true };
    }
    if (kind === 1) {
      const g = new THREE.Group();
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.2, 12), mugMat);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 12, Math.PI), mugMat);
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(0.105, 0, 0);
      g.add(cup, handle);
      return { mesh: g, isPaper: false };
    }
    if (kind === 2) {
      const mesh = cloneAsset('stapler', () => {
        const g = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.075), redGlossMat);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.045, 0.07), redGlossMat);
        top.position.set(0.01, 0.05, 0);
        top.rotation.z = -0.14;
        const metal = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.05), chromeMat);
        metal.position.set(0, 0.024, 0);
        g.add(base, top, metal);
        return g;
      });
      return { mesh, isPaper: false };
    }
    const mesh = cloneAsset('briefcase', () => {
      const g = new THREE.Group();
      const caseBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.1), leatherMat);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 6, 10, Math.PI), goldMat);
      handle.position.y = 0.12;
      g.add(caseBody, handle);
      return g;
    });
    return { mesh, isPaper: true };
  }

  function spawnOfficeProjectile(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.office;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    const start = getCameraOffsetPoint((Math.random() - 0.5) * 0.9, -0.45, 0.9);
    const { mesh, isPaper } = buildOfficeProp();
    mesh.position.copy(start);
    mesh.rotation.z = (Math.random() - 0.5) * 0.5;
    root.add(mesh);

    audio.playThrow();
    const toTarget = target.clone().sub(start);
    const flightTime = 0.25;
    const vel = new THREE.Vector3(
      toTarget.x / flightTime,
      toTarget.y / flightTime + 0.5 * 14.5 * flightTime,
      toTarget.z / flightTime
    );
    const spin = new THREE.Vector3(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18
    );

    activeItems.push({
      mesh,
      vel,
      spin,
      life: 0,
      maxLife: 1.65,
      hitBoss: false,
      bumpedProps: false,
      bounces: 0,
      update(dt) {
        this.life += dt;
        if (this.life >= this.maxLife) return false;

        this.vel.y -= 14.5 * dt;
        this.mesh.position.addScaledVector(this.vel, dt);
        this.mesh.rotation.x += this.spin.x * dt;
        this.mesh.rotation.y += this.spin.y * dt;
        this.mesh.rotation.z += this.spin.z * dt;

        if (!this.hitBoss) {
          const bossCenter = getBossCenter();
          if (this.mesh.position.distanceTo(bossCenter) < 0.75) {
            this.hitBoss = true;
            const info = hitInfo || { part: 'torso', zoneMultiplier: 1.0 };
            const { damage, force, lv, isCrit, part, zoneMultiplier } = computeDamage(weapon, info);
            const dir = this.vel.clone().normalize();
            dir.y += 0.25;
            dir.normalize();

            boss.applyImpulse({
              point: this.mesh.position.clone(),
              direction: dir,
              force,
              part,
              spin: new THREE.Vector3((Math.random() - 0.5) * 8, dir.x * 7, -dir.x * 5),
              popHair: isCrit && Math.random() < 0.25,
              squash: 0.14,
              flashColor: 0x38bdf8,
              hitStyle: 'office',
              weaponId: 'office',
            });
            boss.addInjury?.(part, 'office');
            vfx.spawnImpact(this.mesh.position, { count: 10, color: 0x38bdf8, isCrit, powerTier: lv });
            if (isPaper) vfx.spawnPapers(this.mesh.position, 4);
            audio.playSlap(0.95);
            audio.playBossGrunt('hurt');
            arena.addShake(0.24);
            onHit?.({
              weaponId: 'office',
              damage,
              part,
              isCrit,
              point: this.mesh.position.clone(),
              zoneMultiplier,
              comboGain: 1,
            });

            this.vel.x = (Math.random() - 0.5) * 4;
            this.vel.y = 3.2;
            this.vel.z = -this.vel.z * 0.45;
          }
        }

        const p = this.mesh.position;
        if (!this.bumpedProps && p.z < -0.7) {
          const res = bumpPropsAt(p, { radius: 0.85, impulse: this.vel, force: 7 });
          if (res?.hitAny) this.bumpedProps = true;
        }

        const r = 0.12;
        if (p.y < ROOM_BOUNDS.minY + r) {
          p.y = ROOM_BOUNDS.minY + r;
          this.vel.y = Math.abs(this.vel.y) * 0.55;
          this.vel.x *= 0.8;
          this.vel.z *= 0.8;
          this.bounces++;
        }
        if (p.x < ROOM_BOUNDS.minX + r) {
          p.x = ROOM_BOUNDS.minX + r;
          this.vel.x = Math.abs(this.vel.x) * 0.65;
        } else if (p.x > ROOM_BOUNDS.maxX - r) {
          p.x = ROOM_BOUNDS.maxX - r;
          this.vel.x = -Math.abs(this.vel.x) * 0.65;
        }
        if (p.z < ROOM_BOUNDS.minZ + r) {
          p.z = ROOM_BOUNDS.minZ + r;
          this.vel.z = Math.abs(this.vel.z) * 0.65;
        } else if (p.z > ROOM_BOUNDS.maxZ - r) {
          p.z = ROOM_BOUNDS.maxZ - r;
          this.vel.z = -Math.abs(this.vel.z) * 0.65;
        }

        if (this.life > this.maxLife - 0.35) {
          this.mesh.scale.setScalar(Math.max(0.01, (this.maxLife - this.life) / 0.35));
        }
        return this.bounces < 4;
      },
    });
  }

  // --- 5. HOME RUN BAT (3-phase Batter's Swing: wind-up -> explosive arc -> follow-through) ---
  function spawnBat(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.bat;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    const swingSide = target.x >= 0 ? 1 : -1;

    const pivot = new THREE.Group();
    pivot.position.set(target.x + swingSide * 0.55, target.y - 0.12, target.z + 0.48);
    const bat = cloneAsset('baseball_bat', buildBaseballBat);
    bat.rotation.z = swingSide * (Math.PI / 2);
    pivot.add(bat);
    pivot.rotation.y = swingSide * -1.1;
    root.add(pivot);

    const windDur = 0.11;
    const swingDur = 0.08;
    const followDur = 0.22;

    activeItems.push({
      mesh: pivot,
      elapsed: 0,
      impacted: false,
      update(dt) {
        this.elapsed += dt;
        const total = windDur + swingDur + followDur;
        if (this.elapsed >= total) return false;

        if (this.elapsed < windDur) {
          // Phase 1: Shoulder wind-up cock back
          const t = this.elapsed / windDur;
          const ease = 1 - Math.pow(1 - t, 2);
          this.mesh.rotation.y = swingSide * (-1.1 - ease * 0.75);
          this.mesh.rotation.x = -0.22 * ease;
        } else if (this.elapsed < windDur + swingDur) {
          // Phase 2: Explosive horizontal arc swing
          const t = (this.elapsed - windDur) / swingDur;
          const ease = t * t * t;
          this.mesh.rotation.y = swingSide * (-1.85 + ease * 3.35);
          this.mesh.rotation.x = -0.22 + ease * 0.34;
        } else {
          if (!this.impacted) {
            this.impacted = true;
            const bossCenter = getBossCenter();
            const closeEnough = Boolean(hitInfo) || target.distanceTo(bossCenter) < 1.1;
            const launchDir = new THREE.Vector3(-swingSide * 0.85, 0.52, -0.35).normalize();

            if (closeEnough) {
              const info = hitInfo || { part: 'torso', zoneMultiplier: 1.1 };
              const { damage, force, lv, isCrit, part, zoneMultiplier } = computeDamage(weapon, info);

              boss.applyImpulse({
                point: target,
                direction: launchDir,
                force,
                part,
                spin: new THREE.Vector3(3, -swingSide * 14, swingSide * 8),
                popHair: isCrit,
                squash: 0.18,
                flashColor: 0xfef08a,
                hitStyle: 'bat',
                weaponId: 'bat',
              });
              boss.addInjury?.(part, 'bat');
              vfx.spawnSlapArc(target, launchDir, true);
              vfx.spawnImpact(target, { count: 22, color: 0xfef08a, isCrit: true, powerTier: lv });
              audio.playBatPing();
              audio.playBossGrunt('heavy');
              arena.addShake(0.65);
              arena.triggerImpactZoom?.(0.3);
              onHit?.({
                weaponId: 'bat',
                damage,
                part,
                isCrit: true,
                point: target,
                zoneMultiplier,
                comboGain: 2,
              });
            } else {
              const propRes = bumpPropsAt(target, { radius: 1.25, impulse: launchDir, force: 12 });
              if (!propRes?.hitAny) audio.playThrow();
            }
          }
          // Phase 3: Follow-through deceleration & fade
          const t = (this.elapsed - windDur - swingDur) / followDur;
          const easeOut = 1 - Math.pow(1 - t, 3);
          this.mesh.rotation.y = swingSide * (1.5 + easeOut * 0.65);
          this.mesh.scale.setScalar(Math.max(0.01, 1 - t * 0.95));
        }
        return true;
      },
    });
  }

  // --- 6. TOON MALLET (2-phase Overhead Slam: anticipation raise -> power slam -> rebound quiver) ---
  function spawnMallet(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.mallet;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);

    const pivot = new THREE.Group();
    pivot.position.set(target.x, target.y + 0.12, target.z + 0.35);
    const mallet = cloneAsset('toon_mallet', buildMallet);
    pivot.add(mallet);
    pivot.rotation.x = -0.95;
    root.add(pivot);

    const raiseDur = 0.1;
    const slamDur = 0.09;
    const quiverDur = 0.22;

    activeItems.push({
      mesh: pivot,
      elapsed: 0,
      impacted: false,
      update(dt) {
        this.elapsed += dt;
        const total = raiseDur + slamDur + quiverDur;
        if (this.elapsed >= total) return false;

        if (this.elapsed < raiseDur) {
          // Phase 1: Raise back & up with scale-pop anticipation
          const t = this.elapsed / raiseDur;
          const ease = 1 - Math.pow(1 - t, 2);
          this.mesh.rotation.x = -0.95 - ease * 0.6;
          this.mesh.scale.setScalar(1 + 0.16 * ease);
        } else if (this.elapsed < raiseDur + slamDur) {
          // Phase 2: Fast ease-in power slam down
          const t = (this.elapsed - raiseDur) / slamDur;
          const ease = t * t * t;
          this.mesh.rotation.x = -1.55 + ease * 1.7;
          this.mesh.scale.setScalar(1.16 - 0.12 * ease);
        } else {
          if (!this.impacted) {
            this.impacted = true;
            const bossCenter = getBossCenter();
            const closeEnough = Boolean(hitInfo) || target.distanceTo(bossCenter) < 1.05;
            if (closeEnough) {
              const info = hitInfo || { part: 'head', zoneMultiplier: 1.25 };
              const { damage, force, lv, isCrit, part, zoneMultiplier } = computeDamage(weapon, info);

              boss.applyImpulse({
                point: target,
                direction: new THREE.Vector3((Math.random() - 0.5) * 0.25, 0.94, -0.22).normalize(),
                force,
                part,
                spin: new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 10),
                popHair: isCrit,
                squash: 0.52,
                flashColor: 0xfbbf24,
                hitStyle: 'mallet',
                weaponId: 'mallet',
              });
              boss.addInjury?.(part, 'mallet');
              vfx.spawnImpact(target, { count: 20, color: 0xfbbf24, isCrit: true, powerTier: lv });
              vfx.spawnDust(
                new THREE.Vector3(target.x, Math.max(0.05, target.y - 0.25), target.z),
                { x: 0, y: 1, z: 0 }
              );
              audio.playMallet();
              audio.playBossGrunt('heavy');
              arena.addShake(0.62);
              onHit?.({
                weaponId: 'mallet',
                damage,
                part,
                isCrit,
                point: target,
                zoneMultiplier,
                comboGain: 1,
              });
            } else {
              bumpPropsAt(target, { radius: 1.4, force: 10 });
              vfx.spawnDust(target, { x: 0, y: 1, z: 0 });
              audio.playMallet();
              arena.addShake(0.32);
            }
          }
          // Phase 3: Rebound quiver & fade
          const t = (this.elapsed - raiseDur - slamDur) / quiverDur;
          this.mesh.rotation.x = 0.15 - Math.sin(t * Math.PI * 2.5) * (1 - t) * 0.24;
          if (t > 0.45) {
            this.mesh.scale.setScalar(Math.max(0.01, 1 - (t - 0.45) / 0.55));
          }
        }
        return true;
      },
    });
  }

  // --- 7. 1000T ANVIL (target warning ring + accelerating drop + squash bounce + room shockwave) ---
  function spawnAnvil(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.anvil;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    const anvil = cloneAsset('iron_anvil', buildAnvil);
    anvil.position.set(target.x, 3.7, target.z);
    root.add(anvil);

    vfx.spawnTargetRing(target, 0.35);
    audio.playAnvilWhistle();

    activeItems.push({
      mesh: anvil,
      velY: -2.2,
      landed: false,
      holdTimer: 0,
      update(dt) {
        if (!this.landed) {
          this.velY -= 34.0 * dt;
          this.mesh.position.y += this.velY * dt;

          const bossPos = boss.getPosition();
          const hitY = Math.max(0.0, bossPos.y + 0.15);
          if (this.mesh.position.y <= hitY) {
            this.mesh.position.y = hitY;
            this.landed = true;

            const bossCenter = getBossCenter();
            const horizDist = Math.hypot(
              this.mesh.position.x - bossCenter.x,
              this.mesh.position.z - bossCenter.z
            );
            audio.playAnvilClang();
            arena.addShake(0.95);
            vfx.spawnDust(this.mesh.position, { x: 0, y: 1, z: 0 });
            bumpPropsAt(this.mesh.position, { radius: 2.2, force: 12, source: 'weapon' });

            if (Boolean(hitInfo) || horizDist < 1.15) {
              const info = hitInfo || { part: 'head', zoneMultiplier: 1.35 };
              const { damage, force, lv, part, zoneMultiplier } = computeDamage(weapon, info);
              boss.applyImpulse({
                point: bossCenter,
                direction: new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.45, -0.3).normalize(),
                force,
                part,
                spin: new THREE.Vector3(2, (Math.random() - 0.5) * 8, 2),
                popHair: true,
                squash: 0.62,
                flashColor: 0x94a3b8,
                hitStyle: 'anvil',
                weaponId: 'anvil',
              });
              boss.addInjury?.(part, 'anvil');
              boss.setDizzy(2.5);
              audio.playBossGrunt('dizzy');
              arena.triggerImpactZoom?.(0.35);
              vfx.spawnImpact(bossCenter, { count: 24, color: 0xfbbf24, isCrit: true, powerTier: lv });
              onHit?.({
                weaponId: 'anvil',
                damage,
                part,
                isCrit: true,
                point: bossCenter,
                zoneMultiplier,
                comboGain: 2,
              });
            }
          }
        } else {
          this.holdTimer += dt;
          // Slight squash-bounce settle on landing
          if (this.holdTimer < 0.16) {
            const b = Math.sin((this.holdTimer / 0.16) * Math.PI);
            this.mesh.scale.set(1 + b * 0.18, 1 - b * 0.2, 1 + b * 0.18);
          } else if (this.holdTimer > 0.35) {
            const fade = Math.max(0.01, 1 - (this.holdTimer - 0.35) / 0.25);
            this.mesh.scale.setScalar(fade);
          } else {
            this.mesh.scale.setScalar(1);
          }
          if (this.holdTimer >= 0.6) return false;
        }
        return true;
      },
    });
  }

  // --- 8. SEEN-ZONE BOMB (bouncy roll + scale throb anticipation + room-wide blast) ---
  function spawnBomb(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.bomb;
    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    const start = getCameraOffsetPoint(0.4, -0.4, 0.85);

    const bombGroup = cloneAsset('cartoon_bomb', () => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), blackBombMat.clone());
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.07, 10), chromeMat);
      cap.position.y = 0.175;
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.11, 6), woodMat);
      fuse.position.set(0.02, 0.24, 0);
      fuse.rotation.z = -0.35;
      g.add(body, cap, fuse);
      return g;
    });

    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), sparkMat);
    spark.position.set(0.045, 0.29, 0);
    bombGroup.add(spark);
    bombGroup.position.copy(start);
    root.add(bombGroup);

    audio.playThrow();
    const toTarget = target.clone().sub(start);
    const flightTime = 0.34;
    const vel = new THREE.Vector3(
      toTarget.x / flightTime,
      toTarget.y / flightTime + 0.5 * 14.5 * flightTime,
      toTarget.z / flightTime
    );

    activeItems.push({
      mesh: bombGroup,
      spark,
      sparkMat,
      vel,
      fuseTimer: 0,
      fuseDuration: 1.1,
      fuseSoundPlayed: false,
      update(dt) {
        this.fuseTimer += dt;
        const p = this.mesh.position;

        if (!this.fuseSoundPlayed && this.fuseTimer > 0.12) {
          this.fuseSoundPlayed = true;
          audio.playFuse();
        }

        this.vel.y -= 14.5 * dt;
        p.addScaledVector(this.vel, dt);
        this.mesh.rotation.x += 5 * dt;
        this.mesh.rotation.z -= 4 * dt;

        if (p.y < 0.18) {
          p.y = 0.18;
          this.vel.y = Math.abs(this.vel.y) * 0.48;
          this.vel.x *= 0.72;
          this.vel.z *= 0.72;
        }
        if (p.x < ROOM_BOUNDS.minX + 0.18) {
          p.x = ROOM_BOUNDS.minX + 0.18;
          this.vel.x = Math.abs(this.vel.x) * 0.6;
        } else if (p.x > ROOM_BOUNDS.maxX - 0.18) {
          p.x = ROOM_BOUNDS.maxX - 0.18;
          this.vel.x = -Math.abs(this.vel.x) * 0.6;
        }
        if (p.z < ROOM_BOUNDS.minZ + 0.18) {
          p.z = ROOM_BOUNDS.minZ + 0.18;
          this.vel.z = Math.abs(this.vel.z) * 0.6;
        } else if (p.z > ROOM_BOUNDS.maxZ - 0.18) {
          p.z = ROOM_BOUNDS.maxZ - 0.18;
          this.vel.z = -Math.abs(this.vel.z) * 0.6;
        }

        // Scale anticipation throb in final 0.3s
        const rem = this.fuseDuration - this.fuseTimer;
        if (rem < 0.3) {
          const throb = 1 + Math.abs(Math.sin(this.fuseTimer * 28)) * 0.24;
          this.mesh.scale.setScalar(throb);
        }

        this.spark.scale.setScalar(0.8 + Math.random() * 0.8);
        this.sparkMat.color.setHex(Math.random() > 0.5 ? 0xffd166 : 0xff5500);

        if (this.fuseTimer >= this.fuseDuration) {
          const bombPos = p.clone();
          const { damage: baseDmg, force, lv } = computeDamage(weapon, { part: 'torso', zoneMultiplier: 1.0 });
          vfx.spawnExplosion(bombPos, { powerTier: lv });
          vfx.spawnPapers(bombPos, 5);
          audio.playExplosion();
          audio.playBossGrunt('heavy');
          arena.addShake(0.95);
          arena.triggerImpactZoom?.(0.38);
          bumpPropsAt(bombPos, { radius: 3.2, force: 16, source: 'weapon' });

          const bossCenter = getBossCenter();
          const radial = bossCenter.clone().sub(bombPos);
          const dist = radial.length();
          radial.y += 0.75;
          if (radial.lengthSq() < 0.001) radial.set(0, 1, 0);
          radial.normalize();

          const falloff = Math.max(0.55, 1.0 - Math.max(0, dist - 0.8) * 0.16);
          const dmg = Math.round(baseDmg * falloff);

          boss.applyImpulse({
            point: bossCenter,
            direction: radial,
            force: force * falloff,
            part: 'torso',
            spin: new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16),
            popHair: true,
            squash: 0.25,
            flashColor: 0xff6b35,
            hitStyle: 'bomb',
            weaponId: 'bomb',
          });
          boss.addInjury?.('head', 'bomb');
          boss.setDizzy(2.5);

          onHit?.({
            weaponId: 'bomb',
            damage: dmg,
            part: 'torso',
            isCrit: true,
            point: bossCenter,
            zoneMultiplier: 1.0,
            comboGain: 2,
          });
          this.sparkMat.dispose();
          return false;
        }
        return true;
      },
    });
  }

  // --- 10. UNFOLLOW ROCKET (launch recoil -> corkscrew spiral -> massive detonation + prop blast) ---
  function spawnRocket(hitInfo, worldPoint, propHit) {
    const weapon = WEAPON_MAP.rocket;
    const start = getCameraOffsetPoint(-0.55, -0.4, 0.85);
    const rocket = cloneAsset('office_rocket', buildOfficeRocket);
    rocket.position.copy(start);
    root.add(rocket);

    audio.playRocketLaunch();

    const target = resolveTargetPoint(hitInfo, worldPoint, propHit);
    const dir = target.clone().sub(start).normalize();
    const vel = dir.multiplyScalar(7.2);

    activeItems.push({
      mesh: rocket,
      vel,
      life: 0,
      maxLife: 2.2,
      smokeTimer: 0,
      update(dt) {
        this.life += dt;
        if (this.life >= this.maxLife) return false;

        const bossCenter = getBossCenter();
        const aimPoint = propHit?.point && !hitInfo ? propHit.point : bossCenter;
        const desired = aimPoint.clone().sub(this.mesh.position).normalize().multiplyScalar(9.5);
        this.vel.lerp(desired, Math.min(1, dt * 6.5));

        // Corkscrew spiral thruster offset
        const spiral = new THREE.Vector3(
          Math.cos(this.life * 18) * 1.4,
          Math.sin(this.life * 18) * 1.1,
          0
        );
        this.mesh.position.addScaledVector(this.vel, dt);
        this.mesh.position.addScaledVector(spiral, dt);

        const velDir = this.vel.clone().normalize();
        this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), velDir);
        this.mesh.rotateY(this.life * 12);

        this.smokeTimer += dt;
        if (this.smokeTimer >= 0.035) {
          this.smokeTimer = 0;
          vfx.spawnSmokePuff(this.mesh.position, 0xe2e8f0);
        }

        const p = this.mesh.position;
        const hitBoss = p.distanceTo(bossCenter) < 0.72;
        const hitTargetProp = propHit?.point && p.distanceTo(propHit.point) < 0.55;
        const hitBounds =
          p.y < ROOM_BOUNDS.minY + 0.1 ||
          p.x < ROOM_BOUNDS.minX ||
          p.x > ROOM_BOUNDS.maxX ||
          p.z < ROOM_BOUNDS.minZ;

        if (hitBoss || hitTargetProp || hitBounds) {
          const { damage, force, lv } = computeDamage(weapon, { part: 'torso', zoneMultiplier: 1.0 });
          vfx.spawnExplosion(p, { powerTier: lv });
          vfx.spawnPapers(p, 7);
          audio.playExplosion();
          audio.playBossGrunt('heavy');
          arena.addShake(1.0);
          arena.triggerImpactZoom?.(0.4);
          bumpPropsAt(p, { radius: 3.5, force: 18, source: 'weapon' });

          const radial = bossCenter.clone().sub(p);
          radial.y += 0.8;
          if (radial.lengthSq() < 0.001) radial.set(0, 1, 0);
          radial.normalize();

          boss.applyImpulse({
            point: bossCenter,
            direction: radial,
            force,
            part: 'torso',
            spin: new THREE.Vector3((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18),
            popHair: true,
            squash: 0.28,
            flashColor: 0xff4d6d,
            hitStyle: 'rocket',
            weaponId: 'rocket',
          });
          boss.addInjury?.('torso', 'rocket');
          boss.setDizzy(2.2);

          onHit?.({
            weaponId: 'rocket',
            damage,
            part: 'torso',
            isCrit: true,
            point: bossCenter,
            zoneMultiplier: 1.0,
            comboGain: 3,
          });
          return false;
        }
        return true;
      },
    });
  }

  function triggerTapWeapon(weaponId, { ndcX, ndcY, hitInfo, worldPoint, propHit } = {}) {
    if (weaponId === 'glove') {
      spawnGlove(hitInfo, worldPoint, propHit);
      return true;
    }
    if (weaponId === 'splat') {
      spawnSplatToss(hitInfo, worldPoint, propHit);
      if (getLevel('splat') >= 3) {
        const offsetPt = (worldPoint || getBossCenter()).clone().add(new THREE.Vector3(0.18, 0.12, 0));
        spawnSplatToss(hitInfo, offsetPt, propHit);
      }
      return true;
    }
    if (weaponId === 'office') {
      spawnOfficeProjectile(hitInfo, worldPoint, propHit);
      if (getLevel('office') >= 3) {
        const offsetPt = (worldPoint || getBossCenter()).clone().add(new THREE.Vector3(-0.2, 0.14, 0));
        spawnOfficeProjectile(hitInfo, offsetPt, propHit);
      }
      return true;
    }
    if (weaponId === 'bat') {
      spawnBat(hitInfo, worldPoint, propHit);
      return true;
    }
    if (weaponId === 'mallet') {
      spawnMallet(hitInfo, worldPoint, propHit);
      return true;
    }
    if (weaponId === 'anvil') {
      spawnAnvil(hitInfo, worldPoint, propHit);
      return true;
    }
    if (weaponId === 'bomb') {
      spawnBomb(hitInfo, worldPoint, propHit);
      return true;
    }
    if (weaponId === 'rocket') {
      spawnRocket(hitInfo, worldPoint, propHit);
      return true;
    }
    return false;
  }

  // --- 9. TESLA ZAP & 11. HAIR CLIPPER (HOLD) ---
  function updateHoldWeapon(weaponId, dt, { active, hitInfo, worldPoint, propHit } = {}) {
    if (weaponId === 'clipper') {
      if (!active) {
        if (wasClipperActive) {
          clipperGroup.visible = false;
          wasClipperActive = false;
          clipperTimer = 0;
        }
        return;
      }

      wasClipperActive = true;
      const headPos = boss.getHeadTopPosition
        ? boss.getHeadTopPosition().clone().add(new THREE.Vector3(0, -0.14, 0.14))
        : getBossCenter().add(new THREE.Vector3(0, 0.45, 0.12));

      const targetPos = hitInfo?.point
        ? new THREE.Vector3(hitInfo.point.x, hitInfo.point.y, hitInfo.point.z + 0.12)
        : headPos;

      const nearHead =
        hitInfo?.part === 'head' ||
        hitInfo?.part === 'hair' ||
        (worldPoint && worldPoint.distanceTo(headPos) < 1.35) ||
        !worldPoint;

      clipperGroup.visible = true;
      const hoverPos = nearHead ? headPos : targetPos;
      clipperGroup.position.set(
        hoverPos.x + (Math.random() - 0.5) * 0.025,
        hoverPos.y + (Math.random() - 0.5) * 0.025,
        hoverPos.z + (Math.random() - 0.5) * 0.025
      );
      clipperGroup.rotation.set(0.35, 0, -0.25 + Math.sin(performance.now() * 0.02) * 0.12);

      if (nearHead) {
        const shaveRes = boss.shaveHairStep?.(dt);
        clipperTimer += dt;
        if (clipperTimer >= 0.09) {
          clipperTimer -= 0.09;
          audio.playClipperBuzz?.();
          if (!shaveRes?.isBald) {
            vfx.spawnHairTufts?.(headPos, 4);
          }
        }
        if (shaveRes?.justFinishedBald) {
          vfx.spawnHairTufts?.(headPos, 22);
          vfx.spawnCoins(headPos, 10);
          audio.playCoin(5);
          audio.playBossGrunt('heavy');
          arena.addShake(0.35);
          onHit?.({
            weaponId: 'clipper',
            damage: 25,
            coins: 35,
            part: 'hair',
            isCrit: true,
            point: headPos,
            specialEvent: 'bald',
          });
        }
      }
      return;
    }

    if (wasClipperActive) {
      clipperGroup.visible = false;
      wasClipperActive = false;
      clipperTimer = 0;
    }

    if (weaponId !== 'taser' || !active) {
      if (wasZapActive) {
        vfx.setZapBeam(false);
        taserGunGroup.visible = false;
        wasZapActive = false;
        zapTimer = 0;
      }
      return;
    }

    wasZapActive = true;
    const gunPos = getCameraOffsetPoint(0.52, -0.38, 0.92);
    const bossCenter = getBossCenter();
    let zappingBoss = true;
    let end = bossCenter;
    if (hitInfo?.point) {
      end = new THREE.Vector3(hitInfo.point.x, hitInfo.point.y, hitInfo.point.z);
    } else if (propHit?.point) {
      end = new THREE.Vector3(propHit.point.x, propHit.point.y, propHit.point.z);
      zappingBoss = false;
    } else if (worldPoint && worldPoint.distanceTo(bossCenter) > 1.35) {
      end = new THREE.Vector3(worldPoint.x, worldPoint.y, worldPoint.z);
      zappingBoss = false;
    }

    taserGunGroup.visible = true;
    // Subtle recoil micro-vibration while firing
    taserGunGroup.position.set(
      gunPos.x + (Math.random() - 0.5) * 0.018,
      gunPos.y + (Math.random() - 0.5) * 0.018,
      gunPos.z + (Math.random() - 0.5) * 0.024
    );
    taserGunGroup.lookAt(end);

    const muzzle = gunPos.clone().lerp(end, 0.14);
    vfx.setZapBeam(true, muzzle, end);
    if (zappingBoss) {
      boss.applyElectricJitter(dt, 1.0);
    }

    zapTimer += dt;
    const tickInterval = 0.11;
    if (zapTimer >= tickInterval) {
      zapTimer -= tickInterval;
      const weapon = WEAPON_MAP.taser;
      const { damage, lv } = computeDamage(weapon, { part: hitInfo?.part || 'torso', zoneMultiplier: 1.0 });
      const part = hitInfo?.part || 'torso';
      audio.playZapTick();
      arena.addShake(0.12);
      vfx.spawnImpact(end, { count: 6, color: 0x38bdf8, isCrit: false, powerTier: lv });
      if (zappingBoss) {
        onHit?.({
          weaponId: 'taser',
          damage,
          part,
          isCrit: false,
          point: end,
          zoneMultiplier: 1.0,
          comboGain: 1,
        });
      } else {
        bumpPropsAt(end, { radius: 0.9, force: 5, playEffects: false });
      }
    }
  }

  function update(dt) {
    const step = Math.min(dt, 0.05);
    for (let i = activeItems.length - 1; i >= 0; i--) {
      const item = activeItems[i];
      const keep = item.update(step);
      if (!keep) {
        root.remove(item.mesh);
        activeItems.splice(i, 1);
      }
    }
  }

  function clearAll() {
    for (let i = activeItems.length - 1; i >= 0; i--) {
      root.remove(activeItems[i].mesh);
    }
    activeItems.length = 0;
    zapTimer = 0;
    wasZapActive = false;
    taserGunGroup.visible = false;
    clipperTimer = 0;
    wasClipperActive = false;
    clipperGroup.visible = false;
    vfx.setZapBeam(false);
  }

  return {
    loadAssets,
    setWeaponLevels,
    triggerTapWeapon,
    triggerHandSlap,
    updateHoldWeapon,
    update,
    clearAll,
  };
}

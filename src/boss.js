import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ROOM_BOUNDS } from './arena.js';

export const SKINS = [
  { id: 'default', cost: 0, icon: '😎', nameAr: 'أمين الأصلي', nameEn: 'Classic Amine' },
  { id: 'king', cost: 120, icon: '👑', nameAr: 'أمين الملك', nameEn: 'King Amine' },
  { id: 'clown', cost: 200, icon: '🤡', nameAr: 'أمين المهرج', nameEn: 'Clown Amine' },
  { id: 'hero', cost: 320, icon: '🦸', nameAr: 'أمين السوبر', nameEn: 'Super Amine' },
  { id: 'gold', cost: 500, icon: '✨', nameAr: 'أمين الذهبي', nameEn: '24K Gold Amine' },
];

export const JOINT_NAMES = [
  'torso',
  'head',
  'hair',
  'upper_arm_L',
  'upper_arm_R',
  'forearm_L',
  'forearm_R',
  'hand_L',
  'hand_R',
  'thigh_L',
  'thigh_R',
  'shin_L',
  'shin_R',
  'foot_L',
  'foot_R',
];

const PARENT_MAP = {
  head: 'torso',
  hair: 'head',
  upper_arm_L: 'torso',
  forearm_L: 'upper_arm_L',
  hand_L: 'forearm_L',
  upper_arm_R: 'torso',
  forearm_R: 'upper_arm_R',
  hand_R: 'forearm_R',
  thigh_L: 'torso',
  shin_L: 'thigh_L',
  foot_L: 'shin_L',
  thigh_R: 'torso',
  shin_R: 'thigh_R',
  foot_R: 'shin_R',
};

const ATTACH_ORDER = [
  'head',
  'hair',
  'upper_arm_L',
  'forearm_L',
  'hand_L',
  'upper_arm_R',
  'forearm_R',
  'hand_R',
  'thigh_L',
  'shin_L',
  'foot_L',
  'thigh_R',
  'shin_R',
  'foot_R',
];

const HIGH_THREAT_WEAPONS = new Set(['bat', 'mallet', 'anvil', 'bomb', 'taser', 'rocket']);

function buildHierarchicalRig(gltfScene) {
  gltfScene.updateMatrixWorld(true);

  const joints = {};
  for (const name of JOINT_NAMES) {
    const node = gltfScene.getObjectByName(name);
    if (node) {
      joints[name] = node;
    }
  }

  const rigRoot = new THREE.Group();
  rigRoot.name = 'chibi_rig_root';

  if (joints.torso) {
    rigRoot.attach(joints.torso);
  } else {
    rigRoot.attach(gltfScene);
  }

  for (const childName of ATTACH_ORDER) {
    const child = joints[childName];
    const parent = joints[PARENT_MAP[childName]];
    if (child && parent) {
      parent.attach(child);
    }
  }

  rigRoot.updateMatrixWorld(true);

  const rest = {};
  for (const name of JOINT_NAMES) {
    const node = joints[name];
    if (!node) continue;
    rest[name] = {
      position: node.position.clone(),
      quaternion: node.quaternion.clone(),
    };
  }

  return { root: rigRoot, joints, rest };
}

function upgradeMaterialsToVinyl(root, clearcoatValue = 0.38) {
  const upgraded = [];
  const cache = new Map();

  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const convert = (mat) => {
      if (!mat) return mat;
      if (cache.has(mat)) return cache.get(mat);

      const matName = (mat.name || '').toLowerCase();
      const isEye = matName.includes('eye');

      const phys = new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
        metalness: mat.metalness ?? 0,
        roughness: isEye ? 0.05 : (mat.roughness ?? 0.45),
        map: mat.map || null,
        normalMap: mat.normalMap || null,
        emissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000),
        emissiveIntensity: mat.emissiveIntensity ?? 1,
        side: mat.side,
        transparent: mat.transparent,
        opacity: mat.opacity,
        vertexColors: mat.vertexColors,
        clearcoat: isEye ? 1.0 : clearcoatValue,
        clearcoatRoughness: isEye ? 0.04 : 0.16,
        envMapIntensity: isEye ? 1.2 : 0.72,
        sheen: isEye ? 0 : 0.08,
        sheenRoughness: 0.5,
      });

      phys.userData.isEye = isEye;
      phys.userData.baseColor = phys.color.clone();
      phys.userData.baseMetalness = phys.metalness;
      phys.userData.baseRoughness = phys.roughness;
      phys.userData.baseEmissive = phys.emissive.clone();
      phys.userData.baseEmissiveIntensity = phys.emissiveIntensity;
      cache.set(mat, phys);
      upgraded.push(phys);
      return phys;
    };

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(convert);
    } else if (obj.material) {
      obj.material = convert(obj.material);
    }
  });

  return upgraded;
}

function createFallbackChibiRig() {
  const group = new THREE.Group();
  group.name = 'fallback_chibi_scene';

  const makeJoint = (name, x, y, z) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, y, z);
    group.add(g);
    return g;
  };

  const suitMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1b3, roughness: 0.4 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2b1b17, roughness: 0.3 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const eyeMat = new THREE.MeshStandardMaterial({ name: 'eye_mat', color: 0x0f172a, roughness: 0.05 });

  const torso = makeJoint('torso', 0, 0.62, 0);
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.28, 8, 16), suitMat);
  torso.add(torsoMesh);
  const shirtMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.06), shirtMat);
  shirtMesh.position.set(0, 0.08, 0.19);
  torso.add(shirtMesh);
  const tieMesh = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 4), tieMat);
  tieMesh.rotation.x = Math.PI;
  tieMesh.position.set(0, 0.04, 0.225);
  torso.add(tieMesh);

  const head = makeJoint('head', 0, 1.08, 0);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), skinMat);
  head.add(headMesh);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), eyeMat);
    eye.position.set(sx * 0.11, 0.02, 0.28);
    head.add(eye);
  }

  const hair = makeJoint('hair', 0, 1.24, -0.02);
  const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.335, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.add(hairMesh);

  for (const side of ['L', 'R']) {
    const s = side === 'L' ? 1 : -1;
    const upperArm = makeJoint(`upper_arm_${side}`, s * 0.28, 0.78, 0);
    const uaMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 6, 12), suitMat);
    uaMesh.position.y = -0.08;
    upperArm.add(uaMesh);

    const forearm = makeJoint(`forearm_${side}`, s * 0.28, 0.58, 0);
    const faMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.12, 6, 12), suitMat);
    faMesh.position.y = -0.07;
    forearm.add(faMesh);

    const hand = makeJoint(`hand_${side}`, s * 0.28, 0.42, 0);
    const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), skinMat);
    hand.add(handMesh);

    const thigh = makeJoint(`thigh_${side}`, s * 0.11, 0.38, 0);
    const thMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.12, 6, 12), suitMat);
    thMesh.position.y = -0.08;
    thigh.add(thMesh);

    const shin = makeJoint(`shin_${side}`, s * 0.11, 0.2, 0);
    const shMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.12, 6, 12), suitMat);
    shMesh.position.y = -0.07;
    shin.add(shMesh);

    const foot = makeJoint(`foot_${side}`, s * 0.11, 0.05, 0.04);
    const ftMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.18), hairMat);
    foot.add(ftMesh);
  }

  return group;
}

function mapJointToPart(jointName) {
  if (!jointName) return { part: 'torso', zoneMultiplier: 1.0 };
  if (jointName === 'hair') return { part: 'hair', zoneMultiplier: 1.6 };
  if (jointName === 'head') return { part: 'head', zoneMultiplier: 1.6 };
  if (jointName.includes('arm') || jointName.includes('hand')) {
    return { part: 'arm', zoneMultiplier: 0.85 };
  }
  if (jointName.includes('thigh') || jointName.includes('shin') || jointName.includes('foot')) {
    return { part: 'leg', zoneMultiplier: 0.85 };
  }
  return { part: 'torso', zoneMultiplier: 1.0 };
}

export function createBoss(scene, { onBounce, onHairPop, onShakeCoins } = {}) {
  const bossRoot = new THREE.Group();
  bossRoot.name = 'boss_physics_root';
  scene.add(bossRoot);

  const squashPivot = new THREE.Group();
  squashPivot.name = 'boss_squash_pivot';
  bossRoot.add(squashPivot);

  const tiltPivot = new THREE.Group();
  tiltPivot.name = 'boss_tilt_pivot';
  squashPivot.add(tiltPivot);

  // Grounded contact shadow blob
  const contactShadowMat = new THREE.MeshBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.008, 0);
  scene.add(contactShadow);

  // Dizzy orbiting stars
  const dizzyGroup = new THREE.Group();
  dizzyGroup.visible = false;
  scene.add(dizzyGroup);

  const starMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    clearcoat: 0.9,
  });
  const dizzyStars = [];
  for (let i = 0; i < 3; i++) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), starMat);
    star.scale.set(1, 1.35, 0.45);
    dizzyGroup.add(star);
    dizzyStars.push(star);
  }

  // Rage aura ring
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xff6b00,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rageAuraRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.64, 32), auraMat);
  rageAuraRing.rotation.x = -Math.PI / 2;
  rageAuraRing.position.y = 0.025;
  rageAuraRing.visible = false;
  bossRoot.add(rageAuraRing);

  // Non-destructive 3D Facial FX group (attached to rig.joints.head once loaded)
  const headFxGroup = new THREE.Group();
  headFxGroup.name = 'amine_facial_fx';

  // X-Eyes for KO / heavy dizzy
  const xEyesGroup = new THREE.Group();
  xEyesGroup.visible = false;
  const xEyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  for (const sx of [-1, 1]) {
    const eyePair = new THREE.Group();
    eyePair.position.set(sx * 0.115, 0.02, 0.31);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 0.015), xEyeMat);
    bar1.rotation.z = Math.PI / 4;
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 0.015), xEyeMat);
    bar2.rotation.z = -Math.PI / 4;
    eyePair.add(bar1, bar2);
    xEyesGroup.add(eyePair);
  }
  headFxGroup.add(xEyesGroup);

  // Cartoon Band-Aid (<70% HP)
  const bandAidGroup = new THREE.Group();
  bandAidGroup.position.set(-0.15, 0.12, 0.29);
  bandAidGroup.rotation.set(-0.2, -0.35, 0.35);
  bandAidGroup.visible = false;
  const bandAidStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.055, 0.018),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  const bandAidPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.048, 0.022),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })
  );
  bandAidGroup.add(bandAidStrip, bandAidPad);
  headFxGroup.add(bandAidGroup);

  // Growing Throbbing Cartoon Head Bump (<45% HP)
  const headBump = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xfb7185, roughness: 0.3, clearcoat: 0.6 })
  );
  headBump.position.set(0.16, 0.28, 0.12);
  headBump.visible = false;
  headFxGroup.add(headBump);

  // Bruised Cheek Mark (<25% HP)
  const bruiseMark = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 16),
    new THREE.MeshBasicMaterial({ color: 0x6b21a8, transparent: true, opacity: 0.65, depthWrite: false })
  );
  bruiseMark.position.set(0.17, -0.05, 0.295);
  bruiseMark.rotation.y = 0.45;
  bruiseMark.visible = false;
  headFxGroup.add(bruiseMark);

  // Cheek Red Slap Flush Marks (L & R, fade over 6s)
  const cheekSlapLMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0, depthWrite: false });
  const cheekSlapL = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), cheekSlapLMat);
  cheekSlapL.position.set(0.18, -0.06, 0.292);
  cheekSlapL.rotation.y = 0.48;
  cheekSlapL.visible = false;
  headFxGroup.add(cheekSlapL);

  const cheekSlapRMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0, depthWrite: false });
  const cheekSlapR = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), cheekSlapRMat);
  cheekSlapR.position.set(-0.18, -0.06, 0.292);
  cheekSlapR.rotation.y = -0.48;
  cheekSlapR.visible = false;
  headFxGroup.add(cheekSlapR);

  // Swollen Purple Black-Eye Ring around Left Eye (<80% HP or head punch)
  const blackEyeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.045, 0.088, 20),
    new THREE.MeshBasicMaterial({ color: 0x581c87, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  blackEyeRing.position.set(0.115, 0.02, 0.308);
  blackEyeRing.visible = false;
  headFxGroup.add(blackEyeRing);

  // Extra Forehead Criss-Cross Band-Aid (<65% HP)
  const foreheadBandAid = new THREE.Group();
  foreheadBandAid.position.set(0.06, 0.21, 0.285);
  foreheadBandAid.rotation.set(-0.35, 0.15, -0.42);
  foreheadBandAid.visible = false;
  const fStrip1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.045, 0.016),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  const fStrip2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.045, 0.016),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  fStrip2.rotation.z = Math.PI / 2.2;
  foreheadBandAid.add(fStrip1, fStrip2);
  headFxGroup.add(foreheadBandAid);

  // Forehead Cut / Scratch Mark + Animated Sweat Droplets (<28% HP)
  const foreheadCut = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.018, 0.014),
    new THREE.MeshBasicMaterial({ color: 0x991b1b })
  );
  foreheadCut.position.set(-0.1, 0.18, 0.295);
  foreheadCut.rotation.z = 0.28;
  foreheadCut.visible = false;
  headFxGroup.add(foreheadCut);

  const sweatDrops = [];
  const sweatMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, clearcoat: 1.0, transparent: true, opacity: 0.88 });
  for (let i = 0; i < 2; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), sweatMat);
    drop.scale.set(0.8, 1.45, 0.8);
    drop.position.set(i === 0 ? -0.25 : 0.25, 0.14, 0.18);
    drop.visible = false;
    headFxGroup.add(drop);
    sweatDrops.push(drop);
  }

  // Skin Accessories (King Crown, Clown Nose + Hat, Hero Visor + Cape)
  const kingCrownGroup = new THREE.Group();
  kingCrownGroup.position.set(0, 0.36, 0.02);
  kingCrownGroup.visible = false;
  const crownGoldMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.18, clearcoat: 0.9 });
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.11, 16), crownGoldMat);
  kingCrownGroup.add(crownBase);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 8), crownGoldMat);
    spike.position.set(Math.cos(a) * 0.14, 0.09, Math.sin(a) * 0.14);
    kingCrownGroup.add(spike);
  }
  const crownGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.038, 0),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.4, roughness: 0.1 })
  );
  crownGem.position.set(0, 0.02, 0.175);
  kingCrownGroup.add(crownGem);
  headFxGroup.add(kingCrownGroup);

  const clownGroup = new THREE.Group();
  clownGroup.visible = false;
  const clownNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.15, clearcoat: 1.0 })
  );
  clownNose.position.set(0, -0.02, 0.34);
  clownGroup.add(clownNose);
  const clownHat = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
  );
  clownHat.position.set(0.05, 0.44, -0.02);
  clownHat.rotation.z = -0.18;
  clownGroup.add(clownHat);
  const clownPom = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.5 })
  );
  clownPom.position.set(0.08, 0.6, -0.02);
  clownGroup.add(clownPom);
  headFxGroup.add(clownGroup);

  const heroHeadMask = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.095, 0.14),
    new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.25, clearcoat: 0.8 })
  );
  heroHeadMask.position.set(0, 0.025, 0.265);
  heroHeadMask.visible = false;
  headFxGroup.add(heroHeadMask);

  const torsoFxGroup = new THREE.Group();
  torsoFxGroup.name = 'amine_torso_fx';
  const heroCape = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.68, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 })
  );
  heroCape.position.set(0, -0.12, -0.22);
  heroCape.rotation.x = 0.18;
  heroCape.visible = false;
  torsoFxGroup.add(heroCape);

  // Braided Torso Rope Rings (for Swivel Chair Tie)
  const chairRopeRings = [];
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6b078, roughness: 0.82 });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 8, 24), ropeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, -0.06 + i * 0.085, 0);
    ring.visible = false;
    torsoFxGroup.add(ring);
    chairRopeRings.push(ring);
  }

  // Ceiling Rope Mesh (from (0, 3.15, 0) down to Amine's waist)
  const ceilingRope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 1.0, 10),
    ropeMat
  );
  ceilingRope.visible = false;
  scene.add(ceilingRope);

  // Dedicated 3D Executive Swivel Chair for Chair Tie prank
  const tiedChairGroup = new THREE.Group();
  tiedChairGroup.position.set(0, 0, 0.12);
  tiedChairGroup.visible = false;
  const tcDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const tcChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const tcPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 12), tcChromeMat);
  tcPost.position.y = 0.22;
  tiedChairGroup.add(tcPost);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.32), tcChromeMat);
    leg.position.set(Math.sin(a) * 0.16, 0.03, Math.cos(a) * 0.16);
    leg.rotation.y = a;
    tiedChairGroup.add(leg);
  }
  const tcSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.5), tcDarkMat);
  tcSeat.position.y = 0.45;
  tcSeat.castShadow = true;
  tiedChairGroup.add(tcSeat);
  const tcBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.09), tcDarkMat);
  tcBack.position.set(0, 0.84, -0.21);
  tcBack.castShadow = true;
  tiedChairGroup.add(tcBack);
  scene.add(tiedChairGroup);

  // Face Splat Blobs
  const faceSplats = [];

  const loader = new GLTFLoader();

  let rig = null;
  let materials = [];
  let isLoaded = false;
  let isFallback = false;
  let loadToken = 0;

  // Rigid-body physics state
  const pos = new THREE.Vector3(0, 0, 0);
  const vel = new THREE.Vector3(0, 0, 0);
  const rot = new THREE.Vector3(0, 0, 0);
  const angVel = new THREE.Vector3(0, 0, 0);

  // Squash & stretch
  let squashAmount = 0;
  let squashVel = 0;

  // Flash & electric jitter
  let flashTimer = 0;
  const flashColor = new THREE.Color(0xffffff);
  const jitterOffset = new THREE.Vector3();

  // Status flags & timers
  let isKO = false;
  let koProgress = 0;
  let dizzyTimer = 0;
  let rageAuraActive = false;
  let hpRatio = 1.0;

  // Pranks & Skins state
  let activeSkinId = 'default';
  let ropeHung = false;
  let ropeAngleX = 0;
  let ropeAngleZ = 0;
  let ropeVelX = 0;
  let ropeVelZ = 0;

  let chairTied = false;
  let tiedChairSpinVel = 0;
  let tiedChairRotY = 0;

  let hairProgress = 1.0;
  let cheekSlapLTimer = 0;
  let cheekSlapRTimer = 0;
  let manualBlackEye = false;

  let hairPopTimer = 0;
  let hairPopVelY = 0;
  let hairPopY = 0;
  let hairPopSpin = 0;

  // Wall-splat stick & get-up recovery
  let wallStickTimer = 0;
  const wallStickNormal = new THREE.Vector3();
  const wallBounceResumeVel = new THREE.Vector3();
  let getupTimer = 0;

  // Multi-style hit reaction state
  let activeHitStyle = 'slap';
  let hitReactTimer = 0;

  // Taunt & Look & Equipped Weapon Stance state
  let idleTime = 0;
  let tauntTimer = 0;
  let tauntCooldown = 4.2;
  let tauntVariant = 0;
  const lookTarget = new THREE.Vector3(0, 1.3, 4.0);
  let hasLookTarget = false;
  let equippedWeaponId = 'hand';
  let threatTimer = 0;
  let threatLevel = 0;
  const threatTarget = new THREE.Vector3(0, 1.2, 1.0);

  // Grab & Shake-for-coins state
  let isGrabbed = false;
  const grabOffset = new THREE.Vector3();
  const prevGrabPos = new THREE.Vector3();
  let grabSwingX = 0;
  let grabSwingZ = 0;
  let lastShakeDir = 0;
  let shakeAccum = 0;
  let shakeCoinCooldown = 0;

  // Per-joint spring offsets
  const jointSprings = {};
  function resetJointSprings() {
    for (const name of JOINT_NAMES) {
      jointSprings[name] = {
        rx: 0, ry: 0, rz: 0,
        vx: 0, vy: 0, vz: 0,
      };
    }
  }
  resetJointSprings();

  function addJointImpulse(name, ix, iy, iz) {
    const s = jointSprings[name];
    if (!s) return;
    s.vx += ix;
    s.vy += iy;
    s.vz += iz;
  }

  function exciteAllLimbs(power = 1, dirX = 0, dirZ = 0) {
    addJointImpulse('head', -dirZ * 9 * power, (Math.random() - 0.5) * 8 * power, dirX * 10 * power);
    addJointImpulse('torso', -dirZ * 4 * power, (Math.random() - 0.5) * 4 * power, dirX * 5 * power);
    addJointImpulse('hair', -dirZ * 7 * power, (Math.random() - 0.5) * 6 * power, dirX * 8 * power);
    addJointImpulse('upper_arm_L', (Math.random() - 0.5) * 12 * power, 0, (4 + Math.random() * 8) * power);
    addJointImpulse('upper_arm_R', (Math.random() - 0.5) * 12 * power, 0, -(4 + Math.random() * 8) * power);
    addJointImpulse('forearm_L', -6 * power, 0, 5 * power);
    addJointImpulse('forearm_R', -6 * power, 0, -5 * power);
    addJointImpulse('thigh_L', (Math.random() - 0.5) * 8 * power, 0, 3 * power);
    addJointImpulse('thigh_R', (Math.random() - 0.5) * 8 * power, 0, -3 * power);
    addJointImpulse('shin_L', 6 * power, 0, 0);
    addJointImpulse('shin_R', 6 * power, 0, 0);
  }

  function installRigScene(rawScene, fallbackFlag) {
    while (tiltPivot.children.length > 0) {
      tiltPivot.remove(tiltPivot.children[0]);
    }

    rig = buildHierarchicalRig(rawScene);
    materials = upgradeMaterialsToVinyl(rig.root, 0.38);

    rig.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rig.root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 1.62;
    const scaleFactor = size.y > 0.001 ? targetHeight / size.y : 1;
    rig.root.scale.setScalar(scaleFactor);
    rig.root.position.set(
      -center.x * scaleFactor,
      -box.min.y * scaleFactor,
      -center.z * scaleFactor
    );

    if (rig.joints.head) {
      const inv = 1 / scaleFactor;
      headFxGroup.scale.setScalar(inv);
      rig.joints.head.add(headFxGroup);
    }
    if (rig.joints.torso) {
      const inv = 1 / scaleFactor;
      torsoFxGroup.scale.setScalar(inv);
      rig.joints.torso.add(torsoFxGroup);
    }

    tiltPivot.add(rig.root);
    isLoaded = true;
    isFallback = fallbackFlag;
    setSkin(activeSkinId);
    if (hairProgress <= 0.05 && rig.joints.hair) {
      rig.joints.hair.visible = false;
    }
  }

  async function load(url = './assets/chibi_character.glb') {
    const myToken = ++loadToken;
    const cacheBusted = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;

    try {
      const gltf = await loader.loadAsync(cacheBusted);
      if (myToken !== loadToken) return false;
      installRigScene(gltf.scene, false);
      return true;
    } catch (err) {
      console.warn('Boss GLB load failed, using stylized fallback chibi:', err);
      if (myToken !== loadToken) return false;
      installRigScene(createFallbackChibiRig(), true);
      return false;
    }
  }

  function addFaceSplat(colorHex = 0xef4444) {
    if (faceSplats.length >= 6) {
      const oldest = faceSplats.shift();
      headFxGroup.remove(oldest.mesh);
      oldest.mesh.geometry.dispose();
      oldest.mesh.material.dispose();
    }
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.25,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.92,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.075 + Math.random() * 0.035, 12, 10), mat);
    mesh.scale.set(1.2, 1.0, 0.32);
    mesh.position.set(
      (Math.random() - 0.5) * 0.28,
      (Math.random() - 0.35) * 0.22,
      0.305
    );
    mesh.rotation.z = Math.random() * Math.PI * 2;
    headFxGroup.add(mesh);
    faceSplats.push({ mesh, age: 0, maxAge: 8.0 });
  }

  function setHpRatio(ratio) {
    hpRatio = THREE.MathUtils.clamp(ratio, 0, 1);
    blackEyeRing.visible = manualBlackEye || hpRatio < 0.80;
    bandAidGroup.visible = hpRatio < 0.65;
    foreheadBandAid.visible = hpRatio < 0.65;
    headBump.visible = hpRatio < 0.45;
    bruiseMark.visible = hpRatio < 0.25;
    foreheadCut.visible = hpRatio < 0.28;
    for (const d of sweatDrops) {
      d.visible = hpRatio < 0.28;
    }
  }

  function addInjury(part = 'head', style = 'slap') {
    if (style === 'slap' || style === 'hand') {
      if (Math.random() > 0.5) cheekSlapLTimer = 6.0;
      else cheekSlapRTimer = 6.0;
    }
    if ((part === 'head' || part === 'hair') && (style === 'glove' || style === 'punch' || style === 'bat')) {
      manualBlackEye = true;
      blackEyeRing.visible = true;
    }
  }

  function setSkin(skinId = 'default') {
    const valid = SKINS.some((s) => s.id === skinId) ? skinId : 'default';
    activeSkinId = valid;

    kingCrownGroup.visible = valid === 'king';
    clownGroup.visible = valid === 'clown';
    heroHeadMask.visible = valid === 'hero';
    heroCape.visible = valid === 'hero';

    for (const mat of materials) {
      const isEye = Boolean(mat.userData.isEye);
      const baseCol = mat.userData.baseColor;
      const baseMet = mat.userData.baseMetalness ?? 0;
      const baseRough = mat.userData.baseRoughness ?? 0.45;
      if (!baseCol) continue;

      if (valid === 'gold' && !isEye) {
        mat.color.setHex(0xffd700);
        mat.metalness = 0.88;
        mat.roughness = 0.18;
      } else if (valid === 'king' && !isEye) {
        const mName = (mat.name || '').toLowerCase();
        if (mName.includes('suit') || mName.includes('jacket') || mName.includes('torso')) {
          mat.color.setHex(0x6d28d9);
        } else {
          mat.color.copy(baseCol);
        }
        mat.metalness = baseMet;
        mat.roughness = baseRough;
      } else {
        mat.color.copy(baseCol);
        mat.metalness = baseMet;
        mat.roughness = baseRough;
      }
    }
  }

  function setRopeHang(active) {
    const next = Boolean(active);
    if (next === ropeHung) return ropeHung;
    ropeHung = next;
    ceilingRope.visible = ropeHung;

    if (ropeHung) {
      setChairTie(false);
      isGrabbed = false;
      isKO = false;
      ropeAngleX = 0.08;
      ropeAngleZ = -0.12;
      ropeVelX = 0;
      ropeVelZ = 0;
      vel.set(0, 0, 0);
      exciteAllLimbs(1.1, 0, 0);
    } else {
      // Cut rope and release with current swing velocity
      vel.set(ropeVelZ * 1.45, -1.5, ropeVelX * 1.45);
    }
    return ropeHung;
  }

  function toggleRopeHang() {
    return setRopeHang(!ropeHung);
  }

  function setChairTie(active) {
    const next = Boolean(active);
    if (next === chairTied) return chairTied;
    chairTied = next;
    tiedChairGroup.visible = chairTied;
    for (const r of chairRopeRings) r.visible = chairTied;

    if (chairTied) {
      setRopeHang(false);
      isGrabbed = false;
      isKO = false;
      pos.set(0, 0.22, 0.12);
      vel.set(0, 0, 0);
      rot.set(0, 0, 0);
      angVel.set(0, 0, 0);
      tiedChairSpinVel = 4.5;
      tiedChairRotY = 0;
    } else {
      pos.y = 0.05;
      vel.set(0, 3.2, 0);
      rot.set(0, 0, 0);
      tiedChairSpinVel = 0;
    }
    return chairTied;
  }

  function toggleChairTie() {
    return setChairTie(!chairTied);
  }

  function shaveHairStep(dt) {
    const h = Math.min(dt, 0.05);
    const wasBald = hairProgress <= 0.05;
    hairProgress = Math.max(0, hairProgress - h / 0.85);
    const isBald = hairProgress <= 0.05;
    const justFinishedBald = !wasBald && isBald;

    if (rig && rig.joints && rig.joints.hair) {
      if (isBald) {
        rig.joints.hair.visible = false;
      } else {
        rig.joints.hair.visible = true;
        rig.joints.hair.scale.setScalar(0.25 + 0.75 * hairProgress);
      }
    }
    addJointImpulse('head', (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
    return { progress: hairProgress, isBald, justFinishedBald };
  }

  function regrowHair() {
    hairProgress = 1.0;
    if (rig && rig.joints && rig.joints.hair) {
      rig.joints.hair.visible = true;
      rig.joints.hair.scale.setScalar(1);
    }
  }

  function getPrankState() {
    return {
      ropeHung,
      chairTied,
      isBald: hairProgress <= 0.05,
      hairProgress,
      skinId: activeSkinId,
    };
  }

  function setEquippedWeapon(weaponId = 'hand', worldPoint) {
    equippedWeaponId = weaponId || 'hand';
    if (worldPoint) {
      lookTarget.copy(worldPoint);
      hasLookTarget = true;
      threatTarget.copy(worldPoint);
    }
    if (HIGH_THREAT_WEAPONS.has(equippedWeaponId)) {
      threatLevel = 1;
      threatTimer = 0.6;
    } else {
      threatLevel = 0;
    }
  }

  function setAimedThreat(weaponId, worldPoint) {
    setEquippedWeapon(weaponId, worldPoint);
  }

  function setLookTarget(worldPoint) {
    if (worldPoint) {
      lookTarget.copy(worldPoint);
      hasLookTarget = true;
    }
  }

  function applyImpulse({
    point,
    direction,
    force = 8,
    part = 'torso',
    spin = 0,
    popHair = false,
    squash = 0,
    flashColor: hitFlashColor,
    hitStyle = 'slap',
    weaponId,
  } = {}) {
    if (isGrabbed) return;
    wallStickTimer = 0;
    tauntTimer = 0;

    const dir = direction ? direction.clone().normalize() : new THREE.Vector3(0, 0.5, -0.5).normalize();
    const massFactor = isKO ? 0.65 : 1.0;

    if (ropeHung) {
      // Piñata pendulum impulse
      ropeVelZ += dir.x * force * 0.42;
      ropeVelX += dir.z * force * 0.42;
      angVel.y += (dir.x >= 0 ? -1 : 1) * force * 0.5;
    } else if (chairTied) {
      // Helicopter swivel chair spin impulse
      const spinPush = (dir.x !== 0 ? -dir.x : (Math.random() > 0.5 ? 1 : -1)) * force * 1.95;
      tiedChairSpinVel = THREE.MathUtils.clamp(tiedChairSpinVel + spinPush, -28, 28);
      if (Math.abs(tiedChairSpinVel) > 8) {
        setDizzy(2.5);
      }
    } else {
      vel.addScaledVector(dir, force * massFactor);
      if (vel.length() > 19) {
        vel.setLength(19);
      }
    }

    // Angular spin (supports Vector3 or scalar)
    const sideDir = dir.x;
    const fwdDir = dir.z;
    const spinScale = part === 'head' || part === 'hair' ? 1.35 : 0.8;
    angVel.z += -sideDir * force * 0.42;
    angVel.x += fwdDir * force * 0.42;
    if (spin && typeof spin === 'object') {
      angVel.x += (Number.isFinite(spin.x) ? spin.x : 0) * spinScale;
      angVel.y += (Number.isFinite(spin.y) ? spin.y : 0) * spinScale;
      angVel.z += (Number.isFinite(spin.z) ? spin.z : 0) * spinScale;
    } else if (typeof spin === 'number' && Number.isFinite(spin) && spin !== 0) {
      angVel.y += spin * spinScale;
    } else {
      angVel.y += (Math.random() - 0.5) * 4.5 * spinScale;
    }

    // Weapon-specific expressive hit reactions
    const style = weaponId || hitStyle || 'slap';
    activeHitStyle = style;
    hitReactTimer = 0.55;

    const power = THREE.MathUtils.clamp(force / 8, 0.4, 2.2);
    exciteAllLimbs(power, sideDir, fwdDir);

    if (style === 'slap' || style === 'hand') {
      addJointImpulse('head', -fwdDir * 14 * power, -sideDir * 18 * power, -sideDir * 22 * power);
      addJointImpulse('torso', 0, sideDir * 9 * power, sideDir * 7 * power);
    } else if (style === 'glove' || style === 'punch' || style === 'belly') {
      addJointImpulse('torso', 16 * power, 0, 0);
      addJointImpulse('head', -11 * power, 0, 0);
      addJointImpulse('upper_arm_L', 11 * power, 0, 8 * power);
      addJointImpulse('upper_arm_R', 11 * power, 0, -8 * power);
    } else if (style === 'splat') {
      addJointImpulse('head', -8 * power, 24 * power, 14 * power);
      addJointImpulse('upper_arm_L', 10 * power, 0, 12 * power);
      addJointImpulse('upper_arm_R', 10 * power, 0, -12 * power);
    } else if (style === 'office') {
      addJointImpulse('torso', -10 * power, (Math.random() - 0.5) * 10 * power, 0);
      addJointImpulse('upper_arm_L', -12 * power, 0, 14 * power);
      addJointImpulse('upper_arm_R', -12 * power, 0, -14 * power);
    } else if (style === 'bat' || style === 'uppercut') {
      addJointImpulse('torso', -15 * power, 10 * power, 0);
      addJointImpulse('head', -20 * power, 0, 0);
      angVel.y += (sideDir >= 0 ? -1 : 1) * 10;
      vel.y = Math.max(vel.y, 7.5);
    } else if (style === 'mallet' || style === 'smash') {
      squashAmount = Math.max(squashAmount, 0.65);
      squashVel = -2.4;
      addJointImpulse('upper_arm_L', 0, 0, 18 * power);
      addJointImpulse('upper_arm_R', 0, 0, -18 * power);
    } else if (style === 'anvil') {
      squashAmount = Math.max(squashAmount, 0.72);
      squashVel = -2.8;
      vel.y = Math.min(vel.y, -6);
      setDizzy(2.5);
      getupTimer = 0.75;
    } else if (style === 'bomb' || style === 'blast') {
      exciteAllLimbs(power * 1.5, sideDir, fwdDir);
      angVel.x += (Math.random() - 0.5) * 14;
    } else if (style === 'rocket') {
      exciteAllLimbs(power * 1.4, sideDir, fwdDir);
      angVel.y += 16;
      angVel.z += 9;
    }

    if (squash > 0) {
      squashAmount = Math.min(0.68, Math.max(squashAmount, squash));
      squashVel = -1.6;
    }

    if (popHair && hairPopTimer <= 0) {
      hairPopTimer = 1.8;
      hairPopVelY = 4.2;
      hairPopY = 0.02;
      hairPopSpin = (Math.random() > 0.5 ? 1 : -1) * 12;
      onHairPop?.();
    }

    if (hitFlashColor !== undefined) {
      flashColor.set(hitFlashColor);
      flashTimer = 0.12;
    }
  }

  function applyElectricJitter(dt, intensity = 1.0) {
    const jitterScale = 0.048 * intensity;
    jitterOffset.set(
      (Math.random() - 0.5) * jitterScale,
      (Math.random() - 0.5) * jitterScale * 0.6,
      (Math.random() - 0.5) * jitterScale
    );
    exciteAllLimbs(0.48 * intensity, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
    flashColor.setHex(0x38bdf8);
    flashTimer = 0.08;
    if (pos.y <= 0.02 && !isKO) {
      vel.y = Math.max(vel.y, 1.25 * intensity);
    }
  }

  function startGrab(worldPoint, part = 'torso') {
    isGrabbed = true;
    wallStickTimer = 0;
    tauntTimer = 0;
    vel.set(0, 0, 0);
    angVel.set(0, 0, 0);
    const wp = worldPoint || pos;
    grabOffset.set(pos.x - wp.x, Math.max(-1.2, Math.min(0.2, pos.y - wp.y)), pos.z - wp.z);
    prevGrabPos.copy(pos);
    lastShakeDir = 0;
    shakeAccum = 0;
    exciteAllLimbs(0.9, 0, 0);
  }

  function moveGrab(worldPoint) {
    if (!isGrabbed || !worldPoint) return;
    prevGrabPos.copy(pos);
    const targetX = THREE.MathUtils.clamp(worldPoint.x + grabOffset.x, ROOM_BOUNDS.minX + 0.35, ROOM_BOUNDS.maxX - 0.35);
    const minZ = Math.abs(targetX) < 1.15 ? -0.56 : -0.95;
    const targetY = THREE.MathUtils.clamp(worldPoint.y + grabOffset.y, ROOM_BOUNDS.minY, ROOM_BOUNDS.maxY - 1.5);
    const targetZ = THREE.MathUtils.clamp(worldPoint.z + grabOffset.z, minZ, ROOM_BOUNDS.maxZ - 0.35);

    pos.x = THREE.MathUtils.lerp(pos.x, targetX, 0.58);
    pos.y = THREE.MathUtils.lerp(pos.y, targetY, 0.58);
    pos.z = THREE.MathUtils.lerp(pos.z, targetZ, 0.58);

    const dx = pos.x - prevGrabPos.x;
    const dy = pos.y - prevGrabPos.y;
    grabSwingX = THREE.MathUtils.clamp(grabSwingX + dx * 2.5, -0.75, 0.75);
    grabSwingZ = THREE.MathUtils.clamp(grabSwingZ + dy * 2.0, -0.55, 0.55);

    angVel.z = THREE.MathUtils.clamp(-dx * 16, -8, 8);
    angVel.x = THREE.MathUtils.clamp(dy * 10, -6, 6);

    if (Math.abs(dx) > 0.022) {
      const dir = Math.sign(dx);
      if (dir !== lastShakeDir) {
        shakeAccum += Math.abs(dx) * 8;
        lastShakeDir = dir;
        if (shakeAccum > 0.85 && shakeCoinCooldown <= 0) {
          shakeCoinCooldown = 0.35;
          shakeAccum = 0;
          onShakeCoins?.({ point: getPosition(), count: 3 + Math.floor(Math.random() * 3) });
          exciteAllLimbs(0.95, dir, 0);
        }
      }
    }
  }

  function releaseGrab(throwVelocityVec3) {
    if (!isGrabbed) return { speed: 0 };
    isGrabbed = false;
    if (throwVelocityVec3) {
      vel.copy(throwVelocityVec3);
      if (vel.length() > 18) {
        vel.setLength(18);
      }
      angVel.z = -vel.x * 0.45;
      angVel.x = vel.z * 0.45;
      angVel.y = (Math.random() - 0.5) * 6;
    }
    return { speed: vel.length() };
  }

  function setKO(ko) {
    isKO = Boolean(ko);
    if (isKO) {
      isGrabbed = false;
      wallStickTimer = 0;
      tauntTimer = 0;
      exciteAllLimbs(1.6, 1, 1);
      vel.y = Math.max(vel.y, 2.5);
    }
  }

  function setDizzy(durationSec = 2.0) {
    dizzyTimer = Math.max(dizzyTimer, durationSec);
  }

  function setRageAura(active) {
    rageAuraActive = Boolean(active);
    rageAuraRing.visible = rageAuraActive;
  }

  function reset() {
    pos.set(0, 0, 0);
    vel.set(0, 0, 0);
    rot.set(0, 0, 0);
    angVel.set(0, 0, 0);
    squashAmount = 0;
    squashVel = 0;
    flashTimer = 0;
    jitterOffset.set(0, 0, 0);
    isKO = false;
    koProgress = 0;
    dizzyTimer = 0;
    hairPopTimer = 0;
    hairPopVelY = 0;
    hairPopY = 0;
    hairPopSpin = 0;
    wallStickTimer = 0;
    getupTimer = 0;
    hitReactTimer = 0;
    tauntTimer = 0;
    threatTimer = 0;
    isGrabbed = false;
    setRopeHang(false);
    setChairTie(false);
    cheekSlapLTimer = 0;
    cheekSlapRTimer = 0;
    cheekSlapL.visible = false;
    cheekSlapR.visible = false;
    manualBlackEye = false;
    setHpRatio(1.0);
    for (const s of faceSplats) {
      headFxGroup.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
    }
    faceSplats.length = 0;
    resetJointSprings();
    bossRoot.position.set(0, 0, 0);
    bossRoot.scale.set(1, 1, 1);
    tiltPivot.rotation.set(0, 0, 0);
    dizzyGroup.visible = false;
    xEyesGroup.visible = false;
  }

  function raycast(raycaster) {
    if (!rig || !rig.root) return null;
    const hits = raycaster.intersectObject(rig.root, true);
    if (!hits || hits.length === 0) return null;

    const first = hits[0];
    let curr = first.object;
    let jointName = null;
    while (curr && curr !== rig.root) {
      if (JOINT_NAMES.includes(curr.name)) {
        jointName = curr.name;
        break;
      }
      curr = curr.parent;
    }

    const { part, zoneMultiplier } = mapJointToPart(jointName);
    return {
      hit: true,
      point: first.point.clone(),
      distance: first.distance,
      part,
      jointName: jointName || 'torso',
      zoneMultiplier,
      object: first.object,
    };
  }

  function getPosition() {
    return new THREE.Vector3(pos.x, pos.y + (isKO ? 0.25 : 0.82), pos.z);
  }

  function getHeadTopPosition() {
    if (rig && rig.joints && rig.joints.head) {
      const headWorld = new THREE.Vector3();
      rig.joints.head.getWorldPosition(headWorld);
      headWorld.y += isKO ? 0.35 : 0.55;
      return headWorld;
    }
    return new THREE.Vector3(pos.x, pos.y + (isKO ? 0.55 : 1.72), pos.z);
  }

  function getState() {
    return {
      isLoaded,
      isFallback,
      isKO,
      isGrabbed,
      isDizzy: dizzyTimer > 0,
      isHairPopped: hairPopTimer > 0,
      isRage: rageAuraActive,
      position: pos.clone(),
      velocity: vel.clone(),
      speed: vel.length(),
    };
  }

  function getRoot() {
    return bossRoot;
  }

  function triggerWallStick(normal, resumeVel, speed) {
    if (speed > 5.5 && wallStickTimer <= 0) {
      wallStickTimer = 0.16;
      wallStickNormal.copy(normal);
      wallBounceResumeVel.copy(resumeVel);
      vel.set(0, 0, 0);
      squashAmount = Math.max(squashAmount, 0.36);
      return true;
    }
    return false;
  }

  function update(dt) {
    const h = Math.min(dt, 0.05);
    idleTime += h;
    if (shakeCoinCooldown > 0) shakeCoinCooldown = Math.max(0, shakeCoinCooldown - h);
    if (hitReactTimer > 0) hitReactTimer = Math.max(0, hitReactTimer - h);
    if (getupTimer > 0) getupTimer = Math.max(0, getupTimer - h);
    if (threatTimer > 0) {
      threatTimer = Math.max(0, threatTimer - h);
      if (threatTimer <= 0) threatLevel = 0;
    }

    // 1. Rigid body physics (or Rope Piñata / Swivel Chair Tie)
    if (ropeHung) {
      const gRope = 9.8;
      ropeVelX += (-gRope * Math.sin(ropeAngleX) - 1.45 * ropeVelX) * h;
      ropeVelZ += (-gRope * Math.sin(ropeAngleZ) - 1.45 * ropeVelZ) * h;
      ropeAngleX = THREE.MathUtils.clamp(ropeAngleX + ropeVelX * h, -0.95, 0.95);
      ropeAngleZ = THREE.MathUtils.clamp(ropeAngleZ + ropeVelZ * h, -0.95, 0.95);

      pos.x = Math.sin(ropeAngleZ) * 1.45;
      pos.z = Math.sin(ropeAngleX) * 1.45;
      pos.y = 1.18 + (1 - Math.cos(ropeAngleZ) * Math.cos(ropeAngleX)) * 0.85;

      rot.z = -ropeAngleZ * 0.85;
      rot.x = ropeAngleX * 0.85;

      const anchorTop = new THREE.Vector3(0, 3.15, 0);
      const waistPos = new THREE.Vector3(pos.x, pos.y + 0.78, pos.z);
      const dist = anchorTop.distanceTo(waistPos);
      ceilingRope.position.copy(anchorTop).lerp(waistPos, 0.5);
      ceilingRope.scale.set(1, dist, 1);
      ceilingRope.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        anchorTop.clone().sub(waistPos).normalize()
      );
    } else if (chairTied) {
      pos.set(0, 0.22, 0.12);
      vel.set(0, 0, 0);
      tiedChairRotY += tiedChairSpinVel * h;
      tiedChairSpinVel *= Math.exp(-1.45 * h);
      rot.y = tiedChairRotY;
      rot.x = 0;
      rot.z = 0;
      tiedChairGroup.rotation.y = tiedChairRotY;
    } else if (!isGrabbed) {
      // Fixed-rate substeps: frame-rate independent, prevents tunneling at high speed
      const physSteps = Math.max(1, Math.ceil(h / (1 / 120)));
      const subH = h / physSteps;
      for (let physI = 0; physI < physSteps; physI++) {
      const h = subH;
      if (wallStickTimer > 0) {
        wallStickTimer -= h;
        if (wallStickTimer <= 0) {
          vel.copy(wallBounceResumeVel);
        }
      } else {
        vel.y += -14.5 * h;
        const airDrag = Math.exp(-1.15 * h);
        vel.x *= airDrag;
        vel.z *= airDrag;

        pos.addScaledVector(vel, h);

        // Floor collision
        if (pos.y <= ROOM_BOUNDS.minY) {
          const impactSpeed = Math.abs(vel.y);
          pos.y = ROOM_BOUNDS.minY;
          if (vel.y < 0) {
            if (impactSpeed > 2.2) {
              onBounce?.({
                point: new THREE.Vector3(pos.x, ROOM_BOUNDS.minY, pos.z),
                normal: new THREE.Vector3(0, 1, 0),
                speed: impactSpeed,
                surface: 'floor',
              });
              squashAmount = Math.max(squashAmount, Math.min(0.48, impactSpeed * 0.036));
              exciteAllLimbs(Math.min(1.4, impactSpeed * 0.12), 0, 0);
              if (impactSpeed > 4.5 && !isKO) {
                getupTimer = 0.55;
              }
            }
            vel.y = impactSpeed > 1.3 ? impactSpeed * Math.min(0.5, 0.3 + impactSpeed * 0.018) : 0;
            if (impactSpeed > 2.2) {
              // Tangential grip on impact converts sliding into tumbling
              const grip = Math.exp(-2.2 * Math.min(1, impactSpeed / 8));
              angVel.z += -vel.x * 0.07;
              angVel.x += vel.z * 0.07;
              vel.x *= 0.55 + 0.45 * grip;
              vel.z *= 0.55 + 0.45 * grip;
            }
          }
          const floorFric = Math.exp(-(vel.y > 0.5 ? 0.6 : 8.5) * h);
          vel.x *= floorFric;
          vel.z *= floorFric;
        }

        // Ceiling collision
        const maxRootY = ROOM_BOUNDS.maxY - 1.55;
        if (pos.y >= maxRootY) {
          const impactSpeed = Math.abs(vel.y);
          pos.y = maxRootY;
          if (vel.y > 0) {
            if (impactSpeed > 2.2) {
              onBounce?.({
                point: new THREE.Vector3(pos.x, ROOM_BOUNDS.maxY, pos.z),
                normal: new THREE.Vector3(0, -1, 0),
                speed: impactSpeed,
                surface: 'ceiling',
              });
            }
            vel.y = -impactSpeed * 0.55;
          }
        }

        // Wall X collisions
        const minX = ROOM_BOUNDS.minX + 0.35;
        const maxX = ROOM_BOUNDS.maxX - 0.35;
        if (pos.x <= minX) {
          const impactSpeed = Math.abs(vel.x);
          pos.x = minX;
          if (vel.x < 0) {
            const n = new THREE.Vector3(1, 0, 0);
            if (impactSpeed > 2.2) {
              onBounce?.({
                point: new THREE.Vector3(ROOM_BOUNDS.minX, pos.y + 0.8, pos.z),
                normal: n,
                speed: impactSpeed,
                surface: 'wall',
              });
              exciteAllLimbs(Math.min(1.5, impactSpeed * 0.14), 1, 0);
            }
            const nextVel = new THREE.Vector3(impactSpeed * 0.62, vel.y * 0.85, vel.z * 0.88);
            angVel.y += vel.z * 0.12; angVel.x += vel.y * 0.04;
            if (!triggerWallStick(n, nextVel, impactSpeed)) {
              vel.x = nextVel.x;
            }
          }
        } else if (pos.x >= maxX) {
          const impactSpeed = Math.abs(vel.x);
          pos.x = maxX;
          if (vel.x > 0) {
            const n = new THREE.Vector3(-1, 0, 0);
            if (impactSpeed > 2.2) {
              onBounce?.({
                point: new THREE.Vector3(ROOM_BOUNDS.maxX, pos.y + 0.8, pos.z),
                normal: n,
                speed: impactSpeed,
                surface: 'wall',
              });
              exciteAllLimbs(Math.min(1.5, impactSpeed * 0.14), -1, 0);
            }
            const nextVel = new THREE.Vector3(-impactSpeed * 0.62, vel.y * 0.85, vel.z * 0.88);
            angVel.y += -vel.z * 0.12; angVel.x += vel.y * 0.04;
            if (!triggerWallStick(n, nextVel, impactSpeed)) {
              vel.x = nextVel.x;
            }
          }
        }

        // Desk & Corner Prop Z collisions (-0.56 in front of desk, -0.95 on sides near bookshelf/plant)
        const minZ = Math.abs(pos.x) < 1.15 ? -0.56 : -0.95;
        const maxZ = ROOM_BOUNDS.maxZ - 0.35;
        if (pos.z <= minZ) {
          const impactSpeed = Math.abs(vel.z);
          pos.z = minZ;
          if (vel.z < 0) {
            const n = new THREE.Vector3(0, 0, 1);
            if (impactSpeed > 2.2) {
              onBounce?.({
                point: new THREE.Vector3(pos.x, pos.y + 0.8, minZ - 0.32),
                normal: n,
                speed: impactSpeed,
                surface: 'wall',
                propHit: true,
              });
              exciteAllLimbs(Math.min(1.5, impactSpeed * 0.14), 0, 1);
            }
            const nextVel = new THREE.Vector3(vel.x * 0.88, vel.y * 0.85, impactSpeed * 0.62);
            angVel.y += -vel.x * 0.12; angVel.x += vel.y * 0.04;
            if (!triggerWallStick(n, nextVel, impactSpeed)) {
              vel.z = nextVel.z;
            }
          }
        } else if (pos.z >= maxZ) {
          const impactSpeed = Math.abs(vel.z);
          pos.z = maxZ;
          if (vel.z > 0) {
            const n = new THREE.Vector3(0, 0, -1);
            if (impactSpeed > 2.2) {
              onBounce?.({
                point: new THREE.Vector3(pos.x, pos.y + 0.8, ROOM_BOUNDS.maxZ),
                normal: n,
                speed: impactSpeed,
                surface: 'wall',
              });
              exciteAllLimbs(Math.min(1.5, impactSpeed * 0.14), 0, -1);
            }
            const nextVel = new THREE.Vector3(vel.x * 0.88, vel.y * 0.85, -impactSpeed * 0.62);
            angVel.y += vel.x * 0.12; angVel.x += vel.y * 0.04;
            if (!triggerWallStick(n, nextVel, impactSpeed)) {
              vel.z = nextVel.z;
            }
          }
        }
      }
      }
    }

    // 2. Angular rotation & upright recovery
    rot.addScaledVector(angVel, h);
    angVel.multiplyScalar(Math.exp(-5.2 * h));
    grabSwingX *= Math.exp(-7 * h);
    grabSwingZ *= Math.exp(-7 * h);

    if (!isKO && !isGrabbed && !ropeHung && !chairTied && wallStickTimer <= 0) {
      const uprightStrength = pos.y < 0.08 ? 11.5 : 3.2;
      rot.x = THREE.MathUtils.lerp(rot.x, 0, 1 - Math.exp(-uprightStrength * h));
      rot.z = THREE.MathUtils.lerp(rot.z, 0, 1 - Math.exp(-uprightStrength * h));
      rot.y = THREE.MathUtils.lerp(rot.y, 0, 1 - Math.exp(-3.0 * h));
    }

    koProgress = THREE.MathUtils.lerp(koProgress, isKO ? 1 : 0, 1 - Math.exp(-8 * h));
    const koTiltX = -koProgress * (Math.PI * 0.46);
    const koDropY = koProgress * 0.22;

    // 3. Squash & stretch spring recovery (supports dramatic pancake squash)
    const squashForce = -110 * squashAmount - 14 * squashVel;
    squashVel += squashForce * h;
    squashAmount += squashVel * h;
    if (Math.abs(squashAmount) < 0.002 && Math.abs(squashVel) < 0.02) {
      squashAmount = 0;
      squashVel = 0;
    }
    const sy = THREE.MathUtils.clamp(1 - squashAmount, 0.32, 1.38);
    const sxz = THREE.MathUtils.clamp(1 + squashAmount * 0.68, 0.75, 1.48);
    squashPivot.scale.set(sxz, sy, sxz);

    // Apply root transform + electric jitter decay
    bossRoot.position.set(
      pos.x + jitterOffset.x,
      pos.y + koDropY + jitterOffset.y,
      pos.z + jitterOffset.z
    );
    jitterOffset.multiplyScalar(Math.exp(-24 * h));

    tiltPivot.rotation.set(
      rot.x + koTiltX + (isGrabbed ? grabSwingZ : 0),
      rot.y,
      rot.z + (isGrabbed ? -grabSwingX : 0)
    );

    // Grounded contact shadow scaling/fading with height
    const heightAlpha = THREE.MathUtils.clamp(1 - pos.y / 2.6, 0.12, 1);
    contactShadow.position.set(pos.x, 0.008, pos.z);
    contactShadow.scale.setScalar(0.85 + (1 - heightAlpha) * 0.45);
    contactShadowMat.opacity = 0.34 * heightAlpha;

    // 4. Hair pop gag
    if (hairPopTimer > 0) {
      hairPopTimer -= h;
      if (hairPopTimer > 0.22) {
        hairPopVelY += -11.5 * h;
        hairPopY = Math.max(0, hairPopY + hairPopVelY * h);
        if (hairPopY <= 0.01 && hairPopVelY < 0) {
          hairPopVelY = Math.abs(hairPopVelY) * 0.35;
        }
        hairPopSpin *= Math.exp(-2.2 * h);
      } else {
        hairPopY = THREE.MathUtils.lerp(hairPopY, 0, 1 - Math.exp(-18 * h));
        hairPopSpin = THREE.MathUtils.lerp(hairPopSpin, 0, 1 - Math.exp(-18 * h));
      }
    } else {
      hairPopY = 0;
      hairPopSpin = 0;
    }

    // 5. Taunt cycle when calm & standing
    const isCalm = !isKO && !isGrabbed && pos.y < 0.08 && vel.length() < 0.6 && dizzyTimer <= 0 && threatLevel === 0;
    if (isCalm) {
      tauntCooldown -= h;
      if (tauntCooldown <= 0) {
        tauntTimer = 1.45;
        tauntCooldown = 4.5 + Math.random() * 1.5;
        tauntVariant = (tauntVariant + 1) % 3;
      }
    }
    if (tauntTimer > 0) {
      tauntTimer = Math.max(0, tauntTimer - h);
    }

    // 6. Update per-joint spring dampers & expressive pose targets
    const isAirborne = !isKO && !isGrabbed && pos.y > 0.12;
    if (rig) {
      const breath = Math.sin(idleTime * 2.5);
      const sway = Math.sin(idleTime * 1.3);
      const dizzyWobble = dizzyTimer > 0 ? Math.sin(idleTime * 9.5) * 0.22 : 0;

      // Look tracking
      let lookYaw = Math.sin(idleTime * 0.9) * 0.12;
      let lookPitch = Math.sin(idleTime * 2.5 - 0.5) * 0.04;
      const trackPt = threatLevel > 0 ? threatTarget : (hasLookTarget ? lookTarget : null);
      if (trackPt && !isKO) {
        const dx = trackPt.x - pos.x;
        const dy = trackPt.y - (pos.y + 1.25);
        const dz = Math.max(0.6, trackPt.z - pos.z);
        lookYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz) * 0.65, -0.55, 0.55);
        lookPitch = THREE.MathUtils.clamp(-Math.atan2(dy, dz) * 0.45, -0.35, 0.35);
      }

      for (const name of JOINT_NAMES) {
        const node = rig.joints[name];
        const rest = rig.rest[name];
        const sp = jointSprings[name];
        if (!node || !rest || !sp) continue;

        const stiffness = name === 'head' ? 95 : name === 'hair' ? 80 : 72;
        const damping = name === 'head' ? 8.5 : 9.5;

        sp.vx += (-stiffness * sp.rx - damping * sp.vx) * h;
        sp.vy += (-stiffness * sp.ry - damping * sp.vy) * h;
        sp.vz += (-stiffness * sp.rz - damping * sp.vz) * h;

        sp.rx += sp.vx * h;
        sp.ry += sp.vy * h;
        sp.rz += sp.vz * h;

        let baseRx = 0;
        let baseRy = 0;
        let baseRz = 0;
        let basePy = 0;

        if (isKO) {
          if (name === 'upper_arm_L') { baseRz = 0.65; baseRx = -0.35; }
          if (name === 'upper_arm_R') { baseRz = -0.65; baseRx = -0.35; }
          if (name === 'thigh_L') { baseRz = 0.28; baseRx = 0.15; }
          if (name === 'thigh_R') { baseRz = -0.28; baseRx = 0.15; }
          if (name === 'head') { baseRy = 0.35; baseRz = 0.22; }
        } else if (chairTied) {
          // Seated & tied tight to swivel chair
          if (name === 'thigh_L' || name === 'thigh_R') { baseRx = -1.35; }
          if (name === 'shin_L' || name === 'shin_R') { baseRx = 1.35; }
          if (name === 'upper_arm_L') { baseRz = -0.25; baseRx = -0.25; }
          if (name === 'upper_arm_R') { baseRz = 0.25; baseRx = -0.25; }
          if (name === 'forearm_L' || name === 'forearm_R') { baseRx = -0.85; }
          if (name === 'head') { baseRy = dizzyWobble; baseRz = dizzyWobble * 0.8; }
        } else if (ropeHung) {
          // Piñata suspended flailing arms & kicking legs
          const kick = Math.sin(idleTime * 15);
          if (name === 'upper_arm_L') { baseRz = 0.65 + kick * 0.25; baseRx = -0.35; }
          if (name === 'upper_arm_R') { baseRz = -0.65 - kick * 0.25; baseRx = -0.35; }
          if (name === 'thigh_L') { baseRx = kick * 0.55; }
          if (name === 'thigh_R') { baseRx = -kick * 0.55; }
          if (name === 'shin_L') { baseRx = 0.45 + kick * 0.35; }
          if (name === 'shin_R') { baseRx = 0.45 - kick * 0.35; }
          if (name === 'head') { baseRx = -0.15; baseRz = -ropeAngleZ * 0.4; }
        } else if (isGrabbed) {
          // Pendulum dangle & frantic kicking
          const kick = Math.sin(idleTime * 16);
          if (name === 'upper_arm_L') { baseRz = 0.75 + kick * 0.2; baseRx = -0.3; }
          if (name === 'upper_arm_R') { baseRz = -0.75 - kick * 0.2; baseRx = -0.3; }
          if (name === 'thigh_L') { baseRx = kick * 0.55; }
          if (name === 'thigh_R') { baseRx = -kick * 0.55; }
          if (name === 'shin_L') { baseRx = 0.45 + kick * 0.35; }
          if (name === 'shin_R') { baseRx = 0.45 - kick * 0.35; }
          if (name === 'head') { baseRx = -0.2; baseRz = -grabSwingX * 0.5; }
        } else if (isAirborne) {
          // Airborne ragdoll bicycling
          const bike = Math.sin(idleTime * 15);
          if (name === 'upper_arm_L') { baseRz = 0.6 + bike * 0.35; baseRx = -0.4; }
          if (name === 'upper_arm_R') { baseRz = -0.6 - bike * 0.35; baseRx = -0.4; }
          if (name === 'thigh_L') { baseRx = bike * 0.5; }
          if (name === 'thigh_R') { baseRx = -bike * 0.5; }
          if (name === 'shin_L') { baseRx = 0.4 + Math.max(0, -bike) * 0.5; }
          if (name === 'shin_R') { baseRx = 0.4 + Math.max(0, bike) * 0.5; }
        } else if (getupTimer > 0) {
          // Comical floor get-up recovery
          const g = getupTimer / 0.55;
          if (name === 'torso') { baseRx = 0.45 * g; basePy = -0.08 * g; }
          if (name === 'head') { baseRx = -0.3 * g; }
          if (name === 'upper_arm_L') { baseRz = -0.52; baseRx = -0.65 * g; }
          if (name === 'upper_arm_R') { baseRz = 0.52; baseRx = -0.65 * g; }
          if (name === 'thigh_L' || name === 'thigh_R') { baseRx = -0.4 * g; }
          if (name === 'shin_L' || name === 'shin_R') { baseRx = 0.6 * g; }
        } else {
          // Natural relaxed standing pose (arms DOWN by sides, bent elbows!)
          const kneeBounce = Math.abs(breath) * 0.04;
          if (name === 'torso') {
            baseRx = breath * 0.03;
            baseRz = sway * 0.028;
            basePy = breath * 0.008;
          } else if (name === 'head') {
            baseRx = lookPitch;
            baseRy = lookYaw + dizzyWobble;
            baseRz = -sway * 0.03 + dizzyWobble * 0.7;
          } else if (name === 'hair') {
            baseRx = Math.sin(idleTime * 2.5 - 1.0) * 0.04;
            basePy = hairPopY;
            baseRy = hairPopSpin * 0.25;
          } else if (name === 'upper_arm_L') {
            baseRz = -0.52 + breath * 0.03;
            baseRx = 0.06;
          } else if (name === 'upper_arm_R') {
            baseRz = 0.52 - breath * 0.03;
            baseRx = 0.06;
          } else if (name === 'forearm_L' || name === 'forearm_R') {
            baseRx = -0.38;
          } else if (name === 'thigh_L' || name === 'thigh_R') {
            baseRx = -kneeBounce;
          } else if (name === 'shin_L' || name === 'shin_R') {
            baseRx = kneeBounce * 1.6;
          }

          // Weapon-specific stance & anticipation overlay
          const wId = equippedWeaponId || 'hand';
          if (wId === 'glove') {
            // Boxing guard bob & weave
            const bob = Math.sin(idleTime * 6.5);
            if (name === 'torso') { baseRz += bob * 0.08; baseRx += 0.08; }
            if (name === 'upper_arm_L') { baseRz = -0.15; baseRx = -0.95; }
            if (name === 'upper_arm_R') { baseRz = 0.15; baseRx = -0.95; }
            if (name === 'forearm_L' || name === 'forearm_R') { baseRx = -1.1; }
          } else if (wId === 'splat') {
            // Squint & forearm across face
            if (name === 'head') { baseRy += 0.25; baseRx += 0.1; }
            if (name === 'upper_arm_R') { baseRz = -0.15; baseRx = -1.1; }
            if (name === 'forearm_R') { baseRx = -1.2; baseRz = -0.55; }
          } else if (wId === 'office') {
            // Duck & peek nervously
            if (name === 'torso') { basePy -= 0.04; baseRx += 0.15; }
            if (name === 'head') { baseRy += Math.sin(idleTime * 5) * 0.35; }
          } else if (wId === 'bat') {
            // Palms out pleading ("wait wait!") leaning away
            const lean = lookYaw >= 0 ? -0.16 : 0.16;
            if (name === 'torso') { baseRz += lean; baseRx -= 0.08; }
            if (name === 'upper_arm_L') { baseRz = 0.25; baseRx = -0.85; }
            if (name === 'upper_arm_R') { baseRz = -0.25; baseRx = -0.85; }
            if (name === 'forearm_L' || name === 'forearm_R') { baseRx = -0.25; }
          } else if (wId === 'mallet') {
            // Shrink knees, hands overhead bracing
            if (name === 'thigh_L' || name === 'thigh_R') { baseRx = -0.28; }
            if (name === 'shin_L' || name === 'shin_R') { baseRx = 0.55; }
            if (name === 'upper_arm_L') { baseRz = 0.65; baseRx = -1.15; }
            if (name === 'upper_arm_R') { baseRz = -0.65; baseRx = -1.15; }
            if (name === 'forearm_L' || name === 'forearm_R') { baseRx = -0.95; }
          } else if (wId === 'anvil') {
            // Look straight UP nervously, shivering shoulders
            const shiver = Math.sin(idleTime * 26) * 0.04;
            if (name === 'head') { baseRx = -0.58; baseRy = shiver; }
            if (name === 'torso') { baseRz += shiver; }
            if (name === 'upper_arm_L') { baseRz = 0.45; baseRx = -1.2; }
            if (name === 'upper_arm_R') { baseRz = -0.45; baseRx = -1.2; }
          } else if (wId === 'bomb') {
            // Panic hands clamped over ears, hunched tight
            const shiver = Math.sin(idleTime * 24) * 0.05;
            if (name === 'torso') { baseRx += 0.22; baseRz += shiver; }
            if (name === 'head') { baseRx += 0.18; }
            if (name === 'upper_arm_L') { baseRz = 0.55; baseRx = -0.8; }
            if (name === 'upper_arm_R') { baseRz = -0.55; baseRx = -0.8; }
            if (name === 'forearm_L' || name === 'forearm_R') { baseRx = -1.35; }
          } else if (wId === 'taser') {
            // Full trembling cower, arms pulled tight to chest
            const shiver = Math.sin(idleTime * 34) * 0.06;
            if (name === 'torso') { baseRx += 0.25; baseRz += shiver; }
            if (name === 'thigh_L' || name === 'thigh_R') { baseRx = -0.25 + shiver; }
            if (name === 'upper_arm_L') { baseRz = -0.2; baseRx = -0.75; }
            if (name === 'upper_arm_R') { baseRz = 0.2; baseRx = -0.75; }
            if (name === 'forearm_L' || name === 'forearm_R') { baseRx = -1.25; }
          } else if (wId === 'rocket') {
            // Frantic waving arms overhead
            const wave = Math.sin(idleTime * 16) * 0.4;
            if (name === 'upper_arm_L') { baseRz = 0.95 + wave; baseRx = -0.4; }
            if (name === 'upper_arm_R') { baseRz = -0.95 - wave; baseRx = -0.4; }
            if (name === 'head') { baseRy += Math.sin(idleTime * 10) * 0.25; }
          } else if (tauntTimer > 0) {
            // Cocky taunt overlay for 'hand'
            const tp = Math.sin((tauntTimer / 1.45) * Math.PI);
            if (tauntVariant === 0) {
              if (name === 'upper_arm_L') { baseRz = -0.22 * tp + -0.52 * (1 - tp); }
              if (name === 'upper_arm_R') { baseRz = 0.22 * tp + 0.52 * (1 - tp); }
              if (name === 'forearm_L') { baseRz = -0.55 * tp; }
              if (name === 'forearm_R') { baseRz = 0.55 * tp; }
              if (name === 'head') { baseRz += Math.sin(idleTime * 9) * 0.12 * tp; }
            } else if (tauntVariant === 1) {
              if (name === 'upper_arm_R') { baseRz = -0.65 * tp; baseRx = -0.8 * tp; }
              if (name === 'forearm_R') { baseRx = -0.95 * tp; baseRz = Math.sin(idleTime * 14) * 0.25 * tp; }
              if (name === 'head') { baseRy += Math.sin(idleTime * 7) * 0.16 * tp; }
            } else {
              if (name === 'head') { baseRx += Math.sin(idleTime * 8) * 0.14 * tp; }
              if (name === 'torso') { basePy += Math.abs(Math.sin(idleTime * 8)) * 0.015 * tp; }
            }
          }
        }

        const euler = new THREE.Euler(baseRx + sp.rx, baseRy + sp.ry, baseRz + sp.rz, 'XYZ');
        const qOffset = new THREE.Quaternion().setFromEuler(euler);
        node.quaternion.copy(rest.quaternion).multiply(qOffset);
        node.position.set(rest.position.x, rest.position.y + basePy, rest.position.z);
      }
    }

    // 7. Dizzy stars + X-Eyes + Head Bump throbbing + Face Splats fade
    if (dizzyTimer > 0) {
      dizzyTimer = Math.max(0, dizzyTimer - h);
      dizzyGroup.visible = dizzyTimer > 0;
      if (dizzyGroup.visible) {
        const headTop = getHeadTopPosition();
        dizzyGroup.position.set(headTop.x, headTop.y + 0.05, headTop.z);
        for (let i = 0; i < dizzyStars.length; i++) {
          const angle = idleTime * 5.2 + (i * Math.PI * 2) / 3;
          dizzyStars[i].position.set(Math.cos(angle) * 0.34, Math.sin(angle * 2) * 0.035, Math.sin(angle) * 0.34);
          dizzyStars[i].rotation.y = angle * 1.5;
          dizzyStars[i].rotation.z = idleTime * 3.5;
        }
      }
    } else {
      dizzyGroup.visible = false;
    }

    xEyesGroup.visible = isKO || dizzyTimer > 0.6;

    if (headBump.visible) {
      const bumpPulse = 1 + Math.sin(idleTime * 8) * 0.16 + (0.45 - hpRatio) * 0.8;
      headBump.scale.setScalar(bumpPulse);
    }

    if (cheekSlapLTimer > 0) {
      cheekSlapLTimer = Math.max(0, cheekSlapLTimer - h);
      cheekSlapL.visible = cheekSlapLTimer > 0;
      cheekSlapLMat.opacity = Math.min(0.65, cheekSlapLTimer / 6.0 * 0.65);
    }
    if (cheekSlapRTimer > 0) {
      cheekSlapRTimer = Math.max(0, cheekSlapRTimer - h);
      cheekSlapR.visible = cheekSlapRTimer > 0;
      cheekSlapRMat.opacity = Math.min(0.65, cheekSlapRTimer / 6.0 * 0.65);
    }
    for (let i = 0; i < sweatDrops.length; i++) {
      if (sweatDrops[i].visible) {
        const dropPhase = (idleTime * 1.8 + i * 0.5) % 1;
        sweatDrops[i].position.y = 0.18 - dropPhase * 0.22;
        sweatMat.opacity = 0.88 * (1 - dropPhase);
      }
    }

    for (let i = faceSplats.length - 1; i >= 0; i--) {
      const s = faceSplats[i];
      s.age += h;
      if (s.age >= s.maxAge) {
        headFxGroup.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        faceSplats.splice(i, 1);
      } else if (s.age > s.maxAge - 1.5) {
        s.mesh.material.opacity = 0.92 * ((s.maxAge - s.age) / 1.5);
      }
    }

    // 8. Hit flash & Rage aura
    if (flashTimer > 0) {
      flashTimer = Math.max(0, flashTimer - h);
    }
    const flashMix = flashTimer > 0 ? flashTimer / 0.12 : 0;

    if (rageAuraActive) {
      const pulse = 0.5 + 0.5 * Math.sin(idleTime * 10);
      auraMat.opacity = 0.35 + pulse * 0.35;
      rageAuraRing.scale.setScalar(1 + pulse * 0.18);
      rageAuraRing.rotation.z += h * 2.5;
    }

    for (const mat of materials) {
      const base = mat.userData.baseEmissive;
      const baseInt = mat.userData.baseEmissiveIntensity ?? 1;
      if (flashMix > 0) {
        mat.emissive.copy(base).lerp(flashColor, flashMix);
        mat.emissiveIntensity = baseInt + flashMix * 1.1;
      } else if (rageAuraActive) {
        mat.emissive.copy(base).lerp(new THREE.Color(0xff4500), 0.22);
        mat.emissiveIntensity = baseInt + 0.25;
      } else {
        mat.emissive.copy(base);
        mat.emissiveIntensity = baseInt;
      }
    }
  }

  return {
    load,
    update,
    raycast,
    applyImpulse,
    applyElectricJitter,
    addFaceSplat,
    setHpRatio,
    addInjury,
    setSkin,
    setRopeHang,
    toggleRopeHang,
    setChairTie,
    toggleChairTie,
    shaveHairStep,
    regrowHair,
    getPrankState,
    setEquippedWeapon,
    setAimedThreat,
    setLookTarget,
    startGrab,
    moveGrab,
    releaseGrab,
    setKO,
    setDizzy,
    setRageAura,
    reset,
    getPosition,
    getHeadTopPosition,
    getState,
    getRoot,
  };
}


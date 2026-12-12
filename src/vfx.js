import * as THREE from 'three';

export function createVFX(scene) {
  const root = new THREE.Group();
  root.name = 'vfx-root';
  scene.add(root);

  // Shared lightweight geometries
  const sphereGeo = new THREE.SphereGeometry(1, 8, 8);
  const octaGeo = new THREE.OctahedronGeometry(1, 0);
  const ringGeo = new THREE.RingGeometry(0.62, 1.0, 22);
  const arcGeo = new THREE.TorusGeometry(0.42, 0.036, 6, 18, Math.PI * 0.72);
  const paperGeo = new THREE.PlaneGeometry(0.16, 0.22);
  const confettiGeo = new THREE.PlaneGeometry(0.075, 0.13);
  const coinGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.028, 12);
  coinGeo.rotateX(Math.PI / 2);

  // --- Particle Pool (sparks, dust, fire, smoke, splats) ---
  const MAX_PARTICLES = 128;
  const particles = [];
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1,
    });
    const useOcta = i % 2 === 0;
    const mesh = new THREE.Mesh(useOcta ? octaGeo : sphereGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    particles.push({
      mesh,
      mat,
      active: false,
      life: 0,
      maxLife: 0.4,
      vel: new THREE.Vector3(),
      gravity: 0,
      drag: 0.94,
      spin: new THREE.Vector3(),
      startScale: 0.1,
      endScale: 0.01,
    });
  }

  let particleCursor = 0;
  function allocParticle() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const idx = (particleCursor + i) % MAX_PARTICLES;
      if (!particles[idx].active) {
        particleCursor = (idx + 1) % MAX_PARTICLES;
        return particles[idx];
      }
    }
    const p = particles[particleCursor];
    particleCursor = (particleCursor + 1) % MAX_PARTICLES;
    return p;
  }

  // --- Ring Pool (shockwaves) ---
  const MAX_RINGS = 16;
  const rings = [];
  for (let i = 0; i < MAX_RINGS; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    rings.push({
      mesh,
      mat,
      active: false,
      life: 0,
      maxLife: 0.3,
      startScale: 0.15,
      endScale: 1.2,
    });
  }

  let ringCursor = 0;
  function allocRing() {
    for (let i = 0; i < MAX_RINGS; i++) {
      const idx = (ringCursor + i) % MAX_RINGS;
      if (!rings[idx].active) {
        ringCursor = (idx + 1) % MAX_RINGS;
        return rings[idx];
      }
    }
    const r = rings[ringCursor];
    ringCursor = (ringCursor + 1) % MAX_RINGS;
    return r;
  }

  // --- Target Warning Ring Pool (for falling anvil) ---
  const MAX_TARGET_RINGS = 6;
  const targetRings = [];
  for (let i = 0; i < MAX_TARGET_RINGS; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    root.add(mesh);
    targetRings.push({
      mesh,
      mat,
      active: false,
      life: 0,
      maxLife: 0.35,
    });
  }

  let targetRingCursor = 0;
  function spawnTargetRing(point, duration = 0.35) {
    if (!point) return;
    const tr = targetRings[targetRingCursor];
    targetRingCursor = (targetRingCursor + 1) % MAX_TARGET_RINGS;
    tr.active = true;
    tr.life = 0;
    tr.maxLife = Math.max(0.15, duration);
    tr.mesh.position.set(point.x, 0.025, point.z);
    tr.mesh.scale.setScalar(0.75);
    tr.mat.opacity = 0.85;
    tr.mesh.visible = true;
  }

  // --- Slap Arc Pool ---
  const MAX_ARCS = 10;
  const arcs = [];
  for (let i = 0; i < MAX_ARCS; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(arcGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    arcs.push({
      mesh,
      mat,
      active: false,
      life: 0,
      maxLife: 0.18,
      spinZ: 0,
    });
  }

  let arcCursor = 0;
  function allocArc() {
    for (let i = 0; i < MAX_TARGET_RINGS; i++) {
      const tr = targetRings[i];
      if (!tr.active) continue;
      tr.life += step;
      const t = tr.life / tr.maxLife;
      if (t >= 1) {
        tr.active = false;
        tr.mesh.visible = false;
        continue;
      }
      const pulse = 0.6 + 0.25 * Math.sin(tr.life * 28);
      tr.mesh.scale.setScalar(pulse * (1 - t * 0.35));
      tr.mat.opacity = (1 - t * 0.6) * 0.85;
    }

    for (let i = 0; i < MAX_ARCS; i++) {
      const idx = (arcCursor + i) % MAX_ARCS;
      if (!arcs[idx].active) {
        arcCursor = (idx + 1) % MAX_ARCS;
        return arcs[idx];
      }
    }
    const a = arcs[arcCursor];
    arcCursor = (arcCursor + 1) % MAX_ARCS;
    return a;
  }

  // --- Fluttering Papers & Confetti Pool ---
  const MAX_FLUTTERS = 48;
  const flutters = [];
  for (let i = 0; i < MAX_FLUTTERS; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const mesh = new THREE.Mesh(paperGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    flutters.push({
      mesh,
      mat,
      active: false,
      life: 0,
      maxLife: 1.6,
      vel: new THREE.Vector3(),
      gravity: -2.4,
      phase: 0,
      flutterSpeed: 7,
    });
  }

  let flutterCursor = 0;
  function allocFlutter() {
    for (let i = 0; i < MAX_FLUTTERS; i++) {
      const idx = (flutterCursor + i) % MAX_FLUTTERS;
      if (!flutters[idx].active) {
        flutterCursor = (idx + 1) % MAX_FLUTTERS;
        return flutters[idx];
      }
    }
    const f = flutters[flutterCursor];
    flutterCursor = (flutterCursor + 1) % MAX_FLUTTERS;
    return f;
  }

  // --- Coin Pool ---
  const MAX_COINS = 32;
  const coins = [];
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    metalness: 0.78,
    roughness: 0.22,
    emissive: 0x5c3800,
    emissiveIntensity: 0.55,
  });
  for (let i = 0; i < MAX_COINS; i++) {
    const mesh = new THREE.Mesh(coinGeo, coinMat);
    mesh.visible = false;
    root.add(mesh);
    coins.push({
      mesh,
      active: false,
      life: 0,
      maxLife: 0.85,
      vel: new THREE.Vector3(),
      spinY: 0,
      spinX: 0,
    });
  }

  let coinCursor = 0;
  function allocCoin() {
    for (let i = 0; i < MAX_COINS; i++) {
      const idx = (coinCursor + i) % MAX_COINS;
      if (!coins[idx].active) {
        coinCursor = (idx + 1) % MAX_COINS;
        return coins[idx];
      }
    }
    const c = coins[coinCursor];
    coinCursor = (coinCursor + 1) % MAX_COINS;
    return c;
  }

  // --- Dynamic Zap Beam (4 crackling lightning strands) ---
  const ZAP_SEGMENTS = 12;
  const ZAP_STRANDS = 4;
  const zapGroup = new THREE.Group();
  zapGroup.visible = false;
  root.add(zapGroup);

  const zapColors = [0xffffff, 0x38bdf8, 0xa855f7, 0x7dd3fc];
  const zapStrands = [];
  for (let s = 0; s < ZAP_STRANDS; s++) {
    const positions = new Float32Array((ZAP_SEGMENTS + 1) * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: zapColors[s],
      transparent: true,
      opacity: s === 0 ? 1.0 : 0.85,
    });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    zapGroup.add(line);
    zapStrands.push({ line, geo, positions });
  }

  const zapTipMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.92,
  });
  const zapTip = new THREE.Mesh(sphereGeo, zapTipMat);
  zapTip.scale.setScalar(0.16);
  zapGroup.add(zapTip);

  let zapActive = false;
  const zapStart = new THREE.Vector3();
  const zapEnd = new THREE.Vector3();
  const _tmpDir = new THREE.Vector3();
  const _tmpPerp1 = new THREE.Vector3();
  const _tmpPerp2 = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);

  function rebuildZapStrands() {
    _tmpDir.subVectors(zapEnd, zapStart);
    const len = _tmpDir.length();
    if (len < 0.001) return;
    _tmpDir.divideScalar(len);

    _tmpPerp1.crossVectors(_tmpDir, _up);
    if (_tmpPerp1.lengthSq() < 0.001) {
      _tmpPerp1.set(1, 0, 0);
    } else {
      _tmpPerp1.normalize();
    }
    _tmpPerp2.crossVectors(_tmpDir, _tmpPerp1).normalize();

    for (let s = 0; s < ZAP_STRANDS; s++) {
      const pos = zapStrands[s].positions;
      const jitterAmp = s === 0 ? 0.08 : 0.19;
      for (let i = 0; i <= ZAP_SEGMENTS; i++) {
        const t = i / ZAP_SEGMENTS;
        const bx = zapStart.x + (zapEnd.x - zapStart.x) * t;
        const by = zapStart.y + (zapEnd.y - zapStart.y) * t;
        const bz = zapStart.z + (zapEnd.z - zapStart.z) * t;

        const env = i === 0 || i === ZAP_SEGMENTS ? 0 : Math.sin(t * Math.PI);
        const j1 = (Math.random() * 2 - 1) * jitterAmp * env;
        const j2 = (Math.random() * 2 - 1) * jitterAmp * env;

        const idx = i * 3;
        pos[idx] = bx + _tmpPerp1.x * j1 + _tmpPerp2.x * j2;
        pos[idx + 1] = by + _tmpPerp1.y * j1 + _tmpPerp2.y * j2;
        pos[idx + 2] = bz + _tmpPerp1.z * j1 + _tmpPerp2.z * j2;
      }
      zapStrands[s].geo.attributes.position.needsUpdate = true;
    }

    zapTip.position.copy(zapEnd);
    zapTip.scale.setScalar(0.11 + Math.random() * 0.1);
  }

  function spawnRing(point, { color = 0xffd166, startScale = 0.14, endScale = 1.0, maxLife = 0.28, normal = null } = {}) {
    const r = allocRing();
    r.active = true;
    r.life = 0;
    r.maxLife = maxLife;
    r.startScale = startScale;
    r.endScale = endScale;
    r.mat.color.setHex(color);
    r.mat.opacity = 0.92;
    r.mesh.position.set(point.x, point.y, point.z);
    r.mesh.scale.setScalar(startScale);
    if (normal) {
      const q = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(normal.x, normal.y, normal.z).normalize()
      );
      r.mesh.quaternion.copy(q);
    } else {
      r.mesh.rotation.set(0, 0, Math.random() * Math.PI);
    }
    r.mesh.visible = true;
  }

  function spawnImpact(point, { count = 12, color = 0xffd166, isCrit = false, powerTier = 1 } = {}) {
    if (!point) return;
    const tier = Math.min(5, Math.max(1, powerTier));
    const tierScale = 1 + (tier - 1) * 0.14;
    const total = Math.min(32, Math.round(count * (1 + (tier - 1) * 0.18)));
    for (let i = 0; i < total; i++) {
      const p = allocParticle();
      p.active = true;
      p.life = 0;
      p.maxLife = 0.24 + Math.random() * 0.18;
      p.gravity = -9.5;
      p.drag = 0.92;
      p.startScale = (isCrit ? 0.075 + Math.random() * 0.05 : 0.05 + Math.random() * 0.04) * tierScale;
      p.endScale = 0.004;
      const useGold = tier >= 3 && i % 4 === 0;
      p.mat.color.setHex(i % 3 === 0 && isCrit ? 0xffffff : useGold ? 0xfbbf24 : color);
      p.mat.opacity = 1;
      p.mesh.position.set(point.x, point.y, point.z);
      p.mesh.scale.setScalar(p.startScale);
      p.mesh.visible = true;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = ((isCrit ? 4.2 : 2.8) + Math.random() * (isCrit ? 4.8 : 3.2)) * (1 + (tier - 1) * 0.08);
      p.vel.set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed * 0.8 + 1.2,
        Math.sin(phi) * Math.sin(theta) * speed
      );
      p.spin.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14
      );
    }

    spawnRing(point, {
      color: tier >= 4 ? 0xfbbf24 : isCrit ? 0xffffff : color,
      startScale: 0.12,
      endScale: (isCrit ? 1.15 : 0.72) * tierScale,
      maxLife: isCrit ? 0.3 : 0.22,
    });
  }

  function spawnHairTufts(point, count = 8) {
    if (!point) return;
    const total = Math.min(24, count);
    const hairColors = [0x2a1b12, 0x3f2a1d, 0x1c120c];
    for (let i = 0; i < total; i++) {
      const p = allocParticle();
      p.active = true;
      p.life = 0;
      p.maxLife = 0.55 + Math.random() * 0.35;
      p.gravity = -5.2;
      p.drag = 0.91;
      p.startScale = 0.032 + Math.random() * 0.024;
      p.endScale = 0.018;
      p.mat.color.setHex(hairColors[i % hairColors.length]);
      p.mat.opacity = 1;
      p.mesh.position.set(
        point.x + (Math.random() - 0.5) * 0.18,
        point.y + (Math.random() - 0.5) * 0.14,
        point.z + (Math.random() - 0.5) * 0.18
      );
      p.mesh.scale.set(p.startScale * 1.6, p.startScale * 0.65, p.startScale * 0.65);
      p.mesh.visible = true;
      p.vel.set(
        (Math.random() - 0.5) * 3.2,
        1.4 + Math.random() * 2.2,
        (Math.random() - 0.5) * 2.8
      );
      p.spin.set(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 16
      );
    }
  }

  function spawnSlapArc(point, dir = { x: 1, y: 0, z: 0 }, isCrit = false) {
    if (!point) return;
    const a = allocArc();
    a.active = true;
    a.life = 0;
    a.maxLife = 0.19;
    a.mat.color.setHex(isCrit ? 0xffd166 : 0xffffff);
    a.mat.opacity = 0.95;
    a.mesh.position.set(point.x, point.y, point.z + 0.08);
    a.mesh.scale.setScalar(isCrit ? 1.25 : 0.95);
    const angle = Math.atan2(dir.y || 0, dir.x || 1);
    a.mesh.rotation.set(0.25, 0, angle - Math.PI * 0.36);
    a.spinZ = (dir.x >= 0 ? -1 : 1) * 6.5;
    a.mesh.visible = true;
  }

  function spawnSplat(point, colorHex = 0xff3b30) {
    if (!point) return;
    for (let i = 0; i < 16; i++) {
      const p = allocParticle();
      p.active = true;
      p.life = 0;
      p.maxLife = 0.32 + Math.random() * 0.22;
      p.gravity = -11.0;
      p.drag = 0.92;
      p.startScale = 0.055 + Math.random() * 0.05;
      p.endScale = 0.015;
      p.mat.color.setHex(colorHex);
      p.mat.opacity = 0.95;
      p.mesh.position.set(point.x, point.y, point.z);
      p.mesh.scale.setScalar(p.startScale);
      p.mesh.visible = true;

      const theta = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 3.8;
      p.vel.set(
        Math.cos(theta) * speed,
        1.2 + Math.random() * 3.2,
        Math.sin(theta) * speed * 0.8 + 0.8
      );
      p.spin.set(0, 0, 0);
    }

    spawnRing(point, {
      color: colorHex,
      startScale: 0.1,
      endScale: 0.88,
      maxLife: 0.25,
    });
  }

  function spawnDust(point, normal = { x: 0, y: 1, z: 0 }) {
    if (!point) return;
    const nx = normal?.x ?? 0;
    const ny = normal?.y ?? 1;
    const nz = normal?.z ?? 0;

    for (let i = 0; i < 10; i++) {
      const p = allocParticle();
      p.active = true;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.2;
      p.gravity = -1.2;
      p.drag = 0.9;
      p.startScale = 0.07 + Math.random() * 0.05;
      p.endScale = 0.16;
      p.mat.color.setHex(i % 2 === 0 ? 0xe2e8f0 : 0xcbd5e1);
      p.mat.opacity = 0.65;
      p.mesh.position.set(
        point.x + (Math.random() - 0.5) * 0.12,
        point.y + (Math.random() - 0.5) * 0.12,
        point.z + (Math.random() - 0.5) * 0.12
      );
      p.mesh.scale.setScalar(p.startScale);
      p.mesh.visible = true;

      const spread = 1.6 + Math.random() * 2.0;
      p.vel.set(
        nx * 1.4 + (Math.random() - 0.5) * spread,
        ny * 1.4 + (Math.random() - 0.5) * spread,
        nz * 1.4 + (Math.random() - 0.5) * spread
      );
      p.spin.set(0, 0, 0);
    }

    spawnRing(point, {
      color: 0xe2e8f0,
      startScale: 0.16,
      endScale: 0.95,
      maxLife: 0.3,
      normal: { x: nx, y: ny, z: nz },
    });
  }

  function spawnPapers(point, count = 6) {
    if (!point) return;
    const total = Math.min(14, count);
    for (let i = 0; i < total; i++) {
      const f = allocFlutter();
      f.active = true;
      f.life = 0;
      f.maxLife = 1.4 + Math.random() * 0.6;
      f.gravity = -2.2;
      f.phase = Math.random() * Math.PI * 2;
      f.flutterSpeed = 5 + Math.random() * 4;
      f.mesh.geometry = paperGeo;
      f.mat.color.setHex(i % 4 === 0 ? 0xfef08a : 0xf8fafc);
      f.mat.opacity = 0.95;
      f.mesh.position.set(
        point.x + (Math.random() - 0.5) * 0.3,
        point.y + (Math.random() - 0.5) * 0.2,
        point.z + (Math.random() - 0.5) * 0.3
      );
      f.mesh.scale.setScalar(1);
      f.mesh.visible = true;
      f.vel.set(
        (Math.random() - 0.5) * 3.4,
        1.8 + Math.random() * 2.4,
        (Math.random() - 0.5) * 2.8
      );
    }
  }

  function spawnConfetti(point, count = 28) {
    if (!point) return;
    const colors = [0xff4d6d, 0xffd166, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb923c];
    const total = Math.min(36, count);
    for (let i = 0; i < total; i++) {
      const f = allocFlutter();
      f.active = true;
      f.life = 0;
      f.maxLife = 1.6 + Math.random() * 0.7;
      f.gravity = -3.4;
      f.phase = Math.random() * Math.PI * 2;
      f.flutterSpeed = 8 + Math.random() * 6;
      f.mesh.geometry = confettiGeo;
      f.mat.color.setHex(colors[i % colors.length]);
      f.mat.opacity = 1;
      f.mesh.position.set(
        point.x + (Math.random() - 0.5) * 0.25,
        point.y + 0.3,
        point.z + (Math.random() - 0.5) * 0.25
      );
      f.mesh.scale.setScalar(1);
      f.mesh.visible = true;
      f.vel.set(
        (Math.random() - 0.5) * 4.8,
        3.5 + Math.random() * 3.8,
        (Math.random() - 0.5) * 4.2
      );
    }
  }

  function spawnSmokePuff(point, colorHex = 0xe2e8f0) {
    if (!point) return;
    const p = allocParticle();
    p.active = true;
    p.life = 0;
    p.maxLife = 0.42 + Math.random() * 0.18;
    p.gravity = 1.2;
    p.drag = 0.92;
    p.startScale = 0.07;
    p.endScale = 0.22;
    p.mat.color.setHex(colorHex);
    p.mat.opacity = 0.65;
    p.mesh.position.set(
      point.x + (Math.random() - 0.5) * 0.06,
      point.y + (Math.random() - 0.5) * 0.06,
      point.z + (Math.random() - 0.5) * 0.06
    );
    p.mesh.scale.setScalar(p.startScale);
    p.mesh.visible = true;
    p.vel.set(
      (Math.random() - 0.5) * 0.8,
      0.4 + Math.random() * 0.6,
      (Math.random() - 0.5) * 0.8
    );
    p.spin.set(0, 0, 0);
  }

  function spawnExplosion(point, { powerTier = 1 } = {}) {
    if (!point) return;
    const tier = Math.min(5, Math.max(1, powerTier));
    const tierScale = 1 + (tier - 1) * 0.16;
    const fireColors = [0xff4d00, 0xff8800, 0xffd166, 0xffffff, 0x334155];
    const total = Math.min(50, 36 + (tier - 1) * 3);
    for (let i = 0; i < total; i++) {
      const p = allocParticle();
      p.active = true;
      p.life = 0;
      const isSmoke = i >= total - 10;
      p.maxLife = isSmoke ? 0.65 + Math.random() * 0.3 : 0.36 + Math.random() * 0.24;
      p.gravity = isSmoke ? 1.8 : -5.5;
      p.drag = 0.91;
      p.startScale = (isSmoke ? 0.14 : 0.11 + Math.random() * 0.09) * tierScale;
      p.endScale = isSmoke ? 0.34 * tierScale : 0.01;
      p.mat.color.setHex(fireColors[isSmoke ? 4 : i % 4]);
      p.mat.opacity = isSmoke ? 0.65 : 1;
      p.mesh.position.set(point.x, point.y, point.z);
      p.mesh.scale.setScalar(p.startScale);
      p.mesh.visible = true;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (isSmoke ? 1.8 + Math.random() * 2.5 : 4.2 + Math.random() * 6.5) * (1 + (tier - 1) * 0.08);
      p.vel.set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed * 0.85 + 1.8,
        Math.sin(phi) * Math.sin(theta) * speed
      );
      p.spin.set(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12
      );
    }

    spawnRing(point, {
      color: 0xffd166,
      startScale: 0.25,
      endScale: 2.35 * tierScale,
      maxLife: 0.36,
    });
    spawnRing(point, {
      color: 0xff6b35,
      startScale: 0.18,
      endScale: 1.8 * tierScale,
      maxLife: 0.28,
      normal: { x: 0, y: 1, z: 0 },
    });
  }

  function spawnCoins(point, count = 5) {
    if (!point) return;
    const total = Math.min(16, Math.max(1, count));
    for (let i = 0; i < total; i++) {
      const c = allocCoin();
      c.active = true;
      c.life = 0;
      c.maxLife = 0.72 + Math.random() * 0.28;
      c.mesh.position.set(
        point.x + (Math.random() - 0.5) * 0.22,
        point.y + 0.15,
        point.z + (Math.random() - 0.5) * 0.22
      );
      c.mesh.scale.setScalar(1);
      c.mesh.rotation.set(0, Math.random() * Math.PI * 2, 0);
      c.mesh.visible = true;
      c.vel.set(
        (Math.random() - 0.5) * 3.4,
        3.6 + Math.random() * 2.8,
        (Math.random() - 0.5) * 2.6
      );
      c.spinY = 10 + Math.random() * 8;
      c.spinX = (Math.random() - 0.5) * 4;
    }
  }

  function setZapBeam(active, startPoint, endPoint) {
    zapActive = Boolean(active && startPoint && endPoint);
    zapGroup.visible = zapActive;
    if (zapActive) {
      zapStart.set(startPoint.x, startPoint.y, startPoint.z);
      zapEnd.set(endPoint.x, endPoint.y, endPoint.z);
      rebuildZapStrands();
    }
  }

  function update(dt) {
    const step = Math.min(dt, 0.05);

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.life += step;
      const t = p.life / p.maxLife;
      if (t >= 1) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y += p.gravity * step;
      const damp = Math.pow(p.drag, step * 60);
      p.vel.multiplyScalar(damp);
      p.mesh.position.addScaledVector(p.vel, step);
      p.mesh.rotation.x += p.spin.x * step;
      p.mesh.rotation.y += p.spin.y * step;
      p.mesh.rotation.z += p.spin.z * step;
      const s = p.startScale + (p.endScale - p.startScale) * t;
      p.mesh.scale.setScalar(Math.max(0.001, s));
      p.mat.opacity = 1 - t * t;
    }

    for (let i = 0; i < MAX_RINGS; i++) {
      const r = rings[i];
      if (!r.active) continue;
      r.life += step;
      const t = r.life / r.maxLife;
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const easeOut = 1 - Math.pow(1 - t, 3);
      const s = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.mesh.scale.setScalar(s);
      r.mat.opacity = (1 - t) * 0.9;
    }

    for (let i = 0; i < MAX_TARGET_RINGS; i++) {
      const tr = targetRings[i];
      if (!tr.active) continue;
      tr.life += step;
      const t = tr.life / tr.maxLife;
      if (t >= 1) {
        tr.active = false;
        tr.mesh.visible = false;
        continue;
      }
      const pulse = 0.6 + 0.25 * Math.sin(tr.life * 28);
      tr.mesh.scale.setScalar(pulse * (1 - t * 0.35));
      tr.mat.opacity = (1 - t * 0.6) * 0.85;
    }

    for (let i = 0; i < MAX_ARCS; i++) {
      const a = arcs[i];
      if (!a.active) continue;
      a.life += step;
      const t = a.life / a.maxLife;
      if (t >= 1) {
        a.active = false;
        a.mesh.visible = false;
        continue;
      }
      a.mesh.rotation.z += a.spinZ * step;
      a.mesh.scale.addScalar(step * 1.4);
      a.mat.opacity = (1 - t) * 0.95;
    }

    for (let i = 0; i < MAX_FLUTTERS; i++) {
      const f = flutters[i];
      if (!f.active) continue;
      f.life += step;
      const t = f.life / f.maxLife;
      if (t >= 1) {
        f.active = false;
        f.mesh.visible = false;
        continue;
      }
      f.vel.y += f.gravity * step;
      f.vel.x *= Math.pow(0.95, step * 60);
      f.vel.z *= Math.pow(0.95, step * 60);
      const sway = Math.sin(f.life * f.flutterSpeed + f.phase) * 0.9;
      f.mesh.position.x += (f.vel.x + sway) * step;
      f.mesh.position.y += f.vel.y * step;
      f.mesh.position.z += f.vel.z * step;
      if (f.mesh.position.y < 0.03) {
        f.mesh.position.y = 0.03;
        f.vel.set(0, 0, 0);
      }
      f.mesh.rotation.x = Math.sin(f.life * f.flutterSpeed + f.phase) * 1.1;
      f.mesh.rotation.y += 3.5 * step;
      f.mesh.rotation.z = Math.cos(f.life * f.flutterSpeed * 0.7) * 0.8;
      if (t > 0.7) {
        f.mat.opacity = Math.max(0, 1 - (t - 0.7) / 0.3);
      }
    }

    for (let i = 0; i < MAX_COINS; i++) {
      const c = coins[i];
      if (!c.active) continue;
      c.life += step;
      const t = c.life / c.maxLife;
      if (t >= 1) {
        c.active = false;
        c.mesh.visible = false;
        continue;
      }
      c.vel.y -= 13.5 * step;
      c.mesh.position.addScaledVector(c.vel, step);
      if (c.mesh.position.y < 0.11) {
        c.mesh.position.y = 0.11;
        c.vel.y = Math.abs(c.vel.y) * 0.48;
      }
      c.mesh.rotation.y += c.spinY * step;
      c.mesh.rotation.x += c.spinX * step;
      if (t > 0.72) {
        const fade = Math.max(0.01, 1 - (t - 0.72) / 0.28);
        c.mesh.scale.setScalar(fade);
      }
    }

    if (zapActive) {
      rebuildZapStrands();
    }
  }

  return {
    spawnImpact,
    spawnSlapArc,
    spawnSplat,
    spawnHairTufts,
    spawnDust,
    spawnTargetRing,
    spawnPapers,
    spawnConfetti,
    spawnSmokePuff,
    spawnExplosion,
    spawnCoins,
    setZapBeam,
    update,
  };
}

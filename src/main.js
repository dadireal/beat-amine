import * as THREE from 'three';
import { THEMES, createArena } from './arena.js';
import { SKINS, createBoss } from './boss.js';
import { createAudio } from './audio.js';
import { createVFX } from './vfx.js';
import { WEAPONS, MAX_WEAPON_LEVEL, getUpgradeCost, createWeaponSystem } from './weapons.js';
import { createUI, getBossConfig } from './ui.js';

const STORAGE_KEY = 'beat_amine_save_v4';
const LEGACY_STORAGE_KEY = 'beat_amine_save_v2';
const GLB_URL = './assets/chibi_character.glb';
const PROPS_URL = './assets/office_props.glb';
const WEAPONS_URL = './assets/weapons_pack.glb';
const COMBO_DECAY_SEC = 2.4;
const RAGE_DURATION_SEC = 6.0;

const THEME_LIST = Array.isArray(THEMES) && THEMES.length > 0 ? THEMES : ['sunny', 'sunset', 'neon'];
const SKIN_LIST =
  Array.isArray(SKINS) && SKINS.length > 0
    ? SKINS
    : [
        { id: 'default', cost: 0, icon: 'ðŸ˜Ž', nameAr: 'Ø£Ù…ÙŠÙ† Ø§Ù„Ø£ØµÙ„ÙŠ', nameEn: 'Classic Amine' },
        { id: 'king', cost: 120, icon: 'ðŸ‘‘', nameAr: 'Ø£Ù…ÙŠÙ† Ø§Ù„Ù…Ù„Ùƒ', nameEn: 'King Amine' },
        { id: 'clown', cost: 200, icon: 'ðŸ¤¡', nameAr: 'Ø£Ù…ÙŠÙ† Ø§Ù„Ù…Ù‡Ø±Ø¬', nameEn: 'Clown Amine' },
        { id: 'hero', cost: 320, icon: 'ðŸ¦¸', nameAr: 'Ø£Ù…ÙŠÙ† Ø§Ù„Ø³ÙˆØ¨Ø±', nameEn: 'Super Amine' },
        { id: 'gold', cost: 500, icon: 'âœ¨', nameAr: 'Ø£Ù…ÙŠÙ† Ø§Ù„Ø°Ù‡Ø¨ÙŠ', nameEn: '24K Gold Amine' },
      ];

function makePlayerId() {
  return `p-${Math.random().toString(36).slice(2, 10)}`;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      coins: Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 0,
      level: Number.isFinite(parsed.level) ? Math.max(1, Math.floor(parsed.level)) : 1,
      unlockedWeapons:
        Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length > 0
          ? parsed.unlockedWeapons
          : ['hand', 'glove'],
      activeWeaponId: typeof parsed.activeWeaponId === 'string' ? parsed.activeWeaponId : 'hand',
      lang: parsed.lang === 'en' ? 'en' : 'ar',
      theme: THEME_LIST.includes(parsed.theme) ? parsed.theme : 'sunny',
      playerId: typeof parsed.playerId === 'string' && parsed.playerId ? parsed.playerId : makePlayerId(),
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
      totalScore: Number.isFinite(parsed.totalScore) ? Math.max(0, parsed.totalScore) : 0,
      totalHits: Number.isFinite(parsed.totalHits) ? Math.max(0, parsed.totalHits) : 0,
      totalKOs: Number.isFinite(parsed.totalKOs) ? Math.max(0, parsed.totalKOs) : 0,
      bestCombo: Number.isFinite(parsed.bestCombo) ? Math.max(0, parsed.bestCombo) : 0,
      weaponLevels: parsed.weaponLevels && typeof parsed.weaponLevels === 'object' ? parsed.weaponLevels : {},
      unlockedSkins:
        Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
          ? parsed.unlockedSkins
          : ['default'],
      activeSkinId: typeof parsed.activeSkinId === 'string' ? parsed.activeSkinId : 'default',
    };
  } catch {
    return null;
  }
}

function writeSave(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        coins: Math.floor(state.coins),
        level: state.level,
        unlockedWeapons: Array.from(state.unlockedWeapons),
        activeWeaponId: state.activeWeaponId,
        lang: state.lang,
        theme: state.theme,
        playerId: state.playerId,
        playerName: state.playerName,
        totalScore: Math.floor(state.totalScore),
        totalHits: state.totalHits,
        totalKOs: state.totalKOs,
        bestCombo: state.bestCombo,
        weaponLevels: state.weaponLevels,
        unlockedSkins: Array.from(state.unlockedSkins),
        activeSkinId: state.activeSkinId,
      })
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function getWeaponList() {
  return Array.isArray(WEAPONS) ? WEAPONS : Object.values(WEAPONS || {});
}

function findWeapon(id) {
  return getWeaponList().find((w) => w.id === id) || null;
}

const saved = loadSave();
const initialCfg = getBossConfig(saved?.level || 1);

const state = {
  started: false,
  loading: true,
  level: initialCfg.level,
  hp: initialCfg.hp,
  maxHp: initialCfg.hp,
  ko: false,
  coins: saved?.coins ?? 0,
  combo: 0,
  maxCombo: 0,
  hits: 0,
  comboTimer: 0,
  rage: 0,
  rageActive: false,
  rageTimer: 0,
  hitStopTimer: 0,
  slowMoTimer: 0,
  slowMoScale: 1,
  lastGruntAt: 0,
  idleTauntTimer: 4.5,
  unlockedWeapons: new Set(saved?.unlockedWeapons ?? ['hand', 'glove']),
  activeWeaponId: saved?.activeWeaponId ?? 'hand',
  lang: saved?.lang ?? 'ar',
  theme: saved?.theme ?? 'sunny',
  playerId: saved?.playerId ?? makePlayerId(),
  playerName: saved?.playerName ?? '',
  totalScore: saved?.totalScore ?? 0,
  totalHits: saved?.totalHits ?? 0,
  totalKOs: saved?.totalKOs ?? 0,
  bestCombo: saved?.bestCombo ?? 0,
  weaponLevels: saved?.weaponLevels ?? {},
  unlockedSkins: new Set(saved?.unlockedSkins ?? ['default']),
  activeSkinId: saved?.activeSkinId ?? 'default',
  scoreDirty: false,
  lastScoreSyncAt: 0,
};

for (const w of getWeaponList()) {
  if ((w.cost ?? 0) <= 0) {
    state.unlockedWeapons.add(w.id);
  }
}
if (!state.unlockedWeapons.has(state.activeWeaponId) || findWeapon(state.activeWeaponId)?.mode === 'toggle') {
  state.activeWeaponId = 'hand';
}

const canvas = document.getElementById('game-canvas');
const arena = createArena(canvas);
arena.setTheme?.(state.theme);
const audio = createAudio();
const vfx = createVFX(arena.scene);
const raycaster = new THREE.Raycaster();
const ndcVec = new THREE.Vector2();

let ui = null;
let boss = null;
let weaponSystem = null;

function raycastBoss(ndcX, ndcY) {
  ndcVec.set(ndcX, ndcY);
  raycaster.setFromCamera(ndcVec, arena.camera);
  return boss.raycast(raycaster);
}

function raycastOfficeProps(ndcX, ndcY) {
  ndcVec.set(ndcX, ndcY);
  raycaster.setFromCamera(ndcVec, arena.camera);
  return arena.raycastProps?.(raycaster) || null;
}

function clientToNDC(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || window.innerWidth || 1;
  const h = rect.height || window.innerHeight || 1;
  return {
    x: ((clientX - rect.left) / w) * 2 - 1,
    y: -((clientY - rect.top) / h) * 2 + 1,
  };
}

function playThrottledGrunt(type = 'hurt', minGapMs = 450) {
  const now = performance.now();
  if (now - state.lastGruntAt < minGapMs) return;
  state.lastGruntAt = now;
  audio.playBossGrunt?.(type);
}

function getLocalLeaderboardFallback() {
  return [
    { id: 'seed-1', name: 'Ø£Ø­Ù…Ø¯ ðŸ”¥', score: 480, hits: 22, kos: 1, maxCombo: 8 },
    { id: 'seed-2', name: 'Ø³Ø¹Ø¯ ðŸ˜Ž', score: 290, hits: 14, kos: 0, maxCombo: 5 },
    { id: 'seed-3', name: 'ÙƒØ±ÙŠÙ… ðŸ˜‚', score: 150, hits: 9, kos: 0, maxCombo: 4 },
    {
      id: state.playerId,
      name: state.playerName || (state.lang === 'ar' ? 'Ø£Ù†Øª' : 'You'),
      score: Math.floor(state.totalScore),
      hits: state.totalHits,
      kos: state.totalKOs,
      maxCombo: state.bestCombo,
    },
  ].sort((a, b) => (b.score || 0) - (a.score || 0));
}

async function fetchLeaderboard() {
  try {
    const res = await fetch('/api/leaderboard', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.ok && Array.isArray(data.players)) {
      return data.players;
    }
  } catch {
    // Fallback to offline list
  }
  return getLocalLeaderboardFallback();
}

async function syncScore(force = false) {
  const now = performance.now();
  if (!force && (!state.scoreDirty || now - state.lastScoreSyncAt < 4000)) return;
  state.scoreDirty = false;
  state.lastScoreSyncAt = now;

  const displayName = (state.playerName || '').trim() || (state.lang === 'ar' ? 'Ù„Ø§Ø¹Ø¨' : 'Player');
  try {
    const res = await fetch('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: state.playerId,
        name: displayName,
        score: Math.floor(state.totalScore),
        hits: state.totalHits,
        kos: state.totalKOs,
        maxCombo: state.bestCombo,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.ok && Array.isArray(data.players)) {
        return data.players;
      }
    }
  } catch {
    // Offline fallback
  }
  return null;
}

function getShopData() {
  return {
    coins: state.coins,
    weapons: getWeaponList(),
    unlockedWeapons: state.unlockedWeapons,
    weaponLevels: state.weaponLevels,
    maxWeaponLevel: MAX_WEAPON_LEVEL || 5,
    getUpgradeCost,
    skins: SKIN_LIST,
    unlockedSkins: state.unlockedSkins,
    activeSkinId: state.activeSkinId,
  };
}

function syncHUD() {
  ui.updateHUD({
    level: state.level,
    hp: state.hp,
    maxHp: state.maxHp,
    coins: state.coins,
    combo: state.combo,
    rage: state.rage,
    rageActive: state.rageActive,
    muted: audio.isMuted(),
    theme: state.theme,
    weapons: getWeaponList(),
    unlockedWeapons: state.unlockedWeapons,
    activeWeaponId: state.activeWeaponId,
    weaponLevels: state.weaponLevels,
    prankState: boss?.getPrankState?.() || {},
  });
}

function activateRageMode() {
  if (state.rageActive) return;
  state.rageActive = true;
  state.rageTimer = RAGE_DURATION_SEC;
  state.rage = 100;
  arena.setRageMode(true);
  boss.setRageAura(true);
  audio.playRage();
  ui.flashScreen('rgba(255, 212, 59, 0.45)', 140);
  ui.showSpeechBubble({ ar: 'ÙˆØ¶Ø¹ Ø§Ù„ØºØ¶Ø¨! Ø¶Ø±Ø¨Ø© Ù…Ø¶Ø§Ø¹ÙØ©! ðŸ”¥', en: 'RAGE MODE! 2x DAMAGE! ðŸ”¥' }, 2200);
  syncHUD();
}

function applyDamage({
  damage = 0,
  coins = 0,
  worldPoint = null,
  isCrit = false,
  label = '',
  speechCategory = null,
  hitStop = 0.035,
  type = null,
  gruntType = 'hurt',
}) {
  if (state.ko || damage <= 0) return;

  const mult = state.rageActive ? 2 : 1;
  const finalDmg = Math.max(1, Math.round(damage * mult));
  const finalCoins = Math.max(0, Math.round(coins * mult));

  state.hp = Math.max(0, state.hp - finalDmg);
  state.coins += finalCoins;
  state.hits += 1;
  state.totalHits += 1;
  state.totalScore += finalDmg;
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.comboTimer = COMBO_DECAY_SEC;
  state.scoreDirty = true;

  boss.setHpRatio?.(state.hp / state.maxHp);

  if (state.combo > 0 && state.combo % 10 === 0) {
    const bannerText =
      state.lang === 'ar' ? `ðŸ”¥ ÙƒÙˆÙ…Ø¨Ùˆ Ø£Ø³Ø·ÙˆØ±ÙŠ x${state.combo}!` : `ðŸ”¥ MEGA COMBO x${state.combo}!`;
    ui.showComboBanner(bannerText, 1400);
  }

  if (!state.rageActive) {
    state.rage = Math.min(100, state.rage + Math.min(24, 6 + finalDmg * 0.28));
    if (state.rage >= 100) {
      activateRageMode();
    }
  }

  if (hitStop > 0) {
    state.hitStopTimer = Math.max(state.hitStopTimer, hitStop);
  }

  const pos = worldPoint || boss.getPosition();
  const screenPos = arena.worldToScreen(pos);
  const popType = type || (isCrit ? 'crit' : 'normal');
  const dmgText = label ? `${label} -${finalDmg}` : `-${finalDmg}${isCrit ? '!' : ''}`;
  ui.spawnFloatingText(screenPos.x, screenPos.y - 16, dmgText, popType);

  if (finalCoins > 0) {
    ui.spawnFloatingText(screenPos.x + 18, screenPos.y - 38, `+${finalCoins} ðŸª™`, 'coin');
  }

  if (state.hp <= 0) {
    triggerKO();
  } else {
    playThrottledGrunt(isCrit ? 'heavy' : gruntType);
    if (speechCategory) {
      ui.showSpeechBubble(speechCategory, 2000);
    } else if (state.hp < state.maxHp * 0.25 && Math.random() < 0.35) {
      ui.showSpeechBubble('lowHp', 2100);
    }
  }

  writeSave(state);
  syncHUD();
}

function triggerKO() {
  if (state.ko) return;
  state.ko = true;
  state.slowMoTimer = 0.65;
  state.slowMoScale = 0.35;
  pointerState.active = false;
  pointerState.grabbing = false;
  weaponSystem.clearAll();
  boss.setHpRatio?.(0);
  boss.setKO(true);
  audio.playKO();
  audio.playBossGrunt?.('ko');
  arena.addShake(0.95);
  arena.triggerImpactZoom?.(0.45);
  ui.flashScreen('rgba(255, 71, 87, 0.45)', 180);

  const cfg = getBossConfig(state.level);
  const reward = cfg.reward * (state.rageActive ? 2 : 1);
  state.coins += reward;
  state.totalKOs += 1;
  state.totalScore += reward;
  writeSave(state);
  syncScore(true);

  const pos = boss.getPosition();
  vfx.spawnCoins?.(pos, 18);
  vfx.spawnConfetti?.(pos, 28);
  const screenPos = arena.worldToScreen(pos);
  ui.spawnFloatingText(screenPos.x, screenPos.y - 24, 'K.O.!', 'ko');
  ui.showSpeechBubble('ko', 2500);
  syncHUD();

  setTimeout(() => {
    if (state.ko) {
      ui.showKO({
        reward,
        level: state.level,
        hits: state.hits,
        maxCombo: state.maxCombo,
      });
    }
  }, 750);
}

boss = createBoss(arena.scene, {
  onBounce: ({ speed, point, normal }) => {
    if (speed > 2.6 && point && normal) {
      const impulseVec = normal.clone().multiplyScalar(-speed);
      const propRes = arena.hitPropsAt?.(point, {
        radius: 1.45,
        impulse: impulseVec,
        force: speed,
        source: 'amine',
      });
      if (propRes?.hitAny) {
        audio.playPropClink?.();
      }
    }
    if (state.ko || speed <= 4.2) return;
    const slamDmg = Math.round((speed - 3.2) * 6.5);
    const slamCoins = Math.max(2, Math.round(speed * 0.8));
    vfx.spawnDust?.(point, normal);
    if (speed > 4.5) {
      arena.triggerRoomBump?.(point, speed);
      vfx.spawnPapers?.(point, 5);
    }
    audio.playWallSlam();
    arena.addShake(Math.min(0.85, speed * 0.075));
    ui.flashScreen('rgba(255, 159, 67, 0.28)', 80);

    applyDamage({
      damage: slamDmg,
      coins: slamCoins,
      worldPoint: point,
      label: state.lang === 'ar' ? 'Ø§Ø±ØªØ·Ø§Ù…!' : 'WALL SLAM!',
      speechCategory: 'wallSlam',
      hitStop: 0.045,
      type: 'slam',
      gruntType: 'heavy',
    });
  },
  onHairPop: (arg = {}) => {
    if (state.ko) return;
    const bonusCoins = 12 * (state.rageActive ? 2 : 1);
    state.coins += bonusCoins;
    audio.playCoin();
    const pos = arg?.point || boss.getHeadTopPosition();
    vfx.spawnCoins?.(pos, 5);
    const screenPos = arena.worldToScreen(pos);
    ui.spawnFloatingText(screenPos.x, screenPos.y - 12, `+${bonusCoins} ðŸª™`, 'coin');
    ui.showSpeechBubble('hairPop', 2400);
    writeSave(state);
    syncHUD();
  },
  onShakeCoins: ({ point, count } = {}) => {
    if (state.ko) return;
    const bonusCoins = (count ?? 6) * (state.rageActive ? 2 : 1);
    state.coins += bonusCoins;
    audio.playCoin();
    const pos = point || boss.getPosition();
    vfx.spawnCoins?.(pos, 5);
    const screenPos = arena.worldToScreen(pos);
    ui.spawnFloatingText(screenPos.x, screenPos.y - 14, `+${bonusCoins} ðŸª™`, 'coin');
    ui.showSpeechBubble('shakeCoins', 2000);
    writeSave(state);
    syncHUD();
  },
});

weaponSystem = createWeaponSystem({
  scene: arena.scene,
  camera: arena.camera,
  boss,
  vfx,
  audio,
  arena,
  onHit: (info = {}) => {
    if (info.specialEvent === 'bald') {
      const pos = info.point || boss.getHeadTopPosition();
      const screenPos = arena.worldToScreen(pos);
      const bonus = info.coins ?? 35;
      state.coins += bonus;
      state.totalScore += info.damage ?? 25;
      state.scoreDirty = true;
      ui.spawnFloatingText(
        screenPos.x,
        screenPos.y - 22,
        state.lang === 'ar' ? `Ø£ØµÙ„Ø¹!! ðŸ¥š +${bonus} ðŸª™` : `BALD!! ðŸ¥š +${bonus} ðŸª™`,
        'crit'
      );
      ui.showSpeechBubble('shave', 2500);
      writeSave(state);
      syncHUD();
      return;
    }

    const isHeadshot = info.part === 'head' || Boolean(info.isHeadshot);
    const dmg = info.damage ?? 10;
    const coinReward = info.coins ?? Math.max(2, Math.round(dmg * 0.25));
    applyDamage({
      damage: dmg,
      coins: coinReward,
      worldPoint: info.point || boss.getPosition(),
      isCrit: Boolean(info.isCrit || isHeadshot),
      speechCategory: isHeadshot ? 'headshot' : 'slap',
      hitStop: info.hitStop ?? (info.isCrit ? 0.05 : 0.03),
      gruntType: info.isCrit || isHeadshot ? 'heavy' : 'hurt',
    });
  },
});

function activatePrankToggle(weaponId) {
  if (weaponId === 'rope') {
    const active = boss.toggleRopeHang?.();
    audio.playRopeWhoosh?.();
    if (active) ui.showSpeechBubble('rope', 2200);
    syncHUD();
  } else if (weaponId === 'chair') {
    const active = boss.toggleChairTie?.();
    audio.playChairSpin?.();
    if (active) ui.showSpeechBubble('chair', 2200);
    syncHUD();
  }
}

ui = createUI({
  onSelectWeapon: (weaponId) => {
    audio.unlock();
    const weapon = findWeapon(weaponId);
    if (!weapon) return;

    if (state.unlockedWeapons.has(weaponId) || (weapon.cost ?? 0) <= 0) {
      if (weapon.mode === 'toggle') {
        activatePrankToggle(weaponId);
        return;
      }
      state.activeWeaponId = weaponId;
      boss.setEquippedWeapon?.(weaponId, boss.getPosition());
      audio.playClick();
      writeSave(state);
      syncHUD();
      return;
    }

    if (state.coins >= weapon.cost) {
      state.coins -= weapon.cost;
      state.unlockedWeapons.add(weaponId);
      audio.playBuy();
      writeSave(state);
      if (weapon.mode === 'toggle') {
        activatePrankToggle(weaponId);
        return;
      }
      state.activeWeaponId = weaponId;
      boss.setEquippedWeapon?.(weaponId, boss.getPosition());
      syncHUD();
    } else {
      audio.playClick();
      const pos = arena.worldToScreen(boss.getHeadTopPosition());
      ui.spawnFloatingText(
        pos.x,
        pos.y,
        state.lang === 'ar' ? `ØªØ­ØªØ§Ø¬ ${weapon.cost} ðŸª™` : `Need ${weapon.cost} ðŸª™`,
        'coin'
      );
    }
  },
  onUnlockAll: () => {
    audio.unlock();
    for (const w of getWeaponList()) {
      state.unlockedWeapons.add(w.id);
    }
    audio.playBuy();
    writeSave(state);
    syncHUD();
  },
  onToggleTheme: () => {
    audio.unlock();
    audio.playClick();
    const curIdx = THEME_LIST.indexOf(state.theme);
    const nextTheme = THEME_LIST[(curIdx + 1) % THEME_LIST.length];
    state.theme = nextTheme;
    arena.setTheme?.(nextTheme);
    writeSave(state);
    syncHUD();
  },
  onToggleMute: () => {
    audio.unlock();
    audio.setMuted(!audio.isMuted());
    syncHUD();
  },
  onToggleLang: (nextLang) => {
    state.lang = nextLang;
    writeSave(state);
    syncHUD();
  },
  onReloadCharacter: async () => {
    audio.unlock();
    audio.playClick();
    ui.setLoading(true);
    try {
      await boss.load(GLB_URL);
      boss.setHpRatio?.(state.hp / state.maxHp);
      boss.setSkin?.(state.activeSkinId);
      boss.setEquippedWeapon?.(state.activeWeaponId, boss.getPosition());
      ui.setLoading(false);
    } catch (err) {
      console.error('Failed to reload Amine GLB:', err);
      ui.setLoading(false, state.lang === 'ar' ? 'ØªØ¹Ø°Ø± ØªØ­Ø¯ÙŠØ« Ø§Ù„Ù…Ø¬Ø³Ù…' : 'Reload failed');
    }
  },
  onResetBoss: () => {
    audio.unlock();
    audio.playClick();
    const cfg = getBossConfig(state.level);
    state.hp = cfg.hp;
    state.maxHp = cfg.hp;
    state.ko = false;
    state.hits = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.comboTimer = 0;
    state.slowMoTimer = 0;
    state.slowMoScale = 1;
    weaponSystem.clearAll();
    boss.reset();
    boss.setHpRatio?.(1);
    boss.setSkin?.(state.activeSkinId);
    ui.hideKO();
    syncHUD();
  },
  onStart: () => {
    audio.unlock();
    audio.playClick();
    state.started = true;
    ui.hideStartOverlay();
    ui.showSpeechBubble('idle', 2400);
    playThrottledGrunt('taunt', 200);
  },
  onNextBoss: () => {
    audio.unlock();
    audio.playClick();
    state.level += 1;
    const cfg = getBossConfig(state.level);
    state.hp = cfg.hp;
    state.maxHp = cfg.hp;
    state.ko = false;
    state.hits = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.comboTimer = 0;
    state.slowMoTimer = 0;
    state.slowMoScale = 1;
    weaponSystem.clearAll();
    boss.reset();
    boss.regrowHair?.();
    boss.setHpRatio?.(1);
    boss.setSkin?.(state.activeSkinId);
    ui.hideKO();
    ui.showSpeechBubble('idle', 2400);
    writeSave(state);
    syncHUD();
  },
  onOpenLeaderboard: async () => {
    audio.unlock();
    audio.playClick();
    const players = await fetchLeaderboard();
    ui.openLeaderboard(players, { playerId: state.playerId, playerName: state.playerName });
  },
  onSavePlayerName: async (rawName) => {
    audio.unlock();
    audio.playClick();
    state.playerName = String(rawName || '').trim().slice(0, 24);
    writeSave(state);
    const updated = await syncScore(true);
    const players = updated || (await fetchLeaderboard());
    ui.renderLeaderboard(players, state.playerId);
  },
  onOpenShop: () => {
    audio.unlock();
    audio.playClick();
    ui.openShop(getShopData());
  },
  onUpgradeWeapon: (weaponId) => {
    audio.unlock();
    const curLv = state.weaponLevels[weaponId] || 1;
    const cost = getUpgradeCost(weaponId, curLv);
    if (cost === null || curLv >= (MAX_WEAPON_LEVEL || 5)) return;
    if (state.coins < cost) {
      audio.playClick();
      return;
    }
    state.coins -= cost;
    state.weaponLevels[weaponId] = curLv + 1;
    weaponSystem.setWeaponLevels?.(state.weaponLevels);
    audio.playUpgrade?.();
    writeSave(state);
    syncHUD();
    ui.renderShop(getShopData());
  },
  onSelectSkin: (skinId) => {
    audio.unlock();
    const skin = SKIN_LIST.find((s) => s.id === skinId);
    if (!skin) return;

    if (state.unlockedSkins.has(skinId) || (skin.cost ?? 0) <= 0) {
      state.activeSkinId = skinId;
      boss.setSkin?.(skinId);
      audio.playSkinUnlock?.();
      ui.showSpeechBubble('skin', 2000);
      writeSave(state);
      ui.renderShop(getShopData());
      return;
    }

    if (state.coins >= skin.cost) {
      state.coins -= skin.cost;
      state.unlockedSkins.add(skinId);
      state.activeSkinId = skinId;
      boss.setSkin?.(skinId);
      audio.playSkinUnlock?.();
      ui.showSpeechBubble('skin', 2200);
      writeSave(state);
      syncHUD();
      ui.renderShop(getShopData());
    } else {
      audio.playClick();
    }
  },
  onCutRope: () => {
    audio.unlock();
    boss.setRopeHang?.(false);
    audio.playRopeWhoosh?.();
    syncHUD();
  },
  onUntieChair: () => {
    audio.unlock();
    boss.setChairTie?.(false);
    audio.playClick();
    syncHUD();
  },
  onRegrowHair: () => {
    audio.unlock();
    boss.regrowHair?.();
    audio.playClick();
    syncHUD();
  },
});

ui.setLang(state.lang);
weaponSystem.setWeaponLevels?.(state.weaponLevels);
syncHUD();

// Pointer Input State
const pointerState = {
  active: false,
  pointerId: null,
  downTime: 0,
  downX: 0,
  downY: 0,
  lastX: 0,
  lastY: 0,
  lastTime: 0,
  velX: 0,
  velY: 0,
  lastWorld: new THREE.Vector3(),
  worldVel: new THREE.Vector3(),
  hitOnDown: null,
  grabbing: false,
  swiped: false,
};

function computeSwipeVelocity() {
  return {
    x: THREE.MathUtils.clamp(pointerState.velX * 0.014, -16, 16),
    y: THREE.MathUtils.clamp(-pointerState.velY * 0.014, -16, 16),
  };
}

canvas.addEventListener('pointerdown', (e) => {
  if (!state.started || state.ko || state.loading) return;
  if (pointerState.active) return;

  audio.unlock();
  canvas.setPointerCapture?.(e.pointerId);

  const now = performance.now();
  const ndc = clientToNDC(e.clientX, e.clientY);
  const worldPt = arena.screenToWorldOnPlane(ndc.x, ndc.y, 0);
  const hitInfo = raycastBoss(ndc.x, ndc.y);

  boss.setLookTarget?.(worldPt);
  boss.setAimedThreat?.(state.activeWeaponId, worldPt);
  boss.setEquippedWeapon?.(state.activeWeaponId, worldPt);

  pointerState.active = true;
  pointerState.pointerId = e.pointerId;
  pointerState.downTime = now;
  pointerState.downX = e.clientX;
  pointerState.downY = e.clientY;
  pointerState.lastX = e.clientX;
  pointerState.lastY = e.clientY;
  pointerState.lastTime = now;
  pointerState.velX = 0;
  pointerState.velY = 0;
  pointerState.lastWorld.copy(worldPt);
  pointerState.worldVel.set(0, 0, 0);
  pointerState.hitOnDown = hitInfo;
  pointerState.grabbing = false;
  pointerState.swiped = false;

  const propHit = !hitInfo ? raycastOfficeProps(ndc.x, ndc.y) : null;
  const weapon = findWeapon(state.activeWeaponId);
  if (weapon && weapon.mode === 'tap') {
    weaponSystem.triggerTapWeapon(state.activeWeaponId, {
      ndcX: ndc.x,
      ndcY: ndc.y,
      hitInfo,
      propHit,
      worldPoint: propHit?.point || worldPt,
    });
  } else if (!weapon && state.activeWeaponId !== 'hand' && weapon?.mode !== 'hold') {
    weaponSystem.triggerTapWeapon(state.activeWeaponId, {
      ndcX: ndc.x,
      ndcY: ndc.y,
      hitInfo,
      propHit,
      worldPoint: propHit?.point || worldPt,
    });
  }
});

canvas.addEventListener('pointermove', (e) => {
  const ndc = clientToNDC(e.clientX, e.clientY);
  const worldPt = arena.screenToWorldOnPlane(ndc.x, ndc.y, 0);

  if (state.started && !state.ko && !state.loading) {
    boss.setLookTarget?.(worldPt);
    boss.setAimedThreat?.(state.activeWeaponId, worldPt);
    boss.setEquippedWeapon?.(state.activeWeaponId, worldPt);
  }

  if (!pointerState.active || e.pointerId !== pointerState.pointerId) return;

  const now = performance.now();
  const dt = Math.max(0.001, (now - pointerState.lastTime) / 1000);
  const dx = e.clientX - pointerState.lastX;
  const dy = e.clientY - pointerState.lastY;

  pointerState.velX = THREE.MathUtils.lerp(pointerState.velX, dx / dt, 0.55);
  pointerState.velY = THREE.MathUtils.lerp(pointerState.velY, dy / dt, 0.55);

  pointerState.worldVel.subVectors(worldPt, pointerState.lastWorld).divideScalar(dt);
  pointerState.lastWorld.copy(worldPt);
  pointerState.lastX = e.clientX;
  pointerState.lastY = e.clientY;
  pointerState.lastTime = now;

  if (state.activeWeaponId === 'hand' && !state.ko) {
    const totalDrag = Math.hypot(e.clientX - pointerState.downX, e.clientY - pointerState.downY);
    const speedPx = Math.hypot(pointerState.velX, pointerState.velY);

    if (!pointerState.grabbing && !pointerState.swiped) {
      if (speedPx > 420 && totalDrag > 18) {
        const hitInfo = raycastBoss(ndc.x, ndc.y) || pointerState.hitOnDown;
        if (hitInfo) {
          pointerState.swiped = true;
          weaponSystem.triggerHandSlap(hitInfo, computeSwipeVelocity());
          return;
        }
      }

      const elapsed = now - pointerState.downTime;
      const prank = boss.getPrankState?.() || {};
      if (
        !prank.ropeHung &&
        !prank.chairTied &&
        pointerState.hitOnDown &&
        (elapsed >= 140 || (totalDrag > 14 && speedPx < 420))
      ) {
        pointerState.grabbing = true;
        boss.startGrab(worldPt, pointerState.hitOnDown.part || 'torso');
        ui.showSpeechBubble('grab', 1800);
        playThrottledGrunt('grab', 350);
      }
    }

    if (pointerState.grabbing) {
      boss.moveGrab(worldPt);
    }
  }
});

function handlePointerEnd(e) {
  if (!pointerState.active || e.pointerId !== pointerState.pointerId) return;

  const now = performance.now();
  const elapsed = now - pointerState.downTime;
  const totalDrag = Math.hypot(e.clientX - pointerState.downX, e.clientY - pointerState.downY);
  const ndc = clientToNDC(e.clientX, e.clientY);

  if (state.activeWeaponId === 'hand' && !state.ko) {
    if (pointerState.grabbing) {
      const throwVel = {
        x: THREE.MathUtils.clamp(pointerState.worldVel.x * 0.9, -18, 18),
        y: THREE.MathUtils.clamp(pointerState.worldVel.y * 0.9, -14, 18),
        z: 0,
      };
      boss.releaseGrab(throwVel);
      audio.playThrow();
    } else if (!pointerState.swiped && elapsed < 220 && totalDrag < 28) {
      const hitInfo = pointerState.hitOnDown || raycastBoss(ndc.x, ndc.y);
      if (hitInfo) {
        weaponSystem.triggerHandSlap(hitInfo, { x: 0, y: 0 });
      } else {
        const propHit = raycastOfficeProps(ndc.x, ndc.y);
        if (propHit?.point) {
          arena.hitPropsAt?.(propHit.point, { radius: 0.9, force: 7, source: 'hand' });
          audio.playPropClink?.();
          vfx.spawnImpact?.(propHit.point, { count: 6, color: 0xffffff });
        }
      }
    }
  }

  const activeWeapon = findWeapon(state.activeWeaponId);
  if (activeWeapon?.mode === 'hold') {
    weaponSystem.updateHoldWeapon(state.activeWeaponId, 0, { active: false, ndcX: ndc.x, ndcY: ndc.y });
    syncHUD();
  }

  pointerState.active = false;
  pointerState.pointerId = null;
  pointerState.grabbing = false;
  pointerState.hitOnDown = null;
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);

window.addEventListener('resize', () => {
  arena.resize();
});

// Boot 3D Assets in Parallel
(async () => {
  ui.setLoading(true);
  arena.loadProps?.(PROPS_URL)?.catch((err) => console.warn('Props GLB fallback:', err));
  weaponSystem.loadAssets?.(WEAPONS_URL)?.catch((err) => console.warn('Weapons GLB fallback:', err));
  try {
    await boss.load(GLB_URL);
    boss.setHpRatio?.(state.hp / state.maxHp);
    boss.setSkin?.(state.activeSkinId);
    boss.setEquippedWeapon?.(state.activeWeaponId, boss.getPosition());
    weaponSystem.setWeaponLevels?.(state.weaponLevels);
    state.loading = false;
    ui.setLoading(false);
    syncHUD();
  } catch (err) {
    console.error('Error loading Amine GLB:', err);
    ui.setLoading(true, state.lang === 'ar' ? 'Ø®Ø·Ø£ ÙÙŠ ØªØ­Ù…ÙŠÙ„ Ø£Ù…ÙŠÙ† 3D' : 'Failed to load Amine 3D');
  }
})();

// Main Loop
let lastFrameTime = performance.now();
function tick(now) {
  requestAnimationFrame(tick);
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;

  // Hold-to-grab check in case pointer is stationary on Amine >= 140ms
  if (
    pointerState.active &&
    state.activeWeaponId === 'hand' &&
    !state.ko &&
    !pointerState.grabbing &&
    !pointerState.swiped &&
    pointerState.hitOnDown &&
    now - pointerState.downTime >= 140
  ) {
    const prank = boss.getPrankState?.() || {};
    if (!prank.ropeHung && !prank.chairTied) {
      pointerState.grabbing = true;
      const ndc = clientToNDC(pointerState.lastX, pointerState.lastY);
      const worldPt = arena.screenToWorldOnPlane(ndc.x, ndc.y, 0);
      boss.startGrab(worldPt, pointerState.hitOnDown.part || 'torso');
      ui.showSpeechBubble('grab', 1800);
      playThrottledGrunt('grab', 350);
    }
  }

  // Hold weapons (taser, clipper)
  const activeWeapon = findWeapon(state.activeWeaponId);
  if (pointerState.active && activeWeapon?.mode === 'hold' && state.started && !state.ko) {
    const ndc = clientToNDC(pointerState.lastX, pointerState.lastY);
    const worldPt = arena.screenToWorldOnPlane(ndc.x, ndc.y, 0);
    const hitInfo = raycastBoss(ndc.x, ndc.y);
    weaponSystem.updateHoldWeapon(state.activeWeaponId, rawDt, {
      active: true,
      ndcX: ndc.x,
      ndcY: ndc.y,
      worldPoint: worldPt,
      hitInfo,
    });
  }

  // Combo decay
  if (state.combo > 0) {
    state.comboTimer -= rawDt;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      syncHUD();
    }
  }

  // Rage timer
  if (state.rageActive) {
    state.rageTimer -= rawDt;
    state.rage = Math.max(0, (state.rageTimer / RAGE_DURATION_SEC) * 100);
    if (state.rageTimer <= 0) {
      state.rageActive = false;
      state.rage = 0;
      arena.setRageMode(false);
      boss.setRageAura(false);
    }
    syncHUD();
  }

  // Idle taunt timer
  if (state.started && !state.ko) {
    state.idleTauntTimer -= rawDt;
    if (state.idleTauntTimer <= 0) {
      state.idleTauntTimer = 7 + Math.random() * 5;
      ui.showSpeechBubble('idle', 2200);
      playThrottledGrunt('taunt', 800);
    }
  }

  // Throttled leaderboard score sync
  if (state.scoreDirty) {
    syncScore(false);
  }

  // Slow-motion KO timer
  let simDt = rawDt;
  if (state.slowMoTimer > 0) {
    state.slowMoTimer -= rawDt;
    simDt = rawDt * state.slowMoScale;
    if (state.slowMoTimer <= 0) {
      state.slowMoScale = 1;
    }
  }

  // Hit-stop micro-freeze
  let physicsDt = simDt;
  if (state.hitStopTimer > 0) {
    state.hitStopTimer -= rawDt;
    physicsDt = 0;
  }

  arena.setCameraFocus?.(boss.getPosition());
  if (state.started && !state.ko && !state.loading) {
    boss.setEquippedWeapon?.(state.activeWeaponId, pointerState.lastWorld || boss.getPosition());
  }
  arena.update(rawDt);
  if (physicsDt > 0) {
    boss.update(physicsDt);
  }
  weaponSystem.update(simDt);
  vfx.update(simDt);

  const headTop = boss.getHeadTopPosition();
  if (headTop) {
    const screenHead = arena.worldToScreen(headTop);
    ui.updateSpeechBubblePosition(screenHead.x, screenHead.y);
  }

  if (typeof arena.render === 'function') {
    arena.render();
  } else {
    arena.renderer.render(arena.scene, arena.camera);
  }
}

requestAnimationFrame(tick);

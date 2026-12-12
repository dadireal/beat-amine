export const BOSS_LEVELS = [
  {
    level: 1,
    nameAr: 'أمين الكسول',
    nameEn: 'Chill Amine',
    hp: 250,
    reward: 120,
  },
  {
    level: 2,
    nameAr: 'أمين حق الـ Seen 👀',
    nameEn: 'Seen-Zone Amine',
    hp: 380,
    reward: 180,
  },
  {
    level: 3,
    nameAr: 'أمين نجم الريلز 🎬',
    nameEn: 'Reels Star Amine',
    hp: 520,
    reward: 260,
  },
  {
    level: 4,
    nameAr: 'أمين اللي ما يرد 📵',
    nameEn: 'Ghosting Amine',
    hp: 700,
    reward: 360,
  },
  {
    level: 5,
    nameAr: 'أمين الأسطوري 👑',
    nameEn: 'Supreme Amine',
    hp: 950,
    reward: 500,
  },
];

export function getBossConfig(level) {
  const idx = Math.max(1, Math.floor(level)) - 1;
  if (idx < BOSS_LEVELS.length) {
    return BOSS_LEVELS[idx];
  }
  const extra = idx - (BOSS_LEVELS.length - 1);
  const base = BOSS_LEVELS[BOSS_LEVELS.length - 1];
  return {
    level: idx + 1,
    nameAr: `أمين الأسطوري +${extra}`,
    nameEn: `Supreme Amine +${extra}`,
    hp: base.hp + extra * 280,
    reward: base.reward + extra * 150,
  };
}

const SPEECH_LINES = {
  idle: [
    { ar: 'عملتلك Seen بالغلط! 👀', en: 'Left you on Seen by accident! 👀' },
    { ar: 'نزّل الستوري يا عم! 📸', en: 'Post the story already! 📸' },
    { ar: 'ما شفت رسالتك والله! 📵', en: "Swear I didn't see your DM! 📵" },
    { ar: 'اعمل لايك للريل الجديد! 🎬', en: 'Like my new Reel bro! 🎬' },
  ],
  slap: [
    { ar: 'آآآخ! خربت الفلتر! 😵', en: 'OUCH! You ruined my filter! 😵' },
    { ar: 'لا تعمل أنفولو! 😭', en: "Don't unfollow me!! 😭" },
    { ar: 'خلاص برد على رسايلك! 🤕', en: "Okay I'll reply to your DMs! 🤕" },
    { ar: 'يدي ثقيلة يا مجرم! 💢', en: 'Bro chill with the slaps! 💢' },
  ],
  headshot: [
    { ar: 'رأسي يلففف! 💫', en: 'My head is spinning! 💫' },
    { ar: 'نسيت باسوورد الإنستا! 🤯', en: 'Forgot my Insta password! 🤯' },
    { ar: 'ضربة قاضية في الجمجمة! 😵‍💫', en: 'CRITICAL HEADSHOT! 😵‍💫' },
  ],
  grab: [
    { ar: 'نزّلني يا مجنون! 😨', en: 'Put me down!! 😨' },
    { ar: 'بسوي لك بلوك! 📵', en: "I'm blocking you!! 📵" },
    { ar: 'لا ترمينييي! 😱', en: "Don't throw me!! 😱" },
  ],
  wallSlam: [
    { ar: 'ظهري انكسر! 💥', en: 'My back!! 💥' },
    { ar: 'الجدار صلببب! 🧱', en: 'Hard wall!! 🧱' },
    { ar: 'طاح الستوري من الصدمة! 🚑', en: 'Dropped my phone on impact! 🚑' },
  ],
  hairPop: [
    { ar: 'شعري أهم من الفولو! 😱', en: 'MY HAIR > FOLLOWERS! 😱' },
    { ar: 'شعري طااار!! 😱', en: 'MY HAIR FLEW OFF!! 😱' },
  ],
  shakeCoins: [
    { ar: 'خلاص خذ الفلوس ووقف! 🪙', en: 'Take the coins and stop shaking! 🪙' },
    { ar: 'جيبي فاضي يا عم! 💸', en: 'My pockets are empty bro! 💸' },
  ],
  lowHp: [
    { ar: 'ارحمني... بعطيك شير وستوري! 🏳️', en: 'Mercy... I will repost your story! 🏳️' },
    { ar: 'لا أنفولو أرجوك! 🙏', en: 'No unfollow please! 🙏' },
  ],
  ko: [
    { ar: 'تم تسجيل الخروج... 💫', en: 'Logging... out... 💫' },
    { ar: 'أمين سقط بالضربة القاضية! 🏳️', en: 'Amine is K.O.! 🏳️' },
  ],
  rope: [
    { ar: 'نزّلني! لست بينياتا! 🪢', en: "Let me down! I'm not a piñata! 🪢" },
    { ar: 'السقف بيدور فيني! 😵‍💫', en: 'Swinging like crazy!! 😵‍💫' },
  ],
  chair: [
    { ar: 'وقّف الكرسي بموت دوخة! 🪑', en: 'Stop the chair!! 🪑' },
    { ar: 'صرت مروحة مكتب! 🌀', en: "I'm a ceiling fan now! 🌀" },
  ],
  shave: [
    { ar: 'صلعتني يا مجرم!! 🥚', en: 'YOU SHAVED ME BALD!! 🥚' },
    { ar: 'وين راحت قصتي؟! 😱', en: 'Where did my hair go?! 😱' },
  ],
  skin: [
    { ar: 'إيش رأيك باللوك الجديد؟ ✨', en: 'How is the new drip?! ✨' },
    { ar: 'ستايل جديد للإنستغرام! 📸', en: 'Fresh fit for IG! 📸' },
  ],
};

const TEXTS = {
  ar: {
    startTitle: 'اضغط للبدء! 👊',
    startSubtitle: 'صديقنا على إنستغرام جاهز للضرب! 😂',
    startCta: 'ابدأ ضرب أمين!',
    loading: 'جاري تحميل أمين...',
    dockTitle: 'اختر سلاحك',
    unlockAll: 'فتح الكل',
    allUnlocked: 'الكل مفتوح ✓',
    koTitle: 'تم سحق أمين! 🏆',
    koSubtitle: 'Amine Knocked Out!',
    koHits: 'الضربات',
    koCombo: 'أعلى كومبو',
    koReward: 'المكافأة',
    nextBoss: 'أمين المستوى التالي!',
    free: 'مجاني',
    owned: 'مملوك',
    rageActive: 'وضع الغضب 2x!',
    settingsTitle: 'الإعدادات',
    themeLabel: 'الجو',
    muteLabel: 'الصوت',
    reloadLabel: 'تحديث',
    resetLabel: 'إعادة',
    langBtn: 'EN',
    lbTitle: '🏆 لوحة الأصدقاء',
    namePlaceholder: 'اكتب اسمك...',
    saveName: 'حفظ',
    shopTitle: '🛒 المتجر والتطوير',
    tabUpgrades: 'التطويرات',
    tabSkins: 'سكنات أمين',
    maxed: 'MAX ✓',
    equip: 'تفعيل',
    equipped: 'مُفعّل ✓',
    cutRope: '✂️ فك الحبل',
    untieChair: '🪑 فك الكرسي',
    regrowHair: '🌱 إنبات الشعر',
    hitsWord: 'ضربة',
    koWord: 'K.O',
    dmgWord: 'ضرر',
  },
  en: {
    startTitle: 'Beat Amine 3D! 👊',
    startSubtitle: 'Our Instagram buddy is ready! 😂',
    startCta: 'Beat Amine!',
    loading: 'Loading Amine...',
    dockTitle: 'Choose Weapon',
    unlockAll: 'Unlock All',
    allUnlocked: 'All Open ✓',
    koTitle: 'Amine Knocked Out! 🏆',
    koSubtitle: 'تم سحق أمين! 🏆',
    koHits: 'Hits',
    koCombo: 'Max Combo',
    koReward: 'Reward',
    nextBoss: 'Next Amine Level!',
    free: 'FREE',
    owned: 'OWNED',
    rageActive: 'RAGE MODE 2x!',
    settingsTitle: 'Settings',
    themeLabel: 'Theme',
    muteLabel: 'Sound',
    reloadLabel: 'Reload',
    resetLabel: 'Reset',
    langBtn: 'AR',
    lbTitle: '🏆 Friends Leaderboard',
    namePlaceholder: 'Your name...',
    saveName: 'Save',
    shopTitle: '🛒 Shop & Upgrades',
    tabUpgrades: 'Upgrades',
    tabSkins: 'Amine Skins',
    maxed: 'MAX ✓',
    equip: 'Equip',
    equipped: 'Active ✓',
    cutRope: '✂️ Cut Rope',
    untieChair: '🪑 Untie Chair',
    regrowHair: '🌱 Regrow Hair',
    hitsWord: 'hits',
    koWord: 'K.O',
    dmgWord: 'DMG',
  },
};

const THEME_ICONS = {
  sunny: '☀️',
  sunset: '🌆',
  neon: '🌃',
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createUI(options = {}) {
  const {
    onSelectWeapon = () => {},
    onUnlockAll = () => {},
    onToggleTheme = () => {},
    onToggleMute = () => {},
    onToggleLang = () => {},
    onReloadCharacter = () => {},
    onResetBoss = () => {},
    onStart = () => {},
    onNextBoss = () => {},
    onOpenLeaderboard = () => {},
    onSavePlayerName = () => {},
    onOpenShop = () => {},
    onUpgradeWeapon = () => {},
    onSelectSkin = () => {},
    onCutRope = () => {},
    onUntieChair = () => {},
    onRegrowHair = () => {},
  } = options;

  let lang = 'ar';
  let speechTimer = null;
  let flashTimer = null;
  let bannerTimer = null;
  let lastWeaponRenderKey = '';
  let edgeObserver = null;
  const recentFloats = [];

  const el = {
    body: document.body,
    screenFlash: document.getElementById('screen-flash'),
    rageBorder: document.getElementById('rage-border'),
    comboBanner: document.getElementById('combo-banner'),
    floatingLayer: document.getElementById('floating-layer'),
    speechBubble: document.getElementById('speech-bubble'),
    speechText: document.getElementById('speech-text'),
    bossLevel: document.getElementById('boss-level'),
    bossName: document.getElementById('boss-name'),
    hpTrail: document.getElementById('hp-trail'),
    hpFill: document.getElementById('hp-fill'),
    hpText: document.getElementById('hp-text'),
    coinsVal: document.getElementById('coins-val'),
    rageFill: document.getElementById('rage-fill'),
    rageLabel: document.getElementById('rage-label'),
    comboBadge: document.getElementById('combo-badge'),
    comboCount: document.getElementById('combo-count'),
    btnSettings: document.getElementById('btn-settings'),
    settingsPopover: document.getElementById('settings-popover'),
    settingsTitle: document.getElementById('settings-title'),
    btnTheme: document.getElementById('btn-theme'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    btnMute: document.getElementById('btn-mute'),
    muteIcon: document.getElementById('mute-icon'),
    muteLabel: document.getElementById('mute-label'),
    btnLang: document.getElementById('btn-lang'),
    langLabel: document.getElementById('lang-label'),
    btnReload: document.getElementById('btn-reload'),
    reloadLabel: document.getElementById('reload-label'),
    btnReset: document.getElementById('btn-reset'),
    resetLabel: document.getElementById('reset-label'),
    bottomDock: document.getElementById('bottom-dock'),
    dockTitle: document.getElementById('dock-title'),
    weaponTip: document.getElementById('weapon-tip'),
    btnUnlockAll: document.getElementById('btn-unlock-all'),
    unlockAllLabel: document.getElementById('unlock-all-label'),
    btnDockPrev: document.getElementById('btn-dock-prev'),
    btnDockNext: document.getElementById('btn-dock-next'),
    weaponList: document.getElementById('weapon-list'),
    startOverlay: document.getElementById('start-overlay'),
    startTitle: document.getElementById('start-title'),
    startSubtitle: document.getElementById('start-subtitle'),
    loadingStatus: document.getElementById('loading-status'),
    loadingText: document.getElementById('loading-text'),
    btnStart: document.getElementById('btn-start'),
    startCtaText: document.getElementById('start-cta-text'),
    koOverlay: document.getElementById('ko-overlay'),
    koTitle: document.getElementById('ko-title'),
    koSubtitle: document.getElementById('ko-subtitle'),
    koHitsLabel: document.getElementById('ko-hits-label'),
    koHitsVal: document.getElementById('ko-hits-val'),
    koComboLabel: document.getElementById('ko-combo-label'),
    koComboVal: document.getElementById('ko-combo-val'),
    koRewardLabel: document.getElementById('ko-reward-label'),
    koReward: document.getElementById('ko-reward'),
    btnNextBoss: document.getElementById('btn-next-boss'),
    nextBossText: document.getElementById('next-boss-text'),
    prankPill: document.getElementById('prank-pill'),
    btnLeaderboard: document.getElementById('btn-leaderboard'),
    leaderboardOverlay: document.getElementById('leaderboard-overlay'),
    lbTitle: document.getElementById('lb-title'),
    btnCloseLeaderboard: document.getElementById('btn-close-leaderboard'),
    playerNameInput: document.getElementById('player-name-input'),
    btnSaveName: document.getElementById('btn-save-name'),
    leaderboardList: document.getElementById('leaderboard-list'),
    btnShop: document.getElementById('btn-shop'),
    shopOverlay: document.getElementById('shop-overlay'),
    shopTitle: document.getElementById('shop-title'),
    shopCoinsVal: document.getElementById('shop-coins-val'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    tabUpgrades: document.getElementById('tab-upgrades'),
    tabUpgradesLabel: document.getElementById('tab-upgrades-label'),
    tabSkins: document.getElementById('tab-skins'),
    tabSkinsLabel: document.getElementById('tab-skins-label'),
    shopUpgradesList: document.getElementById('shop-upgrades-list'),
    shopSkinsList: document.getElementById('shop-skins-list'),
  };

  // Conditional Popover API polyfill / fallback
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://cdn.jsdelivr.net/npm/@oddbird/popover-polyfill@0.7.0/+esm').catch(() => {});
    el.btnSettings?.addEventListener('click', () => {
      el.settingsPopover?.classList.toggle('is-open');
    });
  }

  function closePopoverIfOpen() {
    if (el.settingsPopover?.matches?.(':popover-open')) {
      el.settingsPopover.hidePopover?.();
    }
    el.settingsPopover?.classList.remove('is-open');
  }

  function applyLanguage() {
    const t = TEXTS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    el.body.classList.toggle('lang-ar', lang === 'ar');
    el.body.classList.toggle('lang-en', lang === 'en');

    el.startTitle.textContent = t.startTitle;
    el.startSubtitle.textContent = t.startSubtitle;
    el.startCtaText.textContent = t.startCta;
    el.loadingText.textContent = t.loading;
    el.koTitle.textContent = t.koTitle;
    el.koSubtitle.textContent = t.koSubtitle;
    el.koHitsLabel.textContent = t.koHits;
    el.koComboLabel.textContent = t.koCombo;
    el.koRewardLabel.textContent = t.koReward;
    el.nextBossText.textContent = t.nextBoss;

    if (el.settingsTitle) el.settingsTitle.textContent = t.settingsTitle;
    if (el.themeLabel) el.themeLabel.textContent = t.themeLabel;
    if (el.muteLabel) el.muteLabel.textContent = t.muteLabel;
    if (el.reloadLabel) el.reloadLabel.textContent = t.reloadLabel;
    if (el.resetLabel) el.resetLabel.textContent = t.resetLabel;
    if (el.langLabel) el.langLabel.textContent = t.langBtn;
    if (el.lbTitle) el.lbTitle.textContent = t.lbTitle;
    if (el.playerNameInput) el.playerNameInput.placeholder = t.namePlaceholder;
    if (el.btnSaveName) el.btnSaveName.textContent = t.saveName;
    if (el.shopTitle) el.shopTitle.textContent = t.shopTitle;
    if (el.tabUpgradesLabel) el.tabUpgradesLabel.textContent = t.tabUpgrades;
    if (el.tabSkinsLabel) el.tabSkinsLabel.textContent = t.tabSkins;
  }

  // Wire static HUD buttons
  el.btnTheme?.addEventListener('click', () => onToggleTheme());
  el.btnMute?.addEventListener('click', () => onToggleMute());
  el.btnLang?.addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLanguage();
    lastWeaponRenderKey = '';
    onToggleLang(lang);
  });
  el.btnReload?.addEventListener('click', () => {
    closePopoverIfOpen();
    onReloadCharacter();
  });
  el.btnReset?.addEventListener('click', () => {
    closePopoverIfOpen();
    onResetBoss();
  });
  el.btnUnlockAll?.addEventListener('click', () => onUnlockAll());
  el.btnStart?.addEventListener('click', () => onStart());
  el.startOverlay?.addEventListener('click', (e) => {
    if (!el.btnStart.classList.contains('hidden') && e.target === el.startOverlay) {
      onStart();
    }
  });
  el.btnNextBoss?.addEventListener('click', () => onNextBoss());

  // Leaderboard & Shop Modal wiring
  el.btnLeaderboard?.addEventListener('click', () => {
    closePopoverIfOpen();
    onOpenLeaderboard();
  });
  el.btnCloseLeaderboard?.addEventListener('click', () => {
    el.leaderboardOverlay?.classList.add('hidden');
  });
  el.leaderboardOverlay?.addEventListener('click', (e) => {
    if (e.target === el.leaderboardOverlay) {
      el.leaderboardOverlay.classList.add('hidden');
    }
  });
  el.btnSaveName?.addEventListener('click', () => {
    onSavePlayerName(el.playerNameInput?.value || '');
  });
  el.playerNameInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      onSavePlayerName(el.playerNameInput?.value || '');
    }
  });

  el.btnShop?.addEventListener('click', () => {
    closePopoverIfOpen();
    onOpenShop();
  });
  el.btnCloseShop?.addEventListener('click', () => {
    el.shopOverlay?.classList.add('hidden');
  });
  el.shopOverlay?.addEventListener('click', (e) => {
    if (e.target === el.shopOverlay) {
      el.shopOverlay.classList.add('hidden');
    }
  });
  el.tabUpgrades?.addEventListener('click', () => {
    el.tabUpgrades.classList.add('active');
    el.tabUpgrades.setAttribute('aria-selected', 'true');
    el.tabSkins.classList.remove('active');
    el.tabSkins.setAttribute('aria-selected', 'false');
    el.shopUpgradesList?.classList.remove('hidden');
    el.shopSkinsList?.classList.add('hidden');
  });
  el.tabSkins?.addEventListener('click', () => {
    el.tabSkins.classList.add('active');
    el.tabSkins.setAttribute('aria-selected', 'true');
    el.tabUpgrades.classList.remove('active');
    el.tabUpgrades.setAttribute('aria-selected', 'false');
    el.shopSkinsList?.classList.remove('hidden');
    el.shopUpgradesList?.classList.add('hidden');
  });

  // Wire Weapon Carousel Arrows, Mouse Wheel & Drag-to-Scroll
  el.btnDockPrev?.addEventListener('click', () => {
    el.weaponList.scrollBy({ left: -175, behavior: 'smooth' });
  });
  el.btnDockNext?.addEventListener('click', () => {
    el.weaponList.scrollBy({ left: 175, behavior: 'smooth' });
  });

  el.bottomDock?.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      el.weaponList.scrollLeft += (e.deltaY || e.deltaX) * 1.1;
    },
    { passive: false }
  );

  let dockDragActive = false;
  let dockDragStartX = 0;
  let dockStartScrollLeft = 0;
  let dockDragged = false;
  let suppressNextCardClick = false;

  el.weaponList?.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    dockDragActive = true;
    dockDragged = false;
    dockDragStartX = e.clientX;
    dockStartScrollLeft = el.weaponList.scrollLeft;
    el.weaponList.classList.add('dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!dockDragActive) return;
    const dx = e.clientX - dockDragStartX;
    if (Math.abs(dx) > 7) {
      dockDragged = true;
    }
    if (dockDragged) {
      el.weaponList.scrollLeft = dockStartScrollLeft - dx;
    }
  });

  function endDockDrag() {
    if (!dockDragActive) return;
    dockDragActive = false;
    el.weaponList.classList.remove('dragging');
    if (dockDragged) {
      suppressNextCardClick = true;
      setTimeout(() => {
        suppressNextCardClick = false;
      }, 60);
    }
  }

  window.addEventListener('pointerup', endDockDrag);
  window.addEventListener('pointercancel', endDockDrag);

  function setupScrollFadeFallback() {
    if (CSS.supports('animation-timeline: scroll(self inline)')) return;
    edgeObserver?.disconnect();
    const first = el.weaponList.firstElementChild;
    const last = el.weaponList.lastElementChild;
    if (!first || !last) return;

    edgeObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === first) {
            el.weaponList.classList.toggle('more-start', !entry.isIntersecting);
          } else if (entry.target === last) {
            el.weaponList.classList.toggle('more-end', !entry.isIntersecting);
          }
        }
      },
      { root: el.weaponList, threshold: 0.9 }
    );
    edgeObserver.observe(first);
    edgeObserver.observe(last);
  }

  applyLanguage();

  function renderWeapons(weapons, unlockedSet, activeWeaponId, weaponLevels = {}) {
    const list = Array.isArray(weapons) ? weapons : Object.values(weapons || {});
    const allUnlocked = list.length > 0 && list.every((w) => unlockedSet.has(w.id));
    const t = TEXTS[lang];
    el.unlockAllLabel.textContent = allUnlocked ? t.allUnlocked : t.unlockAll;

    const activeWeapon = list.find((w) => w.id === activeWeaponId);
    if (activeWeapon) {
      el.dockTitle.textContent =
        lang === 'ar'
          ? activeWeapon.nameAr || activeWeapon.name || t.dockTitle
          : activeWeapon.nameEn || activeWeapon.name || t.dockTitle;
      if (el.weaponTip) {
        el.weaponTip.textContent =
          lang === 'ar'
            ? activeWeapon.descAr || ''
            : activeWeapon.descEn || '';
      }
    }

    const renderKey = `${lang}|${activeWeaponId}|${list.map((w) => `${w.id}:${unlockedSet.has(w.id)}:${weaponLevels[w.id] || 1}`).join(',')}`;
    if (renderKey === lastWeaponRenderKey) return;
    lastWeaponRenderKey = renderKey;

    el.weaponList.innerHTML = '';
    for (const w of list) {
      const isUnlocked = unlockedSet.has(w.id) || (w.cost ?? 0) <= 0;
      const isActive = w.id === activeWeaponId;
      const lv = weaponLevels[w.id] || 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `weapon-card ${isUnlocked ? 'unlocked' : 'locked'} ${isActive ? 'active' : ''}`;
      btn.dataset.weaponId = w.id;

      const icon = document.createElement('span');
      icon.className = 'weapon-icon';
      icon.textContent = w.icon || '🥊';

      const name = document.createElement('span');
      name.className = 'weapon-name';
      name.textContent = lang === 'ar' ? w.nameAr || w.name || w.id : w.nameEn || w.name || w.id;

      const cost = document.createElement('span');
      cost.className = 'weapon-cost';
      if (isUnlocked) {
        if (lv > 1) {
          cost.textContent = `Lv.${lv}`;
        } else {
          cost.textContent = (w.cost ?? 0) === 0 ? t.free : t.owned;
        }
      } else {
        cost.textContent = `🪙 ${w.cost}`;
      }

      btn.append(icon, name, cost);
      btn.addEventListener('click', (e) => {
        if (suppressNextCardClick) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        onSelectWeapon(w.id);
      });
      el.weaponList.appendChild(btn);
    }

    setupScrollFadeFallback();
  }

  function renderPrankPill(prankState = {}) {
    if (!el.prankPill) return;
    const { ropeHung = false, chairTied = false, isBald = false } = prankState || {};
    const t = TEXTS[lang];
    el.prankPill.innerHTML = '';

    const chips = [];
    if (ropeHung) chips.push({ label: t.cutRope, fn: onCutRope });
    if (chairTied) chips.push({ label: t.untieChair, fn: onUntieChair });
    if (isBald) chips.push({ label: t.regrowHair, fn: onRegrowHair });

    if (chips.length === 0) {
      el.prankPill.classList.add('hidden');
      return;
    }

    el.prankPill.classList.remove('hidden');
    for (const c of chips) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prank-chip';
      btn.textContent = c.label;
      btn.addEventListener('click', () => c.fn());
      el.prankPill.appendChild(btn);
    }
  }

  function updateHUD(state = {}) {
    const {
      level = 1,
      hp = 250,
      maxHp = 250,
      coins = 0,
      combo = 0,
      rage = 0,
      rageActive = false,
      muted = false,
      theme = 'sunny',
      weapons = [],
      unlockedWeapons = new Set(['hand']),
      activeWeaponId = 'hand',
      weaponLevels = {},
      prankState = {},
    } = state;

    const bossCfg = getBossConfig(level);
    el.bossLevel.textContent = `Lv.${bossCfg.level}`;
    el.bossName.textContent = lang === 'ar' ? bossCfg.nameAr : bossCfg.nameEn;

    const clampedHp = Math.max(0, Math.ceil(hp));
    const pct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
    el.hpFill.style.width = `${pct}%`;
    el.hpTrail.style.width = `${pct}%`;
    el.hpText.textContent = `${clampedHp} / ${Math.ceil(maxHp)}`;

    el.coinsVal.textContent = Math.floor(coins).toLocaleString('en-US');

    if (combo > 1) {
      el.comboBadge.classList.remove('hidden');
      el.comboCount.textContent = `x${combo}`;
    } else {
      el.comboBadge.classList.add('hidden');
    }

    const ragePct = Math.max(0, Math.min(100, Math.round(rage)));
    el.rageFill.style.width = `${ragePct}%`;
    el.rageFill.classList.toggle('active', rageActive);
    el.rageBorder.classList.toggle('hidden', !rageActive);
    el.rageLabel.textContent = rageActive ? `🔥 ${TEXTS[lang].rageActive}` : `🔥 ${ragePct}%`;

    if (el.muteIcon) el.muteIcon.textContent = muted ? '🔇' : '🔊';
    if (el.themeIcon) el.themeIcon.textContent = THEME_ICONS[theme] || '☀️';

    renderPrankPill(prankState);

    if (weapons && (Array.isArray(weapons) ? weapons.length > 0 : Object.keys(weapons).length > 0)) {
      renderWeapons(weapons, unlockedWeapons, activeWeaponId, weaponLevels);
    }
  }

  function spawnFloatingText(screenX, screenY, text, type = 'normal') {
    if (!el.floatingLayer || !Number.isFinite(screenX) || !Number.isFinite(screenY)) return;

    const now = performance.now();
    while (recentFloats.length > 0 && now - recentFloats[0].t > 750) {
      recentFloats.shift();
    }

    let yOffset = 0;
    for (const prev of recentFloats) {
      if (Math.abs(prev.x - screenX) < 68 && Math.abs(prev.y - (screenY + yOffset)) < 30) {
        yOffset -= 28;
      }
    }

    const finalX = Math.max(46, Math.min(window.innerWidth - 46, screenX + (Math.random() - 0.5) * 24));
    const finalY = Math.max(105, Math.min(window.innerHeight - 150, screenY + yOffset));

    recentFloats.push({ x: finalX, y: finalY, t: now });
    if (recentFloats.length > 12) recentFloats.shift();

    const node = document.createElement('div');
    node.className = `float-pop ${type}`;
    node.textContent = text;
    node.style.left = `${finalX}px`;
    node.style.top = `${finalY}px`;
    el.floatingLayer.appendChild(node);
    setTimeout(() => {
      node.remove();
    }, 1150);
  }

  function showComboBanner(text, durationMs = 1350) {
    if (!el.comboBanner || !text) return;
    el.comboBanner.textContent = text;
    el.comboBanner.classList.remove('hidden');
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      el.comboBanner.classList.add('hidden');
    }, durationMs);
  }

  function showSpeechBubble(categoryOrText, durationMs = 2200) {
    if (!el.speechBubble) return;
    let text = '';
    if (typeof categoryOrText === 'string' && SPEECH_LINES[categoryOrText]) {
      const line = pickRandom(SPEECH_LINES[categoryOrText]);
      text = lang === 'ar' ? line.ar : line.en;
    } else if (categoryOrText && typeof categoryOrText === 'object') {
      text = lang === 'ar' ? categoryOrText.ar || categoryOrText.en || '' : categoryOrText.en || categoryOrText.ar || '';
    } else {
      text = String(categoryOrText || '');
    }

    if (!text) return;
    el.speechText.textContent = text;
    el.speechBubble.classList.remove('hidden');

    if (speechTimer) clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
      el.speechBubble.classList.add('hidden');
    }, durationMs);
  }

  function updateSpeechBubblePosition(screenX, screenY) {
    if (!el.speechBubble || el.speechBubble.classList.contains('hidden')) return;
    if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return;
    const clampedX = Math.max(95, Math.min(window.innerWidth - 95, screenX));
    const clampedY = Math.max(110, Math.min(window.innerHeight - 165, screenY - 18));
    el.speechBubble.style.left = `${clampedX}px`;
    el.speechBubble.style.top = `${clampedY}px`;
  }

  function showKO({ reward = 0, level = 1, hits = 0, maxCombo = 0 } = {}) {
    const cfg = getBossConfig(level);
    el.koReward.textContent = `+${Math.round(reward)} 🪙`;
    el.koHitsVal.textContent = `${hits}`;
    el.koComboVal.textContent = `x${maxCombo}`;
    el.koSubtitle.textContent =
      lang === 'ar' ? `${cfg.nameAr} — سقط بالضربة القاضية!` : `${cfg.nameEn} — Knocked Out!`;
    el.koOverlay.classList.remove('hidden');
  }

  function hideKO() {
    el.koOverlay.classList.add('hidden');
  }

  function setLoading(isLoading, errorText = '') {
    if (errorText) {
      el.loadingStatus.classList.remove('hidden');
      el.loadingText.textContent = errorText;
      el.btnStart.classList.add('hidden');
      return;
    }
    if (isLoading) {
      el.loadingStatus.classList.remove('hidden');
      el.loadingText.textContent = TEXTS[lang].loading;
      el.btnStart.classList.add('hidden');
    } else {
      el.loadingStatus.classList.add('hidden');
      el.btnStart.classList.remove('hidden');
    }
  }

  function hideStartOverlay() {
    el.startOverlay.classList.add('hidden');
  }

  function flashScreen(color = 'rgba(255, 255, 255, 0.45)', durationMs = 95) {
    if (!el.screenFlash) return;
    el.screenFlash.style.background = color;
    el.screenFlash.classList.add('active');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      el.screenFlash.classList.remove('active');
    }, durationMs);
  }

  function renderLeaderboard(players = [], selfId = '') {
    if (!el.leaderboardList) return;
    const t = TEXTS[lang];
    el.leaderboardList.innerHTML = '';

    players.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = `lb-row ${p.id === selfId ? 'is-self' : ''}`;

      const left = document.createElement('div');
      left.className = 'lb-left';

      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      rank.textContent = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

      const info = document.createElement('div');
      info.className = 'lb-info';

      const name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = p.name || 'Player';

      const sub = document.createElement('span');
      sub.className = 'lb-sub';
      sub.textContent = `${p.hits || 0} ${t.hitsWord} • ${p.kos || 0} ${t.koWord}`;

      info.append(name, sub);
      left.append(rank, info);

      const score = document.createElement('span');
      score.className = 'lb-score';
      score.textContent = Math.floor(p.score || 0).toLocaleString('en-US');

      row.append(left, score);
      el.leaderboardList.appendChild(row);
    });
  }

  function openLeaderboard(players = [], { playerId = '', playerName = '' } = {}) {
    if (el.playerNameInput) {
      el.playerNameInput.value = playerName || '';
    }
    renderLeaderboard(players, playerId);
    el.leaderboardOverlay?.classList.remove('hidden');
  }

  function renderShop({
    coins = 0,
    weapons = [],
    unlockedWeapons = new Set(),
    weaponLevels = {},
    maxWeaponLevel = 5,
    getUpgradeCost = () => null,
    skins = [],
    unlockedSkins = new Set(['default']),
    activeSkinId = 'default',
  } = {}) {
    const t = TEXTS[lang];
    if (el.shopCoinsVal) {
      el.shopCoinsVal.textContent = Math.floor(coins).toLocaleString('en-US');
    }

    if (el.shopUpgradesList) {
      el.shopUpgradesList.innerHTML = '';
      const list = (Array.isArray(weapons) ? weapons : Object.values(weapons || {})).filter(
        (w) => w.mode !== 'toggle' && (unlockedWeapons.has(w.id) || (w.cost ?? 0) <= 0)
      );

      for (const w of list) {
        const lv = weaponLevels[w.id] || 1;
        const cost = getUpgradeCost(w.id, lv);
        const dmg = Math.round((w.baseDamage || 0) * (1 + (lv - 1) * 0.28));

        const row = document.createElement('div');
        row.className = 'shop-row';

        const left = document.createElement('div');
        left.className = 'shop-left';

        const icon = document.createElement('span');
        icon.className = 'shop-icon';
        icon.textContent = w.icon || '🥊';

        const info = document.createElement('div');
        info.className = 'shop-info';

        const name = document.createElement('span');
        name.className = 'shop-name';
        name.textContent = lang === 'ar' ? w.nameAr || w.id : w.nameEn || w.id;

        const sub = document.createElement('span');
        sub.className = 'shop-sub';
        sub.textContent = `Lv.${lv}/${maxWeaponLevel} • ${dmg} ${t.dmgWord}`;

        info.append(name, sub);
        left.append(icon, info);

        const btn = document.createElement('button');
        btn.type = 'button';
        if (lv >= maxWeaponLevel || cost === null) {
          btn.className = 'shop-action-btn maxed';
          btn.disabled = true;
          btn.textContent = t.maxed;
        } else {
          btn.className = 'shop-action-btn';
          btn.textContent = `⬆️ ${cost} 🪙`;
          btn.addEventListener('click', () => onUpgradeWeapon(w.id));
        }

        row.append(left, btn);
        el.shopUpgradesList.appendChild(row);
      }
    }

    if (el.shopSkinsList) {
      el.shopSkinsList.innerHTML = '';
      for (const s of skins) {
        const isUnlocked = unlockedSkins.has(s.id) || (s.cost ?? 0) <= 0;
        const isActive = s.id === activeSkinId;

        const row = document.createElement('div');
        row.className = 'shop-row';

        const left = document.createElement('div');
        left.className = 'shop-left';

        const icon = document.createElement('span');
        icon.className = 'shop-icon';
        icon.textContent = s.icon || '😎';

        const info = document.createElement('div');
        info.className = 'shop-info';

        const name = document.createElement('span');
        name.className = 'shop-name';
        name.textContent = lang === 'ar' ? s.nameAr || s.id : s.nameEn || s.id;

        const sub = document.createElement('span');
        sub.className = 'shop-sub';
        sub.textContent = isUnlocked ? t.owned : `🪙 ${s.cost}`;

        info.append(name, sub);
        left.append(icon, info);

        const btn = document.createElement('button');
        btn.type = 'button';
        if (isActive) {
          btn.className = 'shop-action-btn equipped';
          btn.disabled = true;
          btn.textContent = t.equipped;
        } else if (isUnlocked) {
          btn.className = 'shop-action-btn equip';
          btn.textContent = t.equip;
          btn.addEventListener('click', () => onSelectSkin(s.id));
        } else {
          btn.className = 'shop-action-btn';
          btn.textContent = `🪙 ${s.cost}`;
          btn.addEventListener('click', () => onSelectSkin(s.id));
        }

        row.append(left, btn);
        el.shopSkinsList.appendChild(row);
      }
    }
  }

  function openShop(shopData) {
    renderShop(shopData);
    el.shopOverlay?.classList.remove('hidden');
  }

  return {
    updateHUD,
    spawnFloatingText,
    showComboBanner,
    showSpeechBubble,
    updateSpeechBubblePosition,
    showKO,
    hideKO,
    setLoading,
    hideStartOverlay,
    flashScreen,
    openLeaderboard,
    renderLeaderboard,
    openShop,
    renderShop,
    getLang: () => lang,
    setLang: (nextLang) => {
      if (nextLang === 'ar' || nextLang === 'en') {
        lang = nextLang;
        applyLanguage();
        lastWeaponRenderKey = '';
      }
    },
  };
}

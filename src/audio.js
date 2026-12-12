// 100% Procedural Web Audio API synthesizer — zero external audio files.
// Includes DynamicsCompressor master bus, algorithmic room reverb, and formant cartoon voice grunts.

export function createAudio() {
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let dryBus = null;
  let reverbSend = null;
  let noiseBuffer = null;
  let muted = false;

  function createImpulseResponse(audioCtx, duration = 0.42, decay = 3.2) {
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.004, ctx.currentTime);
    compressor.release.setValueAtTime(0.14, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.9;

    dryBus = ctx.createGain();
    dryBus.gain.value = 1.0;

    reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.22;

    const convolver = ctx.createConvolver();
    convolver.buffer = createImpulseResponse(ctx, 0.42, 3.2);

    dryBus.connect(compressor);
    reverbSend.connect(convolver);
    convolver.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Pre-generate 1.5s white noise buffer
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 1.5);
    noiseBuffer = ctx.createBuffer(1, length, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
  }

  function setMuted(m) {
    muted = Boolean(m);
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(muted ? 0 : 0.9, ctx.currentTime);
    }
  }

  function isMuted() {
    return muted;
  }

  function ready() {
    if (muted) return false;
    const c = ensureContext();
    if (!c) return false;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
      return false;
    }
    return c.state === 'running';
  }

  function connectOut(node, wet = 0.2) {
    node.connect(dryBus);
    if (wet > 0 && reverbSend) {
      const send = ctx.createGain();
      send.gain.value = wet;
      node.connect(send);
      send.connect(reverbSend);
    }
  }

  function playNoise({
    duration = 0.12,
    filterType = 'bandpass',
    startFreq = 1000,
    endFreq = 1000,
    q = 1.5,
    gain = 0.4,
    delay = 0,
    wet = 0.18,
  }) {
    if (!ctx || !noiseBuffer || !dryBus) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, t);
    filter.frequency.setValueAtTime(Math.max(20, startFreq), t);
    if (endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, gain), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter);
    filter.connect(g);
    connectOut(g, wet);

    src.start(t);
    src.stop(t + duration + 0.03);
  }

  function playTone({
    type = 'sine',
    startFreq = 220,
    endFreq = 80,
    duration = 0.12,
    gain = 0.4,
    delay = 0,
    exp = true,
    wet = 0.18,
  }) {
    if (!ctx || !dryBus) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), t);
    if (endFreq !== startFreq) {
      if (exp) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
      } else {
        osc.frequency.linearRampToValueAtTime(Math.max(20, endFreq), t + duration);
      }
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, gain), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(g);
    connectOut(g, wet);

    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  function playSlap(power = 1) {
    if (!ready()) return;
    const p = Math.min(1.6, Math.max(0.5, power));
    // Meaty palm snap + sub thump + crisp air crack
    playNoise({
      duration: 0.075,
      filterType: 'bandpass',
      startFreq: 1650 * p,
      endFreq: 3200,
      q: 1.1,
      gain: 0.62 * Math.min(1.25, p),
      wet: 0.25,
    });
    playNoise({
      duration: 0.045,
      filterType: 'highpass',
      startFreq: 2800,
      endFreq: 4200,
      q: 0.7,
      gain: 0.35,
      wet: 0.2,
    });
    playTone({
      type: 'triangle',
      startFreq: 240 * p,
      endFreq: 62,
      duration: 0.095,
      gain: 0.52,
      wet: 0.15,
    });
  }

  function playPunch(power = 1) {
    if (!ready()) return;
    const p = Math.min(1.5, Math.max(0.6, power));
    playTone({
      type: 'sine',
      startFreq: 185 * p,
      endFreq: 36,
      duration: 0.2,
      gain: 0.78,
      wet: 0.22,
    });
    playNoise({
      duration: 0.12,
      filterType: 'lowpass',
      startFreq: 850,
      endFreq: 170,
      q: 0.9,
      gain: 0.55,
      wet: 0.2,
    });
    // Spring-boing tail
    playTone({
      type: 'triangle',
      startFreq: 190,
      endFreq: 390,
      duration: 0.11,
      gain: 0.22,
      delay: 0.055,
      wet: 0.28,
    });
    playTone({
      type: 'triangle',
      startFreq: 390,
      endFreq: 230,
      duration: 0.12,
      gain: 0.16,
      delay: 0.15,
      wet: 0.28,
    });
  }

  function playThrow() {
    if (!ready()) return;
    playNoise({
      duration: 0.14,
      filterType: 'bandpass',
      startFreq: 340,
      endFreq: 1450,
      q: 1.7,
      gain: 0.3,
      wet: 0.15,
    });
  }

  function playBatPing() {
    if (!ready()) return;
    // Aluminum bat CRACK + metallic PING!
    playNoise({
      duration: 0.05,
      filterType: 'bandpass',
      startFreq: 1800,
      endFreq: 900,
      q: 1.2,
      gain: 0.52,
      wet: 0.25,
    });
    playTone({
      type: 'sine',
      startFreq: 1185,
      endFreq: 1160,
      duration: 0.42,
      gain: 0.42,
      wet: 0.35,
    });
    playTone({
      type: 'sine',
      startFreq: 2840,
      endFreq: 2810,
      duration: 0.28,
      gain: 0.24,
      wet: 0.35,
    });
    playTone({
      type: 'triangle',
      startFreq: 220,
      endFreq: 75,
      duration: 0.11,
      gain: 0.45,
      wet: 0.15,
    });
  }

  function playMallet() {
    if (!ready()) return;
    // Heavy bonk + squeaky cartoon boing
    playTone({
      type: 'sine',
      startFreq: 155,
      endFreq: 40,
      duration: 0.2,
      gain: 0.72,
      wet: 0.22,
    });
    playNoise({
      duration: 0.085,
      filterType: 'lowpass',
      startFreq: 650,
      endFreq: 140,
      gain: 0.42,
    });
    playTone({
      type: 'triangle',
      startFreq: 310,
      endFreq: 620,
      duration: 0.11,
      gain: 0.34,
      delay: 0.035,
      wet: 0.3,
    });
    playTone({
      type: 'triangle',
      startFreq: 620,
      endFreq: 270,
      duration: 0.14,
      gain: 0.24,
      delay: 0.135,
      wet: 0.3,
    });
  }

  function playAnvilWhistle() {
    if (!ready()) return;
    // Classic downward cartoon slide-whistle
    playTone({
      type: 'sine',
      startFreq: 1580,
      endFreq: 310,
      duration: 0.4,
      gain: 0.26,
      wet: 0.35,
    });
  }

  function playAnvilClang() {
    if (!ready()) return;
    // Massive metallic CLANG!
    playTone({
      type: 'sine',
      startFreq: 130,
      endFreq: 28,
      duration: 0.32,
      gain: 0.8,
      wet: 0.25,
    });
    const partials = [415, 685, 1140, 1790];
    partials.forEach((f, idx) => {
      playTone({
        type: idx === 0 ? 'triangle' : 'sine',
        startFreq: f,
        endFreq: f * 0.985,
        duration: 0.55 - idx * 0.09,
        gain: 0.34 / (idx + 1),
        wet: 0.45,
      });
    });
    playNoise({
      duration: 0.12,
      filterType: 'bandpass',
      startFreq: 2400,
      endFreq: 700,
      q: 1.0,
      gain: 0.48,
      wet: 0.3,
    });
  }

  function playSplat() {
    if (!ready()) return;
    // Wet bubbly tomato/cream splat
    playNoise({
      duration: 0.16,
      filterType: 'bandpass',
      startFreq: 950,
      endFreq: 280,
      q: 1.4,
      gain: 0.55,
      wet: 0.22,
    });
    for (let i = 0; i < 4; i++) {
      const f = 190 + Math.random() * 260;
      playTone({
        type: 'sine',
        startFreq: f,
        endFreq: f * 1.45,
        duration: 0.05,
        gain: 0.22,
        delay: i * 0.025,
        wet: 0.25,
      });
    }
  }

  function playFuse() {
    if (!ready()) return;
    playNoise({
      duration: 0.28,
      filterType: 'highpass',
      startFreq: 3200,
      endFreq: 4800,
      q: 0.8,
      gain: 0.18,
      wet: 0.15,
    });
    playTone({
      type: 'square',
      startFreq: 1120,
      endFreq: 1480,
      duration: 0.05,
      gain: 0.07,
    });
  }

  function playExplosion() {
    if (!ready()) return;
    playTone({
      type: 'sine',
      startFreq: 120,
      endFreq: 22,
      duration: 0.6,
      gain: 0.88,
      wet: 0.3,
    });
    playNoise({
      duration: 0.65,
      filterType: 'lowpass',
      startFreq: 1600,
      endFreq: 105,
      q: 0.7,
      gain: 0.82,
      wet: 0.35,
    });
    playNoise({
      duration: 0.18,
      filterType: 'bandpass',
      startFreq: 2300,
      endFreq: 550,
      q: 1.0,
      gain: 0.42,
      wet: 0.25,
    });
  }

  function playRocketLaunch() {
    if (!ready()) return;
    playNoise({
      duration: 0.32,
      filterType: 'bandpass',
      startFreq: 260,
      endFreq: 1850,
      q: 1.1,
      gain: 0.45,
      wet: 0.28,
    });
    playTone({
      type: 'sawtooth',
      startFreq: 130,
      endFreq: 320,
      duration: 0.24,
      gain: 0.18,
      wet: 0.22,
    });
  }

  function playZapTick() {
    if (!ready()) return;
    const jitter = 0.85 + Math.random() * 0.45;
    playTone({
      type: 'sawtooth',
      startFreq: 240 * jitter,
      endFreq: 540 * jitter,
      duration: 0.055,
      gain: 0.24,
      wet: 0.22,
    });
    playNoise({
      duration: 0.05,
      filterType: 'bandpass',
      startFreq: 2900 * jitter,
      endFreq: 1600,
      q: 2.4,
      gain: 0.25,
      wet: 0.2,
    });
  }

  function playWallSlam(speed = 1) {
    if (!ready()) return;
    const s = Math.min(1.6, Math.max(0.5, speed / 7));
    playTone({
      type: 'sine',
      startFreq: 108,
      endFreq: 30,
      duration: 0.2,
      gain: 0.7 * s,
      wet: 0.26,
    });
    playNoise({
      duration: 0.14,
      filterType: 'lowpass',
      startFreq: 560,
      endFreq: 120,
      gain: 0.5 * s,
      wet: 0.24,
    });
  }

  function playCoin(combo = 1) {
    if (!ready()) return;
    const step = Math.min(combo - 1, 14);
    const pitchMul = Math.pow(2, step / 24);
    playTone({
      type: 'sine',
      startFreq: 987.77 * pitchMul,
      endFreq: 987.77 * pitchMul,
      duration: 0.06,
      gain: 0.24,
      exp: false,
      wet: 0.22,
    });
    playTone({
      type: 'sine',
      startFreq: 1318.51 * pitchMul,
      endFreq: 1318.51 * pitchMul,
      duration: 0.14,
      gain: 0.26,
      delay: 0.055,
      exp: false,
      wet: 0.25,
    });
  }

  // Expressive formant-filtered cartoon voice grunts
  function playBossGrunt(type = 'hurt') {
    if (!ready()) return;
    const t = ctx.currentTime;

    function triggerFormant({ startF, endF, dur, f1, f2, gain = 0.28, delay = 0, vibrato = false }) {
      const startTime = t + delay;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(startF, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endF), startTime + dur);

      if (vibrato) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 18;
        lfoGain.gain.value = 28;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(startTime);
        lfo.stop(startTime + dur + 0.02);
      }

      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.setValueAtTime(f1, startTime);
      bp1.Q.value = 4.5;

      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.setValueAtTime(f2, startTime);
      bp2.Q.value = 5.0;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, startTime);
      g.gain.linearRampToValueAtTime(gain, startTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

      osc.connect(bp1);
      osc.connect(bp2);
      bp1.connect(g);
      bp2.connect(g);
      connectOut(g, 0.22);

      osc.start(startTime);
      osc.stop(startTime + dur + 0.03);
    }

    if (type === 'heavy') {
      triggerFormant({ startF: 195, endF: 95, dur: 0.24, f1: 520, f2: 1080, gain: 0.34 });
    } else if (type === 'dizzy') {
      triggerFormant({ startF: 230, endF: 175, dur: 0.34, f1: 460, f2: 960, gain: 0.26, vibrato: true });
    } else if (type === 'grab') {
      triggerFormant({ startF: 230, endF: 360, dur: 0.16, f1: 720, f2: 1720, gain: 0.28 });
    } else if (type === 'taunt') {
      triggerFormant({ startF: 225, endF: 265, dur: 0.09, f1: 620, f2: 1550, gain: 0.22 });
      triggerFormant({ startF: 245, endF: 295, dur: 0.11, f1: 640, f2: 1620, gain: 0.22, delay: 0.12 });
    } else if (type === 'ko') {
      triggerFormant({ startF: 340, endF: 85, dur: 0.56, f1: 560, f2: 1220, gain: 0.34 });
    } else {
      // 'hurt'
      const pitch = 240 + Math.random() * 50;
      triggerFormant({ startF: pitch, endF: pitch * 0.72, dur: 0.14, f1: 680, f2: 1350, gain: 0.28 });
    }
  }

  function playKO() {
    if (!ready()) return;
    playExplosion();
    playBossGrunt('ko');
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone({
        type: 'triangle',
        startFreq: freq,
        endFreq: freq * 1.01,
        duration: idx === notes.length - 1 ? 0.42 : 0.11,
        gain: 0.3,
        delay: 0.12 + idx * 0.09,
        exp: false,
        wet: 0.32,
      });
    });
  }

  function playBuy() {
    if (!ready()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone({
        type: 'sine',
        startFreq: freq,
        endFreq: freq,
        duration: idx === 3 ? 0.22 : 0.08,
        gain: 0.25,
        delay: idx * 0.055,
        exp: false,
        wet: 0.25,
      });
    });
  }

  function playRage() {
    if (!ready()) return;
    playTone({
      type: 'sawtooth',
      startFreq: 140,
      endFreq: 560,
      duration: 0.42,
      gain: 0.25,
      wet: 0.3,
    });
    playTone({
      type: 'triangle',
      startFreq: 220,
      endFreq: 880,
      duration: 0.42,
      gain: 0.28,
      wet: 0.3,
    });
    playNoise({
      duration: 0.38,
      filterType: 'bandpass',
      startFreq: 400,
      endFreq: 2400,
      q: 1.4,
      gain: 0.24,
      wet: 0.25,
    });
  }

  function playClick() {
    if (!ready()) return;
    playTone({
      type: 'sine',
      startFreq: 880,
      endFreq: 460,
      duration: 0.035,
      gain: 0.18,
      wet: 0.1,
    });
  }

  function playPropClink(kind = 'wood') {
    if (!ready()) return;
    const jitter = 0.92 + Math.random() * 0.18;
    if (kind === 'ceramic' || kind === 'glass') {
      playTone({
        type: 'sine',
        startFreq: 1680 * jitter,
        endFreq: 1620 * jitter,
        duration: 0.14,
        gain: 0.2,
        wet: 0.25,
      });
      playTone({
        type: 'sine',
        startFreq: 2540 * jitter,
        endFreq: 2490 * jitter,
        duration: 0.1,
        gain: 0.12,
        wet: 0.25,
      });
    } else if (kind === 'metal') {
      playTone({
        type: 'triangle',
        startFreq: 940 * jitter,
        endFreq: 900 * jitter,
        duration: 0.16,
        gain: 0.22,
        wet: 0.28,
      });
      playTone({
        type: 'sine',
        startFreq: 1580 * jitter,
        endFreq: 1540 * jitter,
        duration: 0.12,
        gain: 0.14,
        wet: 0.28,
      });
    } else {
      // 'wood'
      playTone({
        type: 'triangle',
        startFreq: 340 * jitter,
        endFreq: 195 * jitter,
        duration: 0.08,
        gain: 0.26,
        wet: 0.18,
      });
      playNoise({
        duration: 0.045,
        filterType: 'bandpass',
        startFreq: 1100,
        endFreq: 650,
        q: 1.8,
        gain: 0.16,
        wet: 0.15,
      });
    }
  }

  function playClipperBuzz() {
    if (!ready()) return;
    const jitter = 0.96 + Math.random() * 0.08;
    playTone({
      type: 'sawtooth',
      startFreq: 118 * jitter,
      endFreq: 114 * jitter,
      duration: 0.075,
      gain: 0.22,
      exp: false,
      wet: 0.1,
    });
    playTone({
      type: 'square',
      startFreq: 236 * jitter,
      endFreq: 228 * jitter,
      duration: 0.07,
      gain: 0.1,
      exp: false,
      wet: 0.1,
    });
    playNoise({
      duration: 0.065,
      filterType: 'bandpass',
      startFreq: 1900,
      endFreq: 1500,
      q: 2.0,
      gain: 0.12,
      wet: 0.08,
    });
  }

  function playRopeWhoosh() {
    if (!ready()) return;
    playNoise({
      duration: 0.26,
      filterType: 'bandpass',
      startFreq: 280,
      endFreq: 1150,
      q: 1.5,
      gain: 0.34,
      wet: 0.22,
    });
    playTone({
      type: 'triangle',
      startFreq: 175,
      endFreq: 245,
      duration: 0.14,
      gain: 0.16,
      delay: 0.04,
      wet: 0.2,
    });
  }

  function playChairSpin() {
    if (!ready()) return;
    playNoise({
      duration: 0.24,
      filterType: 'bandpass',
      startFreq: 420,
      endFreq: 1350,
      q: 2.2,
      gain: 0.32,
      wet: 0.22,
    });
    playTone({
      type: 'sine',
      startFreq: 320,
      endFreq: 540,
      duration: 0.18,
      gain: 0.16,
      wet: 0.2,
    });
  }

  function playUpgrade() {
    if (!ready()) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, idx) => {
      playTone({
        type: 'triangle',
        startFreq: freq,
        endFreq: freq * 1.01,
        duration: idx === notes.length - 1 ? 0.26 : 0.08,
        gain: 0.24,
        delay: idx * 0.055,
        exp: false,
        wet: 0.28,
      });
    });
  }

  function playSkinUnlock() {
    if (!ready()) return;
    const notes = [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      playTone({
        type: 'sine',
        startFreq: freq,
        endFreq: freq,
        duration: idx === notes.length - 1 ? 0.32 : 0.09,
        gain: 0.26,
        delay: idx * 0.065,
        exp: false,
        wet: 0.32,
      });
    });
  }

  return {
    unlock,
    setMuted,
    isMuted,
    playSlap,
    playPunch,
    playThrow,
    playBatPing,
    playMallet,
    playAnvilWhistle,
    playAnvilClang,
    playSplat,
    playFuse,
    playExplosion,
    playRocketLaunch,
    playZapTick,
    playWallSlam,
    playCoin,
    playBossGrunt,
    playKO,
    playBuy,
    playRage,
    playClick,
    playPropClink,
    playClipperBuzz,
    playRopeWhoosh,
    playChairSpin,
    playUpgrade,
    playSkinUnlock,
  };
}

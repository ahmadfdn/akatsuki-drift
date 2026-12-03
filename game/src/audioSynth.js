// audioSynth.js — 100% offline procedural Web Audio API synthesizer for AKATSUKI DRIFT.
// Generates RPM boxer/rotary engine roar, slip-modulated tire screech, turbo whoosh,
// guardrail scrape crackle, countdown tones, lap chimes, and checkered-flag fanfare.

export function createAudioSynth() {
  let ctx = null, master = null, engA = null, engB = null, engGain = null, screechF = null, screechGain = null, boostGain = null;
  let muted = false, started = false;

  function ensureContext() {
    if (started) { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.26; master.connect(ctx.destination);

      const engFilter = ctx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 520;
      engGain = ctx.createGain(); engGain.gain.value = 0.001;
      engA = ctx.createOscillator(); engA.type = 'sawtooth'; engA.frequency.value = 68;
      engB = ctx.createOscillator(); engB.type = 'triangle'; engB.frequency.value = 136;
      engA.connect(engFilter); engB.connect(engFilter); engFilter.connect(engGain); engGain.connect(master);
      engA.start(); engB.start();

      const bufSize = ctx.sampleRate * 2, noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate), data = noiseBuf.getChannelData(0);
      for (let i = 0, s = 1337; i < bufSize; i++) { s = (s * 16807) % 2147483647; data[i] = s / 1073741823.5 - 1; }

      const sSrc = ctx.createBufferSource(); sSrc.buffer = noiseBuf; sSrc.loop = true;
      screechF = ctx.createBiquadFilter(); screechF.type = 'bandpass'; screechF.frequency.value = 1380; screechF.Q.value = 6.5;
      screechGain = ctx.createGain(); screechGain.gain.value = 0.0001;
      sSrc.connect(screechF); screechF.connect(screechGain); screechGain.connect(master); sSrc.start();

      const bSrc = ctx.createBufferSource(); bSrc.buffer = noiseBuf; bSrc.loop = true;
      const bF = ctx.createBiquadFilter(); bF.type = 'bandpass'; bF.frequency.value = 620; bF.Q.value = 1.6;
      boostGain = ctx.createGain(); boostGain.gain.value = 0.0001;
      bSrc.connect(bF); bF.connect(boostGain); boostGain.connect(master); bSrc.start();
      started = true; return true;
    } catch { return false; }
  }

  function update(playerCar, raceActive) {
    if (!started || !ctx || muted) return;
    const now = ctx.currentTime, rpmNorm = Math.max(0, Math.min(1, (playerCar.rpm - 1600) / 7400));
    const f = 52 + rpmNorm * 145 + (playerCar.boostActive ? 26 : 0);
    engA.frequency.setTargetAtTime(f, now, 0.04); engB.frequency.setTargetAtTime(f * 1.995, now, 0.04);
    engGain.gain.setTargetAtTime(raceActive ? 0.14 + playerCar.throttleInput * 0.14 : 0.06, now, 0.06);
    const slip = raceActive && playerCar.speedKmh > 48 ? Math.max(0, Math.min(1, (Math.abs(playerCar.slipAngle) - 0.14) / 0.42)) : 0;
    screechGain.gain.setTargetAtTime(slip * 0.24, now, 0.04); screechF.frequency.setTargetAtTime(1250 + slip * 480, now, 0.05);
    boostGain.gain.setTargetAtTime(raceActive && playerCar.boostActive ? 0.24 : 0.0001, now, 0.05);
  }

  function playTone(freq, dur, type = 'triangle', vol = 0.22, delay = 0) {
    if (!started || !ctx || muted) return;
    const now = ctx.currentTime + delay, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(master); osc.start(now); osc.stop(now + dur + 0.02);
  }

  return {
    unlock: ensureContext,
    update,
    playCountdownBeep: (isGo) => { if (!ensureContext()) return; if (isGo) { playTone(660, 0.18, 'sawtooth', 0.24, 0); playTone(880, 0.34, 'triangle', 0.26, 0.06); } else playTone(440, 0.14, 'triangle', 0.22, 0); },
    playBoostIgnite: () => { playTone(280, 0.16, 'sawtooth', 0.16, 0); playTone(540, 0.22, 'sine', 0.18, 0.04); },
    playScrape: () => playTone(220 + Math.random() * 160, 0.06, 'sawtooth', 0.1, 0),
    playLapChime: () => { playTone(587.33, 0.14, 'triangle', 0.22, 0); playTone(880, 0.26, 'triangle', 0.24, 0.09); },
    playFinishFanfare: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.36, 'triangle', 0.24, i * 0.09)),
    toggleMute: () => { muted = !muted; if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.26, ctx.currentTime, 0.03); return muted; },
    isMuted: () => muted,
  };
}

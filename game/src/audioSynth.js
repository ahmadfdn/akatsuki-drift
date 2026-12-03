// audioSynth.js — 100% offline procedural Web Audio API synthesizer for AKATSUKI DRIFT.
// Generates dynamic RPM boxer/rotary engine roar, slip-modulated tire screech,
// turbo blow-off whoosh, guardrail scrape crackle, countdown tones, and finish fanfare.

export function createAudioSynth() {
  let ctx = null;
  let master = null;
  let engineOscA = null;
  let engineOscB = null;
  let engineGain = null;
  let screechFilter = null;
  let screechGain = null;
  let boostGain = null;
  let muted = false;
  let started = false;

  function ensureContext() {
    if (started) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return true;
    }
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.26;
      master.connect(ctx.destination);

      // Dual-oscillator touge engine drone (sawtooth + sub triangle through warm lowpass)
      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 520;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0.001;

      engineOscA = ctx.createOscillator();
      engineOscA.type = 'sawtooth';
      engineOscA.frequency.value = 68;

      engineOscB = ctx.createOscillator();
      engineOscB.type = 'triangle';
      engineOscB.frequency.value = 136;

      engineOscA.connect(engFilter);
      engineOscB.connect(engFilter);
      engFilter.connect(engineGain);
      engineGain.connect(master);
      engineOscA.start();
      engineOscB.start();

      // Continuous filtered noise source for tire screech & turbo hiss
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let s = 1337;
      for (let i = 0; i < bufSize; i++) {
        s = (s * 16807) % 2147483647;
        data[i] = (s / 1073741823.5) - 1.0;
      }

      const screechSrc = ctx.createBufferSource();
      screechSrc.buffer = noiseBuf;
      screechSrc.loop = true;

      screechFilter = ctx.createBiquadFilter();
      screechFilter.type = 'bandpass';
      screechFilter.frequency.value = 1380;
      screechFilter.Q.value = 6.5;

      screechGain = ctx.createGain();
      screechGain.gain.value = 0.0001;

      screechSrc.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(master);
      screechSrc.start();

      // Turbo boost air whoosh
      const boostSrc = ctx.createBufferSource();
      boostSrc.buffer = noiseBuf;
      boostSrc.loop = true;

      const boostFilter = ctx.createBiquadFilter();
      boostFilter.type = 'bandpass';
      boostFilter.frequency.value = 620;
      boostFilter.Q.value = 1.6;

      boostGain = ctx.createGain();
      boostGain.gain.value = 0.0001;

      boostSrc.connect(boostFilter);
      boostFilter.connect(boostGain);
      boostGain.connect(master);
      boostSrc.start();

      started = true;
      return true;
    } catch {
      return false;
    }
  }

  function update(playerCar, raceActive) {
    if (!started || !ctx || muted) return;
    const now = ctx.currentTime;
    const rpmNorm = Math.max(0, Math.min(1, (playerCar.rpm - 1600) / 7400));
    const baseFreq = 52 + rpmNorm * 145 + (playerCar.boostActive ? 26 : 0);

    engineOscA.frequency.setTargetAtTime(baseFreq, now, 0.04);
    engineOscB.frequency.setTargetAtTime(baseFreq * 1.995, now, 0.04);
    const engLevel = raceActive ? 0.14 + playerCar.throttleInput * 0.14 : 0.06;
    engineGain.gain.setTargetAtTime(engLevel, now, 0.06);

    // Tire screech intensity from drift slip angle
    const slipAmt =
      raceActive && playerCar.speedKmh > 48
        ? Math.max(0, Math.min(1, (Math.abs(playerCar.slipAngle) - 0.14) / 0.42))
        : 0;
    screechGain.gain.setTargetAtTime(slipAmt * 0.24, now, 0.04);
    screechFilter.frequency.setTargetAtTime(1250 + slipAmt * 480, now, 0.05);

    // Turbo boost jet roar
    const bLevel = raceActive && playerCar.boostActive ? 0.24 : 0.0001;
    boostGain.gain.setTargetAtTime(bLevel, now, 0.05);
  }

  function playTone(freq, duration, type = 'triangle', vol = 0.22, delay = 0) {
    if (!started || !ctx || muted) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCountdownBeep(isGo) {
    if (!ensureContext()) return;
    if (isGo) {
      playTone(660, 0.18, 'sawtooth', 0.24, 0);
      playTone(880, 0.34, 'triangle', 0.26, 0.06);
    } else {
      playTone(440, 0.14, 'triangle', 0.22, 0);
    }
  }

  function playBoostIgnite() {
    if (!started || !ctx || muted) return;
    playTone(280, 0.16, 'sawtooth', 0.16, 0);
    playTone(540, 0.22, 'sine', 0.18, 0.04);
  }

  function playScrape() {
    if (!started || !ctx || muted) return;
    playTone(220 + Math.random() * 160, 0.06, 'sawtooth', 0.1, 0);
  }

  function playLapChime() {
    if (!started || !ctx || muted) return;
    playTone(587.33, 0.14, 'triangle', 0.22, 0);
    playTone(880, 0.26, 'triangle', 0.24, 0.09);
  }

  function playFinishFanfare() {
    if (!started || !ctx || muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => playTone(f, 0.36, 'triangle', 0.24, idx * 0.09));
  }

  function toggleMute() {
    muted = !muted;
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.26, ctx.currentTime, 0.03);
    }
    return muted;
  }

  return {
    unlock: ensureContext,
    update,
    playCountdownBeep,
    playBoostIgnite,
    playScrape,
    playLapChime,
    playFinishFanfare,
    toggleMute,
    isMuted: () => muted,
  };
}

// raceEngine.js — Main 60Hz fixed-timestep race engine, 6-car championship coordinator,
// personal-best ghost recorder, keyboard & mouse controls, and deterministic showcase scene driver.

import { computeRivalRacingLine } from './aiRacers.js';
import { createAudioSynth } from './audioSynth.js';
import { CAR_CLASSES, SPEED_TO_KMH } from './carCatalog.js';
import { computeGearAndRpm, createRacerState, resolveCarCollisions, stepVehicleDynamics } from './carPhysics.js';
import { awardRacePoints, createChampionshipState, sampleGhostAtTime } from './championship.js';
import {
  clearVfxState,
  createVfxState,
  emitContactSparks,
  emitFinishFireworks,
  emitGuardrailSparks,
  emitLaunchSmoke,
  emitSlipstreamWake,
  emitTireSmokeAndSkids,
} from './driftVfx.js';
import { buildPhotoFinishResults, validateSectorCheckpoints } from './lapTiming.js';
import { renderRaceHud } from './raceHud.js';
import { createCameraState, renderCircuitWorld, updateChaseCamera } from './renderer.js';
import { TRACK_CATALOG, buildCircuitSpline, projectCarToTrack, sampleTrackAtS } from './trackCatalog.js';

const CANVAS_W = 1280;
const CANVAS_H = 720;
const FIXED_DT = 1 / 60;

export function bootAkatsukiDrift(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  const audio = createAudioSynth();
  const keys = new Set();
  const mouse = { x: CANVAS_W * 0.5, y: CANVAS_H * 0.5, down: false, rightDown: false };

  const state = {
    phase: 'title',
    selectedTrackId: TRACK_CATALOG[0].id,
    selectedCarId: CAR_CLASSES[0].id,
    reverseLayout: false,
    championship: createChampionshipState(),
    track: buildCircuitSpline(TRACK_CATALOG[0].id, false),
    cars: [],
    playerCar: null,
    vfx: createVfxState(),
    cam: createCameraState(),
    ghostRecording: [],
    ghostPose: null,
    elapsed: 0,
    raceTimeMs: 0,
    countdownSec: 3.0,
    countdownLit: 0,
    lastCountdownStep: -1,
    startLightMode: 'off',
    goBannerTimer: 0,
    finishStandings: null,
    uiButtons: [],
    frozenForShot: false,
  };

  function setupField(trackId, playerCarId, initialPhase = 'countdown', reverse = state.reverseLayout) {
    state.selectedTrackId = trackId;
    state.selectedCarId = playerCarId;
    state.reverseLayout = Boolean(reverse);
    state.track = buildCircuitSpline(trackId, state.reverseLayout);
    clearVfxState(state.vfx);

    const playerSpec = CAR_CLASSES.find((c) => c.id === playerCarId) || CAR_CLASSES[0];
    const lineup = [playerSpec, ...CAR_CLASSES.filter((c) => c.id !== playerSpec.id)];

    state.cars = lineup.map((spec, idx) => createRacerState(spec, state.track, idx, idx === 0));
    state.playerCar = state.cars[0];
    state.phase = initialPhase;
    state.raceTimeMs = 0;
    state.finishStandings = null;
    state.countdownSec = 3.0;
    state.countdownLit = 0;
    state.lastCountdownStep = -1;
    state.startLightMode = initialPhase === 'countdown' ? 'countdown' : 'off';
    state.goBannerTimer = 0;
    state.frozenForShot = false;
    state.ghostRecording = [];
    state.ghostPose = null;

    const sample = sampleTrackAtS(state.track, state.playerCar.trackS + 88);
    state.cam.x = state.playerCar.x + sample.tx * 70;
    state.cam.y = state.playerCar.y + sample.ty * 70;
    state.cam.rot = -Math.atan2(sample.ty, sample.tx) - Math.PI * 0.5;
    state.cam.zoom = 1.08;
    state.cam.screenOffsetX = 0;
    state.cam.screenOffsetY = 58;
  }

  function startRace() {
    audio.unlock();
    setupField(state.selectedTrackId, state.selectedCarId, 'countdown', state.reverseLayout);
  }

  function cycleTrack() {
    const idx = TRACK_CATALOG.findIndex((t) => t.id === state.selectedTrackId);
    const next = TRACK_CATALOG[(idx + 1) % TRACK_CATALOG.length];
    setupField(next.id, state.selectedCarId, state.phase === 'title' ? 'title' : 'countdown', state.reverseLayout);
  }

  function cycleCar() {
    const idx = CAR_CLASSES.findIndex((c) => c.id === state.selectedCarId);
    const next = CAR_CLASSES[(idx + 1) % CAR_CLASSES.length];
    setupField(state.selectedTrackId, next.id, state.phase === 'title' ? 'title' : 'countdown', state.reverseLayout);
  }

  function readPlayerControls() {
    let throttle = 0, brake = 0, steer = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) throttle = 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) brake = 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) steer -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) steer += 1;
    const handbrake = keys.has('Space');
    let boost = keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyE');
    if (mouse.down && state.phase === 'racing') {
      throttle = 1;
      if (steer === 0) steer = Math.max(-1, Math.min(1, (mouse.x - CANVAS_W * 0.5) / (CANVAS_W * 0.28)));
    }
    if (mouse.rightDown && state.phase === 'racing') boost = true;
    return { throttle, brake, steer, handbrake, boost };
  }

  const vfxCallbacks = {
    onBarrierScrape: (car, side, proj) => {
      emitGuardrailSparks(state.vfx, car, side, proj, 10);
      if (car.isPlayer) audio.playScrape();
    },
    onCarBump: (x, y) => emitContactSparks(state.vfx, x, y, 8),
    onBoostStart: (car) => { if (car.isPlayer) audio.playBoostIgnite(); },
  };

  function runFixedTimestepRace(dt) {
    state.elapsed += dt;

    if (state.phase === 'title') {
      for (const car of state.cars) {
        stepVehicleDynamics(car, computeRivalRacingLine(car, state.track, state.cars, null, dt), state.track, state.cars, dt, true, vfxCallbacks);
      }
      resolveCarCollisions(state.cars, vfxCallbacks);
      updateChaseCamera(state.cam, state.playerCar, state.track, state, dt);
      emitTireSmokeAndSkids(state.vfx, state.cars, state.track, state.cam.x, state.cam.y, dt);
      return;
    }

    if (state.phase === 'countdown') {
      state.countdownSec = Math.max(0, state.countdownSec - dt);
      state.countdownLit = Math.min(5, Math.ceil((3.0 - state.countdownSec) * (5 / 3)));
      state.startLightMode = 'countdown';
      const stepInt = Math.ceil(state.countdownSec);
      if (stepInt !== state.lastCountdownStep && stepInt > 0) {
        state.lastCountdownStep = stepInt;
        audio.playCountdownBeep(false);
      }
      const pCtrl = readPlayerControls();
      for (const car of state.cars) {
        stepVehicleDynamics(car, car.isPlayer ? pCtrl : { throttle: 0.72, brake: 0, steer: 0 }, state.track, state.cars, dt, false, vfxCallbacks);
      }
      if (state.countdownSec <= 0) {
        state.phase = 'racing';
        state.startLightMode = 'go';
        state.goBannerTimer = 1.65;
        audio.playCountdownBeep(true);
        for (const car of state.cars) emitLaunchSmoke(state.vfx, car, 1.3);
      }
      updateChaseCamera(state.cam, state.playerCar, state.track, state, dt);
      emitTireSmokeAndSkids(state.vfx, state.cars, state.track, state.cam.x, state.cam.y, dt);
      audio.update(state.playerCar, false);
      return;
    }

    if (state.phase === 'racing') {
      state.raceTimeMs += dt * 1000;
      if (state.goBannerTimer > 0) {
        state.goBannerTimer = Math.max(0, state.goBannerTimer - dt);
        if (state.goBannerTimer <= 0) state.startLightMode = 'off';
      }

      const pCtrl = readPlayerControls();
      for (const car of state.cars) {
        const ctrl = car.isPlayer ? pCtrl : computeRivalRacingLine(car, state.track, state.cars, state.playerCar, dt);
        stepVehicleDynamics(car, ctrl, state.track, state.cars, dt, true, vfxCallbacks);
      }
      resolveCarCollisions(state.cars, vfxCallbacks);

      // Record & replay personal-best ghost telemetry
      const lapElapsed = state.raceTimeMs - state.playerCar.lapStartMs;
      if (state.ghostRecording.length === 0 || lapElapsed - state.ghostRecording[state.ghostRecording.length - 1].t >= 80) {
        state.ghostRecording.push({ t: lapElapsed, x: state.playerCar.x, y: state.playerCar.y, heading: state.playerCar.heading });
      }
      const savedGhost = state.championship.ghostSamplesByTrack.get(state.track.displayName);
      state.ghostPose = savedGhost ? sampleGhostAtTime(savedGhost, lapElapsed) : null;

      validateSectorCheckpoints(state.cars, state.track, state.raceTimeMs, {
        onLapComplete: (car) => {
          if (car.isPlayer) {
            audio.playLapChime();
            const prevBest = state.championship.bestLapByTrack.get(state.track.displayName);
            if (!prevBest || (car.bestLapMs && car.bestLapMs <= prevBest)) {
              state.championship.bestLapByTrack.set(state.track.displayName, car.bestLapMs);
              state.championship.ghostSamplesByTrack.set(state.track.displayName, [...state.ghostRecording]);
            }
            state.ghostRecording = [];
          }
        },
        onCarFinish: (car) => {
          if (car.isPlayer) {
            state.phase = 'finished';
            state.finishStandings = buildPhotoFinishResults(state.cars, state.track, state.raceTimeMs);
            awardRacePoints(state.championship, state.finishStandings);
            audio.playFinishFanfare();
            const sp = sampleTrackAtS(state.track, 0);
            emitFinishFireworks(state.vfx, sp.x, sp.y, 5);
          }
        },
      });

      updateChaseCamera(state.cam, state.playerCar, state.track, state, dt);
      emitTireSmokeAndSkids(state.vfx, state.cars, state.track, state.cam.x, state.cam.y, dt);
      audio.update(state.playerCar, true);
      return;
    }

    if (state.phase === 'finished') {
      for (const car of state.cars) {
        const ai = computeRivalRacingLine(car, state.track, state.cars, null, dt);
        ai.throttle *= 0.35;
        ai.boost = false;
        stepVehicleDynamics(car, ai, state.track, state.cars, dt, true, vfxCallbacks);
      }
      if (Math.floor((state.elapsed - dt) * 1.4) !== Math.floor(state.elapsed * 1.4)) {
        const sp = sampleTrackAtS(state.track, 0);
        emitFinishFireworks(state.vfx, sp.x, sp.y, 2);
      }
      updateChaseCamera(state.cam, state.playerCar, state.track, state, dt);
      emitTireSmokeAndSkids(state.vfx, state.cars, state.track, state.cam.x, state.cam.y, dt);
      audio.update(state.playerCar, false);
    }
  }

  function placeCarOnSpline(car, s, lateral, speedKmh, slipAngleRad, options = {}) {
    const sample = sampleTrackAtS(state.track, s);
    car.x = sample.x + sample.nx * lateral;
    car.y = sample.y + sample.ny * lateral;
    const velAngle = Math.atan2(sample.ty, sample.tx) + (options.velOffset || 0);
    car.heading = velAngle + slipAngleRad;
    car.speed = speedKmh / SPEED_TO_KMH;
    car.speedKmh = Math.round(speedKmh);
    car.vx = Math.cos(velAngle) * car.speed;
    car.vy = Math.sin(velAngle) * car.speed;
    car.slipAngle = slipAngleRad;
    car.steerInput = options.steer ?? (slipAngleRad !== 0 ? -Math.sign(slipAngleRad) * 0.72 : 0);
    car.throttleInput = options.throttle ?? 0.92;
    car.brakeInput = options.brake ?? 0;
    car.brakeGlow = options.brakeGlow ?? (car.brakeInput > 0.25 ? 0.9 : 0);
    car.bodyRoll = options.bodyRoll ?? slipAngleRad * 1.35;
    car.isDrifting = Math.abs(slipAngleRad) > 0.16;
    car.driftTimer = options.driftTimer ?? (car.isDrifting ? 2.4 : 0);
    car.driftMultiplier = options.driftMultiplier ?? (car.isDrifting ? 3 : 1);
    car.driftScore = options.driftScore ?? 4820;
    car.boostCharge = options.boostCharge ?? 84;
    car.boostActive = Boolean(options.boostActive);
    car.slipstream = options.slipstream ?? 0;
    car.scraping = Boolean(options.scraping);
    car.lap = options.lap ?? 1;
    car.position = options.position ?? 1;
    car.topSpeedKmh = options.topSpeedKmh ?? Math.max(car.speedKmh, 218);
    car.bestLapMs = options.bestLapMs ?? 37800;
    car.sectorTimesMs = options.sectorTimesMs ?? [12400, 13220, 12180];
    car.cornerGrade = options.cornerGrade ?? 'S';
    car.cornerGradeLabel = options.cornerGradeLabel ?? 'EARLY BRAKE';
    car.cornerGradeTimer = options.cornerGradeTimer ?? 0;
    car.apexMasteryPct = options.apexMasteryPct ?? 94;

    const proj = projectCarToTrack(state.track, car.x, car.y, sample.index);
    car.trackIndex = proj.index;
    car.trackS = proj.s;
    car.lateral = proj.lateral;
    car.progress = proj.progress;
    car._prevTrackS = proj.s;

    const mech = computeGearAndRpm(car.speedKmh, car.throttleInput, car.boostActive);
    car.gear = options.gear ?? mech.gear;
    car.rpm = options.rpm ?? mech.rpm;

    car.tailHistory = [];
    const trailSteps = options.trailSteps ?? 16;
    const stepBackDist = options.trailSpacing ?? 14;
    let prevWheels = null;
    for (let k = trailSteps; k >= 0; k--) {
      const bs = sampleTrackAtS(state.track, s - k * stepBackDist);
      const backLat = lateral + (options.trailLatCurve ? options.trailLatCurve(k / trailSteps) : 0);
      const bx = bs.x + bs.nx * backLat;
      const by = bs.y + bs.ny * backLat;
      const bAngle = Math.atan2(bs.ty, bs.tx) + slipAngleRad * (1 - (k / trailSteps) * 0.42);
      const cos = Math.cos(bAngle), sin = Math.sin(bAngle);
      const tailBack = car.spec.length * 0.46, tailHalf = car.spec.width * 0.34;
      car.tailHistory.push({
        lx: bx - cos * tailBack - sin * tailHalf, ly: by - sin * tailBack + cos * tailHalf,
        rx: bx - cos * tailBack + sin * tailHalf, ry: by - sin * tailBack - cos * tailHalf,
        braking: car.isDrifting || car.brakeInput > 0.2, boost: car.boostActive,
      });
      if (options.paintSkids) {
        const wBack = car.spec.length * 0.34, wHalf = car.spec.width * 0.43;
        const currWheels = {
          left: { x: bx - cos * wBack - sin * wHalf, y: by - sin * wBack + cos * wHalf },
          right: { x: bx - cos * wBack + sin * wHalf, y: by - sin * wBack - cos * wHalf },
        };
        if (prevWheels) {
          const alpha = 0.48 + (1 - k / trailSteps) * 0.44;
          state.vfx.skidMarks.push(
            { x1: prevWheels.left.x, y1: prevWheels.left.y, x2: currWheels.left.x, y2: currWheels.left.y, alpha, width: 6.8 },
            { x1: prevWheels.right.x, y1: prevWheels.right.y, x2: currWheels.right.x, y2: currWheels.right.y, alpha, width: 6.8 },
          );
        }
        prevWheels = currWheels;
        if (options.paintSmoke && k >= 2 && k < 10) {
          for (const w of [currWheels.left, currWheels.right]) {
            const age = (k - 2) / 8;
            state.vfx.smokePuffs.push({
              x: w.x - cos * (12 + age * 14) + ((k % 2 === 0 ? 1 : -1) * (4 + age * 14)),
              y: w.y - sin * (12 + age * 14) + ((k % 3 === 0 ? -1 : 1) * (4 + age * 12)),
              vx: 0, vy: 0, radius: 9 + age * 16, grow: 0, life: (1 - age * 0.68) * 0.78, maxLife: 0.85,
              tint: k % 2 === 0 ? 'blue' : 'ivory',
            });
          }
        }
      }
    }
  }

  function renderShot(shotId) {
    state.frozenForShot = true;
    state.elapsed = 14.25;
    const snapCam = (x, y, tx, ty, rotBias, zoom, offX, offY) => {
      state.cam.x = x; state.cam.y = y; state.cam.rot = -Math.atan2(ty, tx) - rotBias;
      state.cam.zoom = zoom; state.cam.screenOffsetX = offX; state.cam.screenOffsetY = offY;
    };

    if (shotId === '01_midnight_hairpin_drift') {
      state.championship.cupIndex = 0;
      setupField('kiri-no-mine', 'kurogane-860', 'racing', false);
      state.frozenForShot = true; state.raceTimeMs = 78420; state.startLightMode = 'off';
      const hp = state.track.points[state.track.peakHairpinIdx], sgn = hp.curvature >= 0 ? 1 : -1, apexS = hp.s;
      const [p0, p1, p2, p3, p4, p5] = state.cars;
      placeCarOnSpline(p0, apexS + 26, sgn * 26, 148, sgn * 0.6, { lap: 2, position: 1, gear: 4, rpm: 7550, driftMultiplier: 3, driftTimer: 2.7, boostCharge: 88, cornerGrade: 'S', cornerGradeLabel: 'EARLY BRAKE', cornerGradeTimer: 2.2, paintSkids: true, paintSmoke: true, trailSteps: 22, trailSpacing: 13, trailLatCurve: (t) => -sgn * t * 50 });
      placeCarOnSpline(p1, apexS - 56, -sgn * 78, 144, sgn * 0.5, { lap: 2, position: 2, paintSkids: true, paintSmoke: true, trailSteps: 18, trailSpacing: 12, scraping: true });
      emitGuardrailSparks(state.vfx, p1, -sgn, projectCarToTrack(state.track, p1.x, p1.y, p1.trackIndex), 26);
      placeCarOnSpline(p4, apexS - 148, sgn * 42, 138, sgn * 0.34, { lap: 2, position: 3, brake: 0.7, brakeGlow: 0.95, paintSkids: true, trailSteps: 12 });
      placeCarOnSpline(p2, apexS - 224, -sgn * 36, 134, sgn * 0.22, { lap: 2, position: 4, brake: 0.65, brakeGlow: 0.9, trailSteps: 10 });
      placeCarOnSpline(p3, apexS - 318, sgn * 22, 130, sgn * 0.1, { lap: 2, position: 5, brake: 0.8, brakeGlow: 0.95, trailSteps: 9 });
      placeCarOnSpline(p5, apexS - 398, -sgn * 34, 126, 0.04, { lap: 2, position: 6, trailSteps: 8 });
      const ca = sampleTrackAtS(state.track, apexS + 14);
      snapCam(ca.x + ca.nx * sgn * 44, ca.y + ca.ny * sgn * 44, ca.tx, ca.ty, Math.PI * 0.54, 1.04, 0, 58);
      emitTireSmokeAndSkids(state.vfx, [], state.track, state.cam.x, state.cam.y, 0.016);
    } else if (shotId === '02_start_grid_launch') {
      state.championship.cupIndex = 0;
      setupField('sakura-ridge', 'kurogane-860', 'racing', false);
      state.frozenForShot = true; state.raceTimeMs = 2140; state.startLightMode = 'go'; state.goBannerTimer = 1.4;
      const [p0, p1, p2, p3, p4, p5] = state.cars;
      const gridSpecs = [
        [p0, -28, -54, 96, -0.04, { lap: 1, position: 1, gear: 2, rpm: 7250, boostCharge: 44, paintSkids: true, paintSmoke: true, trailSteps: 9, trailSpacing: 8 }],
        [p1, -74, 54, 93, 0.04, { lap: 1, position: 2, paintSkids: true, paintSmoke: true, trailSteps: 9, trailSpacing: 8 }],
        [p4, -152, -54, 90, -0.03, { lap: 1, position: 3, paintSkids: true, paintSmoke: true, trailSteps: 8, trailSpacing: 8 }],
        [p2, -196, 54, 87, 0.03, { lap: 1, position: 4, paintSkids: true, paintSmoke: true, trailSteps: 8, trailSpacing: 8 }],
        [p3, -268, -54, 84, -0.02, { lap: 1, position: 5, paintSkids: true, paintSmoke: true, trailSteps: 7, trailSpacing: 7 }],
        [p5, -310, 54, 82, 0.02, { lap: 1, position: 6, paintSkids: true, paintSmoke: true, trailSteps: 7, trailSpacing: 7 }],
      ];
      for (const [c, s, lat, spd, slip, opt] of gridSpecs) placeCarOnSpline(c, s, lat, spd, slip, opt);
      for (const car of state.cars) emitLaunchSmoke(state.vfx, car, 1.35);
      const sp = sampleTrackAtS(state.track, -62);
      snapCam(sp.x, sp.y, sp.tx, sp.ty, Math.PI * 0.5, 0.94, 0, 74);
      emitTireSmokeAndSkids(state.vfx, [], state.track, state.cam.x, state.cam.y, 0.016);
    } else if (shotId === '03_harbor_slipstream_overtake') {
      state.championship.cupIndex = 1;
      setupField('harbor-expressway', 'kurogane-860', 'racing', false);
      state.frozenForShot = true; state.raceTimeMs = 109420; state.startLightMode = 'off';
      const ov = state.track.length * 0.585;
      const [p0, p1, p2, p3, p4, p5] = state.cars;
      placeCarOnSpline(p4, ov + 178, 12, 200, 0.04, { lap: 3, position: 1, trailSteps: 16, trailSpacing: 14 });
      placeCarOnSpline(p0, ov + 22, -48, 218, 0.07, { lap: 3, position: 2, gear: 6, rpm: 8880, boostActive: true, boostCharge: 80, slipstream: 0.9, trailSteps: 18, trailSpacing: 15 });
      placeCarOnSpline(p1, ov - 28, 56, 194, 0.05, { lap: 3, position: 3, trailSteps: 16, trailSpacing: 14 });
      placeCarOnSpline(p2, ov - 118, 42, 188, 0.04, { lap: 3, position: 4, trailSteps: 15, trailSpacing: 14 });
      placeCarOnSpline(p3, ov - 190, -42, 184, -0.03, { lap: 3, position: 5, trailSteps: 14, trailSpacing: 13 });
      placeCarOnSpline(p5, ov - 270, 26, 178, 0.02, { lap: 3, position: 6, trailSteps: 12, trailSpacing: 12 });
      emitSlipstreamWake(state.vfx, p4, p0);
      const cos = Math.cos(p0.heading), sin = Math.sin(p0.heading);
      const bx = p0.x - cos * p0.spec.length * 0.52, by = p0.y - sin * p0.spec.length * 0.52;
      for (const side of [-1, 1]) {
        for (let f = 0; f < 10; f++) {
          state.vfx.boostFlames.push({ x: bx - sin * side * 8.5 - cos * f * 10.5, y: by + cos * side * 8.5 - sin * f * 10.5, vx: 0, vy: 0, life: (1 - f / 11) * 0.2, maxLife: 0.2, radius: 12.2 - f * 0.85, cyan: f < 3 });
        }
      }
      const cs = sampleTrackAtS(state.track, ov + 44);
      snapCam(cs.x, cs.y, cs.tx, cs.ty, Math.PI * 0.5, 0.94, 0, 64);
      emitTireSmokeAndSkids(state.vfx, [], state.track, state.cam.x, state.cam.y, 0.016);
    } else if (shotId === '04_photo_finish_victory') {
      state.championship.cupIndex = 0;
      setupField('kiri-no-mine', 'kurogane-860', 'finished', false);
      state.frozenForShot = true; state.raceTimeMs = 117240; state.startLightMode = 'off';
      const [p0, p1, p2, p3, p4, p5] = state.cars;
      const finSpecs = [
        [p0, 12, -46, 194, -0.05, 117240, { lap: 3, position: 1, gear: 6, rpm: 8450, boostActive: true, bestLapMs: 37800, topSpeedKmh: 218, driftScore: 4820, cornerGrade: 'S', apexMasteryPct: 94, sectorTimesMs: [12400, 13220, 12180], trailSteps: 16, trailSpacing: 14 }],
        [p1, -24, 46, 191, 0.03, 117380, { lap: 3, position: 2, trailSteps: 15, trailSpacing: 14 }],
        [p4, -120, -34, 184, 0, 118020, { lap: 3, position: 3, trailSteps: 13 }],
        [p2, -195, 42, 179, 0, 118680, { lap: 3, position: 4, trailSteps: 12 }],
        [p3, -276, -40, 174, 0, 119420, { lap: 3, position: 5, trailSteps: 10 }],
        [p5, -346, 36, 170, 0, 120160, { lap: 3, position: 6, trailSteps: 9 }],
      ];
      for (const [c, s, lat, spd, slip, finMs, opt] of finSpecs) { placeCarOnSpline(c, s, lat, spd, slip, opt); c.finished = true; c.finishTimeMs = finMs; }
      state.finishStandings = buildPhotoFinishResults(state.cars, state.track, state.raceTimeMs);
      const sp = sampleTrackAtS(state.track, 10);
      for (const [txOff, nxOff, col] of [[178, -105, '#ffd447'], [195, 112, '#ff4757'], [55, -168, '#4ce8ff'], [60, 168, '#ff9f43']]) {
        const sx = sp.x + sp.tx * txOff + sp.nx * nxOff, sy = sp.y + sp.ty * txOff + sp.ny * nxOff;
        for (let i = 0; i < 22; i++) {
          const ang = (i / 22) * Math.PI * 2, spd = 95 + (i % 3) * 42;
          state.vfx.fireworks.push({ x: sx + Math.cos(ang) * 14, y: sy + Math.sin(ang) * 14, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color: i % 3 === 0 ? '#fff9e6' : col, life: 0.92, maxLife: 1.2, size: 3.1 });
        }
      }
      for (let step = 0; step < 7; step++) emitTireSmokeAndSkids(state.vfx, [], state.track, sp.x, sp.y, 0.025);
      snapCam(sp.x + sp.tx * 24, sp.y + sp.ty * 24, sp.tx, sp.ty, Math.PI * 0.5, 1.05, -278, 58);
    }

    renderCircuitWorld(ctx, CANVAS_W, CANVAS_H, state);
    renderRaceHud(ctx, CANVAS_W, CANVAS_H, state);
    return { shotId, track: state.track.displayName, phase: state.phase, speedKmh: state.playerCar.speedKmh, lap: state.playerCar.lap, position: state.playerCar.position, cars: state.cars.length };
  }

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'Enter' && (state.phase === 'title' || state.phase === 'finished')) startRace();
    else if (e.code === 'KeyR') startRace();
    else if (e.code === 'KeyN') cycleTrack();
    else if (e.code === 'KeyC') cycleCar();
    else if (e.code === 'KeyV') setupField(state.selectedTrackId, state.selectedCarId, state.phase === 'title' ? 'title' : 'countdown', !state.reverseLayout);
    else if (e.code === 'KeyM') audio.toggleMute();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_H,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const pos = canvasCoords(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    canvas.style.cursor = state.uiButtons.some((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) ? 'pointer' : 'default';
  });

  canvas.addEventListener('mousedown', (e) => {
    audio.unlock();
    const pos = canvasCoords(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    if (e.button === 2) { mouse.rightDown = true; return; }
    for (const b of state.uiButtons) {
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        if (b.action === 'startRace' || b.action === 'restart') startRace();
        else if (b.action === 'nextTrack') cycleTrack();
        else if (b.action === 'toggleReverse') setupField(state.selectedTrackId, state.selectedCarId, 'title', !state.reverseLayout);
        else if (b.action === 'selectTrack') setupField(b.value, state.selectedCarId, 'title', state.reverseLayout);
        else if (b.action === 'selectCar') setupField(state.selectedTrackId, b.value, 'title', state.reverseLayout);
        return;
      }
    }
    mouse.down = true;
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) mouse.rightDown = false;
    else mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  setupField(TRACK_CATALOG[0].id, CAR_CLASSES[0].id, 'title', false);
  const queryShot = new URLSearchParams(window.location.search).get('shot');
  if (queryShot) renderShot(queryShot);

  let lastTime = performance.now();
  let accumulator = 0;
  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!state.frozenForShot) {
      accumulator += rawDt;
      while (accumulator >= FIXED_DT) {
        runFixedTimestepRace(FIXED_DT);
        accumulator -= FIXED_DT;
      }
      renderCircuitWorld(ctx, CANVAS_W, CANVAS_H, state);
      renderRaceHud(ctx, CANVAS_W, CANVAS_H, state);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__akatsuki = {
    state, startRace, cycleTrack, cycleCar, renderShot,
    stepFrames(count, inputOverride = null, skipRender = false) {
      state.frozenForShot = false;
      if (inputOverride) {
        keys.clear();
        for (const k of inputOverride) keys.add(k);
      }
      for (let i = 0; i < count; i++) runFixedTimestepRace(FIXED_DT);
      if (!skipRender) {
        renderCircuitWorld(ctx, CANVAS_W, CANVAS_H, state);
        renderRaceHud(ctx, CANVAS_W, CANVAS_H, state);
      }
      return {
        phase: state.phase, lap: state.playerCar.lap, position: state.playerCar.position,
        speedKmh: state.playerCar.speedKmh, isDrifting: state.playerCar.isDrifting,
        boostCharge: Math.round(state.playerCar.boostCharge), trackS: Math.round(state.playerCar.trackS),
        raceTimeMs: Math.round(state.raceTimeMs), cars: state.cars.length,
        cornerGrade: state.playerCar.cornerGrade,
      };
    },
  };
}

const rootCanvas = document.getElementById('raceCanvas');
if (rootCanvas) bootAkatsukiDrift(rootCanvas);

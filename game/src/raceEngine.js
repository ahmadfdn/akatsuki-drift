// raceEngine.js — Main 60Hz fixed-timestep race engine, 6-car field coordinator,
// keyboard & mouse controls, and deterministic showcase scene driver.

import { computeRivalRacingLine } from './aiRacers.js';
import { createAudioSynth } from './audioSynth.js';
import { CAR_CLASSES, SPEED_TO_KMH } from './carCatalog.js';
import {
  computeGearAndRpm,
  createRacerState,
  resolveCarCollisions,
  stepVehicleDynamics,
} from './carPhysics.js';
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
    track: buildCircuitSpline(TRACK_CATALOG[0].id),
    cars: [],
    playerCar: null,
    vfx: createVfxState(),
    cam: createCameraState(),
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

  function setupField(trackId, playerCarId, initialPhase = 'countdown') {
    state.selectedTrackId = trackId;
    state.selectedCarId = playerCarId;
    state.track = buildCircuitSpline(trackId);
    clearVfxState(state.vfx);

    const playerSpec = CAR_CLASSES.find((c) => c.id === playerCarId) || CAR_CLASSES[0];
    const rivals = CAR_CLASSES.filter((c) => c.id !== playerSpec.id);
    const lineup = [playerSpec, ...rivals];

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
    setupField(state.selectedTrackId, state.selectedCarId, 'countdown');
  }

  function cycleTrack() {
    const idx = TRACK_CATALOG.findIndex((t) => t.id === state.selectedTrackId);
    const next = TRACK_CATALOG[(idx + 1) % TRACK_CATALOG.length];
    state.selectedTrackId = next.id;
    setupField(next.id, state.selectedCarId, state.phase === 'title' ? 'title' : 'countdown');
  }

  function cycleCar() {
    const idx = CAR_CLASSES.findIndex((c) => c.id === state.selectedCarId);
    const next = CAR_CLASSES[(idx + 1) % CAR_CLASSES.length];
    state.selectedCarId = next.id;
    setupField(state.selectedTrackId, next.id, state.phase === 'title' ? 'title' : 'countdown');
  }

  function readPlayerControls() {
    let throttle = 0;
    let brake = 0;
    let steer = 0;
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
    onBoostStart: (car) => {
      if (car.isPlayer) audio.playBoostIgnite();
    },
  };

  function runFixedTimestepRace(dt) {
    state.elapsed += dt;

    if (state.phase === 'title') {
      for (const car of state.cars) {
        const ai = computeRivalRacingLine(car, state.track, state.cars, null, dt);
        stepVehicleDynamics(car, ai, state.track, state.cars, dt, true, vfxCallbacks);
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
        stepVehicleDynamics(
          car,
          car.isPlayer ? pCtrl : { throttle: 0.72, brake: 0, steer: 0 },
          state.track,
          state.cars,
          dt,
          false,
          vfxCallbacks,
        );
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
        const ctrl = car.isPlayer
          ? pCtrl
          : computeRivalRacingLine(car, state.track, state.cars, state.playerCar, dt);
        stepVehicleDynamics(car, ctrl, state.track, state.cars, dt, true, vfxCallbacks);
      }
      resolveCarCollisions(state.cars, vfxCallbacks);

      validateSectorCheckpoints(state.cars, state.track, state.raceTimeMs, {
        onLapComplete: (car) => {
          if (car.isPlayer) audio.playLapChime();
        },
        onCarFinish: (car) => {
          if (car.isPlayer) {
            state.phase = 'finished';
            state.finishStandings = buildPhotoFinishResults(state.cars, state.track, state.raceTimeMs);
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
    const roadAngle = Math.atan2(sample.ty, sample.tx);
    const velAngle = roadAngle + (options.velOffset || 0);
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
    car.topSpeedKmh = options.topSpeedKmh ?? Math.max(car.speedKmh, 214);
    car.bestLapMs = options.bestLapMs ?? 37800;
    car.sectorTimesMs = options.sectorTimesMs ?? [12400, 13220, 12180];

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
      const backS = s - k * stepBackDist;
      const backLat = lateral + (options.trailLatCurve ? options.trailLatCurve(k / trailSteps) : 0);
      const bs = sampleTrackAtS(state.track, backS);
      const bx = bs.x + bs.nx * backLat;
      const by = bs.y + bs.ny * backLat;
      const bAngle = Math.atan2(bs.ty, bs.tx) + slipAngleRad * (1 - (k / trailSteps) * 0.42);
      const cos = Math.cos(bAngle);
      const sin = Math.sin(bAngle);
      const tailBack = car.spec.length * 0.46;
      const tailHalf = car.spec.width * 0.34;
      car.tailHistory.push({
        lx: bx - cos * tailBack - sin * tailHalf,
        ly: by - sin * tailBack + cos * tailHalf,
        rx: bx - cos * tailBack + sin * tailHalf,
        ry: by - sin * tailBack - cos * tailHalf,
        braking: car.isDrifting || car.brakeInput > 0.2,
        boost: car.boostActive,
      });

      if (options.paintSkids) {
        const wBack = car.spec.length * 0.34;
        const wHalf = car.spec.width * 0.43;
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
              vx: 0,
              vy: 0,
              radius: 9 + age * 16,
              grow: 0,
              life: (1 - age * 0.68) * 0.78,
              maxLife: 0.85,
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

    if (shotId === '01_midnight_hairpin_drift') {
      setupField('kiri-no-mine', 'kurogane-860', 'racing');
      state.frozenForShot = true;
      state.raceTimeMs = 78420;
      state.startLightMode = 'off';

      const hp = state.track.points[state.track.peakHairpinIdx];
      const turnSign = hp.curvature >= 0 ? 1 : -1;
      const apexS = hp.s;
      const [p0, p1, p2, p3, p4, p5] = state.cars;

      // KUROGANE 860 pitched sideways through Akatsuki Hairpin beside the glowing Vermilion Torii Gate!
      placeCarOnSpline(p0, apexS + 26, turnSign * 26, 148, turnSign * 0.6, {
        lap: 2, position: 1, gear: 4, rpm: 7550, driftMultiplier: 3, driftTimer: 2.7, boostCharge: 88,
        paintSkids: true, paintSmoke: true, trailSteps: 22, trailSpacing: 13,
        trailLatCurve: (t) => -turnSign * t * 50,
      });
      // SHINKU GT widebody turbo GT scraping golden guardrail sparks on the outside!
      placeCarOnSpline(p1, apexS - 56, -turnSign * 78, 144, turnSign * 0.5, {
        lap: 2, position: 2, paintSkids: true, paintSmoke: true, trailSteps: 18, trailSpacing: 12, scraping: true,
      });
      emitGuardrailSparks(state.vfx, p1, -turnSign, projectCarToTrack(state.track, p1.x, p1.y, p1.trackIndex), 26);

      // KAZE V10 open-wheel formula braking hard (glowing brake discs!) on the inside apex behind
      placeCarOnSpline(p4, apexS - 148, turnSign * 42, 138, turnSign * 0.34, {
        lap: 2, position: 3, brake: 0.7, brakeGlow: 0.95, paintSkids: true, trailSteps: 12,
      });
      // SORA RX-4 open-cockpit speedster diving outside
      placeCarOnSpline(p2, apexS - 224, -turnSign * 36, 134, turnSign * 0.22, {
        lap: 2, position: 4, brake: 0.65, brakeGlow: 0.9, trailSteps: 10,
      });
      // HAYABUSA RS quad-lamp rally hatch & RAIDEN LM-9 charging into the 50M braking zone!
      placeCarOnSpline(p3, apexS - 318, turnSign * 22, 130, turnSign * 0.1, {
        lap: 2, position: 5, brake: 0.8, brakeGlow: 0.95, trailSteps: 9,
      });
      placeCarOnSpline(p5, apexS - 398, -turnSign * 34, 126, 0.04, {
        lap: 2, position: 6, trailSteps: 8,
      });

      const camAnchor = sampleTrackAtS(state.track, apexS + 14);
      state.cam.x = camAnchor.x + camAnchor.nx * turnSign * 44;
      state.cam.y = camAnchor.y + camAnchor.ny * turnSign * 44;
      state.cam.rot = -Math.atan2(camAnchor.ty, camAnchor.tx) - Math.PI * 0.54;
      state.cam.zoom = 1.04;
      state.cam.screenOffsetX = 0;
      state.cam.screenOffsetY = 58;
      emitTireSmokeAndSkids(state.vfx, [], state.track, state.cam.x, state.cam.y, 0.016);
    } else if (shotId === '02_start_grid_launch') {
      setupField('sakura-ridge', 'kurogane-860', 'racing');
      state.frozenForShot = true;
      state.raceTimeMs = 2140;
      state.startLightMode = 'go';
      state.goBannerTimer = 1.4;

      const [p0, p1, p2, p3, p4, p5] = state.cars;
      // All 6 distinct car silhouettes launching cleanly off the staggered grid toward the Start/Finish gantry & vermilion bridge!
      placeCarOnSpline(p0, -28, -54, 96, -0.04, { lap: 1, position: 1, gear: 2, rpm: 7250, boostCharge: 44, paintSkids: true, paintSmoke: true, trailSteps: 9, trailSpacing: 8 });
      placeCarOnSpline(p1, -74, 54, 93, 0.04, { lap: 1, position: 2, paintSkids: true, paintSmoke: true, trailSteps: 9, trailSpacing: 8 });
      placeCarOnSpline(p4, -152, -54, 90, -0.03, { lap: 1, position: 3, paintSkids: true, paintSmoke: true, trailSteps: 8, trailSpacing: 8 });
      placeCarOnSpline(p2, -196, 54, 87, 0.03, { lap: 1, position: 4, paintSkids: true, paintSmoke: true, trailSteps: 8, trailSpacing: 8 });
      placeCarOnSpline(p3, -268, -54, 84, -0.02, { lap: 1, position: 5, paintSkids: true, paintSmoke: true, trailSteps: 7, trailSpacing: 7 });
      placeCarOnSpline(p5, -310, 54, 82, 0.02, { lap: 1, position: 6, paintSkids: true, paintSmoke: true, trailSteps: 7, trailSpacing: 7 });

      for (const car of state.cars) emitLaunchSmoke(state.vfx, car, 1.35);

      const sp = sampleTrackAtS(state.track, -62);
      state.cam.x = sp.x;
      state.cam.y = sp.y;
      state.cam.rot = -Math.atan2(sp.ty, sp.tx) - Math.PI * 0.5;
      state.cam.zoom = 0.94;
      state.cam.screenOffsetX = 0;
      state.cam.screenOffsetY = 74;
      emitTireSmokeAndSkids(state.vfx, [], state.track, state.cam.x, state.cam.y, 0.016);
    } else if (shotId === '03_harbor_slipstream_overtake') {
      setupField('harbor-expressway', 'kurogane-860', 'racing');
      state.frozenForShot = true;
      state.raceTimeMs = 109420;
      state.startLightMode = 'off';

      const overtS = state.track.length * 0.585;
      const [p0, p1, p2, p3, p4, p5] = state.cars;

      // KUROGANE 860 slingshotting out of KAZE V10's visible cyan-white slipstream wake with blazing turbo flames at 214 KM/H!
      placeCarOnSpline(p4, overtS + 178, 12, 198, 0.04, { lap: 3, position: 1, trailSteps: 16, trailSpacing: 14 });
      placeCarOnSpline(p0, overtS + 22, -48, 214, 0.07, {
        lap: 3, position: 2, gear: 6, rpm: 8820, boostActive: true, boostCharge: 78, slipstream: 0.85,
        trailSteps: 18, trailSpacing: 15,
      });
      placeCarOnSpline(p1, overtS - 28, 56, 192, 0.05, { lap: 3, position: 3, trailSteps: 16, trailSpacing: 14 });
      placeCarOnSpline(p2, overtS - 118, 42, 186, 0.04, { lap: 3, position: 4, trailSteps: 15, trailSpacing: 14 });
      placeCarOnSpline(p3, overtS - 190, -42, 182, -0.03, { lap: 3, position: 5, trailSteps: 14, trailSpacing: 13 });
      placeCarOnSpline(p5, overtS - 270, 26, 178, 0.02, { lap: 3, position: 6, trailSteps: 12, trailSpacing: 12 });

      // Visible cyan-white slipstream draft wake connecting lead car to KUROGANE 860!
      emitSlipstreamWake(state.vfx, p4, p0);

      // Blazing twin golden-cyan turbo boost exhaust jet behind KUROGANE 860
      const cos = Math.cos(p0.heading);
      const sin = Math.sin(p0.heading);
      const backX = p0.x - cos * (p0.spec.length * 0.52);
      const backY = p0.y - sin * (p0.spec.length * 0.52);
      for (const side of [-1, 1]) {
        const px = backX - sin * (side * 8.5);
        const py = backY + cos * (side * 8.5);
        for (let f = 0; f < 10; f++) {
          const dist = f * 10.5;
          state.vfx.boostFlames.push({
            x: px - cos * dist,
            y: py - sin * dist,
            vx: 0,
            vy: 0,
            life: (1 - f / 11) * 0.2,
            maxLife: 0.2,
            radius: 12.2 - f * 0.85,
            cyan: f < 3,
          });
        }
      }

      const camSample = sampleTrackAtS(state.track, overtS + 44);
      state.cam.x = camSample.x;
      state.cam.y = camSample.y;
      state.cam.rot = -Math.atan2(camSample.ty, camSample.tx) - Math.PI * 0.5;
      state.cam.zoom = 0.94;
      state.cam.screenOffsetX = 0;
      state.cam.screenOffsetY = 64;
      emitTireSmokeAndSkids(state.vfx, [], state.track, state.cam.x, state.cam.y, 0.016);
    } else if (shotId === '04_photo_finish_victory') {
      setupField('kiri-no-mine', 'kurogane-860', 'finished');
      state.frozenForShot = true;
      state.raceTimeMs = 117240;
      state.startLightMode = 'off';

      const [p0, p1, p2, p3, p4, p5] = state.cars;
      placeCarOnSpline(p0, 12, -46, 192, -0.05, {
        lap: 3, position: 1, gear: 6, rpm: 8400, boostActive: true,
        bestLapMs: 37800, topSpeedKmh: 214, driftScore: 4820,
        sectorTimesMs: [12400, 13220, 12180], trailSteps: 16, trailSpacing: 14,
      });
      p0.finished = true;
      p0.finishTimeMs = 117240;

      placeCarOnSpline(p1, -24, 46, 189, 0.03, { lap: 3, position: 2, trailSteps: 15, trailSpacing: 14 });
      p1.finished = true;
      p1.finishTimeMs = 117380; // +0.14s PHOTO FINISH!

      placeCarOnSpline(p4, -120, -34, 184, 0, { lap: 3, position: 3, trailSteps: 13 });
      p4.finished = true;
      p4.finishTimeMs = 118020; // +0.78s

      placeCarOnSpline(p2, -195, 42, 179, 0, { lap: 3, position: 4, trailSteps: 12 });
      p2.finished = true;
      p2.finishTimeMs = 118680; // +1.44s

      placeCarOnSpline(p3, -276, -40, 174, 0, { lap: 3, position: 5, trailSteps: 10 });
      p3.finished = true;
      p3.finishTimeMs = 119420; // +2.18s

      placeCarOnSpline(p5, -346, 36, 170, 0, { lap: 3, position: 6, trailSteps: 9 });
      p5.finished = true;
      p5.finishTimeMs = 120160; // +2.92s

      state.finishStandings = buildPhotoFinishResults(state.cars, state.track, state.raceTimeMs);

      const sp = sampleTrackAtS(state.track, 10);
      const fwSpots = [
        { x: sp.x + sp.tx * 178 - sp.nx * 105, y: sp.y + sp.ty * 178 - sp.ny * 105, color: '#ffd447' },
        { x: sp.x + sp.tx * 195 + sp.nx * 112, y: sp.y + sp.ty * 195 + sp.ny * 112, color: '#ff4757' },
        { x: sp.x + sp.tx * 55 - sp.nx * 168, y: sp.y + sp.ty * 55 - sp.ny * 168, color: '#4ce8ff' },
        { x: sp.x + sp.tx * 60 + sp.nx * 168, y: sp.y + sp.ty * 60 + sp.ny * 168, color: '#ff9f43' },
      ];
      for (const spot of fwSpots) {
        const rays = 22;
        for (let i = 0; i < rays; i++) {
          const ang = (i / rays) * Math.PI * 2;
          const spd = 95 + (i % 3) * 42;
          state.vfx.fireworks.push({
            x: spot.x + Math.cos(ang) * 14,
            y: spot.y + Math.sin(ang) * 14,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: i % 3 === 0 ? '#fff9e6' : spot.color,
            life: 0.92,
            maxLife: 1.2,
            size: 3.1,
          });
        }
      }
      for (let step = 0; step < 7; step++) emitTireSmokeAndSkids(state.vfx, [], state.track, sp.x, sp.y, 0.025);

      state.cam.x = sp.x + sp.tx * 24;
      state.cam.y = sp.y + sp.ty * 24;
      state.cam.rot = -Math.atan2(sp.ty, sp.tx) - Math.PI * 0.5;
      state.cam.zoom = 1.05;
      state.cam.screenOffsetX = -278;
      state.cam.screenOffsetY = 58;
    }

    renderCircuitWorld(ctx, CANVAS_W, CANVAS_H, state);
    renderRaceHud(ctx, CANVAS_W, CANVAS_H, state);
    return {
      shotId,
      track: state.track.name,
      phase: state.phase,
      speedKmh: state.playerCar.speedKmh,
      lap: state.playerCar.lap,
      position: state.playerCar.position,
      cars: state.cars.length,
    };
  }

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'Enter' && (state.phase === 'title' || state.phase === 'finished')) startRace();
    else if (e.code === 'KeyR') startRace();
    else if (e.code === 'KeyN') cycleTrack();
    else if (e.code === 'KeyC') cycleCar();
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
    canvas.style.cursor = state.uiButtons.some((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h)
      ? 'pointer'
      : 'default';
  });

  canvas.addEventListener('mousedown', (e) => {
    audio.unlock();
    const pos = canvasCoords(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    if (e.button === 2) {
      mouse.rightDown = true;
      return;
    }
    for (const b of state.uiButtons) {
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        if (b.action === 'startRace' || b.action === 'restart') startRace();
        else if (b.action === 'nextTrack') cycleTrack();
        else if (b.action === 'selectTrack') setupField(b.value, state.selectedCarId, 'title');
        else if (b.action === 'selectCar') setupField(state.selectedTrackId, b.value, 'title');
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

  setupField(TRACK_CATALOG[0].id, CAR_CLASSES[0].id, 'title');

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
    state,
    startRace,
    cycleTrack,
    cycleCar,
    renderShot,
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
        phase: state.phase,
        lap: state.playerCar.lap,
        position: state.playerCar.position,
        speedKmh: state.playerCar.speedKmh,
        isDrifting: state.playerCar.isDrifting,
        boostCharge: Math.round(state.playerCar.boostCharge),
        trackS: Math.round(state.playerCar.trackS),
        raceTimeMs: Math.round(state.raceTimeMs),
        cars: state.cars.length,
      };
    },
  };
}

const rootCanvas = document.getElementById('raceCanvas');
if (rootCanvas) bootAkatsukiDrift(rootCanvas);

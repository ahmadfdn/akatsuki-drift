// aiRacers.js — Spline-following touge AI racers with apex targeting, early-braking hairpins,
// overtaking lane selection, and competitive pack pacing so the field stays wheel-to-wheel.

import { normalizeAngle } from './carPhysics.js';
import { sampleTrackAtS } from './trackCatalog.js';

export function computeAiControls(car, track, allCars, playerCar, dt) {
  const speed = car.speed;
  const lookAheadDist = 115 + speed * 0.34;
  const targetSample = sampleTrackAtS(track, car.trackS + lookAheadDist);

  // Peek further ahead for tight hairpins so AI brakes early and sets up a drift
  const brakeLookA = sampleTrackAtS(track, car.trackS + 200);
  const brakeLookB = sampleTrackAtS(track, car.trackS + 340);
  const peakCurvature = Math.max(
    Math.abs(targetSample.curvature),
    Math.abs(brakeLookA.curvature),
    Math.abs(brakeLookB.curvature),
  );

  // Ideal apex lane hugs the inside of upcoming curves
  let desiredLane = 0;
  if (Math.abs(brakeLookA.curvature) > 0.00055) {
    const insideSign = brakeLookA.curvature > 0 ? 1 : -1;
    desiredLane = insideSign * (targetSample.width * 0.24);
  } else {
    // Distinct natural racing line offset per rival so cars fan out nicely
    desiredLane = ((car.gridIndex % 2 === 0 ? -1 : 1) * 28);
  }

  // Overtake avoidance when another car is directly ahead in the same lane
  for (const other of allCars) {
    if (other === car) continue;
    let ds = other.trackS - car.trackS;
    if (ds < -track.length * 0.5) ds += track.length;
    if (ds > track.length * 0.5) ds -= track.length;
    if (ds > 20 && ds < 175 && Math.abs(other.lateral - car.lateral) < 48) {
      const avoidSign = other.lateral >= 0 ? -1 : 1;
      desiredLane = avoidSign * Math.min(targetSample.width * 0.31, 68);
    }
  }

  car.aiTargetLane += (desiredLane - car.aiTargetLane) * Math.min(1, dt * 3.8);

  const aimX = targetSample.x + targetSample.nx * car.aiTargetLane;
  const aimY = targetSample.y + targetSample.ny * car.aiTargetLane;
  const desiredHeading = Math.atan2(aimY - car.y, aimX - car.x);
  const headingErr = normalizeAngle(desiredHeading - car.heading);

  const steer = Math.max(-1, Math.min(1, headingErr * 2.15));

  // Target cornering speed rewards braking early before steep curvature
  let cornerSpeedCap = car.spec.topSpeed;
  if (peakCurvature > 0.0018) {
    cornerSpeedCap = 345;
  } else if (peakCurvature > 0.0012) {
    cornerSpeedCap = 425;
  } else if (peakCurvature > 0.00075) {
    cornerSpeedCap = 505;
  }

  // Competitive pack pacing keeps rivals battling close to the player all race
  let paceFactor = car.aiSkill;
  if (playerCar && !car.finished) {
    const gapDist = car.totalDistance - playerCar.totalDistance;
    if (gapDist > 340) {
      paceFactor *= 0.89; // Slight ease if far ahead so battles stay thrilling
    } else if (gapDist > 160) {
      paceFactor *= 0.95;
    } else if (gapDist < -380) {
      paceFactor *= 1.11; // Push hard if trailing behind
    } else if (gapDist < -160) {
      paceFactor *= 1.05;
    }
  }

  const desiredSpeed = cornerSpeedCap * paceFactor;
  let throttle = 1.0;
  let brake = 0.0;
  let handbrake = false;

  if (speed > desiredSpeed + 35) {
    throttle = 0.15;
    brake = Math.min(1, (speed - desiredSpeed) / 140);
  } else if (speed > desiredSpeed) {
    throttle = 0.65;
  }

  // Trigger dramatic touge drift through tight hairpins
  if (peakCurvature > 0.00145 && Math.abs(headingErr) > 0.24 && speed > 290) {
    handbrake = true;
    throttle = 0.72;
    brake = 0.1;
  }

  // Fire turbo boost on straightaways when charged or battling close
  const onStraight = peakCurvature < 0.00045 && Math.abs(headingErr) < 0.16;
  const boost = onStraight && car.boostCharge > 68 && (!playerCar || car.totalDistance < playerCar.totalDistance + 180);

  return { throttle, brake, steer, handbrake, boost };
}

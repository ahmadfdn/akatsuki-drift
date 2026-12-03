// driftVfx.js — Persistent curved rubber skidmarks, billowing stylized tire drift smoke,
// golden-orange guardrail sparks, turbo boost flames, speedlines, petals, and finish fireworks.

import { getRearWheelWorldPositions } from './carPhysics.js';

export function createVfxState() {
  return {
    skidMarks: [],
    smokePuffs: [],
    sparks: [],
    boostFlames: [],
    ambientParticles: [],
    fireworks: [],
    prevWheelPos: new Map(),
    rngState: 918273645,
  };
}

function nextRand(vfx) {
  vfx.rngState = (vfx.rngState + 0x6d2b79f5) >>> 0;
  let t = Math.imul(vfx.rngState ^ (vfx.rngState >>> 15), 1 | vfx.rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function clearVfxState(vfx) {
  vfx.skidMarks.length = 0;
  vfx.smokePuffs.length = 0;
  vfx.sparks.length = 0;
  vfx.boostFlames.length = 0;
  vfx.ambientParticles.length = 0;
  vfx.fireworks.length = 0;
  vfx.prevWheelPos.clear();
  vfx.rngState = 918273645;
}

export function emitBarrierSparks(vfx, car, side, proj, count = 11) {
  const cos = Math.cos(car.heading);
  const sin = Math.sin(car.heading);
  const offset = car.spec.width * 0.52 * side;
  const originX = car.x - sin * offset - cos * 12;
  const originY = car.y + cos * offset - sin * 12;

  for (let i = 0; i < count; i++) {
    const spread = (nextRand(vfx) - 0.5) * 0.62;
    const speed = 260 + nextRand(vfx) * 380;
    const backAngle = Math.atan2(-car.vy, -car.vx) + spread - side * 0.14;
    const lead = nextRand(vfx) * 28;
    vfx.sparks.push({
      x: originX + Math.cos(backAngle) * lead,
      y: originY + Math.sin(backAngle) * lead,
      vx: Math.cos(backAngle) * speed,
      vy: Math.sin(backAngle) * speed,
      life: 0.24 + nextRand(vfx) * 0.28,
      maxLife: 0.52,
      size: 2.0 + nextRand(vfx) * 2.2,
      hot: nextRand(vfx) > 0.35,
    });
  }
  if (vfx.sparks.length > 260) {
    vfx.sparks.splice(0, vfx.sparks.length - 260);
  }
}

export function emitContactSparks(vfx, x, y, count = 9) {
  for (let i = 0; i < count; i++) {
    const ang = nextRand(vfx) * Math.PI * 2;
    const spd = 120 + nextRand(vfx) * 220;
    vfx.sparks.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0.18 + nextRand(vfx) * 0.2,
      maxLife: 0.38,
      size: 2.0 + nextRand(vfx) * 2.0,
      hot: true,
    });
  }
}

export function emitLaunchSmoke(vfx, car, intensity = 1) {
  const wheels = getRearWheelWorldPositions(car);
  const cos = Math.cos(car.heading);
  const sin = Math.sin(car.heading);
  for (const w of [wheels.left, wheels.right]) {
    const count = Math.ceil(3 * intensity);
    for (let i = 0; i < count; i++) {
      vfx.smokePuffs.push({
        x: w.x - cos * (4 + nextRand(vfx) * 10) + (nextRand(vfx) - 0.5) * 8,
        y: w.y - sin * (4 + nextRand(vfx) * 10) + (nextRand(vfx) - 0.5) * 8,
        vx: -cos * (45 + nextRand(vfx) * 70) + (nextRand(vfx) - 0.5) * 34,
        vy: -sin * (45 + nextRand(vfx) * 70) + (nextRand(vfx) - 0.5) * 34,
        radius: 8 + nextRand(vfx) * 8,
        grow: 24 + nextRand(vfx) * 18,
        life: 0.55 + nextRand(vfx) * 0.4,
        maxLife: 0.95,
        tint: nextRand(vfx) > 0.5 ? 'blue' : 'ivory',
      });
    }
  }
}

export function emitFinishFireworks(vfx, centerX, centerY, bursts = 4) {
  const palette = ['#ffd447', '#ff4757', '#fff6d6', '#ff8c2e', '#4ce8ff'];
  for (let b = 0; b < bursts; b++) {
    const bx = centerX + (nextRand(vfx) - 0.5) * 340;
    const by = centerY + (nextRand(vfx) - 0.5) * 240;
    const mainColor = palette[b % palette.length];
    const sparksInBurst = 24;
    for (let i = 0; i < sparksInBurst; i++) {
      const ang = (i / sparksInBurst) * Math.PI * 2 + (nextRand(vfx) - 0.5) * 0.16;
      const spd = 70 + nextRand(vfx) * 185;
      vfx.fireworks.push({
        x: bx,
        y: by,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 3 === 0 ? '#fff9e6' : mainColor,
        life: 0.65 + nextRand(vfx) * 0.55,
        maxLife: 1.2,
        size: 2.8 + nextRand(vfx) * 2.6,
      });
    }
  }
}

export function updateVfx(vfx, cars, track, camX, camY, dt) {
  // Emit skidmarks, drift smoke, and boost flames for every active car
  for (const car of cars) {
    const wheels = getRearWheelWorldPositions(car);
    const prev = vfx.prevWheelPos.get(car.id);

    const layingRubber =
      car.isDrifting ||
      (car.handbrake && car.speedKmh > 40) ||
      (car.brakeInput > 0.55 && car.speedKmh > 70);

    if (layingRubber && prev) {
      const dLeft = Math.hypot(wheels.left.x - prev.left.x, wheels.left.y - prev.left.y);
      if (dLeft > 2 && dLeft < 95) {
        const slipStrength = Math.min(1, Math.abs(car.slipAngle) / 0.55 + 0.35);
        vfx.skidMarks.push({
          x1: prev.left.x,
          y1: prev.left.y,
          x2: wheels.left.x,
          y2: wheels.left.y,
          alpha: 0.38 + slipStrength * 0.34,
          width: 4.5 + slipStrength * 2.2,
        });
        vfx.skidMarks.push({
          x1: prev.right.x,
          y1: prev.right.y,
          x2: wheels.right.x,
          y2: wheels.right.y,
          alpha: 0.38 + slipStrength * 0.34,
          width: 4.5 + slipStrength * 2.2,
        });
      }

      // Billowing white-blue tire smoke plumes
      if (car.isDrifting || car.handbrake) {
        const slipRatio = Math.min(1, Math.abs(car.slipAngle) / 0.45);
        for (const w of [wheels.left, wheels.right]) {
          if (nextRand(vfx) < 0.55 + slipRatio * 0.42) {
            vfx.smokePuffs.push({
              x: w.x + (nextRand(vfx) - 0.5) * 6,
              y: w.y + (nextRand(vfx) - 0.5) * 6,
              vx: -car.vx * 0.14 + (nextRand(vfx) - 0.5) * 42,
              vy: -car.vy * 0.14 + (nextRand(vfx) - 0.5) * 42,
              radius: 7 + slipRatio * 6 + nextRand(vfx) * 5,
              grow: 22 + slipRatio * 18,
              life: 0.46 + nextRand(vfx) * 0.38,
              maxLife: 0.84,
              tint: nextRand(vfx) < 0.62 ? 'blue' : 'ivory',
            });
          }
        }
      }
    }

    // Turbo boost exhaust flames
    if (car.boostActive) {
      const cos = Math.cos(car.heading);
      const sin = Math.sin(car.heading);
      const backX = car.x - cos * (car.spec.length * 0.52);
      const backY = car.y - sin * (car.spec.length * 0.52);
      for (const side of [-1, 1]) {
        const pipeX = backX - sin * (side * 8.5);
        const pipeY = backY + cos * (side * 8.5);
        vfx.boostFlames.push({
          x: pipeX,
          y: pipeY,
          vx: car.vx * 0.32 - cos * (210 + nextRand(vfx) * 140),
          vy: car.vy * 0.32 - sin * (210 + nextRand(vfx) * 140),
          life: 0.12 + nextRand(vfx) * 0.08,
          maxLife: 0.2,
          radius: 6 + nextRand(vfx) * 5,
          cyan: nextRand(vfx) < 0.4,
        });
      }
    }

    vfx.prevWheelPos.set(car.id, wheels);
  }

  // Cap persistent skidmarks smoothly
  if (vfx.skidMarks.length > 560) {
    vfx.skidMarks.splice(0, vfx.skidMarks.length - 560);
  }

  // Step smoke puffs
  for (let i = vfx.smokePuffs.length - 1; i >= 0; i--) {
    const p = vfx.smokePuffs[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.radius += p.grow * dt;
    p.life -= dt;
    if (p.life <= 0) vfx.smokePuffs.splice(i, 1);
  }
  if (vfx.smokePuffs.length > 280) {
    vfx.smokePuffs.splice(0, vfx.smokePuffs.length - 280);
  }

  // Step sparks
  for (let i = vfx.sparks.length - 1; i >= 0; i--) {
    const s = vfx.sparks[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.92;
    s.vy *= 0.92;
    s.life -= dt;
    if (s.life <= 0) vfx.sparks.splice(i, 1);
  }

  // Step boost flames
  for (let i = vfx.boostFlames.length - 1; i >= 0; i--) {
    const f = vfx.boostFlames[i];
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.radius *= 0.94;
    f.life -= dt;
    if (f.life <= 0) vfx.boostFlames.splice(i, 1);
  }

  // Step fireworks
  for (let i = vfx.fireworks.length - 1; i >= 0; i--) {
    const fw = vfx.fireworks[i];
    fw.x += fw.vx * dt;
    fw.y += fw.vy * dt;
    fw.vx *= 0.955;
    fw.vy *= 0.955;
    fw.life -= dt;
    if (fw.life <= 0) vfx.fireworks.splice(i, 1);
  }

  // Maintain ambient atmospheric particles around camera (sakura petals / night mist / bay glints)
  const targetAmbient = track.theme === 'golden-hour' ? 58 : 34;
  while (vfx.ambientParticles.length < targetAmbient) {
    vfx.ambientParticles.push({
      x: camX + (nextRand(vfx) - 0.5) * 1450,
      y: camY + (nextRand(vfx) - 0.5) * 980,
      vx: track.theme === 'golden-hour' ? -38 - nextRand(vfx) * 44 : (nextRand(vfx) - 0.5) * 18,
      vy: track.theme === 'golden-hour' ? 24 + nextRand(vfx) * 34 : (nextRand(vfx) - 0.5) * 18,
      rot: nextRand(vfx) * Math.PI * 2,
      vRot: (nextRand(vfx) - 0.5) * 4.2,
      size: track.theme === 'golden-hour' ? 4.5 + nextRand(vfx) * 4.5 : 3 + nextRand(vfx) * 4,
      phase: nextRand(vfx) * Math.PI * 2,
    });
  }

  for (const ap of vfx.ambientParticles) {
    ap.x += ap.vx * dt;
    ap.y += ap.vy * dt;
    ap.rot += ap.vRot * dt;
    ap.phase += dt * 2.5;
    if (Math.abs(ap.x - camX) > 820) ap.x = camX + (nextRand(vfx) - 0.5) * 1400;
    if (Math.abs(ap.y - camY) > 560) ap.y = camY + (nextRand(vfx) - 0.5) * 920;
  }
}

export function renderSkidmarks(ctx, vfx) {
  if (!vfx.skidMarks.length) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (const seg of vfx.skidMarks) {
    ctx.strokeStyle = `rgba(10, 12, 18, ${seg.alpha.toFixed(3)})`;
    ctx.lineWidth = seg.width;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderSmokePuffs(ctx, vfx) {
  if (!vfx.smokePuffs.length) return;
  ctx.save();
  for (const p of vfx.smokePuffs) {
    const t = Math.max(0, p.life / p.maxLife);
    const alpha = Math.min(0.84, t * 0.92);
    const fill =
      p.tint === 'blue'
        ? `rgba(218, 236, 255, ${alpha.toFixed(3)})`
        : `rgba(242, 245, 250, ${alpha.toFixed(3)})`;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle hand-inked outer highlight rim so drift smoke pops unmistakably at thumbnail size
    ctx.strokeStyle = `rgba(165, 198, 232, ${(alpha * 0.45).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 0.94, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderBoostFlames(ctx, vfx) {
  if (!vfx.boostFlames.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const f of vfx.boostFlames) {
    const t = Math.max(0, f.life / f.maxLife);
    const r = Math.max(2, f.radius);
    const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r * 2.1);
    if (f.cyan) {
      grad.addColorStop(0, `rgba(255, 255, 255, ${(t * 0.95).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(88, 232, 255, ${(t * 0.8).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(30, 140, 255, 0)');
    } else {
      grad.addColorStop(0, `rgba(255, 252, 224, ${(t * 0.95).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 178, 46, ${(t * 0.85).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 68, 24, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, r * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderSparks(ctx, vfx) {
  if (!vfx.sparks.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const s of vfx.sparks) {
    const t = Math.max(0, s.life / s.maxLife);
    const tailX = s.x - s.vx * 0.048;
    const tailY = s.y - s.vy * 0.048;
    ctx.strokeStyle = s.hot
      ? `rgba(255, 236, 150, ${(t * 0.98).toFixed(3)})`
      : `rgba(255, 134, 38, ${(t * 0.92).toFixed(3)})`;
    ctx.lineWidth = s.size * (0.7 + t * 0.5);
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 240, ${t.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderAmbientParticles(ctx, vfx, track) {
  if (!vfx.ambientParticles.length) return;
  ctx.save();
  if (track.theme === 'golden-hour') {
    for (const p of vfx.ambientParticles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(255, 198, 220, 0.92)';
      ctx.strokeStyle = 'rgba(184, 72, 114, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (track.theme === 'midnight') {
    for (const p of vfx.ambientParticles) {
      const pulse = 0.14 + Math.sin(p.phase) * 0.08;
      ctx.fillStyle = `rgba(180, 212, 248, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (const p of vfx.ambientParticles) {
      const pulse = 0.22 + Math.sin(p.phase) * 0.14;
      ctx.fillStyle = `rgba(255, 218, 138, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function renderFireworks(ctx, vfx) {
  if (!vfx.fireworks.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const fw of vfx.fireworks) {
    const t = Math.max(0, fw.life / fw.maxLife);
    ctx.globalAlpha = Math.min(1, t * 1.25);
    ctx.strokeStyle = fw.color;
    ctx.lineWidth = fw.size * 0.9;
    ctx.beginPath();
    ctx.moveTo(fw.x - fw.vx * 0.065, fw.y - fw.vy * 0.065);
    ctx.lineTo(fw.x, fw.y);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fw.x, fw.y, fw.size * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderSpeedlines(ctx, width, height, speedKmh, boostActive, timeSec) {
  const intensity = boostActive
    ? 1.0
    : Math.max(0, Math.min(0.68, (speedKmh - 130) / 68));
  if (intensity <= 0.04) return;

  ctx.save();
  const cx = width * 0.5;
  const cy = height * 0.5;
  const lineCount = boostActive ? 54 : 28;
  const innerR = boostActive ? 340 : 445;
  const outerR = Math.hypot(cx, cy) + 45;

  for (let i = 0; i < lineCount; i++) {
    const baseAngle = (i / lineCount) * Math.PI * 2;
    const jitter = Math.sin(i * 17.3 + Math.floor(timeSec * 24) * 0.9) * 0.04;
    const ang = baseAngle + jitter;
    const lenFactor = 0.58 + ((i * 37) % 100) / 180;
    const r0 = innerR + (outerR - innerR) * (1 - lenFactor * intensity * 0.78);
    const x0 = cx + Math.cos(ang) * r0;
    const y0 = cy + Math.sin(ang) * r0;
    const x1 = cx + Math.cos(ang) * outerR;
    const y1 = cy + Math.sin(ang) * outerR;

    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    const tint = boostActive
      ? (i % 3 === 0 ? '255, 214, 102' : i % 3 === 1 ? '104, 238, 255' : '240, 248, 255')
      : '235, 246, 255';
    grad.addColorStop(0, `rgba(${tint}, 0)`);
    grad.addColorStop(0.52, `rgba(${tint}, ${(intensity * 0.42).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${tint}, ${(intensity * 0.82).toFixed(3)})`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = boostActive ? (i % 2 === 0 ? 3.8 : 2.1) : 1.9;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  ctx.restore();
}

// driftVfx.js — Curved skidmarks, tire smoke, Gutter-Hook water rooster-tails,
// guardrail sparks, slipstream ribbons, turbo flames, weather overlay, and fireworks.

import { getRearWheelWorldPositions } from './carPhysics.js';

export function createVfxState() {
  return { skidMarks: [], smokePuffs: [], sparks: [], boostFlames: [], slipstreamRibbons: [], ambientParticles: [], fireworks: [], prevWheelPos: new Map(), rngState: 918273645 };
}

function nextRand(vfx) {
  vfx.rngState = (vfx.rngState + 0x6d2b79f5) >>> 0;
  let t = Math.imul(vfx.rngState ^ (vfx.rngState >>> 15), 1 | vfx.rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function clearVfxState(vfx) {
  vfx.skidMarks.length = 0; vfx.smokePuffs.length = 0; vfx.sparks.length = 0; vfx.boostFlames.length = 0;
  vfx.slipstreamRibbons.length = 0; vfx.ambientParticles.length = 0; vfx.fireworks.length = 0;
  vfx.prevWheelPos.clear(); vfx.rngState = 918273645;
}

export function emitGuardrailSparks(vfx, car, side, proj, count = 12) {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading), off = car.spec.width * 0.52 * side;
  const ox = car.x - sin * off - cos * 12, oy = car.y + cos * off - sin * 12;
  for (let i = 0; i < count; i++) {
    const back = Math.atan2(-car.vy, -car.vx) + (nextRand(vfx) - 0.5) * 0.58 - side * 0.12, spd = 270 + nextRand(vfx) * 390, lead = nextRand(vfx) * 30;
    vfx.sparks.push({ x: ox + Math.cos(back) * lead, y: oy + Math.sin(back) * lead, vx: Math.cos(back) * spd, vy: Math.sin(back) * spd, life: 0.25 + nextRand(vfx) * 0.28, maxLife: 0.53, size: 2.1 + nextRand(vfx) * 2.3, hot: nextRand(vfx) > 0.32 });
  }
  if (vfx.sparks.length > 260) vfx.sparks.splice(0, vfx.sparks.length - 260);
}
export const emitBarrierSparks = emitGuardrailSparks;

export function emitContactSparks(vfx, x, y, count = 9) {
  for (let i = 0; i < count; i++) {
    const ang = nextRand(vfx) * Math.PI * 2, spd = 120 + nextRand(vfx) * 220;
    vfx.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.18 + nextRand(vfx) * 0.2, maxLife: 0.38, size: 2 + nextRand(vfx) * 2, hot: true });
  }
}

export function emitSlipstreamWake(vfx, leadCar, draftCar) {
  if (!leadCar || !draftCar) return;
  const lc = Math.cos(leadCar.heading), ls = Math.sin(leadCar.heading), dc = Math.cos(draftCar.heading), ds = Math.sin(draftCar.heading);
  for (const side of [-1, 0, 1]) {
    vfx.slipstreamRibbons.push({
      x1: leadCar.x - lc * leadCar.spec.length * 0.52 - ls * side * leadCar.spec.width * 0.42,
      y1: leadCar.y - ls * leadCar.spec.length * 0.52 + lc * side * leadCar.spec.width * 0.42,
      x2: draftCar.x + dc * draftCar.spec.length * 0.48 - ds * side * draftCar.spec.width * 0.3,
      y2: draftCar.y + ds * draftCar.spec.length * 0.48 + dc * side * draftCar.spec.width * 0.3,
      life: 0.24, maxLife: 0.24,
    });
  }
  if (vfx.slipstreamRibbons.length > 24) vfx.slipstreamRibbons.splice(0, vfx.slipstreamRibbons.length - 24);
}

export function emitGutterSplash(vfx, car, insideSide, count = 4) {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading), off = car.spec.width * 0.46 * insideSide;
  for (const bf of [-0.28, 0.24]) {
    const ox = car.x + cos * car.spec.length * bf - sin * off, oy = car.y + sin * car.spec.length * bf + cos * off;
    for (let i = 0; i < count; i++) {
      const ang = Math.atan2(-car.vy, -car.vx) + (nextRand(vfx) - 0.5) * 0.45 + insideSide * 0.24, spd = 120 + nextRand(vfx) * 190;
      vfx.smokePuffs.push({ x: ox + (nextRand(vfx) - 0.5) * 5, y: oy + (nextRand(vfx) - 0.5) * 5, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, radius: 5.5 + nextRand(vfx) * 5.5, grow: 22, life: 0.36 + nextRand(vfx) * 0.22, maxLife: 0.58, tint: 'gutter' });
    }
  }
}

export function emitLaunchSmoke(vfx, car, intensity = 1) {
  const wheels = getRearWheelWorldPositions(car), cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  for (const w of [wheels.left, wheels.right]) {
    for (let i = 0; i < Math.ceil(3 * intensity); i++) {
      vfx.smokePuffs.push({
        x: w.x - cos * (5 + nextRand(vfx) * 12) + (nextRand(vfx) - 0.5) * 9, y: w.y - sin * (5 + nextRand(vfx) * 12) + (nextRand(vfx) - 0.5) * 9,
        vx: -cos * (45 + nextRand(vfx) * 70) + (nextRand(vfx) - 0.5) * 34, vy: -sin * (45 + nextRand(vfx) * 70) + (nextRand(vfx) - 0.5) * 34,
        radius: 8 + nextRand(vfx) * 8, grow: 24 + nextRand(vfx) * 18, life: 0.55 + nextRand(vfx) * 0.4, maxLife: 0.95, tint: nextRand(vfx) > 0.5 ? 'blue' : 'ivory',
      });
    }
  }
}

export function emitFinishFireworks(vfx, cx, cy, bursts = 4) {
  const pal = ['#ffd447', '#ff4757', '#fff6d6', '#ff8c2e', '#4ce8ff'];
  for (let b = 0; b < bursts; b++) {
    const bx = cx + (nextRand(vfx) - 0.5) * 340, by = cy + (nextRand(vfx) - 0.5) * 240, col = pal[b % pal.length];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (nextRand(vfx) - 0.5) * 0.16, spd = 72 + nextRand(vfx) * 185;
      vfx.fireworks.push({ x: bx, y: by, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color: i % 3 === 0 ? '#fff9e6' : col, life: 0.68 + nextRand(vfx) * 0.55, maxLife: 1.23, size: 2.9 + nextRand(vfx) * 2.5 });
    }
  }
}

export function emitTireSmokeAndSkids(vfx, cars, track, camX, camY, dt) {
  for (const car of cars) {
    const wheels = getRearWheelWorldPositions(car), prev = vfx.prevWheelPos.get(car.id);
    const laying = car.isDrifting || (car.handbrake && car.speedKmh > 40) || (car.brakeInput > 0.5 && car.speedKmh > 68);
    if (laying && prev) {
      const d = Math.hypot(wheels.left.x - prev.left.x, wheels.left.y - prev.left.y);
      if (d > 2 && d < 95) {
        const s = Math.min(1, Math.abs(car.slipAngle) / 0.55 + 0.4);
        vfx.skidMarks.push({ x1: prev.left.x, y1: prev.left.y, x2: wheels.left.x, y2: wheels.left.y, alpha: 0.44 + s * 0.36, width: 5 + s * 2.2 }, { x1: prev.right.x, y1: prev.right.y, x2: wheels.right.x, y2: wheels.right.y, alpha: 0.44 + s * 0.36, width: 5 + s * 2.2 });
      }
      if (car.isDrifting || car.handbrake) {
        const sr = Math.min(1, Math.abs(car.slipAngle) / 0.45);
        for (const w of [wheels.left, wheels.right]) {
          if (nextRand(vfx) < 0.58 + sr * 0.4) vfx.smokePuffs.push({ x: w.x + (nextRand(vfx) - 0.5) * 6, y: w.y + (nextRand(vfx) - 0.5) * 6, vx: -car.vx * 0.14 + (nextRand(vfx) - 0.5) * 42, vy: -car.vy * 0.14 + (nextRand(vfx) - 0.5) * 42, radius: 7.5 + sr * 6.5 + nextRand(vfx) * 5, grow: 22 + sr * 18, life: 0.46 + nextRand(vfx) * 0.38, maxLife: 0.84, tint: nextRand(vfx) < 0.62 ? 'blue' : 'ivory' });
        }
      }
    }
    if (track.weather === 'rain' && car.speedKmh > 65) {
      for (const w of [wheels.left, wheels.right]) if (nextRand(vfx) < 0.52) vfx.smokePuffs.push({ x: w.x + (nextRand(vfx) - 0.5) * 5, y: w.y + (nextRand(vfx) - 0.5) * 5, vx: -car.vx * 0.24 + (nextRand(vfx) - 0.5) * 32, vy: -car.vy * 0.24 + (nextRand(vfx) - 0.5) * 32, radius: 4.5 + nextRand(vfx) * 3.5, grow: 16, life: 0.26 + nextRand(vfx) * 0.18, maxLife: 0.44, tint: 'spray' });
    }
    if (car.slipstream > 0.25 && car.draftSourceCar) emitSlipstreamWake(vfx, car.draftSourceCar, car);
    if (car.boostActive) {
      const cos = Math.cos(car.heading), sin = Math.sin(car.heading), bx = car.x - cos * car.spec.length * 0.52, by = car.y - sin * car.spec.length * 0.52;
      for (const side of [-1, 1]) vfx.boostFlames.push({ x: bx - sin * side * 8.5, y: by + cos * side * 8.5, vx: car.vx * 0.32 - cos * (215 + nextRand(vfx) * 145), vy: car.vy * 0.32 - sin * (215 + nextRand(vfx) * 145), life: 0.12 + nextRand(vfx) * 0.08, maxLife: 0.2, radius: 6.5 + nextRand(vfx) * 5, cyan: nextRand(vfx) < 0.42 });
    }
    vfx.prevWheelPos.set(car.id, wheels);
  }

  if (vfx.skidMarks.length > 560) vfx.skidMarks.splice(0, vfx.skidMarks.length - 560);
  const stepList = (arr, drag, onStep = null) => {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= drag; p.vy *= drag; }
      if (onStep) onStep(p);
      if ((p.life -= dt) <= 0) arr.splice(i, 1);
    }
  };
  stepList(vfx.smokePuffs, 0.94, (p) => { p.radius += p.grow * dt; });
  if (vfx.smokePuffs.length > 290) vfx.smokePuffs.splice(0, vfx.smokePuffs.length - 290);
  stepList(vfx.sparks, 0.92); stepList(vfx.boostFlames, 1, (f) => { f.radius *= 0.94; });
  stepList(vfx.slipstreamRibbons, 1); stepList(vfx.fireworks, 0.955);

  const targetAmb = track.theme === 'golden-hour' ? 62 : 34;
  while (vfx.ambientParticles.length < targetAmb) {
    vfx.ambientParticles.push({
      x: camX + (nextRand(vfx) - 0.5) * 1450, y: camY + (nextRand(vfx) - 0.5) * 980,
      vx: track.theme === 'golden-hour' ? -38 - nextRand(vfx) * 44 : (nextRand(vfx) - 0.5) * 18,
      vy: track.theme === 'golden-hour' ? 24 + nextRand(vfx) * 34 : (nextRand(vfx) - 0.5) * 18,
      rot: nextRand(vfx) * Math.PI * 2, vRot: (nextRand(vfx) - 0.5) * 4.2,
      size: track.theme === 'golden-hour' ? 4.8 + nextRand(vfx) * 4.4 : 3 + nextRand(vfx) * 4, phase: nextRand(vfx) * Math.PI * 2,
    });
  }
  for (const ap of vfx.ambientParticles) {
    ap.x += ap.vx * dt; ap.y += ap.vy * dt; ap.rot += ap.vRot * dt; ap.phase += dt * 2.5;
    if (Math.abs(ap.x - camX) > 820) ap.x = camX + (nextRand(vfx) - 0.5) * 1400;
    if (Math.abs(ap.y - camY) > 560) ap.y = camY + (nextRand(vfx) - 0.5) * 920;
  }
}
export const updateVfx = emitTireSmokeAndSkids;

export function renderSkidmarks(ctx, vfx) {
  if (!vfx.skidMarks.length) return;
  ctx.save(); ctx.lineCap = 'round';
  for (const s of vfx.skidMarks) { ctx.strokeStyle = `rgba(8,10,16,${s.alpha.toFixed(3)})`; ctx.lineWidth = s.width; ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); }
  ctx.restore();
}

export function renderSmokePuffs(ctx, vfx) {
  if (!vfx.smokePuffs.length) return;
  ctx.save();
  for (const p of vfx.smokePuffs) {
    const a = Math.min(0.86, Math.max(0, p.life / p.maxLife) * 0.94);
    if (p.tint === 'gutter') {
      ctx.fillStyle = `rgba(116,238,255,${(a * 0.72).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(242,253,255,${(a * 0.85).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.48, 0, Math.PI * 2); ctx.fill();
      continue;
    }
    if (p.tint === 'spray') { ctx.fillStyle = `rgba(182,228,255,${(a * 0.44).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill(); continue; }
    ctx.fillStyle = p.tint === 'blue' ? `rgba(214,234,255,${a.toFixed(3)})` : `rgba(246,248,252,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(155,192,232,${(a * 0.48).toFixed(3)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.94, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function renderSlipstreamWake(ctx, vfx) {
  if (!vfx.slipstreamRibbons.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.setLineDash([22, 10]);
  for (const r of vfx.slipstreamRibbons) {
    const t = Math.max(0, r.life / r.maxLife), g = ctx.createLinearGradient(r.x1, r.y1, r.x2, r.y2);
    g.addColorStop(0, `rgba(88,236,255,${(t * 0.92).toFixed(3)})`); g.addColorStop(0.55, `rgba(240,254,255,${(t * 0.98).toFixed(3)})`); g.addColorStop(1, 'rgba(88,236,255,0.12)');
    ctx.strokeStyle = g; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();
  }
  ctx.setLineDash([]); ctx.restore();
}

export function renderBoostFlames(ctx, vfx) {
  if (!vfx.boostFlames.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of vfx.boostFlames) {
    const t = Math.max(0, f.life / f.maxLife), r = Math.max(2, f.radius), g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r * 2.15);
    if (f.cyan) { g.addColorStop(0, `rgba(255,255,255,${(t * 0.96).toFixed(3)})`); g.addColorStop(0.45, `rgba(88,236,255,${(t * 0.84).toFixed(3)})`); g.addColorStop(1, 'rgba(30,140,255,0)'); }
    else { g.addColorStop(0, `rgba(255,252,224,${(t * 0.96).toFixed(3)})`); g.addColorStop(0.45, `rgba(255,178,46,${(t * 0.86).toFixed(3)})`); g.addColorStop(1, 'rgba(255,68,24,0)'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r * 2.15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function renderSparks(ctx, vfx) {
  if (!vfx.sparks.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const s of vfx.sparks) {
    const t = Math.max(0, s.life / s.maxLife);
    ctx.strokeStyle = s.hot ? `rgba(255,236,150,${(t * 0.98).toFixed(3)})` : `rgba(255,134,38,${(t * 0.92).toFixed(3)})`;
    ctx.lineWidth = s.size * (0.7 + t * 0.5); ctx.beginPath(); ctx.moveTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,240,${t.toFixed(3)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.size * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function renderAmbientParticles(ctx, vfx, track) {
  if (!vfx.ambientParticles.length) return;
  ctx.save();
  for (const p of vfx.ambientParticles) {
    if (track.theme === 'golden-hour') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(255,198,220,0.94)'; ctx.strokeStyle = 'rgba(184,72,114,0.65)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.54, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (track.theme === 'midnight') {
      ctx.fillStyle = `rgba(180,212,248,${(0.14 + Math.sin(p.phase) * 0.08).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255,218,138,${(0.24 + Math.sin(p.phase) * 0.14).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function renderFireworks(ctx, vfx) {
  if (!vfx.fireworks.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const fw of vfx.fireworks) {
    ctx.globalAlpha = Math.min(1, Math.max(0, fw.life / fw.maxLife) * 1.25);
    ctx.strokeStyle = fw.color; ctx.lineWidth = fw.size * 0.9;
    ctx.beginPath(); ctx.moveTo(fw.x - fw.vx * 0.068, fw.y - fw.vy * 0.068); ctx.lineTo(fw.x, fw.y); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(fw.x, fw.y, fw.size * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function renderWeatherOverlay(ctx, width, height, track, elapsed) {
  const w = track.weather;
  if (w !== 'rain' && w !== 'snow' && w !== 'embers') return;
  ctx.save();
  if (w === 'rain') {
    ctx.lineCap = 'round';
    for (let i = 0; i < 120; i++) {
      const hi = i % 4 === 0, rx = ((i * 157 + Math.floor(elapsed * (hi ? 340 : 250))) % (width + 180)) - 90, ry = ((i * 97 + Math.floor(elapsed * (hi ? 680 : 500))) % (height + 140)) - 70, len = (hi ? 26 : 18) + (i % 4) * 5;
      ctx.strokeStyle = hi ? 'rgba(210,238,255,0.44)' : 'rgba(170,218,255,0.24)'; ctx.lineWidth = hi ? 1.65 : 1.2;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.36, ry + len); ctx.stroke();
    }
  } else if (w === 'snow') {
    ctx.fillStyle = 'rgba(236,246,255,0.72)';
    for (let i = 0; i < 64; i++) { ctx.beginPath(); ctx.arc((i * 179 + Math.floor(elapsed * 40)) % width, (i * 109 + Math.floor(elapsed * 95)) % height, 2 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.fillStyle = 'rgba(255,146,62,0.7)';
    for (let i = 0; i < 48; i++) { ctx.beginPath(); ctx.arc((i * 163 + Math.floor(elapsed * 65)) % width, height - ((i * 113 + Math.floor(elapsed * 85)) % height), 1.8 + (i % 3) * 0.8, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

export function renderSpeedlines(ctx, width, height, speedKmh, boostActive, timeSec) {
  const intensity = boostActive ? 1.0 : Math.max(0, Math.min(0.7, (speedKmh - 130) / 68));
  if (intensity <= 0.04) return;
  ctx.save();
  const cx = width * 0.5, cy = height * 0.5, lc = boostActive ? 56 : 28, innerR = boostActive ? 330 : 445, outerR = Math.hypot(cx, cy) + 45;
  for (let i = 0; i < lc; i++) {
    const ang = (i / lc) * Math.PI * 2 + Math.sin(i * 17.3 + Math.floor(timeSec * 24) * 0.9) * 0.04;
    const r0 = innerR + (outerR - innerR) * (1 - (0.58 + ((i * 37) % 100) / 175) * intensity * 0.8);
    const x0 = cx + Math.cos(ang) * r0, y0 = cy + Math.sin(ang) * r0, x1 = cx + Math.cos(ang) * outerR, y1 = cy + Math.sin(ang) * outerR;
    const tint = boostActive ? (i % 3 === 0 ? '255,214,102' : i % 3 === 1 ? '104,238,255' : '240,248,255') : '235,246,255';
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(${tint},0)`); g.addColorStop(0.5, `rgba(${tint},${(intensity * 0.44).toFixed(3)})`); g.addColorStop(1, `rgba(${tint},${(intensity * 0.86).toFixed(3)})`);
    ctx.strokeStyle = g; ctx.lineWidth = boostActive ? (i % 2 === 0 ? 3.8 : 2.1) : 1.9;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.restore();
}

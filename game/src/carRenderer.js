// carRenderer.js — Eight unmistakable 2.5D hand-inked car silhouettes with pop-up headlights,
// glowing ceramic brake discs, gutter rail-lock glow, and luminous tail-light ribbons.

import { rRect } from './worldLandmarks.js';
const INK = '#10141f';

export function drawHeadlightCones(ctx, cars, track) {
  const isN = track.theme === 'midnight', isT = track.theme === 'twilight-harbor';
  if (!isN && !isT) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const car of cars) {
    const sp = car.spec, cL = car.isPlayer ? (isN ? 335 : 250) : (isN ? 240 : 175), sw = car.isPlayer ? 96 : 70;
    ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.heading);
    const ys = sp.bodyStyle === 'rallyRS' ? [-sp.width * 0.34, -sp.width * 0.14, sp.width * 0.14, sp.width * 0.34] : [-sp.width * 0.31, sp.width * 0.31];
    for (const sy of ys) {
      const sx = sp.length * 0.44, g = ctx.createLinearGradient(sx, sy, sx + cL, sy);
      if (car.isPlayer || sp.bodyStyle === 'rallyRS') {
        g.addColorStop(0, isN ? 'rgba(255,244,198,0.52)' : 'rgba(255,238,188,0.34)'); g.addColorStop(0.45, isN ? 'rgba(255,212,126,0.22)' : 'rgba(255,206,122,0.12)'); g.addColorStop(1, 'rgba(255,196,100,0)');
      } else {
        g.addColorStop(0, isN ? 'rgba(222,242,255,0.4)' : 'rgba(222,242,255,0.24)'); g.addColorStop(0.5, isN ? 'rgba(176,216,255,0.14)' : 'rgba(176,216,255,0.08)'); g.addColorStop(1, 'rgba(160,200,255,0)');
      }
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx, sy - 3.5); ctx.lineTo(sx + cL, sy - sw * 0.48); ctx.lineTo(sx + cL, sy + sw * 0.48); ctx.lineTo(sx, sy + 3.5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawTailLightRibbons(ctx, cars, track) {
  const isD = track.theme !== 'golden-hour';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (isD) ctx.globalCompositeOperation = 'lighter';
  for (const car of cars) {
    const h = car.tailHistory; if (!h || h.length < 2) continue;
    for (let i = 1; i < h.length; i++) {
      const a = h[i - 1], b = h[i], f = i / h.length; if (Math.hypot(b.lx - a.lx, b.ly - a.ly) > 72) continue;
      const hi = b.braking || car.isDrifting, al = Math.min(0.94, (isD ? 0.58 : 0.28) * f * (hi ? 1.38 : 0.85));
      ctx.strokeStyle = b.boost ? `rgba(255,174,62,${al.toFixed(3)})` : `rgba(255,34,54,${al.toFixed(3)})`;
      ctx.lineWidth = (hi ? 6.4 : 4.0) * (0.45 + f * 0.65);
      ctx.beginPath(); ctx.moveTo(a.lx, a.ly); ctx.lineTo(b.lx, b.ly); ctx.moveTo(a.rx, a.ry); ctx.lineTo(b.rx, b.ry); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCar25D(ctx, car, upX, upY, track) {
  const spec = car.spec, L = spec.length, W = spec.width, hL = L * 0.5, hW = W * 0.5;
  const roll = car.bodyRoll * 3.2, isF1 = spec.bodyStyle === 'openWheelF1';

  // Ground shadow
  ctx.save(); ctx.translate(car.x - upX * 6 + 4, car.y - upY * 6 + 4); ctx.rotate(car.heading);
  ctx.fillStyle = 'rgba(4,7,14,0.58)'; rRect(ctx, -hL - 2, -hW - 2, L + 4, W + 4, 10); ctx.fill(); ctx.restore();

  // Four rubber wheels + glowing brake discs
  ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.heading);
  const wy = isF1 ? hW + 2.5 : hW + 1.2, ww = isF1 ? 9.5 : 7, wl = isF1 ? 19.5 : 16.5;
  if (isF1) {
    ctx.strokeStyle = '#252e3d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hL * 0.56, -wy); ctx.lineTo(hL * 0.56, wy); ctx.moveTo(-hL * 0.56, -wy); ctx.lineTo(-hL * 0.56, wy); ctx.stroke();
  }
  for (const wh of [
    { x: hL * 0.58, y: -wy, s: car.steerInput * 0.42 }, { x: hL * 0.58, y: wy, s: car.steerInput * 0.42 },
    { x: -hL * 0.58, y: -wy, s: 0 }, { x: -hL * 0.58, y: wy, s: 0 },
  ]) {
    ctx.save(); ctx.translate(wh.x, wh.y); ctx.rotate(wh.s);
    ctx.fillStyle = '#11141c'; ctx.strokeStyle = isF1 ? '#ffe066' : '#323a4d'; ctx.lineWidth = isF1 ? 1.5 : 1.2;
    rRect(ctx, -wl * 0.5, -ww * 0.5, wl, ww, 2.5); ctx.fill(); ctx.stroke();
    if (car.brakeGlow > 0.25) { ctx.fillStyle = `rgba(255,84,34,${(car.brakeGlow * 0.85).toFixed(2)})`; ctx.fillRect(-3, -ww * 0.4, 6, ww * 0.8); }
    ctx.restore();
  }
  ctx.restore();

  // Layer 1: Extruded lower chassis skirt
  ctx.save(); ctx.translate(car.x + upX * 3.5, car.y + upY * 3.5); ctx.rotate(car.heading);
  ctx.fillStyle = spec.secondaryColor; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (isF1) {
    ctx.beginPath(); ctx.moveTo(hL + 4, -5); ctx.lineTo(hL + 4, 5); ctx.lineTo(-hL + 4, hW * 0.65); ctx.lineTo(-hL + 4, -hW * 0.65); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else { rRect(ctx, -hL, -hW, L, W, spec.bodyStyle === 'hatch860' ? 4.5 : 10); ctx.fill(); ctx.stroke(); }
  ctx.restore();

  // Layer 2: 6 unmistakable upper bodywork silhouettes
  ctx.save(); ctx.translate(car.x + upX * 8.5, car.y + upY * 8.5); ctx.rotate(car.heading); ctx.translate(0, roll * 0.45);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  if (spec.bodyStyle === 'hatch860') {
    ctx.fillStyle = spec.primaryColor; rRect(ctx, -hL + 1, -hW + 1, L - 2, W - 2, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.secondaryColor; ctx.fillRect(-hL + 1, -hW + 1, 7, W - 2); ctx.fillRect(hL - 7, -hW + 1, 6, W - 2);
    ctx.fillStyle = '#242b3a'; ctx.fillRect(hL * 0.28, -hW * 0.6, hL * 0.56, W * 0.6);
    ctx.strokeStyle = spec.accentColor; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-hL + 8, -hW + 3.2); ctx.lineTo(hL - 8, -hW + 3.2); ctx.moveTo(-hL + 8, hW - 3.2); ctx.lineTo(hL - 8, hW - 3.2); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#252c3b'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.fillRect(hL - 10, s * (hW - 8.5) - 3.8, 8.5, 7.6); ctx.strokeRect(hL - 10, s * (hW - 8.5) - 3.8, 8.5, 7.6);
      ctx.fillStyle = '#fff5c4'; ctx.fillRect(hL - 3.2, s * (hW - 8.5) - 3, 3.2, 6);
    }
  } else if (spec.bodyStyle === 'widebodyGT') {
    ctx.fillStyle = spec.primaryColor;
    ctx.beginPath(); ctx.moveTo(hL + 3, -hW * 0.52); ctx.quadraticCurveTo(hL + 5, 0, hL + 3, hW * 0.52);
    ctx.lineTo(hL * 0.3, hW); ctx.lineTo(-hL, hW); ctx.lineTo(-hL, -hW); ctx.lineTo(hL * 0.3, -hW); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.secondaryColor;
    ctx.beginPath(); ctx.moveTo(hL * 0.16, -hW * 0.55); ctx.lineTo(hL * 0.88, -hW * 0.32); ctx.lineTo(hL * 0.88, hW * 0.32); ctx.lineTo(hL * 0.16, hW * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#121620'; ctx.lineWidth = 2; ctx.fillRect(-hL - 4, -hW - 4.5, 11, W + 9); ctx.strokeRect(-hL - 4, -hW - 4.5, 11, W + 9);
    ctx.fillStyle = spec.accentColor; ctx.fillRect(-hL - 4, -hW - 4.5, 11, 3.5); ctx.fillRect(-hL - 4, hW + 1, 11, 3.5);
  } else if (spec.bodyStyle === 'speedsterRX') {
    ctx.fillStyle = spec.primaryColor;
    ctx.beginPath(); ctx.moveTo(hL + 4, 0); ctx.quadraticCurveTo(hL * 0.7, -hW, -hL * 0.8, -hW * 0.92);
    ctx.lineTo(-hL, -hW * 0.66); ctx.lineTo(-hL, hW * 0.66); ctx.lineTo(-hL * 0.8, hW * 0.92); ctx.quadraticCurveTo(hL * 0.7, hW, hL + 4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.secondaryColor; ctx.fillRect(-hL + 4, -5.2, L - 10, 3.4); ctx.fillRect(-hL + 4, 1.8, L - 10, 3.4);
  } else if (spec.bodyStyle === 'rallyRS') {
    ctx.fillStyle = spec.primaryColor; rRect(ctx, -hL, -hW, L, W, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#181d28';
    ctx.fillRect(-hL + 2, -hW - 3, 18, 4); ctx.fillRect(-hL + 2, hW - 1, 18, 4); ctx.fillRect(hL - 22, -hW - 3, 18, 4); ctx.fillRect(hL - 22, hW - 1, 18, 4);
    ctx.fillStyle = '#191f2b'; ctx.fillRect(hL - 2, -hW * 0.78, 5.5, W * 0.78);
    for (const ly of [-11, -3.8, 3.8, 11]) {
      ctx.fillStyle = '#fff3ad'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hL + 2.5, ly, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-hL + 10, -hW + 2.5, 22, 3.5); ctx.fillRect(-hL + 10, hW - 6, 22, 3.5);
    ctx.fillStyle = spec.primaryColor; ctx.lineWidth = 1.8; ctx.fillRect(-hL - 1, -hW + 1, 8, W - 2); ctx.strokeRect(-hL - 1, -hW + 1, 8, W - 2);
  } else if (isF1) {
    ctx.fillStyle = '#161c26'; ctx.lineWidth = 2; ctx.fillRect(hL - 5, -hW - 2, 10, W + 4); ctx.strokeRect(hL - 5, -hW - 2, 10, W + 4);
    ctx.fillStyle = spec.accentColor; ctx.fillRect(hL - 5, -hW - 2, 10, 4); ctx.fillRect(hL - 5, hW - 2, 10, 4);
    ctx.fillStyle = spec.primaryColor; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(hL + 5, -3.5); ctx.lineTo(hL + 5, 3.5); ctx.lineTo(hL * 0.2, hW * 0.56); ctx.lineTo(-hL * 0.65, hW * 0.52);
    ctx.lineTo(-hL + 3, hW * 0.26); ctx.lineTo(-hL + 3, -hW * 0.26); ctx.lineTo(-hL * 0.65, -hW * 0.52); ctx.lineTo(hL * 0.2, -hW * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#151b24'; ctx.fillRect(-hL - 3, -hW * 0.78, 9, W * 0.78); ctx.strokeRect(-hL - 3, -hW * 0.78, 9, W * 0.78);
  } else if (spec.bodyStyle === 'keiTurbo') {
    ctx.fillStyle = spec.primaryColor; rRect(ctx, -hL, -hW, L, W, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.secondaryColor; ctx.fillRect(-hL + 4, -hW + 2, L - 8, 4.5); ctx.fillRect(-hL + 4, hW - 6.5, L - 8, 4.5);
    ctx.fillStyle = '#fff5c0'; ctx.fillRect(hL - 4.5, -hW + 3, 5, 6); ctx.fillRect(hL - 4.5, hW - 9, 5, 6);
  } else if (spec.bodyStyle === 'hyperEV') {
    ctx.fillStyle = spec.primaryColor;
    ctx.beginPath(); ctx.moveTo(hL + 3, 0); ctx.lineTo(hL * 0.55, hW); ctx.lineTo(-hL, hW * 0.92);
    ctx.lineTo(-hL, -hW * 0.92); ctx.lineTo(hL * 0.55, -hW); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = spec.accentColor; ctx.fillRect(-hL + 3, -hW + 3, L * 0.52, 3.2); ctx.fillRect(-hL + 3, hW - 6.2, L * 0.52, 3.2);
    ctx.fillStyle = '#131d2c'; ctx.fillRect(-hL - 2, -hW - 1, 7, W * 0.36); ctx.fillRect(-hL - 2, hW - W * 0.36 + 1, 7, W * 0.36);
  } else {
    ctx.fillStyle = spec.primaryColor; rRect(ctx, -hL, -hW, L, W, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#161b26'; ctx.fillRect(hL - 4, -hW + 2, 6, W - 4);
    ctx.fillStyle = spec.secondaryColor; ctx.fillRect(-hL + 4, -hW + 3, L - 10, 4.5); ctx.fillRect(-hL + 4, hW - 7.5, L - 10, 4.5);
    ctx.fillStyle = '#161b26'; ctx.fillRect(-hL - 2, -hW - 1, 8, W + 2); ctx.strokeRect(-hL - 2, -hW - 1, 8, W + 2);
  }

  if (car.brakeGlow > 0.35 || car.rotorHeat > 0.35) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,96,24,${Math.max(car.brakeGlow, car.rotorHeat).toFixed(2)})`;
    for (const wx of [hL * 0.52, -hL * 0.52]) {
      ctx.beginPath(); ctx.arc(wx, -hW + 1, 4.8, 0, Math.PI * 2); ctx.arc(wx, hW - 1, 4.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  if (car.gutterHooked) {
    const gs = car.gutterSide || 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(116,242,255,0.9)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-hL * 0.72, gs * (hW + 2.5)); ctx.lineTo(hL * 0.72, gs * (hW + 2.5)); ctx.stroke();
    ctx.restore();
  }

  if (!spec.hasPopUpHeadlights && spec.bodyStyle !== 'rallyRS' && !isF1) {
    ctx.fillStyle = '#fff9d6'; ctx.fillRect(hL - 3.5, -hW + 4.5, 3.5, 6.5); ctx.fillRect(hL - 3.5, hW - 11, 3.5, 6.5);
  }
  const brakeBright = car.brakeInput > 0.2 || car.isDrifting || track.theme !== 'golden-hour';
  ctx.fillStyle = brakeBright ? '#ff2a3c' : '#8f1924';
  if (isF1) ctx.fillRect(-hL - 2, -3, 3.5, 6);
  else { ctx.fillRect(-hL - 0.5, -hW + 3.5, 3.8, 8); ctx.fillRect(-hL - 0.5, hW - 11.5, 3.8, 8); }
  ctx.restore();

  // Layer 3: Extruded 2.5D Cabin / Open Cockpit
  ctx.save(); ctx.translate(car.x + upX * 13.5, car.y + upY * 13.5); ctx.rotate(car.heading); ctx.translate(0, roll * 0.82);
  if (spec.bodyStyle === 'speedsterRX' || isF1) {
    ctx.fillStyle = '#101724'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-2, 0, isF1 ? 14 : 15, isF1 ? 6.5 : 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isF1 ? '#ffe066' : '#ffffff'; ctx.beginPath(); ctx.arc(1, 0, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#16253b'; ctx.fillRect(3.2, -3.2, 2.5, 6.4);
    if (spec.bodyStyle === 'speedsterRX') {
      ctx.strokeStyle = '#e8f1ff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(-9, -5.2, 3.4, 0, Math.PI * 2); ctx.arc(-9, 5.2, 3.4, 0, Math.PI * 2); ctx.stroke();
    } else { ctx.fillStyle = spec.accentColor; ctx.fillRect(-14, -2.5, 9, 5); }
  } else {
    const cabX = spec.bodyStyle === 'hatch860' ? -hL * 0.62 : -hL * 0.5;
    const cabL = spec.bodyStyle === 'hatch860' ? L * 0.54 : L * 0.46;
    const cabW = spec.bodyStyle === 'enduranceLM' ? W * 0.58 : W * 0.72;
    ctx.fillStyle = spec.windowColor; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    rRect(ctx, cabX, -cabW * 0.5, cabL, cabW, spec.bodyStyle === 'enduranceLM' ? 9 : 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(218,240,255,0.36)';
    ctx.beginPath(); ctx.moveTo(cabX + cabL * 0.56, -cabW * 0.42); ctx.lineTo(cabX + cabL * 0.84, -cabW * 0.42);
    ctx.lineTo(cabX + cabL * 0.66, cabW * 0.42); ctx.lineTo(cabX + cabL * 0.42, cabW * 0.42); ctx.closePath(); ctx.fill();
    const roofL = cabL * 0.54, roofW = cabW * 0.76;
    ctx.fillStyle = spec.primaryColor; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    rRect(ctx, cabX + cabL * 0.16, -roofW * 0.5, roofL, roofW, 3); ctx.fill(); ctx.stroke();
    if (spec.bodyStyle === 'enduranceLM') { ctx.fillStyle = spec.accentColor; ctx.fillRect(-hL + 4, -1.5, hL * 0.62, 3); }
    if (spec.bodyStyle === 'rallyRS') { ctx.fillStyle = '#1b2230'; ctx.fillRect(cabX + cabL * 0.55, -4.5, 5.5, 9); }
    ctx.fillStyle = spec.bodyStyle === 'hatch860' ? '#161b26' : '#ffffff';
    ctx.font = '900 9px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(spec.number, cabX + cabL * (spec.bodyStyle === 'rallyRS' ? 0.34 : 0.43), 0.5);
  }
  ctx.restore();
}

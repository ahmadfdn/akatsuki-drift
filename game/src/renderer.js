// renderer.js — Elevated 2.5D hand-inked circuit world orchestrator.
// Coordinates themed backdrops, road surfaces, kerbs, guardrails, architectural landmarks,
// organic foliage, 6 distinct car silhouettes, ghost replay, Start/Finish gantry, and weather/drift VFX.

import { drawCar25D, drawHeadlightCones, drawTailLightRibbons } from './carRenderer.js';
import {
  renderAmbientParticles, renderBoostFlames, renderFireworks, renderSkidmarks,
  renderSlipstreamWake, renderSmokePuffs, renderSparks, renderSpeedlines, renderWeatherOverlay,
} from './driftVfx.js';
import { sampleTrackAtS } from './trackCatalog.js';
import {
  drawBrakingZoneBoards, drawHarborLighthouseAndSkyline, drawHarborSuspensionTowers,
  drawMountainToriiAndTunnel, drawOrganicFoliage, drawSakuraPitAndBridge,
} from './worldLandmarks.js';

const INK = '#10141f';

export function createCameraState() {
  return { x: 0, y: 0, rot: 0, zoom: 1.08, screenOffsetX: 0, screenOffsetY: 36, shakeX: 0, shakeY: 0 };
}

export function updateChaseCamera(cam, playerCar, track, state, dt) {
  const sample = sampleTrackAtS(track, playerCar.trackS + 88);
  const targetRot = -Math.atan2(sample.ty, sample.tx) - Math.PI * 0.5;
  let rotDiff = targetRot - cam.rot;
  while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
  while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
  cam.rot += rotDiff * Math.min(1, dt * 3.8);

  const lead = 68 + Math.min(82, playerCar.speed * 0.14);
  cam.x += (playerCar.x + sample.tx * lead - cam.x) * Math.min(1, dt * 6.5);
  cam.y += (playerCar.y + sample.ty * lead - cam.y) * Math.min(1, dt * 6.5);
  cam.zoom += (1.12 - Math.min(1, playerCar.speedKmh / 215) * 0.12 + (playerCar.isDrifting ? 0.04 : 0) - cam.zoom) * Math.min(1, dt * 3.5);
  cam.screenOffsetX += ((state.phase === 'finished' ? -255 : 0) - cam.screenOffsetX) * Math.min(1, dt * 5);
  cam.screenOffsetY += ((state.phase === 'finished' ? 28 : 58) - cam.screenOffsetY) * Math.min(1, dt * 5);

  const shake = (playerCar.scraping ? 4.2 : 0) + (playerCar.boostActive ? 1.8 : 0);
  cam.shakeX = shake ? Math.sin(state.elapsed * 58) * shake : 0;
  cam.shakeY = shake ? Math.cos(state.elapsed * 73) * shake : 0;
}
export const updateCamera = updateChaseCamera;

function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y); ctx.closePath();
}

function traceTrackRibbon(ctx, pts, halfExpand, offX = 0, offY = 0) {
  const n = pts.length;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i], hw = p.width * 0.5 + halfExpand;
    const x = p.x + p.nx * hw + offX, y = p.y + p.ny * hw + offY;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i], hw = p.width * 0.5 + halfExpand;
    const x = p.x - p.nx * hw + offX, y = p.y - p.ny * hw + offY;
    if (i === n - 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawTrackBackdrop(ctx, width, height, track, cam, elapsed) {
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, track.palette.bgTop); bg.addColorStop(1, track.palette.bgBottom);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);

  if (track.theme === 'twilight-harbor') {
    const sh = ctx.createLinearGradient(0, 0, width, height);
    sh.addColorStop(0, 'rgba(255,114,78,0.3)'); sh.addColorStop(0.3, 'rgba(255,190,96,0.16)');
    sh.addColorStop(0.58, 'rgba(26,94,152,0.26)'); sh.addColorStop(1, 'rgba(6,20,40,0.5)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, width, height);

    ctx.save();
    for (let i = 0; i < 24; i++) {
      const rx = (i * 64 + 28) % width, colH = 178 + (i % 5) * 26;
      const g = ctx.createLinearGradient(rx, 0, rx, colH);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(255,194,102,0.22)' : 'rgba(92,224,255,0.18)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(rx - 8, 0, 16, colH);
    }
    for (let i = 0; i < 120; i++) {
      const wx = ((i * 173 + Math.floor(cam.x * 0.18)) % (width + 260)) - 130;
      const wy = ((i * 89 + Math.floor(cam.y * 0.18)) % (height + 140)) - 70;
      const wLen = 36 + (i % 6) * 20 + Math.sin(elapsed * 2.2 + i) * 12;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,198,112,0.36)' : 'rgba(130,220,255,0.3)';
      ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.9;
      ctx.beginPath(); ctx.moveTo(wx - wLen * 0.5, wy); ctx.lineTo(wx + wLen * 0.5, wy); ctx.stroke();
    }
    ctx.restore();
  } else if (track.theme === 'golden-hour') {
    ctx.save();
    for (let s = -4; s < 16; s++) {
      ctx.fillStyle = s % 2 === 0 ? 'rgba(255,228,150,0.055)' : 'rgba(20,44,24,0.075)';
      const sx = s * 110;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + 62, 0); ctx.lineTo(sx - 150, height); ctx.lineTo(sx - 212, height); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    const sg = ctx.createRadialGradient(width * 0.82, height * 0.14, 20, width * 0.82, height * 0.14, 680);
    sg.addColorStop(0, 'rgba(255,224,146,0.38)'); sg.addColorStop(0.55, 'rgba(248,168,92,0.14)'); sg.addColorStop(1, 'rgba(42,72,48,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, width, height);
  } else {
    const mg = ctx.createRadialGradient(width * 0.78, height * 0.15, 16, width * 0.78, height * 0.15, 580);
    mg.addColorStop(0, 'rgba(148,198,255,0.18)'); mg.addColorStop(0.5, 'rgba(66,106,158,0.08)'); mg.addColorStop(1, 'rgba(8,14,28,0)');
    ctx.fillStyle = mg; ctx.fillRect(0, 0, width, height);
  }
}

function drawRoadAndStructure(ctx, track, upX, upY) {
  const pts = track.points, n = pts.length, pal = track.palette;
  if (track.theme !== 'twilight-harbor') {
    ctx.save();
    for (let ring = 2; ring >= 1; ring--) {
      ctx.strokeStyle = pal.cliffRim; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.28;
      ctx.beginPath();
      for (let i = 0; i < n; i += 2) {
        const p = pts[i], ex = p.width * 0.5 + ring * 138;
        if (i === 0) ctx.moveTo(p.x + p.nx * ex, p.y + p.ny * ex); else ctx.lineTo(p.x + p.nx * ex, p.y + p.ny * ex);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.save();
    traceTrackRibbon(ctx, pts, 22, -upX * 42 + upY * 22, -upY * 42 - upX * 22);
    ctx.fillStyle = 'rgba(3,10,20,0.54)'; ctx.fill('evenodd');
    traceTrackRibbon(ctx, pts, 16, -upX * 18, -upY * 18);
    ctx.fillStyle = '#334863'; ctx.fill('evenodd');
    ctx.restore();
  }

  drawHarborLighthouseAndSkyline(ctx, track, upX, upY);

  // Scenery ground rocks, buoys & spectator grandstands
  ctx.save();
  for (const r of track.rocks) {
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.angle);
    if (r.isBuoy) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(4, 4, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff5840'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5b8'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = pal.cliffDark; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.cliffRim; ctx.beginPath(); ctx.ellipse(-r.rx * 0.2, -r.ry * 0.2, r.rx * 0.55, r.ry * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  for (const gs of track.grandstands) {
    ctx.save(); ctx.translate(gs.x, gs.y); ctx.rotate(gs.angle);
    ctx.fillStyle = '#181e2c'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    roundedRect(ctx, -gs.length * 0.5, -26, gs.length, 52, 6); ctx.fill(); ctx.stroke();
    ['#2e3952', '#3d4a66', '#4c5c7d'].forEach((c, r) => { ctx.fillStyle = c; ctx.fillRect(-gs.length * 0.45, -18 + r * 12, gs.length * 0.9, 8); });
    ctx.fillStyle = track.theme === 'golden-hour' ? '#e63946' : '#f6b84c';
    ctx.fillRect(-gs.length * 0.5, 19, gs.length, 6);
    ctx.restore();
  }
  ctx.restore();

  // Road surface, racing-line groove, edges, dashed centerline, kerbs & checkered start/finish
  ctx.save();
  traceTrackRibbon(ctx, pts, 16);
  ctx.fillStyle = pal.asphaltEdge; ctx.fill('evenodd'); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  traceTrackRibbon(ctx, pts, 4);
  ctx.fillStyle = pal.asphalt; ctx.fill('evenodd');

  ctx.strokeStyle = pal.asphaltGroove; ctx.lineWidth = 78; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i], sh = Math.max(-46, Math.min(46, p.curvature * 24000));
    if (i === 0) ctx.moveTo(p.x + p.nx * sh, p.y + p.ny * sh); else ctx.lineTo(p.x + p.nx * sh, p.y + p.ny * sh);
  }
  ctx.closePath(); ctx.stroke();
  if (track.weather === 'rain') {
    ctx.strokeStyle = 'rgba(130,192,255,0.11)'; ctx.lineWidth = 42; ctx.stroke();
  }

  for (const side of [-1, 1]) {
    ctx.strokeStyle = track.theme === 'twilight-harbor' ? 'rgba(130,232,255,0.58)' : 'rgba(244,240,230,0.64)';
    ctx.lineWidth = 3.2; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i], hw = p.width * 0.5 - 6;
      if (i === 0) ctx.moveTo(p.x + p.nx * side * hw, p.y + p.ny * side * hw); else ctx.lineTo(p.x + p.nx * side * hw, p.y + p.ny * side * hw);
    }
    ctx.closePath(); ctx.stroke();
  }

  ctx.strokeStyle = pal.centerLine; ctx.lineWidth = 4.2; ctx.setLineDash([28, 24]);
  ctx.beginPath();
  for (let i = 0; i < n; i++) { if (i === 0) ctx.moveTo(pts[i].x, pts[i].y); else ctx.lineTo(pts[i].x, pts[i].y); }
  ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);

  for (let i = 0; i < n; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % n];
    if (p0.kerbSide === 0) continue;
    const sides = Math.abs(p0.curvature) > 0.00112 ? [p0.kerbSide, -p0.kerbSide] : [p0.kerbSide];
    for (const side of sides) {
      const inR = p0.width * 0.5 - 12, outR = p0.width * 0.5 + 6;
      ctx.fillStyle = i % 2 === 0 ? pal.kerbA : pal.kerbB; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p0.x + p0.nx * side * inR, p0.y + p0.ny * side * inR);
      ctx.lineTo(p0.x + p0.nx * side * outR, p0.y + p0.ny * side * outR);
      ctx.lineTo(p1.x + p1.nx * side * outR, p1.y + p1.ny * side * outR);
      ctx.lineTo(p1.x + p1.nx * side * inR, p1.y + p1.ny * side * inR);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  const sp = sampleTrackAtS(track, 0), roadW = sp.width - 14;
  ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(Math.atan2(sp.ty, sp.tx));
  ctx.fillStyle = INK; ctx.fillRect(-19.5, -roadW * 0.5 - 2, 39, roadW + 4);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 14; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f8f6f0' : '#12151f';
      ctx.fillRect(-16.5 + r * 11, -roadW * 0.5 + c * (roadW / 14), 11, roadW / 14);
    }
  }
  ctx.restore();

  for (const slot of track.startGrid) {
    const gp = sampleTrackAtS(track, slot.sOffset);
    ctx.save(); ctx.translate(gp.x + gp.nx * slot.lateral, gp.y + gp.ny * slot.lateral); ctx.rotate(Math.atan2(gp.ty, gp.tx));
    ctx.strokeStyle = 'rgba(255,246,224,0.78)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, -24); ctx.lineTo(46, -24); ctx.lineTo(46, 24); ctx.lineTo(14, 24); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawGuardrailsLampsAndGantry(ctx, track, state, upX, upY) {
  const pts = track.points, n = pts.length, pal = track.palette;
  ctx.save();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i], r = p.width * 0.5 + 13;
      if (i === 0) ctx.moveTo(p.x + p.nx * side * r, p.y + p.ny * side * r); else ctx.lineTo(p.x + p.nx * side * r, p.y + p.ny * side * r);
    }
    ctx.closePath();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.stroke();
    ctx.strokeStyle = pal.railMetal; ctx.lineWidth = 4.2; ctx.stroke();
    for (let i = 0; i < n; i += 2) {
      const p = pts[i], r = p.width * 0.5 + 13;
      ctx.fillStyle = i % 4 === 0 ? '#ffae38' : pal.railPost;
      ctx.beginPath(); ctx.arc(p.x + p.nx * side * r, p.y + p.ny * side * r, i % 4 === 0 ? 3.2 : 2.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const ch of track.chevrons) {
    ctx.save(); ctx.translate(ch.x, ch.y); ctx.rotate(ch.angle);
    ctx.fillStyle = '#151923'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(-15, -7, 30, 14); ctx.strokeRect(-15, -7, 30, 14);
    ctx.fillStyle = track.theme === 'midnight' ? '#ffbe2e' : '#ff4757';
    ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(6, 0); ctx.lineTo(-6, 5); ctx.lineTo(-1, 5); ctx.lineTo(11, 0); ctx.lineTo(-1, -5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawLampPools(ctx, track) {
  if (track.theme === 'golden-hour') return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const rain = track.weather === 'rain', r = track.theme === 'midnight' ? 148 : 132;
  for (const l of track.lamps) {
    const g = ctx.createRadialGradient(l.roadX, l.roadY, 6, l.roadX, l.roadY, r);
    g.addColorStop(0, rain ? 'rgba(255,204,108,0.44)' : 'rgba(255,186,82,0.34)');
    g.addColorStop(0.42, rain ? 'rgba(140,198,255,0.18)' : 'rgba(255,146,52,0.14)');
    g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.roadX, l.roadY, r, 0, Math.PI * 2); ctx.fill();
    if (rain) {
      ctx.save(); ctx.translate(l.roadX, l.roadY); ctx.rotate(Math.atan2(l.roadY - l.y, l.roadX - l.x) + Math.PI * 0.5);
      ctx.scale(2.1, 0.58);
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
      rg.addColorStop(0, 'rgba(255,232,175,0.34)'); rg.addColorStop(0.5, 'rgba(182,222,255,0.14)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

function drawStreetLamps(ctx, track, upX, upY) {
  ctx.save(); ctx.lineCap = 'round';
  for (const l of track.lamps) {
    const tipX = l.x + upX * 44, tipY = l.y + upY * 44;
    const armX = tipX + (l.roadX - l.x) * 0.42, armY = tipY + (l.roadY - l.y) * 0.42;
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(tipX, tipY); ctx.lineTo(armX, armY); ctx.stroke();
    ctx.strokeStyle = '#738299'; ctx.lineWidth = 2.6; ctx.stroke();
    if (track.theme !== 'golden-hour') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(armX, armY, 2, armX, armY, 34);
      g.addColorStop(0, 'rgba(255,240,185,0.95)'); g.addColorStop(0.35, 'rgba(255,174,58,0.45)'); g.addColorStop(1, 'rgba(255,140,32,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(armX, armY, 34, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#fff5cc'; ctx.beginPath(); ctx.arc(armX, armY, 4.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawStartFinishGantry(ctx, track, state, upX, upY) {
  const sp = sampleTrackAtS(track, 0), halfSpan = sp.width * 0.5 + 24;
  const bLx = sp.x - sp.nx * halfSpan, bLy = sp.y - sp.ny * halfSpan;
  const bRx = sp.x + sp.nx * halfSpan, bRy = sp.y + sp.ny * halfSpan;
  const tLx = bLx + upX * 76, tLy = bLy + upY * 76, tRx = bRx + upX * 76, tRy = bRy + upY * 76;

  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(bLx, bLy); ctx.lineTo(tLx, tLy); ctx.moveTo(bRx, bRy); ctx.lineTo(tRx, tRy); ctx.stroke();
  ctx.strokeStyle = '#d8dee9'; ctx.lineWidth = 8.5; ctx.stroke();

  const bLen = Math.hypot(tRx - tLx, tRy - tLy), bH = 34;
  ctx.save(); ctx.translate((tLx + tRx) * 0.5, (tLy + tRy) * 0.5); ctx.rotate(Math.atan2(tRy - tLy, tRx - tLx));
  ctx.fillStyle = '#121622'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  roundedRect(ctx, -bLen * 0.5 - 6, -bH * 0.5, bLen + 12, bH, 5); ctx.fill(); ctx.stroke();
  for (const endSide of [-1, 1]) {
    const sx = endSide < 0 ? -bLen * 0.5 : bLen * 0.5 - 28;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f8f5ec' : '#181c28';
      ctx.fillRect(sx + c * 7, -bH * 0.5 + 3 + r * 7, 7, 7);
    }
  }
  ctx.fillStyle = state.phase === 'finished' ? '#ffd447' : '#e63946';
  ctx.fillRect(-bLen * 0.5, bH * 0.5 - 6, bLen, 4);
  ctx.fillStyle = state.startLightMode === 'go' ? '#6dff8f' : '#fff8ea';
  ctx.font = '900 13px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.phase === 'finished' ? 'CHECKERED FINISH' : state.startLightMode === 'go' ? 'AKATSUKI DRIFT  •  GO!' : 'AKATSUKI DRIFT', 0, -2);

  ctx.fillStyle = '#0d1018'; ctx.strokeStyle = '#384359'; ctx.lineWidth = 1.8;
  roundedRect(ctx, -76, bH * 0.5 - 2, 152, 22, 5); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const lx = -64 + i * 32, ly = bH * 0.5 + 9;
    let lightColor = '#2b3242', glowColor = null;
    if (state.startLightMode === 'go') { lightColor = '#3dff7e'; glowColor = 'rgba(61,255,126,0.72)'; }
    else if (state.startLightMode === 'countdown' && i < (state.countdownLit || 0)) { lightColor = '#ff3848'; glowColor = 'rgba(255,56,72,0.72)'; }
    else if (state.phase === 'finished') { lightColor = i % 2 === 0 ? '#ffd447' : '#fff8dc'; glowColor = 'rgba(255,212,71,0.65)'; }
    if (glowColor) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
      g.addColorStop(0, glowColor); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 18, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = lightColor; ctx.beginPath(); ctx.arc(lx, ly, 6.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore(); ctx.restore();
}

export function renderCircuitWorld(ctx, width, height, state) {
  const { track, cars, playerCar, vfx, cam } = state;
  drawTrackBackdrop(ctx, width, height, track, cam, state.elapsed);

  ctx.save();
  ctx.translate(width * 0.5 + cam.screenOffsetX + cam.shakeX, height * 0.5 + cam.screenOffsetY + cam.shakeY);
  ctx.scale(cam.zoom, cam.zoom); ctx.rotate(cam.rot); ctx.translate(-cam.x, -cam.y);

  const upX = -Math.sin(cam.rot), upY = -Math.cos(cam.rot);
  drawRoadAndStructure(ctx, track, upX, upY);
  drawBrakingZoneBoards(ctx, track, upX, upY, cam.rot);
  renderSkidmarks(ctx, vfx);
  drawLampPools(ctx, track);
  drawGuardrailsLampsAndGantry(ctx, track, state, upX, upY);

  drawHeadlightCones(ctx, cars, track);
  drawTailLightRibbons(ctx, cars, track);
  renderSlipstreamWake(ctx, vfx);
  renderSmokePuffs(ctx, vfx);
  renderBoostFlames(ctx, vfx);

  if (state.ghostPose) {
    ctx.save(); ctx.globalAlpha = 0.34;
    ctx.translate(state.ghostPose.x, state.ghostPose.y); ctx.rotate(state.ghostPose.heading);
    ctx.fillStyle = '#4ce8ff'; ctx.strokeStyle = '#e6fcff'; ctx.lineWidth = 2;
    roundedRect(ctx, -38, -17, 76, 34, 6); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const sortedCars = [...cars].sort((a, b) => (a.x * Math.sin(cam.rot) + a.y * Math.cos(cam.rot)) - (b.x * Math.sin(cam.rot) + b.y * Math.cos(cam.rot)));
  for (const car of sortedCars) drawCar25D(ctx, car, upX, upY, track);

  renderSparks(ctx, vfx);
  drawOrganicFoliage(ctx, track, upX, upY);
  drawMountainToriiAndTunnel(ctx, track, upX, upY, cam.rot);
  drawSakuraPitAndBridge(ctx, track, upX, upY);
  drawHarborSuspensionTowers(ctx, track, upX, upY);
  drawStreetLamps(ctx, track, upX, upY);
  renderAmbientParticles(ctx, vfx, track);
  drawStartFinishGantry(ctx, track, state, upX, upY);
  renderFireworks(ctx, vfx);
  ctx.restore();

  renderWeatherOverlay(ctx, width, height, track, state.elapsed);
  if (state.phase !== 'finished') renderSpeedlines(ctx, width, height, playerCar.speedKmh, playerCar.boostActive, state.elapsed);

  const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, height * 0.44, width * 0.5, height * 0.5, width * 0.74);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, track.theme === 'golden-hour' ? 'rgba(32,18,12,0.25)' : 'rgba(4,8,18,0.38)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, width, height);
}
export const renderRaceScene = renderCircuitWorld;
